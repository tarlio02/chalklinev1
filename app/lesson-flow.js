/* THE LESSON'S ORDER IS DECIDED HERE, NOT BY THE AI.
   Before each tutor turn the whiteboard asks read() what the turn is for (one move: teach this part, re-check that part, write notes ...) and puts
   text() in the prompt. Afterwards it hands the reply to after(), which records what happened and says whether the next move should start by itself.
   The AI only teaches, and judges answers that were spoken or typed. Quiz cards and the maths working box are marked by the program.

   MASTERY. A part is done after TWO right answers: the check straight after it is taught, and a re-check later in the lesson with a different question,
   once at least two other things have happened. A missed re-check comes round again. After two misses (or four re-checks) the part is let through but
   marked weak, and named in the recap, so nobody is stuck in a lesson.

   State lives in lesson.flow. The fields other screens read (covered, taughtN, checking, checkQ) are kept in step with it.
   Test: node tools/tests/lesson-flow.test.mjs */
(function(root){
  'use strict';
  var NEED = 2, GAP = 2, TRIES = 3, MAX_MISS = 2, MAX_ASKS = 4, MAX_CHUNKS = 3, NOTES_EVERY = 3;
  var SKIP = /^(?:tapped:\s*)?(?:(?:ok(?:ay)?|yes|no|please)[\s,.!]*)?(?:let'?s\s+|can we\s+|just\s+)?(?:continue|next(?: one| part| question| please)?|go on|skip(?: it| this)?(?: one| question| part)?|move on|carry on)(?:\s+(?:to|with)\s+(?:the\s+)?(?:next\s+(?:part|one|bit|question)|lesson))?[\s.!▶]*$/i;
  function isRev(l){ return l.type === 'revision'; }
  function objs(l){ return l.objectives || []; }
  function names(l, o){ var s = (l.subtopics || {})[o.id]; return !isRev(l) && Array.isArray(s) && s.length ? s : [o.text]; }
  function parts(l){ var out = []; objs(l).forEach(function(o, i){ names(l, o).forEach(function(t, k, a){ out.push({ key:o.id + '#' + k, obj:o.id, n:i + 1, k:k, of:a.length, objText:o.text, text:String(t) }); }); }); return out; }
  function st(f, key){ return f.p[key] || (f.p[key] = { s:0, r:0, m:0, a:0, c:0, due:0 }); }   // s 0 not taught, 1 taught, 2 done; r right answers, m misses, a re-checks asked, c turns already spent teaching it
  function part(l, key){ return parts(l).filter(function(p){ return p.key === key; })[0] || null; }
  function finished(l){ return objs(l).length > 0 && objs(l).every(function(o){ return (l.covered || []).indexOf(o.id) >= 0; }); }

  /* Reads the saved state, or works it out from a lesson that began before this file existed. Ticks the student made on the plan page win. */
  function flow(l){
    var f = l.flow, cov = l.covered || [];
    if(!f || f.v !== 1 || !f.p){
      f = l.flow = { v:1, t:0, p:{}, ask:null, cov:[], last:'', re:false, since:0, rec:finished(l) };
      var tn = l.taughtN || {};
      parts(l).forEach(function(p){ var n = +tn[p.obj] || 0; if(isRev(l) || p.k >= n) return;
        if(l.checking === p.obj && p.k === n - 1) return;   // this one was taught and is waiting for its answer
        var x = st(f, p.key); x.s = 1; x.r = 1; x.due = GAP; f.t++; });
      if(l.checking){ var mine = parts(l).filter(function(p){ return p.obj === l.checking; }), n = +tn[l.checking] || 1, w = mine[Math.min(mine.length, Math.max(1, n)) - 1];
        if(w) f.ask = { kind:isRev(l) ? 'ask' : 'teach', key:w.key, q:String(l.checkQ || ''), tries:0 }; }
    }
    objs(l).forEach(function(o){
      var now = cov.indexOf(o.id) >= 0, was = f.cov.indexOf(o.id) >= 0; if(now === was) return;
      parts(l).forEach(function(p){ if(p.obj !== o.id) return; if(now) Object.assign(st(f, p.key), { s:2 }); else delete f.p[p.key]; if(f.ask && f.ask.key === p.key) f.ask = null; });
      if(!now) f.rec = false;
    });
    f.cov = cov.slice();
    if(f.ask && !part(l, f.ask.key)) f.ask = null;
    return f;
  }
  // brings the fields the other screens read into step
  function publish(l){
    var f = l.flow, ps = parts(l), done = function(o){ return ps.every(function(p){ return p.obj !== o.id || st(f, p.key).s === 2; }); };
    var all = objs(l).length > 0 && objs(l).every(done), lastObj = f.last.split('#')[0];
    // the lesson only counts as complete once the recap has been given, so the last objective waits for it
    l.covered = objs(l).filter(function(o){ return done(o) && (f.rec || !all || o.id !== (lastObj || objs(l)[objs(l).length - 1].id)); }).map(function(o){ return o.id; });
    f.cov = l.covered.slice();
    l.taughtN = {}; ps.forEach(function(p){ if(!isRev(l) && (st(f, p.key).s > 0 || (f.ask && f.ask.key === p.key))) l.taughtN[p.obj] = (l.taughtN[p.obj] || 0) + 1; });
    l.checking = f.ask ? f.ask.key.split('#')[0] : null; l.checkQ = f.ask ? f.ask.q : '';
  }

  function next(l){
    var f = flow(l), ps = parts(l);
    if(finished(l)) return { do:'free' };
    if(f.ask) return { do:'answer', key:f.ask.key };
    if(isRev(l)){
      var open = ps.filter(function(p){ return st(f, p.key).s < 2; }).sort(function(a, b){ return st(f, a.key).a - st(f, b.key).a; });
      var q = open.filter(function(p){ return p.key !== f.last; })[0] || open[0];
      return q ? { do:'ask', key:q.key } : { do:'recap' };
    }
    if(!l.outlined) return { do:'outline' };
    var fresh = ps.filter(function(p){ return st(f, p.key).s === 0; })[0];
    var lastP = part(l, f.last), objOver = lastP && ps.every(function(p){ return p.obj !== lastP.obj || st(f, p.key).s > 0; });
    if(f.since > 0 && objOver && (f.since >= NOTES_EVERY || !fresh)) return { do:'notes' };
    var wait = ps.filter(function(p){ return st(f, p.key).s === 1; }).sort(function(a, b){ return st(f, a.key).due - st(f, b.key).due; });
    if(wait.length && (!fresh || (!f.re && !st(f, fresh.key).c && st(f, wait[0].key).due <= f.t))) return { do:'recheck', key:(wait.filter(function(p){ return p.key !== f.last; })[0] || wait[0]).key };
    if(fresh) return { do:'teach', key:fresh.key };
    return { do:'recap' };
  }

  // how: right (first try), late (right after help), miss (given the answer or out of tries), skip
  function settle(l, how){
    var f = l.flow, a = f.ask; if(!a) return;
    var x = st(f, a.key); f.ask = null; f.last = a.key; f.t++;
    if(a.kind === 'teach'){
      f.re = false; x.c++;
      if(a.more && x.c < MAX_CHUNKS) return;   // a big part: another turn of it comes next
      var ok = how === 'right' || how === 'late';
      x.s = 1; x.r = ok ? 1 : 0; x.due = f.t + (ok ? GAP : 1); f.since++;
      return;
    }
    f.re = true; x.a++;
    if(how === 'right') x.r++; else if(how !== 'late') x.m++;
    if(x.r >= NEED){ x.s = 2; x.weak = 0; }
    else if(x.m >= MAX_MISS && a.kind === 'recheck' || x.a >= MAX_ASKS){ x.s = 2; x.weak = 1; }
    else x.due = f.t + GAP;
  }

  /* What this turn is for. q is the student's message. Cards mark themselves, so their result is recorded here, before the AI is asked. */
  function read(l, q, auto){
    var f = flow(l), t = String(q || '').trim(), mv, card;
    if(!auto && /^(Give me a short recap|Give me an exercise)/i.test(t)) return { do:'free' };
    if(!auto && /^I'm back\b/i.test(t) && (f.ask || !/continue the lesson|continue from where/i.test(t))) return { do:'free', ask:!!f.ask && /check question/i.test(t) };
    if(f.ask && !auto){
      var a = { kind:f.ask.kind, key:f.ask.key };
      if((card = /^My quiz answer:[\s\S]*\(the card (?:checked it: |shows it is )(RIGHT|WRONG)/i.exec(t))){
        var right = /right/i.test(card[1]), late = / on try \d/.test(t) || f.ask.tries > 0;
        if(right){
          settle(l, late ? 'late' : 'right'); publish(l);
          if(a.kind !== 'teach' && !late){ mv = next(l); mv.pre = 'right'; mv.say = t.replace(/\. Now SHOW ME THE WORKING[\s\S]*$/, ')'); return mv; }
          return { do:'marked', ok:true, key:a.key };
        }
        if(/now shown the right answer/i.test(t)){ settle(l, 'miss'); publish(l); return { do:'marked', ok:false, key:a.key }; }
        if(/NOT showing the answer/i.test(t)){ f.ask.tries++; return { do:'card', key:a.key }; }
      }
      if(SKIP.test(t)){ settle(l, 'skip'); publish(l); mv = next(l); mv.pre = 'skip'; return mv; }
    }
    // a written answer arrives with marking instructions of its own, for boards with no lesson: here THIS TURN says how to mark it
    mv = next(l); if(mv.do === 'answer' && /^My written answer to/.test(t)) mv.say = t.replace(/ \(please mark it:[\s\S]*\)$/, '');
    mv.soft = !auto && !/^(Start lesson:|Continue:)/i.test(t); return mv;
  }

  function question(plan){
    var q = String(plan.checkQuestion || plan.check_question || '').trim(); if(q) return q.slice(0, 400);
    (plan.steps || []).forEach(function(s){ (s && s.commands || []).forEach(function(c){ if(c && c.op === 'add_quiz' && c.question) q = String(c.question); else if(c && c.op === 'add_callout' && c.kind === 'check') q = (Array.isArray(c.lines) ? c.lines.join(' ') : String(c.text || '')); }); });
    if(!q){ var last = (plan.steps || []).slice(-1)[0], m = /[^.!?]*\?\s*["'”’)]*\s*$/.exec(String(last && last.say || '')); if(m) q = m[0]; }
    return q.trim().slice(0, 400);
  }
  function verdict(plan){
    var v = String(plan.verdict || '').toLowerCase();
    return /^(right|correct)/.test(v) ? 'right' : /^part/.test(v) ? 'partly' : /^(wrong|incorrect)/.test(v) ? 'wrong' : 'none';
  }

  /* Records what the reply did. Returns true when the next move should start by itself. */
  function after(l, mv, plan, auto){
    var f = flow(l), q = question(plan), go = false, off = mv.soft && String(plan.move || '').toLowerCase() === 'none';
    if(mv.do === 'outline'){ l.outlined = true; if(!l.blueprint && plan.subtopics && typeof plan.subtopics === 'object' && !Object.keys(f.p).length) l.subtopics = plan.subtopics; }
    else if(mv.do === 'teach' || mv.do === 'recheck' || mv.do === 'ask'){
      // a student who asked about something else gets an answer, and the move waits; a move that forgot its question still counts as made
      if(!off && (q || !mv.soft)) f.ask = { kind:mv.do, key:mv.key, q:q, tries:0, more:mv.do === 'teach' && plan.more === true };
    }
    else if(mv.do === 'notes'){ if(!off){ f.since = 0; go = true; } }
    else if(mv.do === 'recap'){ if(!off) f.rec = true; }
    else if(mv.do === 'marked') go = true;
    else if(mv.do === 'answer' && f.ask){
      var v = verdict(plan), a = f.ask, tries = a.kind === 'recheck' ? 1 : TRIES;
      if(v === 'right') settle(l, a.tries ? 'late' : 'right');
      else if(v !== 'none'){ a.tries++; if(a.tries >= tries) settle(l, 'miss'); else if(q) a.q = q; }
      if(!f.ask){ var n = next(l); if(n.do === 'ask' && q) f.ask = { kind:'ask', key:n.key, q:q, tries:0 }; else go = true; }   // revision: the next question is already in this reply
    }
    publish(l);
    return go && !finished(l);
  }

  /* The maths working box marks itself and never calls the AI: it reports here. */
  function box(l, right, first){ var f = flow(l); if(!f.ask) return; settle(l, right ? (first ? 'right' : 'late') : 'miss'); publish(l); }

  function weak(l){ var f = flow(l); return parts(l).filter(function(p){ return st(f, p.key).weak; }).map(function(p){ return p.text; }); }
  function name(p){ return '"' + p.text + '"' + (p.text === p.objText ? '' : ' (part ' + (p.k + 1) + ' of ' + p.of + ' of objective ' + p.n + ': ' + p.objText + ')'); }
  function askText(p, rev){ return rev ? 'ask ONE question on ' + name(p) + ', different from every question already asked' : ''; }

  /* THE INSTRUCTION FOR THIS TURN. Exactly one move; nothing else in the prompt says what comes next. */
  function text(l, mv){
    var f = flow(l), ps = parts(l), p = mv.key ? part(l, mv.key) : null, a = f.ask, rev = isRev(l), x = p ? st(f, p.key) : null, t = '';
    var c = function(n){ return ps.filter(function(q){ return st(f, q.key).s >= n; }).length; };
    var head = rev ? 'PROGRESS: ' + c(2) + ' of ' + ps.length + ' objectives shown.' : 'PROGRESS: ' + c(1) + ' of ' + ps.length + ' parts taught, ' + c(2) + ' mastered.';
    var pre = mv.pre === 'right' ? 'The student just got the re-check right: say so in one short sentence, without the full working. Then: ' : mv.pre === 'skip' ? 'The student skipped the last question. Do not mark it or give its answer; say in a few words that it will come back later. Then: ' : '';
    if(mv.do === 'outline') t = 'OUTLINE. Greet the student and put the overview on the board: every objective with its parts' + (l.blueprint ? ', exactly as the LESSON BLUEPRINT lists them' : ', and send "subtopics"') + '. Invite them to begin. Teach nothing yet.';
    else if(mv.do === 'teach') t = 'TEACH ' + name(p) + (x.c ? '. This is turn ' + (x.c + 1) + ' on this part: carry on from where it stopped, do not repeat' : '') + '. End with one question on it.' + (x.c < MAX_CHUNKS - 1 ? ' If the part is too big for one turn, teach the first piece fully and send "more":true.' : ' Finish the part in this turn.');
    else if(mv.do === 'recheck') t = 'RE-CHECK ' + name(p) + ', taught earlier. Do not teach it again first. In one or two sentences say you are going back to it, then ask ONE new question that makes the student use it in a situation or with numbers they have not seen. Do not point at or repeat anything on the board that gives the answer.';
    else if(mv.do === 'ask') t = 'Now ' + askText(p, true) + '.';
    else if(mv.do === 'card') t = 'The student is out of tries on the card and its answer is still hidden. Explain the idea behind it another way with a fresh example, do not give the answer, then send them back to the same card. Add no new card or question.';
    else if(mv.do === 'marked') t = mv.ok ? 'The card marked the answer RIGHT. Confirm it and show the working or the reasoning. Ask nothing and start nothing new: the next step begins by itself.' : 'The card marked the answer WRONG and has shown the right one. Name the likely mix-up kindly and explain why the right answer is right. Ask nothing and start nothing new: this comes back later and the next step begins by itself.';
    else if(mv.do === 'notes') t = 'NOTES. Write clean, exam-ready notes on what was taught since the last notes: terms with definitions, formulas with every symbol named, 3 to 6 key facts, one tiny worked example and the common trap. Nothing new, no question, no pointing tour. Say one or two sentences telling them to copy it down.';
    else if(mv.do === 'recap'){ var w = weak(l); t = 'RECAP. Every part is done. Write one line per objective and congratulate them on something specific they did.' + (w.length ? ' Say honestly which parts need another look before the exam: ' + w.join('; ') + '.' : '') + ' Ask nothing.'; }
    else if(mv.do === 'answer' && a){
      var sim = function(how){ var k = JSON.parse(JSON.stringify(l)); settle(k, how); publish(k); var n = next(k); return rev && n.do === 'ask' ? ' Then ' + askText(part(k, n.key), true) + '.' : ' Then stop: the next step begins by itself.'; };
      t = 'MARK THE ANSWER. You asked about ' + name(p) + ': "' + (a.q || 'see the recent conversation') + '". If the message tries to answer it, judge it and send "verdict". RIGHT: confirm in one sentence and say why it is right.' + sim(a.tries ? 'late' : 'right') + ' PARTLY OR WRONG: ';
      var left = (a.kind === 'recheck' ? 1 : TRIES) - a.tries;
      t += left <= 1 ? 'say what was right, then explain the answer in two or three sentences; it comes back later.' + sim('miss') : left === TRIES ? 'say what was right, give one hint or guiding question, do not give the answer, and ask the SAME question again.' : 'explain the idea another way with a smaller step, do not give the answer, and ask a NEW, easier question on it.';
      t += ' NOT AN ANSWER (a question, a request, "I don\'t get it"): send "verdict":"none", help with what they said without giving the answer, then ask your question again.';
    }
    else t = a ? 'Do what the student asked. Your question is still waiting: "' + a.q + '". ' + (mv.ask ? 'Ask it again at the end.' : 'Do not give its answer.') : 'Do what the student asked. Start no new part of the lesson.';
    if(mv.soft && /^(teach|recheck|ask|notes|recap)$/.test(mv.do)) t += ' But if the message is a question or a request of its own, answer that instead and send "move":"none".';
    return head + '\nTHIS TURN: ' + pre + t;
  }
  // whether this turn may carry a quiz card: 'must', 'may' (the usual spacing applies) or 'no'
  function card(mv){ return mv.do === 'recheck' || mv.do === 'ask' ? 'must' : mv.do === 'teach' || mv.do === 'free' ? 'may' : 'no'; }
  function current(l){ var f = flow(l), k = f.ask ? f.ask.key : (next(l).key || ''); return k ? k.split('#')[0] : null; }

  var api = { read:read, text:text, after:after, box:box, card:card, next:next, current:current, weak:weak, parts:parts, finished:finished };
  if(typeof module === 'object' && module.exports) module.exports = api; else root.LessonFlow = api;
})(typeof self !== 'undefined' ? self : this);
