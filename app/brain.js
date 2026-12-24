/* Chalkline study brain: one plan across every course.
   Part 1 is the planner. It is plain arithmetic on what is already saved (lesson plans, exam dates, quiz results, missed
   questions, flashcards, AI notes): no AI call, no network, same answer every time for the same data.
   Part 2 (bottom of the file) draws it on the Dashboard. */
(function(root){
  'use strict';
  var DAY = 864e5, OPEN_ENDED = 90, HORIZON = 200;
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s){ var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return p ? new Date(+p[1], p[2] - 1, +p[3]) : null; }
  function addDays(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function between(a, b){ return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY); }
  function clean(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  // A course's lessons in teaching order, grouped into blocks (a chapter, or every three lessons when there are no chapters).
  // Finishing a block is what earns it an AI note and a quiz.
  function readCourse(name, plans){
    var units = [], blocks = [], total = 0, done = 0;
    plans.slice().sort(function(a, b){ return (a.createdAt || 0) - (b.createdAt || 0); }).forEach(function(p){
      var cur = null, n = 0;
      (p.lessons || []).forEach(function(l){
        if(!l) return;
        total++; if(l.status === 'done') done++;
        var rev = l.type === 'revision', objs = (l.objectives || []).length, cov = (l.covered || []).length;
        var min = Math.max(10, +l.minutes || 30), left = l.status === 'done' ? 0 : l.status === 'doing' && objs ? Math.max(10, Math.round(min * (1 - Math.min(cov, objs) / objs))) : min;
        var u = { plan:p.id, id:l.id, title:clean(l.title) || 'Lesson', board:l.boardId || null, left:left, begun:l.status === 'doing', rev:rev, block:null };
        if(!rev){
          var ch = clean(l.scope && l.scope.chapterTitle);
          if(!cur || (ch ? cur.ch !== ch : cur.ch || n >= 3)){ cur = { ch:ch, name:ch, names:[], open:0, doneAt:0 }; n = 0; blocks.push(cur); }
          n++; cur.names.push(u.title); if(left) cur.open++; else cur.doneAt = Math.max(cur.doneAt, +l.doneAt || 0);
          u.block = cur;
        }
        if(left) units.push(u);
      });
    });
    blocks.forEach(function(b){ if(!b.name) b.name = b.names.join('; ').slice(0, 160); });
    return { name:name, units:units, blocks:blocks, total:total, done:done };
  }

  /* inp: { now, courses:[names], exams:{course:'YYYY-MM-DD'}, plans, quizzes, mistakes, summaries, cards,
            minutes, off:[weekdays 0-6], lessonCap (minutes a day the plan tier allows), leftToday, frozen:[today's tasks] } */
  function build(inp){
    var now = inp.now ? new Date(inp.now) : new Date(), t0 = addDays(now, 0), nowMs = +now;
    var budget = Math.max(15, +inp.minutes || 45), off = inp.off || [], cap = inp.lessonCap > 0 ? inp.lessonCap : Infinity;
    var by = function(list, n){ return (list || []).filter(function(x){ return x && (x.subject || 'Unsorted') === n; }); };
    var studyDay = function(d){ return off.indexOf(d.getDay()) < 0; };
    var studyDays = function(n){ var k = 0; for(var i = 0; i < n; i++) if(studyDay(addDays(t0, i))) k++; return k; };

    var cs = (inp.courses || []).map(function(name){
      var c = readCourse(name, by(inp.plans, name)), ex = parse((inp.exams || {})[name]), d = ex ? between(t0, ex) : null;
      if(d !== null && d < 0){ d = null; c.past = true; }
      c.exam = d === null ? null : ymd(ex); c.d = d;
      c.stop = d === null ? Infinity : Math.max(0, d - (d > 14 ? 5 : d > 7 ? 3 : d > 3 ? 2 : 1));   // new lessons end here; the rest is revision
      var work = c.units.reduce(function(a, u){ return a + u.left; }, 0);
      c.need = work / Math.max(1, studyDays(Math.min(c.stop, OPEN_ENDED))); c.credit = 0;
      if(d === null && work) c.need = Math.max(c.need, 12);   // no exam date: still about three lessons a week
      var qs = by(inp.quizzes, name).filter(function(q){ return q.done && q.total > 0; }).sort(function(a, b){ return (b.savedAt || 0) - (a.savedAt || 0); });
      c.quizzes = qs.filter(function(q){ return q.qType !== 'paper'; }); c.papers = qs.filter(function(q){ return q.qType === 'paper'; });
      c.lastQuiz = c.quizzes[0] ? c.quizzes[0].savedAt || 0 : 0; c.lastPaper = c.papers[0] ? c.papers[0].savedAt || 0 : 0;
      c.lastNote = by(inp.summaries, name).reduce(function(a, s){ return Math.max(a, s.savedAt || 0); }, 0);
      c.cards = (inp.cards || []).filter(function(k){ return k && k.course === name; });
      // what keeps going wrong: recent misses count more
      var g = {};
      by(inp.mistakes, name).forEach(function(m){ var age = (nowMs - (m.ts || nowMs)) / DAY; if(age > 30) return; var t = clean(m.topic), o = g[t] || (g[t] = { t:t, n:0, w:0, last:0 }); o.n++; o.w += Math.pow(.5, age / 14); o.last = Math.max(o.last, m.ts || 0); });
      c.weak = Object.keys(g).map(function(k){ return g[k]; }).filter(function(o){ return o.w >= 1.5; }).sort(function(a, b){ return b.w - a.w; });
      c.todo = [];   // follow-up work waiting for a day: { kind, from (first day it may appear), ... }
      c.blocks.forEach(function(b){ if(b.open || !b.doneAt || nowMs - b.doneAt > 14 * DAY) return;
        if(c.lastNote < b.doneAt) c.todo.push({ kind:'note', from:0, topic:b.name, why:'You finished this, so save the key points' });
        if(c.lastQuiz < b.doneAt) c.todo.push({ kind:'quiz', from:0, topic:b.name, count:10, why:'You finished this and have not been quizzed on it' }); });
      var lq = c.quizzes[0];
      if(lq && lq.score / lq.total < .6 && nowMs - lq.savedAt < 21 * DAY) c.todo.push({ kind:'retake', from:Math.max(0, 2 - between(new Date(lq.savedAt), t0)), quiz:lq.id, topic:clean(lq.title) || 'your last quiz', why:'You got ' + Math.round(100 * lq.score / lq.total) + '% last time' });
      c.weak.slice(0, 2).forEach(function(w, i){ c.todo.push({ kind:'quiz', from:Math.max(i * 3, c.lastQuiz > w.last ? 3 : 0), topic:w.t, weak:true, count:10, why:'You missed ' + w.n + ' question' + (w.n === 1 ? '' : 's') + ' on this lately' }); });
      // practice papers as the exam comes closer, unless one was just sat
      if(d !== null && d >= 2){ var marks = [21, 10, 4].filter(function(x){ return x < d; }).map(function(x){ return { at:d - x, m:x === 10 ? 90 : 60 }; });
        if(!marks.length) marks = [{ at:0, m:60 }];
        marks.forEach(function(k){ if(c.lastPaper && k.at + between(new Date(c.lastPaper), t0) < 5) return; c.todo.push({ kind:'exam', from:k.at, minutes:k.m, why:null }); }); }
      c.mixed = -9; return c;
    });
    var byName = {}; cs.forEach(function(c){ byName[c.name] = c; });
    var near = function(a, b){ return (a.d === null ? 1e6 : a.d) - (b.d === null ? 1e6 : b.d) || a.name.localeCompare(b.name); };
    var days = [], dates = {}, missed = {}, seq = 0;

    // how full the days left before an exam already are with this course's lessons (1 = every study minute is needed)
    function press(c, i){ if(c.d === null || !c.units.length || i >= c.stop) return 0;
      var left = 0; for(var k = i; k < c.stop; k++) if(studyDay(addDays(t0, k))) left++;
      return c.units.reduce(function(a, u){ return a + u.left; }, 0) / (Math.max(.5, left) * Math.max(10, Math.min(cap, budget - 15))); }
    function finish(c, u, i){   // the block is complete: its note today or next study day, its quiz a day later so it is recalled, not just reread
      if(!u.block || --u.block.open > 0) return;
      c.todo.push({ kind:'note', from:i, topic:u.block.name, why:'Sums up what you just finished' });
      c.todo.push({ kind:'quiz', from:i + 1, topic:u.block.name, count:10, why:'Checks what stuck from this' });
    }
    function teach(c, u, m, i, date){
      if(!dates[u.plan]) dates[u.plan] = {};
      if(!dates[u.plan][u.id]) dates[u.plan][u.id] = date;
      u.left -= m; c.credit -= m;
      if(u.left <= 0){ c.units.splice(c.units.indexOf(u), 1); finish(c, u, i); } else u.begun = true;
    }

    for(var i = 0; i < HORIZON; i++){
      var dt = addDays(t0, i), date = ymd(dt), list = [], used = 0, taught = 0, quizzed = 0, noted = 0;
      if(i > 13 && !cs.some(function(c){ return c.units.length && i < c.stop; })) break;
      // exam today: rest afterwards, unless another exam is at most 3 days away; then only that one is studied
      var sat = cs.some(function(c){ return c.d === i; }), next = sat ? cs.filter(function(c){ return c.d !== null && c.d > i && c.d - i <= 3; }) : [];
      var on = function(c){ return !sat || next.indexOf(c) >= 0; };
      cs.forEach(function(c){ if(c.d === i) list.push({ kind:'examday', course:c.name, title:c.name + ' exam', min:0, why:next.length ? 'Good luck! Afterwards, get ready for ' + next.map(function(x){ return x.name; }).join(' and ') + '.' : 'Good luck! Nothing else is planned today.' });
        if(i === c.stop && c.units.length) missed[c.name] = c.units.length; });
      var put = function(t){ t.id = date + '-' + (++seq); list.push(t); used += t.min; };
      if(i === 0 && inp.frozen){   // today was already set: keep it, and plan the other days around it
        cs.forEach(function(c){ if(studyDay(dt) && i < c.stop && !cs.some(function(x){ return x.d === 0; })) c.credit += c.need; });
        inp.frozen.forEach(function(t){ var c = byName[t.course]; if(!c) return;
          if(t.kind === 'lesson'){ var u = c.units.filter(function(x){ return x.plan === t.plan && x.id === t.lesson; })[0]; if(u) teach(c, u, Math.min(u.left, t.min), 0, date); return; }
          if(t.mixed) c.mixed = 0;
          for(var k = 0; k < c.todo.length; k++){ var x = c.todo[k]; if(x.kind === (t.retake ? 'retake' : t.kind) && (t.kind === 'exam' || x.topic === t.topic)){ c.todo.splice(k, 1); break; } } });
        days.push({ date:date, tasks:inp.frozen, min:inp.frozen.reduce(function(a, t){ return a + (t.min || 0); }, 0) }); continue;
      }
      var open = studyDay(dt) && (!sat || next.length > 0);
      cs.forEach(function(c){ if(open && on(c) && i < c.stop) c.credit += c.need; });
      if((!sat || next.length) && (open || cs.some(function(c){ return c.d !== null && c.d - i === 1; }))){
        // 1. flashcards that are due, most urgent courses first
        var end = +addDays(dt, 1) - 1, start = +dt;
        cs.map(function(c){ return { c:c, n:c.cards.filter(function(k){ return k.due <= end && (i === 0 || k.due >= start); }).length }; })
          .filter(function(x){ return x.n > 0 && on(x.c) && (x.c.d === null || x.c.d >= i); }).sort(function(a, b){ return near(a.c, b.c) || b.n - a.n; }).slice(0, 2)
          .forEach(function(x){ var n = Math.min(x.n, 15); put({ kind:'cards', course:x.c.name, title:n + ' flashcard' + (n === 1 ? '' : 's') + ' due', n:n, min:Math.max(3, Math.min(12, Math.round(n * .4))), why:'Review them now and they stay in memory longer' }); });
      }
      if(open){
        var room = function(m){ return used + m <= budget + 5; };
        var due = function(kind){ return cs.slice().sort(near).reduce(function(a, c){ if(!on(c) || c.d !== null && c.d <= i) return a; c.todo.forEach(function(t){ if(kind.indexOf(t.kind) >= 0 && t.from <= i) a.push({ c:c, t:t }); }); return a; }, []); };
        var take = function(x){ x.c.todo.splice(x.c.todo.indexOf(x.t), 1); };
        var note = function(upTo){ if(noted || !room(8) || (quizzed && budget < 45)) return;
          var x = due(['note']).filter(function(y){ return y.t.from <= upTo; })[0]; if(!x) return; take(x); noted++;
          put({ kind:'note', course:x.c.name, topic:x.t.topic, title:'AI note: ' + x.t.topic, min:8, why:x.t.why }); };
        // the day before an exam: the key points of whatever was never reached
        cs.forEach(function(c){ if(c.d === null || c.d - i !== 1 || noted) return; var o = c.blocks.filter(function(b){ return b.open; }).slice(0, 4).map(function(b){ return b.name; }); if(!o.length) return;
          noted++; put({ kind:'note', course:c.name, topic:'Key points of: ' + o.join('; '), title:'AI note: key points you have not covered', min:15, why:'Your exam is tomorrow' }); });
        // 2. a practice paper has the day to itself
        var ex = due(['exam']).filter(function(x){ return !noted && (x.c.d - i <= 4 || press(x.c, i) < .9); })[0], paper = false;   // learning comes before an early practice paper
        if(ex){ take(ex); paper = true; var m = ex.t.minutes <= budget + 15 ? ex.t.minutes : budget >= 50 ? 60 : 30, dl = ex.c.d - i;
          put({ kind:'exam', course:ex.c.name, title:'Practice exam paper', minutes:m, min:m, why:'Your exam is in ' + dl + ' day' + (dl === 1 ? '' : 's') }); }
        // 3. quizzes: something just finished, a low score, or a weak spot
        if(!paper){
          due(['retake', 'quiz']).sort(function(a, b){ return near(a.c, b.c) || (b.t.weak || b.t.kind === 'retake' ? 1 : 0) - (a.t.weak || a.t.kind === 'retake' ? 1 : 0) || a.t.from - b.t.from; }).some(function(x){
            if(quizzed >= (budget >= 90 ? 2 : 1) || !room(12)) return true;
            if(list.some(function(t){ return t.kind === 'quiz' && t.course === x.c.name; })) return false;
            take(x); quizzed++; var r = x.t.kind === 'retake';
            put({ kind:'quiz', course:x.c.name, retake:r, quiz:x.t.quiz || null, topic:x.t.topic, count:x.t.count || 10, title:(r ? 'Retake: ' : 'Quiz: ') + (x.t.topic || 'questions you missed'), min:12, why:x.t.why }); return false; });
          // in the last days before an exam, keep testing the whole course
          cs.slice().sort(near).some(function(c){ if(quizzed || !room(12)) return true; if(!on(c) || c.d === null || i < c.stop || c.d - i < 1 || i - c.mixed < 2 || (!c.done && !c.quizzes.length)) return false;
            c.mixed = i; quizzed++; put({ kind:'quiz', course:c.name, topic:'', mixed:true, count:15, title:'Mixed quiz on the whole course', min:12, why:c.d - i === 1 ? 'Your exam is tomorrow' : 'Your exam is in ' + (c.d - i) + ' days' }); return true; });
          note(i - 1);
          // 4. lessons: whichever course is furthest behind the pace it needs
          var capToday = i === 0 && inp.leftToday >= 0 ? Math.min(cap, inp.leftToday) : cap, met = {};
          for(var guard = 0; guard < 6; guard++){
            var free = Math.min(budget + 5 - used, capToday - taught), whole = Math.min(budget, cap);
            var line = cs.filter(function(c){ return c.units.length && on(c) && i < c.stop && (!met[c.name] || c.credit > 25 || press(c, i) > .3); }).map(function(c){ var p = press(c, i); return { c:c, p:p > .3 ? p : 0 }; })
              .sort(function(a, b){ return b.p - a.p || b.c.credit - a.c.credit || near(a.c, b.c); });   // an exam that is getting tight goes first
            if(!line.length || (taught && !line[0].p && line[0].c.credit <= 0)) break;
            // keep a lesson in one piece: the first in line that fits; split one only when it is longer than any day allows, or nothing else is on
            var hit = line.filter(function(x){ return x.c.units[0].left <= free && (!taught || x.p || x.c.credit > 0); })[0] || line.filter(function(x){ return x.c.units[0].left > whole || !taught; })[0];
            if(!hit) break;
            var c = hit.c, u = c.units[0], mm = Math.min(u.left, free); if(mm < u.left && u.left - mm < 10) mm = u.left - 10;   // never leave a scrap for tomorrow
            if(mm < Math.min(10, u.left)) break;
            var begun = u.begun; met[c.name] = 1; taught += mm;
            put({ kind:'lesson', course:c.name, plan:u.plan, lesson:u.id, board:u.board, title:u.title, begun:begun, rev:u.rev, min:mm,
              why:begun ? 'Carry on where you stopped' : c.d !== null ? 'Exam in ' + (c.d - i) + ' days, ' + c.units.length + ' lesson' + (c.units.length === 1 ? '' : 's') + ' to go' : 'Next in your ' + c.name + ' plan' });
            teach(c, u, mm, i, date);
          }
        }
        // 5. one AI note for a chapter finished today
        note(i);
      }
      days.push({ date:date, tasks:list, min:used, off:!open });
    }
    // how each course stands, in words the student can act on
    var courses = cs.map(function(c){
      return { name:c.name, exam:c.exam, days:c.d, past:!!c.past, done:c.done, total:c.total, missed:missed[c.name] || 0, state:!c.total ? 'noplan' : missed[c.name] ? 'behind' : c.done >= c.total ? 'done' : c.d === null ? 'nodate' : 'ok' };
    });
    var out = { days:days, courses:courses, dates:dates, suggest:0, capped:false };
    var short = function(o){ return o.courses.some(function(c){ return c.missed && c.days > 2; }); };
    if(short(out) && !inp.trial){   // would more time a day fix it? Try it instead of guessing.
      var again = function(x){ var o = {}; for(var k in inp) o[k] = inp[k]; for(k in x) o[k] = x[k]; o.trial = true; return !short(build(o)); };
      [30, 45, 60, 90, 120, 180].some(function(m){ if(m <= budget || !again({ minutes:m })) return false; out.suggest = m; return true; });
      if(!out.suggest && cap < Infinity) out.capped = again({ minutes:Math.max(budget, 120), lessonCap:0, leftToday:-1 });
    }
    return out;
  }
  var api = { build:build, ymd:ymd };
  if(typeof module === 'object' && module.exports) module.exports = api; else root.clBrainCore = api;
})(typeof window === 'object' ? window : this);

/* ---------------- Part 2: "Today's plan" on the Dashboard ----------------
   Uses the page's own storage and launchers (home.html). Nothing here writes to a lesson plan unless the student taps
   "Put these dates in my course calendars". Today's list is fixed once made, so it does not reshuffle while they work. */
if(typeof window === 'object' && document.getElementById('sb-panel')) (function(){
  'use strict';
  var core = window.clBrainCore, box = document.getElementById('sb-panel'), S = null, D = null, R = null, seq = 0, busy = false, view = { week:false, set:false, sure:false, msg:'' };
  var ICON = { cards:'🃏', lesson:'🧑‍🏫', quiz:'🧠', note:'🔖', exam:'📄', examday:'🎯' }, GO = { cards:'Review', lesson:'Start', quiz:'Start', note:'Make it', exam:'Start' };
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function sub(){ return typeof homeShellUser !== 'undefined' && homeShellUser ? homeShellUser.sub : null; }
  function day(iso){ var p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function nice(iso){ return day(iso).toLocaleDateString(undefined, { weekday:'short', day:'numeric', month:'short' }); }
  function mins(m){ return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); }
  async function json(key, dflt){ try{ var r = await window.storage.get(key, false); var v = r && JSON.parse(r.value); return v == null ? dflt : v; }catch(e){ return dflt; } }
  async function all(kind, pick){ var out = []; try{ var l = await window.storage.list(kind + ':' + sub() + ':', false);
    for(var i = 0; i < l.keys.length; i++){ var o = await json(l.keys[i], null); if(o && typeof o === 'object') out.push(pick ? pick(o) : o); } }catch(e){} return out; }

  async function read(){
    var u = sub(), courses = Object.keys(window.__courseStats || {}).filter(function(n){ return n !== 'Unsorted' && (typeof QUICK_SUBJ === 'undefined' || n !== QUICK_SUBJ); }).sort();
    var cards = await json('cards:' + u, {}), miss = await json('progress:mistakes:' + u, []);
    return { u:u, courses:courses, exams:await json('exam:' + u, {}), plans:await all('plan'), cards:cards.cards || [], mistakes:Array.isArray(miss) ? miss : [],
      quizzes:await all('quiz', function(q){ return { id:q.id, title:q.title, subject:q.subject, done:q.done, score:q.score || 0, total:q.total || 0, qType:q.qType, savedAt:q.savedAt || 0 }; }),
      summaries:await all('summary', function(q){ return { subject:q.subject, savedAt:q.savedAt || 0 }; }) };
  }
  function limits(){ try{ var L = parent !== window && parent.clLimits; if(!L) return {}; var c = L.limits().lessonSec; return c === Infinity ? {} : { lessonCap:Math.floor(c / 60), leftToday:Math.floor(L.left('lessonSec') / 60), tier:L.tier() }; }catch(e){ return {}; } }
  function input(x){ var l = limits(), o = { now:Date.now(), courses:D.courses.filter(function(n){ return S.out.indexOf(n) < 0; }), exams:D.exams, plans:D.plans, quizzes:D.quizzes, mistakes:D.mistakes, summaries:D.summaries, cards:D.cards,
      minutes:S.min, off:S.off, lessonCap:l.lessonCap || 0, leftToday:l.lessonCap ? l.leftToday : -1 }; for(var k in x) o[k] = x[k]; return o; }
  // what today's list was built from: when this changes, today is planned again (finished tasks stay)
  function sign(){ return JSON.stringify([S.min, S.off, S.out, D.courses, D.exams, D.plans.map(function(p){ return p.id + ':' + (p.lessons || []).length; }).sort()]); }
  function finished(t){
    if(t.skip) return 'skip';
    var since = t.at || 0, mine = function(l){ return l.filter(function(x){ return (x.subject || 'Unsorted') === t.course && x.savedAt >= since; }); };
    if(t.kind === 'lesson'){ var p = D.plans.filter(function(p){ return p.id === t.plan; })[0], l = p && (p.lessons || []).filter(function(l){ return l.id === t.lesson; })[0]; return !l || l.status === 'done' || (t.cov != null && t.part && (l.covered || []).length > t.cov) ? 'done' : ''; }
    if(t.kind === 'quiz') return mine(D.quizzes).some(function(q){ return q.done && q.qType !== 'paper'; }) ? 'done' : '';
    if(t.kind === 'exam') return mine(D.quizzes).some(function(q){ return q.done && q.qType === 'paper'; }) ? 'done' : '';
    if(t.kind === 'note') return mine(D.summaries).length ? 'done' : '';
    if(t.kind === 'cards'){ var e = new Date(); e.setHours(23, 59, 59, 999); var n = D.cards.filter(function(c){ return c.course === t.course && c.due <= +e; }).length; return n === 0 || n <= t.all - t.n ? 'done' : ''; }
    return '';
  }
  function stamp(t){ t.at = Date.now();
    if(t.kind === 'cards'){ var e = new Date(); e.setHours(23, 59, 59, 999); t.all = D.cards.filter(function(c){ return c.course === t.course && c.due <= +e; }).length; }
    if(t.kind === 'lesson'){ var p = D.plans.filter(function(p){ return p.id === t.plan; })[0], l = p && p.lessons.filter(function(l){ return l.id === t.lesson; })[0]; t.cov = l ? (l.covered || []).length : 0; t.part = l ? t.min < Math.max(10, +l.minutes || 30) - 2 : false; }
    return t; }
  async function save(){ try{ await window.storage.set('brain:' + D.u, JSON.stringify(S), false); parent.postMessage({ syncSoon:true }, '*'); }catch(e){} }
  function norm(o){ o = o || {}; return { v:1, min:[30, 45, 60, 90, 120, 180].indexOf(o.min) >= 0 ? o.min : 45, off:Array.isArray(o.off) ? o.off.filter(function(x){ return x >= 0 && x < 7; }) : [], out:Array.isArray(o.out) ? o.out : [], day:o.day || '', sig:o.sig || '', tasks:Array.isArray(o.tasks) ? o.tasks : [] }; }

  async function refresh(){
    if(busy){ seq++; return; }
    busy = true;
    try{ do{ var me = seq;
      if(!sub()){ box.hidden = true; continue; }   // continue, not break: courses may have loaded meanwhile (seq moved on), so look again
      var d = await read(); if(d.u !== sub()) continue;
      D = d; S = norm(await json('brain:' + d.u, null));
      if(!D.courses.length){ box.hidden = true; continue; }
      var today = core.ymd(new Date()), sig = sign(), keep = [];
      if(S.day !== today || S.sig !== sig){
        if(S.day === today) keep = S.tasks.filter(function(t){ return finished(t) && D.courses.indexOf(t.course) >= 0; });
        var spent = keep.reduce(function(a, t){ return a + (t.skip ? 0 : t.min); }, 0);
        var fresh = S.min - spent >= 10 ? core.build(input({ minutes:S.min - spent })).days[0].tasks : [];
        fresh = fresh.filter(function(t){ return !keep.some(function(k){ return k.kind === t.kind && k.course === t.course && (k.lesson || k.topic || '') === (t.lesson || t.topic || ''); }); });
        S.day = today; S.sig = sig; S.tasks = keep.concat(fresh.map(stamp)); await save();
      }
      R = core.build(input({ frozen:S.tasks.filter(function(t){ return !finished(t); }) }));
      paint();
    } while(me !== seq); }catch(e){ console.warn('study plan', e); box.hidden = true; }
    busy = false;
  }

  function line(t, i){
    var f = finished(t), what = t.title.replace(/^(Quiz|Retake|AI note): /, '$1: ');
    return '<li class="sb-t' + (f ? ' ' + f : '') + '"><span class="sb-ic" aria-hidden="true">' + (f === 'done' ? '✓' : ICON[t.kind]) + '</span><span class="sb-tx"><b>' + esc(what) + '</b><small>' + esc(t.course) + (t.min ? ' · ' + mins(t.min) : '') + (f === 'done' ? ' · Done' : f === 'skip' ? ' · Skipped today' : ' · ' + esc(t.why || '')) + '</small></span>' +
      (f || t.kind === 'examday' ? '' : '<button type="button" class="sb-go" data-sb="go" data-i="' + i + '">' + (t.begun ? 'Continue' : GO[t.kind]) + '</button><button type="button" class="sb-x" data-sb="skip" data-i="' + i + '" aria-label="Skip today: ' + esc(what) + '" title="Skip today">✕</button>') + '</li>';
  }
  function notes(){
    var h = '';
    R.courses.forEach(function(c){
      if(c.state === 'noplan') h += '<li><span><b>' + esc(c.name) + '</b> has no lessons planned yet.</span><button type="button" class="sb-lk" data-sb="plan" data-c="' + esc(c.name) + '">Plan its lessons</button></li>';
      else if(c.missed && c.days > 0) h += '<li class="warn"><span><b>' + esc(c.name) + ':</b> ' + c.missed + ' lesson' + (c.missed === 1 ? '' : 's') + ' won’t fit before your exam on ' + esc(nice(c.exam)) + (R.suggest ? ' at ' + S.min + ' min a day. ' + R.suggest + ' min a day would cover everything.' : R.capped ? ' because the Free plan has 20 minutes of lessons a day. Start with the chapters you find hardest.' : '. Start with the chapters you find hardest.') + '</span>' + (R.suggest ? '<button type="button" class="sb-lk" data-sb="more" data-m="' + R.suggest + '">Switch to ' + R.suggest + ' min</button>' : '') + '</li>';
    });
    var nd = R.courses.filter(function(c){ return c.state === 'nodate'; }).map(function(c){ return c.name; });
    if(nd.length) h += '<li><span>Add an exam date for ' + esc(nd.slice(0, 3).join(', ')) + (nd.length > 3 ? ' and ' + (nd.length - 3) + ' more' : '') + ' so practice papers can be planned.</span><button type="button" class="sb-lk" data-sb="set">Add dates</button></li>';
    return h ? '<ul class="sb-n">' + h + '</ul>' : '';
  }
  function week(){
    return '<ol class="sb-w">' + R.days.slice(1, 8).map(function(d){ return '<li><b>' + esc(nice(d.date)) + '</b><span>' + (d.tasks.length ? d.tasks.map(function(t){ return '<i class="k-' + t.kind + '">' + ICON[t.kind] + ' ' + esc(t.title) + '<em>' + esc(t.course) + '</em></i>'; }).join('') : '<u>' + (d.off ? 'Day off' : 'Nothing planned') + '</u>') + '</span></li>'; }).join('') + '</ol>';
  }
  function settings(){
    return '<form class="sb-s" id="sb-form"><label class="sb-f"><span>Study time a day</span><select id="sb-min">' + [30, 45, 60, 90, 120, 180].map(function(m){ return '<option value="' + m + '"' + (m === S.min ? ' selected' : '') + '>' + (m < 60 ? m + ' minutes' : m === 60 ? '1 hour' : m / 60 + ' hours') + '</option>'; }).join('') + '</select></label>' +
      '<fieldset class="sb-f"><legend>Days off</legend><div class="sb-d">' + [1, 2, 3, 4, 5, 6, 0].map(function(d){ return '<label><input type="checkbox" name="off" value="' + d + '"' + (S.off.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + WD[d] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset class="sb-f"><legend>Courses and exam dates</legend>' + D.courses.map(function(c, i){ return '<div class="sb-c"><label><input type="checkbox" data-in="' + i + '"' + (S.out.indexOf(c) < 0 ? ' checked' : '') + '><span>' + esc(c) + '</span></label><input type="date" data-ex="' + i + '" value="' + esc(D.exams[c] || '') + '" aria-label="Exam date for ' + esc(c) + '"></div>'; }).join('') + '</fieldset>' +
      '<div class="sb-b"><button type="submit" class="sb-go">Save</button><button type="button" class="sb-lk" data-sb="set">Cancel</button></div>' +
      '<div class="sb-cal">' + (view.sure ? '<span>This changes the dates of every lesson you have not finished, in all these courses. Done lessons stay as they are.</span><button type="button" class="sb-go" data-sb="cal2">Change the dates</button><button type="button" class="sb-lk" data-sb="cal">Cancel</button>' : '<button type="button" class="sb-lk" data-sb="cal">Put these dates in my course calendars</button>') + '</div></form>';
  }
  function paint(){
    var ts = S.tasks, open = ts.filter(function(t){ return !finished(t) && t.kind !== 'examday'; }), left = open.reduce(function(a, t){ return a + t.min; }, 0), did = ts.filter(function(t){ return finished(t) === 'done'; }).length;
    box.hidden = false;
    box.innerHTML = '<div class="db-ph sb-h"><b>Today’s plan</b><i>' + (open.length ? mins(left) + (did ? ' left' : '') : did ? 'All done' : '') + '</i><button type="button" class="sb-lk" data-sb="set" aria-expanded="' + view.set + '">Settings</button></div>' +
      (view.msg ? '<p class="sb-m" role="status">' + esc(view.msg) + '</p>' : '') + (view.set ? settings() : '') +
      (ts.length ? '<ul class="sb-l">' + ts.map(line).join('') + '</ul>' : '<p class="sb-e">' + (R.days[0].off || S.off.indexOf(new Date().getDay()) >= 0 ? 'Today is a day off. Enjoy it.' : 'Nothing to do today.') + '</p>') +
      notes() + '<button type="button" class="sb-wk" data-sb="week" aria-expanded="' + view.week + '">' + (view.week ? 'Hide the next 7 days' : 'Show the next 7 days') + '</button>' + (view.week ? week() : '');
    view.msg = '';
  }

  function send(m){ parent.postMessage(m, '*'); }
  async function go(t){
    if(t.kind === 'lesson') return send(t.board ? { nav:'whiteboard', presetSubject:t.course, openBoard:t.board, orNew:true, planId:t.plan, lessonId:t.lesson } : { nav:'whiteboard', presetSubject:t.course, newLesson:true, planId:t.plan, lessonId:t.lesson });
    if(t.kind === 'quiz' && t.retake && t.quiz) return send({ nav:'quiz', loadQuizId:t.quiz, retake:true });
    if(t.kind === 'quiz') return send({ nav:'quiz', presetSubject:t.course, presetQuick:{ subject:t.course, topic:t.topic || '', src:t.topic ? 'topic' : 'all', count:t.count || 10, exam:false, qType:'mixed', diff:'medium', file:null } });
    if(t.kind === 'exam') return send({ nav:'quiz', presetSubject:t.course, presetQuick:{ paper:true, subject:t.course, topic:'', src:'all', minutes:t.minutes || 60, diff:'medium', file:null } });
    if(t.kind === 'note') return send({ summaryPopup:true, presetSubject:t.course, presetTopic:t.topic });
    if(t.kind === 'cards'){ await shLoad(); shStartReview(t.course); var w = setInterval(function(){ if(!document.getElementById('fc-overlay')){ clearInterval(w); refresh(); } }, 700); }
  }
  async function calendars(){
    var n = 0, r = core.build(input({ frozen:S.tasks.filter(function(t){ return !finished(t); }) })), pre = 'plan:' + D.u + ':';
    for(var id in r.dates){ var p = await json(pre + id, null); if(!p) continue; var hit = 0;
      (p.lessons || []).forEach(function(l){ var d = r.dates[id][l.id]; if(d && l.status !== 'done' && l.date !== d){ l.date = d; hit++; } });
      if(hit){ p.updatedAt = Date.now(); await window.storage.set(pre + id, JSON.stringify(p), false); n += hit; } }
    view.msg = n ? n + ' lesson date' + (n === 1 ? '' : 's') + ' updated in your course calendars.' : 'Your course calendars already match this plan.';
    send({ syncSoon:true });
  }
  box.addEventListener('click', async function(e){
    var b = e.target.closest ? e.target.closest('[data-sb]') : null; if(!b || !S) return;
    var a = b.getAttribute('data-sb'), t = S.tasks[+b.getAttribute('data-i')];
    if(a === 'go' && t) return go(t);
    if(a === 'skip' && t){ t.skip = 1; await save(); return refresh(); }
    if(a === 'plan') return send({ planPopup:true, presetSubject:b.getAttribute('data-c') });
    if(a === 'more'){ S.min = +b.getAttribute('data-m'); await save(); return refresh(); }
    if(a === 'cal2'){ b.disabled = true; await calendars(); view.sure = view.set = false; return refresh(); }
    if(a === 'week') view.week = !view.week; if(a === 'set'){ view.set = !view.set; view.sure = false; } if(a === 'cal') view.sure = !view.sure;
    paint(); var f = box.querySelector('[data-sb="' + a + '"]'); if(f) f.focus();
  });
  box.addEventListener('submit', async function(e){
    e.preventDefault(); S.min = +box.querySelector('#sb-min').value; S.off = [].map.call(box.querySelectorAll('[name=off]:checked'), function(x){ return +x.value; });
    if(S.off.length === 7){ view.msg = 'Keep at least one study day.'; S.off = []; return paint(); }
    var ex = await json('exam:' + D.u, {}), ch = false; S.out = [];
    D.courses.forEach(function(c, i){ if(!box.querySelector('[data-in="' + i + '"]').checked) S.out.push(c); var v = box.querySelector('[data-ex="' + i + '"]').value; if((ex[c] || '') !== v){ ch = true; if(v) ex[c] = v; else delete ex[c]; if(typeof ccSetExam === 'function') ccSetExam(c, v || null); } });
    if(ch) await window.storage.set('exam:' + D.u, JSON.stringify(ex), false);
    view.set = false; await save(); refresh();
  });
  // Coming back from a lesson or a quiz shows this page again: look at what was finished.
  var last = 0; try{ new IntersectionObserver(function(l){ if(l[0].isIntersecting && Date.now() - last > 1500 && !view.set){ last = Date.now(); refresh(); } }).observe(document.getElementById('sb-anchor')); }catch(e){}
  window.clBrain = { refresh:function(){ if(!view.set) refresh(); } };
})();
