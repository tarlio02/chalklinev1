// Chalkline's own small question and message boxes, used instead of the browser's confirm() and alert().
// clAsk({ t:'Delete this note?', p:'This can’t be undone.', yes:'Delete', danger:true }) -> Promise<boolean>      clSay('Message') -> Promise
(function(){
  function open(o){
    return new Promise(function(done){
      var back = document.activeElement, d = document.createElement('div'); d.className = 'cp-ask';
      d.innerHTML = '<div class="cp-ask-card" role="alertdialog" aria-modal="true" aria-labelledby="cp-ask-t"><h2 id="cp-ask-t"></h2><p></p><div class="cp-ask-b"><button type="button" class="no">Cancel</button><button type="button" class="yes"></button></div></div>';
      var card = d.firstChild, p = card.querySelector('p'), no = card.querySelector('.no'), yes = card.querySelector('.yes');
      card.classList.add(o.danger ? 'is-bin' : o.kind ? 'is-' + o.kind : 'is-say');
      card.querySelector('h2').textContent = o.t; p.textContent = o.p || ''; p.hidden = !o.p; yes.textContent = o.yes || 'OK'; no.hidden = !!o.one;
      function end(v){ d.remove(); document.removeEventListener('keydown', key, true); try{ if(back && back.focus) back.focus(); }catch(e){} done(v); }
      function key(e){
        if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); end(false); }
        else if(e.key === 'Tab'){ e.preventDefault(); (document.activeElement === yes && !no.hidden ? no : yes).focus(); }
      }
      yes.onclick = function(){ if(o.danger) try{ window.clSfx('bin'); }catch(e){} end(true); }; no.onclick = function(){ end(false); };
      d.addEventListener('mousedown', function(e){ if(e.target === d) end(false); });
      document.addEventListener('keydown', key, true);
      (document.fullscreenElement || document.body).appendChild(d);
      (o.danger ? no : yes).focus();
    });
  }
  window.clAsk = open;
  window.clSay = function(text){
    var s = String(text || ''), i = s.search(/[.!?](\s|$)/);   // the first sentence is the title, the rest is the message
    if(i < 0 || i > 70) return open({ t:s.length > 70 ? 'Just so you know' : s, p:s.length > 70 ? s : '', one:true });
    return open({ t:s.slice(0, i + 1).replace(/\.$/, ''), p:s.slice(i + 1).trim(), one:true });
  };
})();

// Chalkline's small sounds, made on the spot (nothing to download): clSfx('correct' | 'wrong' | 'next' | 'prev' | 'flip' | 'pop' |
// 'win' | 'done' | 'ready' | 'bin', and for the quiz scene 'boot' | 'slide' | 'gust' | 'drip' | 'drain' | 'fill' | 'hush'). One audio engine for the whole app: a page inside the shell asks the shell to play.
// Settings has one switch for all of them ("Sound effects").
(function(){
  var KEY = 'chalkline:sfx';
  function shell(){ try{ return window.parent !== window && window.parent.clSfx && window.parent.clSfx.engine ? window.parent.clSfx : null; }catch(e){ return null; } }
  function on(){ try{ return localStorage.getItem(KEY) !== 'off'; }catch(e){ return true; } }
  var ctx = null, bus = null, noise = null, last = {};
  function ready(){
    if(ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return false;
    try{ ctx = new AC(); bus = graph(ctx); }catch(e){ ctx = null; return false; }
    return true;
  }
  function graph(c){
    var g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = .8; k.threshold.value = -14; k.ratio.value = 3; g.connect(k); k.connect(c.destination); return g;
  }
  function env(c, out, t, a, peak, d){ var g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; }
  function tone(c, out, type, f0, f1, t, a, peak, d){ var o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if(f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + d * .7); o.connect(env(c, out, t, a, peak, d)); o.start(t); o.stop(t + a + d + .05); }
  function bar(c, out, f, t, v, d){   // a wooden bar struck softly: the note, its bright overtone, and the tap of the mallet
    tone(c, out, 'sine', f, f, t, .004, .5 * v, d); tone(c, out, 'sine', f * 3.93, f * 3.93, t, .002, .13 * v, d * .22); tone(c, out, 'sine', f * 2, f * 2, t, .004, .07 * v, d * .5);
    hiss(c, out, t, .002, .05 * v, .018, 2600, 2600, .8);
  }
  function hiss(c, out, t, a, peak, d, f0, f1, q){
    if(!noise || noise.sampleRate !== c.sampleRate){ noise = c.createBuffer(1, c.sampleRate, c.sampleRate); var x = noise.getChannelData(0); for(var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    s.connect(b); b.connect(env(c, out, t, a, peak, d)); s.start(t, Math.random() * .4); s.stop(t + a + d + .03);
  }
  function paper(c, out, t, fwd, len, v){ v *= 1.7;   // a sheet turning: the swish through the air, a little crackle in it, then the sheet landing
    hiss(c, out, t, len * .55, .34 * v, len * .5, fwd ? 900 : 3400, fwd ? 3600 : 1000, .7); hiss(c, out, t + len * .1, len * .4, .13 * v, len * .5, 6200, 5200, .9);
    for(var i = 0; i < 5; i++) hiss(c, out, t + len * (.12 + .15 * i + Math.random() * .05), .001, (.1 + Math.random() * .1) * v, .012, 4200 + Math.random() * 2200, 3800, 1.4);
    tone(c, out, 'sine', 150, 90, t + len * .92, .004, .2 * v, .07); hiss(c, out, t + len * .92, .002, .16 * v, .05, 1100, 700, .8);
  }
  function at(c, out, v){ var g = c.createGain(); g.gain.value = v; g.connect(out); return g; }
  var long = null; function held(c, out, v){ return long = at(c, out, v); }   // a longer sound, which can be cut short
  var S = {
    correct:function(c, o, t){ bar(c, o, 659.25, t, .8, .3); bar(c, o, 987.77, t + .1, 1, .55); },
    wrong:function(c, o, t){ tone(c, o, 'triangle', 233, 226, t, .008, .42, .18); tone(c, o, 'triangle', 185, 174, t + .15, .008, .48, .3); },
    next:function(c, o, t, x){ paper(c, o, t, true, x.len || .3, x.v || 1); },
    prev:function(c, o, t, x){ paper(c, o, t, false, x.len || .3, x.v || 1); },
    flip:function(c, o, t){ paper(c, o, t, true, .16, .75); },
    pop:function(c, o, t, x){ var p = x.p || 1; tone(c, o, 'sine', 360 * p, 700 * p, t, .006, .75, .11); },
    bin:function(c, o, t){ hiss(c, o, t, .03, .3, .2, 2600, 500, .7); for(var i = 0; i < 6; i++) hiss(c, o, t + .02 + i * .03, .001, .2, .014, 3000 + Math.random() * 2500, 2500, 1.5); tone(c, o, 'sine', 170, 70, t + .2, .004, .34, .1); },
    ready:function(c, o, t){ bar(c, o, 659.25, t, .6, .4); bar(c, o, 880, t + .14, .75, .7); },
    done:function(c, o, t){ bar(c, o, 392, t, .75, .4); bar(c, o, 523.25, t + .14, .85, .7); },
    // the quiz scene (app/climb.js), kept well under the right and wrong notes. A boot pressed into snow: the weight, the crust giving way, a few grains
    boot:function(c, o, t, x){ var k = x.f ? 1.14 : 1, v = x.v || 1; o = at(c, o, 2.1); tone(c, o, 'sine', 118 * k, 66, t, .006, .17 * v, .07); hiss(c, o, t, .012, .34 * v, .075, 1500 * k, 850 * k, .8);
      for(var i = 0; i < 4; i++) hiss(c, o, t + .012 + i * .017 + Math.random() * .008, .001, (.12 + Math.random() * .1) * v, .014, (2300 + Math.random() * 1400) * k, 2100, 1.3); },
    // he slides back a little, then the axe bites
    slide:function(c, o, t){ o = at(c, o, 1.5); hiss(c, o, t + .06, .13, .3, .42, 2100, 560, .7); for(var i = 0; i < 7; i++) hiss(c, o, t + .1 + i * .06 + Math.random() * .03, .001, .1 + Math.random() * .08, .02, 2600 + Math.random() * 1500, 2000, 1.3);
      tone(c, o, 'sine', 128, 72, t + .6, .004, .22, .09); hiss(c, o, t + .6, .001, .3, .035, 2700, 1700, 1.2); },
    // wind over the ridge
    gust:function(c, o, t, x){ var d = x.d || 1.6; o = held(c, o, 2.1); hiss(c, o, t, d * .45, .34 * (x.v || 1), d * .8, 330, 620, .9); hiss(c, o, t + d * .12, d * .4, .1 * (x.v || 1), d * .7, 900, 1500, 1.6); },
    // a drop falls in: the plop, the little splash, two small ones after it
    drip:function(c, o, t, x){ var p = x.p || 1; o = at(c, o, 2.1); tone(c, o, 'sine', 330 * p, 760 * p, t, .004, .34, .085); hiss(c, o, t, .004, .16, .11, 1500, 620, .8); tone(c, o, 'sine', 560 * p, 1120 * p, t + .115, .003, .13, .05); tone(c, o, 'sine', 470 * p, 890 * p, t + .205, .003, .075, .05); },
    // some of it runs out underneath
    drain:function(c, o, t, x){ var d = x.d || .8, n = Math.round(d * 11); o = held(c, o, 1.7); hiss(c, o, t, d * .2, .15, d * .8, 760, 300, 1); for(var i = 0; i < n; i++){ var u = i / n, f = 430 - 210 * u + Math.random() * 50; tone(c, o, 'sine', f, f * 1.45, t + .04 + u * d * .9 + Math.random() * .025, .008, .17 * (1 - u * .55), .055); } },
    // the glass fills to the top
    fill:function(c, o, t, x){ var d = x.d || 1.8, n = Math.round(d * 9); o = held(c, o, 1.7); hiss(c, o, t, d * .75, .25, d * .3, 420, 1300, .9); for(var i = 0; i < n; i++){ var u = i / n, f = 270 + 420 * u + Math.random() * 60; tone(c, o, 'sine', f, f * 1.7, t + u * d * .95 + Math.random() * .03, .006, .1 + .07 * u, .06); } },
    // the end was tapped away: a long one stops with it
    hush:function(c, o, t){ if(!long) return; try{ long.gain.setTargetAtTime(.0001, t, .05); }catch(e){} long = null; },
    win:function(c, o, t){ [523.25, 659.25, 783.99, 1046.5].forEach(function(f, i){ bar(c, o, f, t + i * .095, .8 + i * .07, i === 3 ? 1 : .35); }); bar(c, o, 1318.5, t + .4, .4, .9); }
  };
  function play(name, x){
    if(!S[name] || !on()) return;
    var par = shell(); if(par) return par(name, x);
    if(document.hidden || !ready()) return;
    var group = name === 'prev' ? 'next' : name, now = Date.now(); if(now - (last[group] || 0) < (group === 'next' ? 260 : 70)) return; last[group] = now;
    var go = function(){ try{ S[name](ctx, bus, ctx.currentTime + .01, x || {}); }catch(e){} };
    if(ctx.state === 'running') return go();
    try{ var p = ctx.resume(); if(p && p.then) p.then(function(){ if(Date.now() - now < 400) go(); }).catch(function(){}); }catch(e){}   // not allowed to play yet: stay silent rather than play late
  }
  play.engine = true;
  play.on = function(v){ if(v === undefined) return on(); try{ localStorage.setItem(KEY, v ? 'on' : 'off'); }catch(e){} };
  play.unlock = function(){ if(!on()) return; if(ready() && ctx.state !== 'running') try{ ctx.resume(); }catch(e){} };
  play.draw = function(name, c, out, t, x){ S[name](c, out, t, x || {}); }; play.graph = graph; play.names = Object.keys(S);   // used to render the sounds to a file
  window.clSfx = play;
  // browsers only allow sound after a tap: the first tap on any page gets the engine ready
  function first(){ (shell() || play).unlock(); }
  ['pointerup', 'touchend', 'keydown'].forEach(function(e){ addEventListener(e, first, { capture:true, passive:true }); });
})();
