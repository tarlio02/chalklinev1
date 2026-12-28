/* ===== EMMA, MOVING: her own picture on a shaped 3D sheet, drawn with WebGL on one small canvas over the old portrait.
   - app/emma/talk|idle|think.webp are the same Emma in three poses with her head in exactly the same place, so poses cross-fade.
   - app/emma/rig.json holds how her skin moves for each mouth muscle (measured from a 3D face), above and below the lip line.
   - app/emma/parts.png holds her face outline (only the face moves, never the neck), softened mouth corners and her upper teeth.
   Every frame: 1. the mouth and eyelids are painted onto a small face patch; 2. the whole picture is bent in depth (head on the
   neck, hair catching up, forearm at the elbow, hand at the wrist, breathing).
   While she waits, listens, thinks or waves, short filmed movements of her (app/emma/move-*.mp4) take the picture's place.
   The lips follow the word timeline of the speech (TL.step.words) and the loudness of the voice.
   If WebGL, a file or enough speed is missing, nothing is shown here and the old portrait keeps running. ===== */
(function () {
  'use strict';
  var root = document.getElementById('chalky'); if (!root || !window.WebGLRenderingContext) return;
  try { if (sessionStorage.getItem('chalkline:emma') === 'slow') return; } catch (e) {}
  var BASE = (function () { try { if (/^https?:/.test(location.href)) return new URL('emma/', location.href).href; } catch (e) {} try { return new URL('app/emma/', parent.location.href).href; } catch (e) { return ''; } })();
  if (!BASE) return;
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), AMT = calm ? .35 : 1;
  var IW = 760, IH = 720, VX = -60, VY = -56, VW = 838, VH = 776;      // the picture, and the part of the plane the canvas shows
  var PX = 256, PY = 168, PW = 200, PH = 224;                          // the face patch
  var box, cv, gl, D, box4, T = {}, P = {}, B = {}, F = {}, ready = false, on = false, dead = false;

  /* ---------- the mouth: muscles for every sound ---------- */
  // open, part, compress, corner, elevate, protrude, purse, retract, tongue
  var N = 9, S3 = {
    rest: [0, 0, 0, 0, 0, 0, 0, 0, 0], mbp: [0, 0, .3, -.12, 0, 0, 0, 0, 0], fv: [.05, .05, .35, -.15, .3, 0, 0, 0, 0],
    aa: [.56, .12, 0, -.24, 0, 0, 0, 0, 0], ae: [.44, .14, 0, -.12, 0, 0, 0, .12, .1], ee: [.13, .3, 0, .05, 0, 0, 0, .4, .2], ih: [.22, .2, 0, -.12, 0, 0, 0, 0, .15],
    oo: [.4, 0, 0, -.3, 0, .22, .62, 0, 0], uw: [.13, 0, 0, -.3, 0, 0, 1, 0, 0], ch: [.12, .28, 0, -.2, 0, 0, .55, 0, .1], dd: [.13, .2, 0, -.1, 0, 0, 0, 0, .7],
    ll: [.26, .12, 0, -.15, 0, 0, 0, 0, 1], kk: [.24, .12, 0, -.15, 0, 0, 0, 0, .1], rr: [.2, .1, 0, -.2, 0, 0, .42, 0, .3]
  }, PULL = { mbp: 9, fv: 6, rest: 1.4, dd: .55, kk: .5, rr: .8, ll: .9 };
  // app/emma/mouth.webp holds her filmed mouth for each sound, all laid out alike; mouth.json says where every point of that layout
  // (lips, teeth, chin) sits on her face for each sound. While she talks the points slide from sound to sound and the pictures
  // are blended on top of them, so lips and jaw really move: nothing jumps and nothing is seen double.
  var J = null, NN = N, TB = S3, am = [0, 0];
  function useMouth(j) {
    J = j; NN = J.names.length; TB = {}; J.names.forEach(function (n, i) { var v = new Float32Array(NN); v[i] = 1; TB[n] = v; }); acc.fill(0); M.fill(0); M[0] = acc[0] = 1;
    var b = b64(J.grids), a = new Int16Array(b.buffer, 0, b.length >> 1), n = J.nr * J.nc; J.g = []; J.n = n;
    for (var t = 0; t <= NN; t++) { var g = new Float32Array(n * 2); for (var i = 0; i < n; i++) for (var c = 0; c < 2; c++) g[i * 2 + c] = a[t * n * 2 + c * n + i] / J.q + (t && t < NN ? J.g[t - 1][i * 2 + c] : 0); J.g.push(g); }
    J.uv = J.g.pop().map(function (v, i) { return v / J.box[2 + (i & 1)]; }); J.pos = new Float32Array(n * 2); J.ix = [];
    for (var y = 0; y < J.nr - 1; y++) for (var x = 0; x < J.nc - 1; x++) { var k = y * J.nc + x; J.ix.push(k, k + J.nc, k + 1, k + 1, k + J.nc, k + J.nc + 1); }
  }
  // is there really no voice around this moment? (the short gaps inside words do not count)
  function hushed() { var a = G('al'), p = G('player'); if (!a || !a.rms || !p || p.paused) return false; var i = Math.floor((p.currentTime || 0) * 100), R = a.rms, m = 0, n = 0; for (var k = -10; k <= 17; k++) { var v = R[i + k]; if (v != null) { n++; if (v > m) m = v; } } return n > 0 && m <= Math.max(.03, (a.thr || 0) * .8); }
  var acc = new Float32Array(16), M = new Float32Array(16), clk = { t: 0, tok: null }, lvl = 0;
  function G(n) { var w = window.__clSpeech; try { return !w ? null : n === 'al' ? w.align() : w[n]; } catch (e) { return null; } }   // shared by whiteboard.html
  // the speech clock, smoothed: some browsers move an audio element's time on only every few frames
  function clock(S, dt) {
    var t = G('TL'), p = G('player'), raw = t.now(), rate = S.src === 'audio' && p ? (p.paused ? 0 : p.playbackRate || 1) : t.rate;
    if (clk.S !== S) { clk.S = S; clk.t = raw; } clk.t += dt * rate; var e = raw - clk.t; clk.t = Math.abs(e) > .14 ? raw : clk.t + e * .18; return clk.t;
  }
  function wordAt(W, t) { var a = 0, b = W.length - 1; while (a < b) { var m = (a + b + 1) >> 1; if (W[m].t0 <= t) a = m; else b = m - 1; } return a; }
  // every sound leans on its neighbours; lips always close for m b p and touch the teeth for f v
  // her mouth is already on its way to the next sound while it leaves this one: a soft average over the moments around now
  var EASE = [.03, .11, .22, .28, .22, .11, .03], soft = new Float32Array(16);
  function lips(t, S) {
    if (!J) { moment(t + .03, S); return; }
    soft.fill(0); for (var j = 0; j < 7; j++) { moment(t + .07 + (j - 3) * .021, S); for (var i = 0; i < NN; i++) soft[i] += acc[i] * EASE[j]; } acc.set(soft);
  }
  function moment(at, S) {
    var W = S.words, i, k, j, w = .02, lo = wordAt(W, at); acc.fill(0);
    function add(n, mid, d) { var h = n === 'mbp' || n === 'fv', sg = J ? Math.max(h ? .042 : .054, d * (h ? .44 : .62)) : Math.max(h ? .036 : .046, d * (h ? .42 : .56)), x = Math.abs(at - mid) / sg; if (x > 4) return; var g = (PULL[n] || 1.3) * Math.exp(-.5 * Math.pow(x, J ? 2 : 2.4)), v = TB[n]; for (var q = 0; q < NN; q++) acc[q] += g * v[q]; w += g; }
    for (i = Math.max(0, lo - 3); i <= Math.min(W.length - 1, lo + 4); i++) {
      var d = W[i], L = d.t1 - d.t0, sg = d._lip; if (!sg) { try { sg = d._lip = G('segs')(S.clean.slice(d.c0, d.c1)); } catch (e) { sg = []; } }
      for (k = 0; k < sg.length; k++) if (S3[sg[k].v]) add(sg[k].v, d.t0 + (sg[k].a + sg[k].b) / 2 * L, (sg[k].b - sg[k].a) * L);
      j = W[i + 1]; if (!j || j.t0 - d.t1 > .09) add('rest', j ? (d.t1 + j.t0) / 2 : d.t1 + .15, j ? j.t0 - d.t1 : .3);
    }
    for (i = 0; i < NN; i++) acc[i] /= w;
    if (J) { for (k = 1, i = 0; i < NN; i++) k -= acc[i]; acc[0] += Math.max(0, k); for (w = 0, i = 0; i < NN; i++) w += acc[i] = Math.pow(acc[i], 1.3); for (i = 0; i < NN; i++) acc[i] /= w; }   // the leading sound wins clearly: closed lips close
  }
  function loud() {   // 0..1, or -1 when this browser cannot tell
    var a = G('al'), p = G('player'); if (!a || !a.rms || !p || p.paused) return -1; var i = Math.floor((p.currentTime || 0) * 100), R = a.rms, s = 0, n = 0;
    for (var k = -2; k <= 3; k++) { var v = R[i + k]; if (v != null) { s += v; n++; } } if (!n) return -1; s /= n; return s <= Math.max(.03, (a.thr || 0) * .8) ? 0 : Math.min(1, s);
  }
  var babT = 0, babS = 'rest';
  function mouthNow(now, dt, st, S) {
    var i, tl = G('TL');
    if (st !== 'speaking' || (tl && tl.paused)) { acc.fill(0); if (J) acc.set(TB.rest); }
    else if (S && S.words && S.words.length) lips(clock(S, dt), S);
    else { if (now > babT) { babT = now + 80 + Math.random() * 90; babS = ['aa', 'dd', 'ih', 'oo', 'mbp', 'ae', 'kk'][Math.floor(Math.random() * 7)]; } acc.set(TB[babS]); }
    var q = st === 'speaking' ? loud() : -1, want = q < 0 ? .8 : q; lvl += (want - lvl) * (1 - Math.exp(-dt * 26));
    if (J) {
      var said = S && S.words && S.words.length, on1 = st === 'speaking' && !(tl && tl.paused) && !(said && hushed()) ? calm ? .7 : 1 : 0, e = 1 - Math.exp(-dt * 24); am[0] += (on1 - am[0]) * e; am[1] += (am[0] - am[1]) * e;
      e = 1 - Math.exp(-dt * (said ? 60 : 15)); for (i = 0; i < NN; i++) M[i] += (acc[i] * am[1] + (i ? 0 : 1 - am[1]) - M[i]) * e; return;
    }
    acc[0] *= (.94 + .4 * lvl) * (calm ? .7 : 1); if (q >= 0 && lvl < .1) for (i = 0; i < N; i++) acc[i] *= lvl / .1;
    var k = 1 - Math.exp(-dt * 42); for (i = 0; i < N; i++) M[i] += (acc[i] - M[i]) * k;
  }

  /* ---------- how she moves ---------- */
  var sp = {}, st0 = 'idle', stAt = 0, pose = 'idle', was = null, fadeAt = -9e9, talkEnd = -9e9, thinkEnd = -9e9, pen = { x: 0, y: 0, t: -9e9 }, wi = -1, ges = [0, 0, 0, 0], gesAt = 0, hd = [0, 0, 0], hdAt = 0,
    brT = 0, brV = 0, blAt = 1500, blS = -1, glance = [0, 0], glAt = 0, hello = false, waveT = -9e9, nodT = -9e9, R = {};
  function spring(n, to, k, c, dt) { var o = sp[n] || (sp[n] = { p: to, v: 0 }), s = Math.max(1, Math.ceil(dt / .012)), h = dt / s; while (s--) { o.v += ((to - o.p) * k - o.v * c) * h; o.p += o.v * h; } return o.p; }
  function kick(n, v) { var o = sp[n]; if (o) o.v += v * AMT; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function hook() { var c = window.chalky; if (!c || c._rigHook) return; var f = c.aiLook; c.aiLook = function (x, y) { if (x != null) { pen.x = x; pen.y = y; pen.t = performance.now(); } return f.apply(this, arguments); }; c._rigHook = 1; }
  function move(now, dt, st, S) {
    var sn = Math.sin, t = now / 1000, W = S && S.words, talk = st === 'speaking', i;
    if (st !== st0) { if (st0 === 'listening' && st === 'thinking') nodT = now; if (talk) { gesAt = 0; if (!hello) { hello = true; greet = now; if (!has('wave')) waveT = now + 120; } } if (st0 === 'speaking') talkEnd = now; if (st0 === 'thinking') thinkEnd = now; st0 = st; stAt = now; wi = -1; }
    if (talk && W && W.length) {
      i = wordAt(W, clk.t);
      if (i !== wi && clk.t >= W[i].t0 - .03) {
        var n = W[i].c1 - W[i].c0, first = i === 0 || W[i - 1].br >= .6, x = first ? 1 : n > 6 ? .8 : n > 3 ? .4 : .12; wi = i;
        kick('pitch', .62 * x); kick('arm', -.75 * x); kick('wr', -.5 * x);                       // small beats on the words that matter
        if (first || Math.random() < .14 * x + .05) { brT = now + rnd(260, 620); brV = rnd(.5, 1); }
        if (first) { hdAt = 0; if (now - gesAt > -500) gesAt = 0; if (Math.random() < .55 && now > blAt - 900) blAt = now; }
      }
    }
    if (now > hdAt) { hdAt = now + rnd(1500, 3600); hd = talk ? [rnd(-.13, .1), rnd(-.03, .03), rnd(-.065, .06)] : st === 'listening' ? [rnd(-.05, .03), .02, .055] : [rnd(-.07, .07), rnd(-.02, .03), rnd(-.05, .05)]; }
    if (now > gesAt) { gesAt = now + rnd(1300, 2900); var L = [[0, 0, 0, .1], [.18, .05, .1, .45], [.2, .06, .12, .5], [-.22, 0, .04, -.32], [-.1, 0, 0, 0], [.08, 0, -.1, .2]]; ges = L[Math.floor(Math.random() * L.length)]; }
    var g = ges, wave = now > waveT && now < waveT + 1150; if (wave) g = [-.27, 0, .27 * sn((now - waveT) / 72), -.3];
    var yaw = hd[0], pit = hd[1], rol = hd[2], lean = .008 * sn(t * .9), gx = 0, gy = 0;
    if (now - pen.t < 900 && !(talk && now - pen.t > 350)) {                                       // she looks at what is being written
      var r = R.rc; if (r) { var dx = pen.x - (r.left + r.width * .45), dy = pen.y - (r.top + r.height * .3), d = Math.hypot(dx, dy) || 1; gx = dx / d; gy = dy / d; yaw = yaw * .4 + .11 * gx; pit = pit * .4 + .05 * gy; }
    } else if (!talk) { if (now > glAt) { glAt = now + (glance[0] || glance[1] ? rnd(2200, 5200) : rnd(500, 1300)); glance = glance[0] || glance[1] ? [0, 0] : [rnd(-1, 1), rnd(-.5, .3)]; } gx = glance[0]; gy = glance[1]; }
    if (st === 'thinking') { yaw = yaw * .35; rol = rol * .4 + .015 * sn(t * 1.1); pit *= .4; gx = gy = 0; }
    if (st === 'listening') lean += .012;
    if (st === 'error') rol += .02 * sn(t * 9);
    if (look.slice(-1) === '~') { yaw *= .3; pit *= .3; rol *= .3; gx = gy = 0; g = [0, 0, 0, 0]; if (look === 'wave~' && FM && FM.c.wave.i >= 0) { var wh = FM.c.wave.h, wk = FM.c.wave.i * 10; rol += .55 * (Math.atan2(wh[1], wh[0]) - Math.atan2(wh[wk + 1], wh[wk])) / AMT; } }   // the film already moves her
    var nd = now - nodT; if (nd < 620) pit += .075 * sn(nd / 620 * Math.PI * 2.5);
    yaw += .022 * sn(t * 1.13 + .4); rol += .012 * sn(t * .93 + 1); pit += .009 * sn(t * 1.7);
    R.yaw = spring('yaw', yaw * AMT, 46, 11.5, dt); R.pitch = spring('pitch', pit * AMT, 130, 17, dt); R.roll = spring('roll', rol * AMT, 42, 11, dt);
    R.lyaw = spring('ly', R.yaw, 150, 9, dt); R.lpitch = spring('lp', R.pitch, 150, 9, dt); R.lroll = spring('lr', R.roll, 130, 8, dt);
    R.arm = spring('arm', g[0] * AMT, wave ? 90 : 52, 11.5, dt); R.armf = spring('armf', g[1] * AMT, 50, 12, dt); R.wr = spring('wr', g[2] * AMT, wave ? 420 : 80, wave ? 26 : 13, dt); R.wt = spring('wt', (g[3] + .07 * sn(t * 1.9)) * AMT, 46, 11, dt);
    R.breath = .5 + .5 * sn(t * (talk ? 2.1 : 1.5)); R.lean = spring('lean', lean * AMT, 30, 9, dt);
    R.brow = spring('brow', now < brT ? brV : st === 'listening' ? .55 : st === 'thinking' ? .3 : 0, 210, 22, dt);
    R.gx = spring('gx', gx, 260, 28, dt); R.gy = spring('gy', gy, 260, 28, dt);
    if (blS < 0 && now > blAt) { blS = now; blAt = now + (Math.random() < .16 ? 260 : rnd(2100, 5600)); }
    var b = blS < 0 ? 0 : now - blS; R.blink = 0; if (blS >= 0) { if (b > 275) blS = -1; else R.blink = b < 85 ? b / 85 : b < 125 ? 1 : 1 - (b - 125) / 150; R.blink = Math.max(0, R.blink); R.blink = R.blink * R.blink * (3 - 2 * R.blink); }
    // which picture: arms down when she waits or listens, open hand when she talks, hand on chin when she thinks
    var want = talk || st === 'hint' || (st !== 'listening' && now - talkEnd < 1500 && st !== 'thinking') ? 'talk' : st === 'thinking' && now - stAt > 220 ? 'think' : st === 'thinking' || (st === 'idle' && now - thinkEnd < 1600) ? pose : 'idle';   // (from thinking straight to talking, while the voice loads)
    if (now - fadeAt > fadeMs) { pose = want; show(film(st, now), now); }
  }

  /* ---------- her filmed movements: waiting, listening, thinking, waving ---------- */
  // moves.json says where her head is in every picture of every film, so any change turns her head from one to the other while the pictures blend.
  // Without the films (a slow device, a data saver, less motion, a missing file, a phone that will not play them) her still pictures stay.
  var FM = null, look = 'idle', fadeMs = 0, greet = -9e9, STILL = { wait: 'idle', listen: 'idle', wave: 'idle', tin: 'think', think: 'think', tout: 'think' };
  function films() {
    var net = navigator.connection; if (calm || cap <= 420 || FM || (net && (net.saveData || /2g/.test(net.effectiveType || '')))) return;
    fetch(BASE + 'moves.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      P.film = program(VS_BODY, FS_FILM, ['p', 'w']); var X = 49, Y = 63, v = new Float32Array(X * Y * 7), I = [], b = j.box;
      for (var y = 0; y < Y; y++) for (var x = 0; x < X; x++) { var a = y * X + x, px = b[0] + x * b[2] / (X - 1), py = b[1] + y * (720 - b[1]) / (Y - 1), S = shape(px, py); v.set([px, y === Y - 1 ? 736 : py, S[0], S[1] * (1 - sm((px - 458) / 46) * sm((py - 185) / 45)), S[2], 0, 0], a * 7);   // (a waving hand beside her head does not turn with it)
        if (x < X - 1 && y < Y - 1) I.push(a, a + X, a + 1, a + 1, a + X, a + X + 1); }
      B.film = buf(gl.ARRAY_BUFFER, v); B.filmN = I.length; B.filmI = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)); 
      // her lips on the wave: she looks straight at the student there, so the half of her talking mouth nearest the camera is used on both sides, lit like the film
      var Q = j.clips.wave && j.clips.wave.lips;
      if (J && Q) { P.lips = program(VS_BODY.replace('v=p.xy;', 'v=w.zw;li=lt;').replace('varying vec2 v;', 'varying vec2 v;attribute vec4 lt;varying vec4 li;'), FS_LIPS, ['p', 'w', 'lt']); X = Q.nx; Y = Q.ny; v = new Float32Array(X * Y * 11); I = []; var q = new Int16Array(b64(Q.grid).buffer); Q.h = new Int16Array(b64(Q.at).buffer);
        for (y = 0; y < Y; y++) for (x = 0; x < X; x++) { a = y * X + x; var k = a * 8, ux = q[k + 2] / 20, uy = q[k + 3] / 20; v.set([q[k] / 100, q[k + 1] / 100, shape(ux, uy)[0], 1, 0, ux, uy, q[k + 4] / 1000, q[k + 5] / 1000, q[k + 6] / 1000, q[k + 7] / 1000], a * 11); if (x < X - 1 && y < Y - 1) I.push(a, a + X, a + 1, a + 1, a + X, a + X + 1); } B.lips = buf(gl.ARRAY_BUFFER, v); B.lipsN = I.length; B.lipsI = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)); }
      FM = { j: j, on: true, c: {} };
      return ['wave', 'wait', 'tin', 'think', 'tout', 'listen'].reduce(function (p, n) { return p.then(function () { return FM && !dead && reel(n, j); }); }, Promise.resolve());
    }).catch(function () {});
  }
  function reel(n, j) {
    return fetch(BASE + 'move-' + n + '.mp4').then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (f) {
      var v = document.createElement('video'), q = b64(j.clips[n].head), a = new Int16Array(q.buffer), c = { v: v, n: j.clips[n].n, h: a, t: texture(null), i: -1, up: false, bad: false };
      v.muted = v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); v.disableRemotePlayback = true; v.loop = !!j.clips[n].loop; v.preload = 'auto'; v.tabIndex = -1;
      v.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;visibility:visible';
      v.onerror = function () { c.bad = true; }; v.onloadeddata = function () { if (c.up || look === n + '~') return; run(c, function () { if (look !== n + '~') park(c); }); };   // (a short run now: some phones prepare a film's first picture only once it has played)
      v.src = URL.createObjectURL(f); box.appendChild(v); FM.c[n] = c;
    });
  }
  function run(c, then) { var p; try { p = c.v.play(); } catch (e) { return; } if (p && p.then) p.then(then || function () {}, function (e) { if (e && e.name === 'NotAllowedError' && FM) { FM.on = false; addEventListener('pointerdown', function () { if (FM) FM.on = true; }, { once: true }); } }); }   // a phone saving power plays nothing by itself: stills until the next tap
  function park(c) { c.v.pause(); if (c.v.currentTime > 0) try { c.v.currentTime = 0; } catch (e) {} }
  function has(n) { var c = FM && FM.on && (n !== 'wave' || P.lips) && FM.c[n]; return !!c && !c.bad && c.v.readyState >= 2 && !c.v.seeking; }
  function over(n) { var c = FM && FM.c[n]; return !c || c.v.ended || c.v.currentTime * FM.j.fps >= c.n - 1.3; }
  function film(st, now) {   // the picture or film for this moment
    var n, on = look.slice(-1) === '~' ? look.slice(0, -1) : ''; if (!FM || !FM.on) return pose;
    if (pose === 'talk' && on === 'wave' && st === 'idle') return over('wave') && has('wait') ? 'wait~' : look;   // (a short hello: she finishes her wave)
    if (pose === 'talk') return st === 'speaking' && (on === 'wave' ? FM.c.wave.i < FM.j.clips.wave.hand : now - greet < 700 && has('wave')) ? 'wave~' : pose;   // her first words come with a wave; her hand is still up when she carries on talking
    if (on === 'wave' && !over('wave') && st === 'idle') n = 'wave';
    else if (pose === 'think') n = st !== 'thinking' ? (on === 'tin' || on === 'think' || on === 'tout' ? 'tout' : '') : on === 'think' || (on === 'tin' && over('tin') && has('think')) ? 'think' : on === 'tin' || has('tin') ? 'tin' : 'think';   // hand to her chin, thinking, hand down again while her voice loads
    else n = st === 'listening' ? 'listen' : 'wait';
    if (n && (on === n || has(n))) return n + '~'; var c = FM.c[n];
    return (n === 'tout' && on) || (c && !c.bad && c.i >= 0 && (on || look === 'talk')) ? look : STILL[n] || pose;   // (a film being wound back is ready again in a moment)
  }
  function show(l, now) {
    if (l === look) return; var a = FM && FM.c[look.slice(0, -1)], c = FM && FM.c[l.slice(0, -1)], cut = look === 'tin~' && l === 'think~';   // (one film carries straight on in the other)
    if (cut && a) park(a); was = cut ? null : look; look = l; fadeAt = now; fadeMs = cut ? 0 : l === 'talk' ? 330 : /^(wait|wave|tout)~/.test(look) && /^(wait|wave|tin)~/.test(l) ? 220 : 460;   // (these begin and end in the same pose)
    if (c && l.slice(-1) === '~') { c.up = true; run(c); }
  }
  function head(l) {   // where her head, her hair tie and the logo on her hoodie are
    var c = l.slice(-1) === '~' && FM && FM.c[l.slice(0, -1)], i, o = []; if (!c || c.i < 0) return [1, 0, 0, 1, 0, 0].concat(FM && FM.j.still[STILL[l.slice(0, -1)] || l] || [0, 0, 0, 0]);
    for (i = 0; i < 10; i++) o.push(c.h[c.i * 10 + i] / (i < 4 ? 8000 : 20)); return o;
  }
  function carry(h, own) {   // bend one picture so that all three sit where h says
    HT = turn(h, own); HX = [h[6] - HT[0] * own[6] - HT[2] * own[7] - HT[4], h[7] - HT[1] * own[6] - HT[3] * own[7] - HT[5], own[8], own[9], h[8] - own[8], h[9] - own[9]];
  }
  function turn(to, from) {   // the move that brings a head from one place to another
    var a = from, d = a[0] * a[3] - a[1] * a[2], i = [a[3] / d, -a[1] / d, -a[2] / d, a[0] / d], x = -(i[0] * a[4] + i[2] * a[5]), y = -(i[1] * a[4] + i[3] * a[5]), t = to;
    return [t[0] * i[0] + t[2] * i[1], t[1] * i[0] + t[3] * i[1], t[0] * i[2] + t[2] * i[3], t[1] * i[2] + t[3] * i[3], t[0] * x + t[2] * y + t[4], t[1] * x + t[3] * y + t[5]];
  }
  function grab(c) {   // the film's newest picture
    var i = Math.min(c.n - 1, Math.floor(c.v.currentTime * FM.j.fps + .02)); if (i === c.i || c.v.readyState < 2 || c.v.seeking) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.v); c.i = i;
  }
  function reelBody(c, to) {
    var K = P.film, u = K.u, b = FM.j.box; canvasTo(to); gl.useProgram(K.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.uniform1i(u.pic, 0); gl.uniform4f(u.bx, b[0], b[1], b[2], b[3]); gl.uniform4f(u.sz, FM.j.w / FM.j.aw, FM.j.h / FM.j.ah, FM.j.ay / FM.j.ah, 0);
    posed(u, 0, 1); attr(0, B.film, 3, 28, 0); attr(1, B.film, 4, 28, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.filmI); gl.drawElements(gl.TRIANGLES, B.filmN, gl.UNSIGNED_SHORT, 0);
  }
  function speakOn(c, at, to) {   // her talking lips, laid over a film where its own mouth would be
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.face.f); gl.viewport(0, 0, F.face.w, F.face.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); mouth(c.t, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, cv.width, cv.height); var K = P.lips, u = K.u, W0 = HT, X0 = HX, k = c.i * 6, a = [at[k] / 4000, at[k + 1] / 4000, at[k + 2] / 4000, at[k + 3] / 4000, at[k + 4] / 20, at[k + 5] / 20]; HT = join(W0, a); HX = H0; gl.useProgram(K.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.face.t); gl.uniform1i(u.pic, 0); gl.uniform4f(u.pt, PX, PY, PW, PH);
    posed(u, 0, 1); attr(0, B.lips, 3, 44, 0); attr(1, B.lips, 4, 44, 12); attr(2, B.lips, 4, 44, 28); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.lipsI); gl.drawElements(gl.TRIANGLES, B.lipsN, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(2); HT = W0; HX = X0;
  }
  function join(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  function pauseFilms() { if (FM) for (var n in FM.c) if (!FM.c[n].v.paused) FM.c[n].v.pause(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) pauseFilms(); else if (FM && look.slice(-1) === '~' && FM.c[look.slice(0, -1)]) run(FM.c[look.slice(0, -1)]); });

  /* ---------- drawing ---------- */
  var VS_BODY = 'attribute vec3 p;attribute vec4 w;varying vec2 v;uniform vec3 hd,lg;uniform vec4 am;uniform vec4 fx;uniform vec2 gz;uniform float ao;uniform vec4 vw,ra,lo;uniform vec2 rt,tp;' +
    'float sm(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}' +
    'vec3 rot(vec3 q,vec3 c,vec3 a,float n){vec3 u=q-c;float s=sin(n),k=cos(n);return c+u*k+cross(a,u)*s+a*dot(a,u)*(1.-k);}' +
    'float ga(vec2 c,vec2 s){vec2 d=(p.xy-c)/s;return exp(-dot(d,d));}' +
    'float ey(vec2 c,float r){vec2 d=p.xy-c;float q=dot(d,d)/(r*r*.3844);return exp(-q*q);}' +
    'void main(){v=p.xy;vec3 q=p;float hw=w.x,far=w.y,fo=w.z*ao,ha=w.w*ao;vec2 lg0=(p.xy-lo.xy)/vec2(95.,70.);q.xy+=hw*(mat2(ra.xy,ra.zw)*q.xy+rt-q.xy)+hw*sm((180.-p.y)/115.)*tp+(1.-hw)*exp(-dot(lg0,lg0))*lo.zw;' +
    'q.y-=fx.y*6.5*(ga(vec2(302.,184.),vec2(34.,13.))+ga(vec2(383.,172.),vec2(34.,13.)));' +
    'float e=ey(vec2(308.,229.),24.)+ey(vec2(389.,213.),20.);q.xy+=gz*vec2(3.2,2.4)*e;' +
    'float ch=sm((p.y-330.)/120.)*(1.-sm((p.y-560.)/200.));q.y-=fx.x*2.6*ch;q.x+=fx.x*1.6*ch*clamp((p.x-380.)/180.,-1.,1.);q.z+=fx.x*4.*ch;' +
    'vec3 el=vec3(575.,640.,10.),ax=normalize(vec3(1.,.2,0.)),wa=normalize(vec3(.25,-1.,0.)),Z=vec3(0.,0.,1.);' +
    'q=rot(q,el,Z,am.x*fo);q=rot(q,el,ax,am.y*fo);vec3 wp=rot(rot(vec3(606.,528.,35.),el,Z,am.x),el,ax,am.y);q=rot(q,wp,Z,am.z*ha);q=rot(q,wp,wa,am.w*ha);' +
    'q=rot(q,vec3(370.,760.,0.),Z,fx.z);' +
    'vec3 c=vec3(345.,346.,6.);vec3 h=hd-far*(hd-lg)*vec3(1.4,1.,1.6);q=rot(q,c,vec3(1.,0.,0.),h.y*hw);q=rot(q,c,vec3(0.,1.,0.),h.x*hw);q=rot(q,c,Z,h.z*hw);' +
    'float k=2000./(2000.-q.z);vec2 s=vec2(380.,360.)+(q.xy-vec2(380.,360.))*k;vec2 n=(s-vw.xy)/vw.zw*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);}';
  var FS_BODY = 'precision highp float;varying vec2 v;uniform sampler2D pic,face;uniform vec4 pt;' +
    'void main(){vec4 a=texture2D(pic,v/vec2(760.,720.));vec2 f=(v-pt.xy)/pt.zw;vec2 e=min(f,1.-f)*pt.zw;float k=clamp(min(e.x,e.y)/4.,0.,1.);if(k>0.)a=mix(a,texture2D(face,f),k);gl_FragColor=a;}';
  // the face patch: picture (0), the inside of the mouth (1), lips and jaw (2), eyelids (3), lashes (4)
  var VS_FACE = 'attribute vec2 q;attribute vec4 r;varying vec2 p;varying vec4 x;uniform vec4 pt;void main(){p=q;x=r;gl_Position=vec4((q-pt.xy)/pt.zw*2.-1.,0.,1.);}';
  var FS_FACE = 'precision highp float;varying vec2 p;varying vec4 x;uniform sampler2D pic,parts;uniform float md,side,ew,px,talk;uniform vec4 bx;uniform vec2 ps,ms,jc;uniform vec4 tb;uniform vec3 tg;uniform vec2 cr;uniform vec2 ts;' +
    'float sm(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}' +
    'vec4 im(vec2 q){return texture2D(pic,q/vec2(760.,720.));}' +
    'vec3 mk(vec2 q){vec2 m=clamp((q-bx.xy)*1.5,vec2(.5),ms-.5);return texture2D(parts,m/ps).rgb;}' +
    'vec3 so(vec2 q){vec2 m=clamp((q-bx.xy)*1.5,vec2(.5),ms-.5);m.x+=ms.x;return texture2D(parts,m/ps).rgb;}' +
    'float ins(float a){return clamp((a-333.2)/2.5,0.,1.)*clamp((393.2-a)/2.5,0.,1.);}' +
    'float inb(vec2 q){vec2 a=step(bx.xy,q)*step(q,bx.zw);return a.x*a.y;}' +
    'void main(){' +
    'if(md<.5){vec4 c=im(p);if(talk>0.){vec2 a=p-vec2(0.,5.);float g=clamp(mk(a-jc).b*inb(a-jc)-mk(a).b*inb(a),0.,1.);c.rgb*=1.-.45*g;}gl_FragColor=c;return;}' +
    'if(md<1.5){vec3 I=vec3(.196,.055,.071);float t=tg.x,X=(p.x-tg.y)/(21.-6.*t);float top=tg.z+7.5*X*X-(p.x-tg.y)*.17+.9*exp(-X*X/.01)*(1.-t);' +
      'float m=clamp((p.y-top)/.9+.5,0.,1.)*clamp((1.12-abs(X))/.1,0.,1.);float v=clamp((p.y-top)/(7.+jc.y*.4),0.,1.);float h=(p.y-top-1.8)/1.1,h2=(X+.25)/.38;' +
      'vec3 tc=mix(vec3(.769,.361,.369),vec3(.502,.188,.212),v)+vec3(.133,.11,.11)*exp(-h*h-h2*h2);I=mix(I,tc,m);' +
      'vec2 q=(p-tb.xy+vec2(0.,.8))*3.;vec2 o=vec2(0.,ms.y);float in1=step(0.,q.x)*step(q.x,ts.x-1.)*step(q.y,ts.y-1.);vec2 a1=clamp(q,vec2(.5),ts-.5);' +
      'vec3 tt=texture2D(parts,(a1+o)/ps).rgb;float ta=texture2D(parts,(a1+o+vec2(ts.x,0.))/ps).r*in1*step(0.,q.y);' +
      'float u1=texture2D(parts,(clamp(q-vec2(0.,5.),vec2(.5),ts-.5)+o+vec2(ts.x,0.))/ps).r,u2=texture2D(parts,(clamp(q-vec2(0.,11.),vec2(.5),ts-.5)+o+vec2(ts.x,0.))/ps).r;I*=1.-.22*(u1+u2)*(1.-ta)*in1;I=mix(I,tt,ta);' +
      'I*=1.-.5*max(0.,1.-sm((x.x+1.)/5.8)-.1);float ed=sm(min(p.x-cr.x-1.5,cr.y-2.5-p.x)/9.);I*=mix(vec3(.5,.4,.42),vec3(1.),ed);gl_FragColor=vec4(I,1.);return;}' +
    'if(md<2.5){vec2 r=x.xy;vec3 m=mk(r);float s=(m.r*255.-128.)/8.;float d=s*side;vec4 c=im(r);c.rgb/=max(c.a,.01);c.rgb=mix(c.rgb,so(r),talk*inb(r));float sy=r.y-s,n=ins(r.x)*step(d,9.)*ew,dd=max(d,0.);' +
      'if(side<0.){float t=exp(-dd/1.5)*n;vec3 u=im(vec2(r.x,sy-3.2)).rgb;c.rgb=mix(c.rgb,u*vec3(.8,.72,.74),.8*t);}' +
      'else{float t=exp(-dd/2.)*n;vec3 l=(im(vec2(r.x,sy+3.6)).rgb+im(vec2(r.x-2.,sy+3.6)).rgb+im(vec2(r.x+2.,sy+3.6)).rgb)/3.;c.rgb=mix(c.rgb,l*1.02+.016,.85*t);float g=(d-1.6)/1.1;c.rgb+=vec3(.18,.133,.133)*exp(-g*g)*n*clamp(1.-abs(r.x-361.)/22.,0.,1.);}' +
      'float a=clamp((d+.25)*px*.55+.5,0.,1.)*m.g*x.z;gl_FragColor=vec4(clamp(c.rgb,0.,1.)*a,a);return;}' +
    'if(md<3.5){float v=clamp(x.x,0.,1.),h=(v-.55)/.22;vec3 lo=p.x<350.?(im(vec2(300.,254.)).rgb+im(vec2(313.,257.)).rgb)*.5:(im(vec2(385.,237.)).rgb+im(vec2(394.,235.)).rgb)*.5;vec3 c=lo*(mix(vec3(.66,.64,.68),vec3(.95),sm(v*1.25))+vec3(.1)*exp(-h*h)*sin(3.1416*x.y)-.13*clamp((v-.8)/.2,0.,1.));' +
      'float a=sm(x.x*x.z/8.)*sm(min(x.y,1.-x.y)/.13)*x.w;gl_FragColor=vec4(c*a,a);return;}' +
    'float a=clamp((1.-abs(x.x))*x.z*px*.5,0.,1.)*clamp(min(x.y+.02,1.02-x.y)/.07,0.,1.)*x.w;gl_FragColor=vec4(vec3(.086,.043,.051)*a,a);}';
  var FS_MOUTH = 'precision highp float;varying vec2 p;varying vec4 x;uniform sampler2D pic;uniform vec4 bx,oa,ob,wt;uniform vec2 sz,al,mk;uniform float am;' +
    'vec3 ti(vec2 o,vec2 u){return texture2D(pic,(o+clamp(u*sz,vec2(.5),sz-.5))/al).rgb;}' +
    'void main(){vec3 c=ti(oa.xy,x.xy)*wt.x+ti(oa.zw,x.xy)*wt.y+ti(ob.xy,x.xy)*wt.z+ti(ob.zw,x.xy)*wt.w;float a=ti(mk,(p-bx.xy)/bx.zw).r*am;gl_FragColor=vec4(c*a,a);}';
  var FS_EYES = 'precision highp float;varying vec2 p;varying vec4 x;uniform sampler2D pic;uniform vec4 bx,oa;uniform vec2 sz,al,mk;uniform float f,am;uniform vec3 gn;' +
    'vec3 ti(vec2 o,vec2 u){return texture2D(pic,(o+clamp(u*sz,vec2(.5),sz-.5))/al).rgb;}void main(){vec2 u=(p-bx.xy)/bx.zw;vec3 c=min(mix(ti(oa.xy,u),ti(oa.zw,u),f)*gn,1.);float a=ti(mk,u).r*am;gl_FragColor=vec4(c*a,a);}';
  // a filmed movement: her picture above, her outline below; the film ends a little higher than the stills, so the last bit of hoodie is stretched
  var FS_FILM = 'precision highp float;varying vec2 v;uniform sampler2D pic;uniform vec4 bx,sz;void main(){vec2 q=v;if(q.y>640.)q.y=640.+(q.y-640.)*.48;vec2 u=(q-bx.xy)/bx.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(0.);return;}' +
    'u=clamp(u,vec2(.002),vec2(.998))*sz.xy;float a=clamp((texture2D(pic,u+vec2(0.,sz.z)).g-.03)*1.07,0.,1.);gl_FragColor=vec4(texture2D(pic,u).rgb*a,a);}';
  var FS_LIPS = 'precision highp float;varying vec2 v;varying vec4 li;uniform sampler2D pic;uniform vec4 pt;void main(){vec4 c=texture2D(pic,(v-pt.xy)/pt.zw);gl_FragColor=vec4(min(c.rgb*li.rgb,c.a),c.a)*li.a;}';
  var VS_MIX = 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}', FS_MIX = 'precision highp float;varying vec2 v;uniform sampler2D pic,face;uniform float m;void main(){vec4 a=texture2D(pic,v),b=texture2D(face,v);gl_FragColor=mix(a,b,mix(m,smoothstep(.28,.72,m),abs(a.a-b.a)));}';   // where only one of the two pictures has hair or a sleeve it goes quickly, so no ghost hangs around her

  function program(vs, fs, at) {
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error('Emma shader: ' + gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); at.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('Emma link');
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u };
  }
  function buf(kind, data, use) { var b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, use || gl.STATIC_DRAW); return b; }
  function texture(im, pre) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (im) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } return t;
  }
  function target(o, w, h) { if (!o) { o = { t: texture(null), f: gl.createFramebuffer(), w: 0, h: 0 }; } if (o.w !== w || o.h !== h) { o.w = w; o.h = h; gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); } return o; }
  function attr(i, b, n, stride, off) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride || 0, off || 0); }
  var sm = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }, clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  function lerpTab(x, X, Y) { if (x <= X[0]) return Y[0]; for (var i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y[Y.length - 1]; }
  function b64(s) { s = atob(s); var a = new Uint8Array(s.length); for (var i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; }

  // the shaped sheet: depth, and how much each point belongs to the head, the hair, the forearm and the hand
  function shape(x, y) {
    var h0 = 1 - sm((y - 292 - .1 * (x - 345)) / 74), hw = h0;
    if (y > 285) { var fall = sm((y - 270) / 290) * (1 - sm((x - 205 - .12 * (y - 300)) / 55)); hw = Math.max(h0, (1 - fall) * (1 - sm((x - 190 - .05 * (y - 285)) / 50))); }
    if (y > 345) hw *= 1 - sm((x - lerpTab(y, [352, 420, 470, 530, 600], [232, 214, 170, 150, 100]) + 16) / 14);
    var fb = sm((x - 548) / 34) * (1 - sm((y - 612) / 52)), fu = x > 562 ? 1 : 0, q = sm((y - 558) / 34), fo = x < 540 ? 0 : y < 558 ? fu : fu * (1 - q) + fb * q, ha = x > 560 ? 1 - sm((y - 505) / 34) : 0;
    var r = Math.pow((x - 338) / 112, 2) + Math.pow((y - 205) / 140, 2), g = function (a, b, s, t) { return Math.exp(-(Math.pow((x - a) / s, 2) + Math.pow((y - b) / t, 2))); };
    var zh = 78 * Math.sqrt(clamp(1 - r, 0, 1)) - 14 * clamp(r - 1, 0, 1.4) + 17 * g(372, 243, 15, 20) + 6 * g(366, 285, 30, 16) + 22 * g(275, 85, 75, 60), zb = 34 * Math.sqrt(clamp(1 - Math.pow((x - 380) / 190, 2), 0, 1)), z = zh * h0 + zb * (1 - h0) + fo * (20 + 30 * ha);
    var far = clamp((x < 330 ? clamp((Math.hypot(x - 330, y - 210) - 120) / 170, 0, 1) : 0) + (y < 345 ? clamp((x - 405) / 60, 0, 1) * clamp((y - 200) / 100, 0, 1) * .8 : 0), 0, 1);
    return [z, hw, far, fo, ha];
  }
  function sheet() {
    var NX = 191, NY = 181, V = new Float32Array(NX * NY * 7), I = [], A = [], C = [], c = b64(D.cells), o = 0;
    for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
      var x = i * 4, y = j * 4, S = shape(x, y), z = S[0], hw = S[1], far = S[2], fo = S[3], ha = S[4];
      V.set([x, j === NY - 1 ? y + 16 : y, z, hw, far, fo, ha], o); o += 7;
      if (i < NX - 1 && j < NY - 1) { var n = j * (NX - 1) + i; if (c[n >> 3] >> (7 - (n & 7)) & 1) {
        var a = j * NX + i, t = (x === 560 || x === 556) && y < 554 ? C : x >= 564 && y < 660 ? A : I;   // (C: while she talks her raised arm is not joined to the sleeve beside it)
         t.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1); } }
    }
    B.sheet = buf(gl.ARRAY_BUFFER, V); B.sheetN = I.length; B.armN = A.length; B.gapN = C.length; B.sheetI = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I.concat(A, C)));
  }
  // the face grid: where every point rests, and its movement for each muscle above and below the lip line
  var gw, gh, mv, rest, pos = [], strip, lidV;
  function grid() {
    gw = D.gw; gh = D.gh; var d = b64(D.moves), n = gw * gh, K = D.scale.length, v = 0, i, k = 0, a = new Int8Array(d.length); for (i = 0; i < d.length; i++) { v = (v + d[i]) & 255; a[i] = v > 127 ? v - 256 : v; }
    mv = []; for (var m = 0; m < K; m++) for (var s = 0; s < 2; s++) { var f = new Float32Array(n * 2), z = D.scale[m] / 127; for (i = 0; i < n; i++) { f[i * 2] = a[k + i] * z; f[i * 2 + 1] = a[k + n + i] * z; } k += n * 2; mv.push(f); }
    rest = new Float32Array(n * 4); for (i = 0; i < n; i++) { var c = i % gw, r = i / gw | 0; rest.set([D.box[0] + c * 3, D.box[1] + r * 3, c && r && c < gw - 1 && r < gh - 1 ? 1 : 0, 0], i * 4); }
    var I = []; for (var y = 0; y < gh - 1; y++) for (var x = 0; x < gw - 1; x++) { var q = y * gw + x; I.push(q, q + gw, q + 1, q + 1, q + gw, q + gw + 1); }
    B.rest = buf(gl.ARRAY_BUFFER, rest); B.gridI = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)); B.gridN = I.length; pos = [new Float32Array(n * 2), new Float32Array(n * 2)]; B.pos = [buf(gl.ARRAY_BUFFER, pos[0], gl.DYNAMIC_DRAW), buf(gl.ARRAY_BUFFER, pos[1], gl.DYNAMIC_DRAW)];
    strip = new Float32Array(41 * 2 * 6); B.strip = buf(gl.ARRAY_BUFFER, strip, gl.DYNAMIC_DRAW); lidV = new Float32Array(4 * 44 * 6); B.lid = buf(gl.ARRAY_BUFFER, lidV, gl.DYNAMIC_DRAW);
    B.quad = buf(gl.ARRAY_BUFFER, new Float32Array([PX, PY, 0, 0, 0, 0, PX + PW, PY, 0, 0, 0, 0, PX, PY + PH, 0, 0, 0, 0, PX + PW, PY + PH, 0, 0, 0, 0])); B.full = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  }
  function seam(x) { var f = clamp((x - D.sx) / D.sd, 0, D.seam.length - 1.001), i = f | 0; return D.seam[i] + (D.seam[i + 1] - D.seam[i]) * (f - i); }
  function at(s, x, y, c) { var a = pos[s], u = clamp((x - D.box[0]) / 3, 0, gw - 1.001), v = clamp((y - D.box[1]) / 3, 0, gh - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = (j * gw + i) * 2 + c, w = gw * 2; return (a[k] * (1 - p) + a[k + 2] * p) * (1 - q) + (a[k + w] * (1 - p) + a[k + w + 2] * p) * q; }
  function face(pic, talking, who) {
    var Q = P.face, u = Q.u, s = F.face.w / PW, i, k, m, n = gw * gh, amt = 0; if (!J) for (i = 0; i < N; i++) amt = Math.max(amt, Math.abs(M[i])); var mo = !J && talking && amt > .012, dj = J ? [0, 0] : [D.jaw[0] * M[0], D.jaw[1] * M[0]], jc = [0, 0], ew = 0, c0 = 0, c1 = 0;
    if (mo) {
      for (var h = 0; h < 2; h++) {
        var o = pos[h]; for (i = 0; i < n; i++) { o[i * 2] = rest[i * 4]; o[i * 2 + 1] = rest[i * 4 + 1]; }
        for (m = 0; m < 8; m++) { var a = M[m]; if (Math.abs(a) < .002) continue; var f = mv[m * 2 + h]; for (i = 0; i < n * 2; i++) o[i] += f[i] * a; }
        gl.bindBuffer(gl.ARRAY_BUFFER, B.pos[h]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o);
      }
      for (i = 0; i <= 40; i++) {
        var x = 332.6 + 61.2 * i / 40, y = seam(x), ux = at(0, x, y, 0), uy = at(0, x, y, 1), lx = at(1, x, y, 0), ly = at(1, x, y, 1), g = ly - uy; if (g < 0) { uy = ly = (uy + ly) / 2; g = 0; } ew = Math.max(ew, g); if (i === 1) c0 = ux; if (i === 39) c1 = ux;
        strip.set([ux, uy - .9, -.9, 0, 0, 0, lx, ly + .9, g + .9, 0, 0, 0], i * 12);
      }
      ew = clamp(ew / 4, 0, 1); jc = [at(1, 362, 329, 0) - 362, at(1, 362, 329, 1) - 329]; gl.bindBuffer(gl.ARRAY_BUFFER, B.strip); gl.bufferSubData(gl.ARRAY_BUFFER, 0, strip);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.face.f); gl.viewport(0, 0, F.face.w, F.face.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(Q.p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.parts); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pic); gl.uniform1i(u.pic, 0); gl.uniform1i(u.parts, 1);
    gl.uniform4f(u.pt, PX, PY, PW, PH); gl.uniform4f(u.bx, D.box[0], D.box[1], D.box[2], D.box[3]); gl.uniform2f(u.ps, D.pw, D.ph); gl.uniform2f(u.ms, D.mw, D.mh); gl.uniform4f(u.tb, D.tb[0], D.tb[1], D.tb[2], D.tb[3]); gl.uniform2f(u.ts, D.tw, D.th);
    var tk = mo ? clamp(amt / .12, 0, 1) : 0, tu = J ? 0 : clamp(M[8], 0, 1), bs = seam(362) + dj[1] * .95; gl.uniform1f(u.talk, tk); gl.uniform2f(u.jc, jc[0], jc[1]); gl.uniform1f(u.px, s); gl.uniform1f(u.ew, ew); gl.uniform2f(u.cr, c0, c1); gl.uniform3f(u.tg, tu, 361 + dj[0] * .8 + 2 * tu, bs + 1.2 - (5.5 + dj[1] * .55) * tu);
    function strp(b, first, count, mode) { attr(0, b, 2, 24, 0); attr(1, b, 4, 24, 8); gl.uniform1f(u.md, mode); gl.drawArrays(gl.TRIANGLE_STRIP, first, count); }
    strp(B.quad, 0, 4, 0);
    if (mo) {
      strp(B.strip, 0, 82, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.gridI); gl.uniform1f(u.md, 2);
      [1, 0].forEach(function (z) { gl.uniform1f(u.side, z ? 1 : -1); attr(0, B.pos[z], 2); attr(1, B.rest, 4); gl.drawElements(gl.TRIANGLES, B.gridN, gl.UNSIGNED_SHORT, 0); });
    }
    if (J && talking && M[0] < .997) mouth(pic);
    if (R.blink > .02 && J && J.eyes) eyes(who);
    else if (R.blink > .02) {
      var bl = R.blink, fd = Math.min(1, bl / .3); k = 0;
      D.lids.forEach(function (L, e) { for (var pass = 0; pass < 2; pass++) for (i = 0; i < 22; i++) { var q = i / 21, x = L.x0 + (L.x1 - L.x0) * q, tp = L.t[i] - 6.5, ed = L.t[i] + Math.max(0, L.b[i] - L.t[i] - 2) * bl; if (!pass) lidV.set([x, tp, 0, q, ed + 1 - tp, fd, x, ed + 1, 1, q, ed + 1 - tp, fd], k); else { var z = e ? q : 1 - q, th = 1.6 + 3.75 * Math.pow(z, 1.3); lidV.set([x, ed - .45 * th - .5, -1, q, th / 2 + .5, fd, x, ed + .55 * th + .5, 1, q, th / 2 + .5, fd], k); } k += 12; } });
      gl.bindBuffer(gl.ARRAY_BUFFER, B.lid); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lidV); strp(B.lid, 0, 44, 3); strp(B.lid, 88, 44, 3); strp(B.lid, 44, 44, 4); strp(B.lid, 132, 44, 4);
    }
  }
  function eyes(who) {   // her filmed blink: open, half, nearly shut, shut
    var K = P.eyes, u = K.u, e = J.eyes, s = clamp(R.blink, 0, 1) * e.n, i = Math.max(0, Math.min(e.n - 2, Math.floor(s - 1))), b = e.box, g = e.gain[who] || [1, 1, 1];
    gl.useProgram(K.p); gl.bindTexture(gl.TEXTURE_2D, T.mouth); gl.uniform1i(u.pic, 0); gl.uniform4f(u.pt, PX, PY, PW, PH); gl.uniform4f(u.bx, b[0], b[1], b[2], b[3]); gl.uniform4f(u.oa, i * e.w, e.y, (i + 1) * e.w, e.y); gl.uniform2f(u.sz, e.w, e.h); gl.uniform2f(u.al, J.aw, J.ah); gl.uniform2f(u.mk, e.mask[0], e.mask[1]);
    gl.uniform1f(u.f, clamp(s - 1 - i, 0, 1)); gl.uniform1f(u.am, clamp(s, 0, 1)); gl.uniform3f(u.gn, g[0], g[1], g[2]); attr(0, B.eyes, 2, 24, 0); attr(1, B.eyes, 4, 24, 8); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function mouth(pic, all) {
    var K = P.mouth, u = K.u, i, k, o = J.pos, n = J.n * 2, id = [0, 0, 0, 0], w = [0, 0, 0, 0], fifth = 0, sum = 0; o.fill(0);
    for (k = 0; k < NN; k++) { var m = M[k]; if (m < .0005) continue; sum += m; var g = J.g[k]; for (i = 0; i < n; i++) o[i] += g[i] * m; var a = m, b = k; for (i = 0; i < 4; i++) if (a > w[i]) { var t = w[i], q = id[i]; w[i] = a; id[i] = b; a = t; b = q; } if (a > fifth) fifth = a; }
    for (i = 0; i < n; i++) o[i] = o[i] / sum + J.box[i & 1]; for (sum = 0, i = 0; i < 4; i++) sum += w[i] = Math.max(0, w[i] - fifth);
    var at = function (t) { return [t % J.cols * J.w, Math.floor(t / J.cols) * J.h]; }, A = at(id[0]).concat(at(id[1])), Z = at(id[2]).concat(at(id[3])), mk = at(NN);
    gl.useProgram(K.p); gl.bindTexture(gl.TEXTURE_2D, T.mouth); gl.uniform1i(u.pic, 0); gl.uniform4f(u.pt, PX, PY, PW, PH); gl.uniform4f(u.bx, J.box[0], J.box[1], J.box[2], J.box[3]); gl.uniform4fv(u.oa, A); gl.uniform4fv(u.ob, Z); gl.uniform4f(u.wt, w[0] / sum, w[1] / sum, w[2] / sum, w[3] / sum);
    gl.uniform2f(u.mk, mk[0], mk[1]); gl.uniform2f(u.sz, J.w, J.h); gl.uniform2f(u.al, J.aw, J.ah); gl.uniform1f(u.am, all ? 1 : sm((1 - M[0]) / .12));
    gl.bindBuffer(gl.ARRAY_BUFFER, B.mpos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o); attr(0, B.mpos, 2); attr(1, B.muv, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.mix); gl.drawElements(gl.TRIANGLES, J.ix.length, gl.UNSIGNED_SHORT, 0); gl.useProgram(P.face.p); gl.bindTexture(gl.TEXTURE_2D, pic);
  }
  var HT = [1, 0, 0, 1, 0, 0], H0 = [0, 0, 0, 0, 0, 0], HX = H0;
  function canvasTo(to) { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  function posed(u, arm, filmed) {
    gl.uniform4f(u.vw, VX, VY, VW, VH); gl.uniform4f(u.ra, HT[0], HT[1], HT[2], HT[3]); gl.uniform2f(u.rt, HT[4], HT[5]); gl.uniform2f(u.tp, HX[0], HX[1]); gl.uniform4f(u.lo, HX[2], HX[3], HX[4], HX[5]); gl.uniform1f(u.ao, arm); gl.uniform3f(u.hd, R.yaw, R.pitch, R.roll); gl.uniform3f(u.lg, R.lyaw, R.lpitch, R.lroll);
    gl.uniform4f(u.am, R.arm, R.armf, R.wr, R.wt); gl.uniform4f(u.fx, filmed ? 0 : R.breath, filmed ? 0 : R.brow, R.lean, 0); gl.uniform2f(u.gz, filmed ? 0 : R.gx, filmed ? 0 : R.gy);
  }
  function body(pic, arm, to) {
    var Q = P.body, u = Q.u; canvasTo(to); gl.useProgram(Q.p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, F.face.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pic); gl.uniform1i(u.pic, 0); gl.uniform1i(u.face, 1);
    gl.uniform4f(u.pt, PX, PY, PW, PH); posed(u, arm);
    attr(0, B.sheet, 3, 28, 0); attr(1, B.sheet, 4, 28, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.sheetI); gl.drawElements(gl.TRIANGLES, B.sheetN + B.armN + (arm ? 0 : B.gapN), gl.UNSIGNED_SHORT, 0);
  }
  function draw(now) {
    var m = was ? clamp((now - fadeAt) / fadeMs, 0, 1) : 1, c; function of(l) { return l.slice(-1) === '~' ? FM && FM.c[l.slice(0, -1)] : null; }
    if (m >= 1 && was) { c = of(was); if (c && was !== look) park(c); was = null; }
    if ((c = of(look))) grab(c); if (was && (c = of(was))) grab(c);
    function one(l, to) { var c = of(l); if (c && c.i >= 0) { reelBody(c, to); if (P.lips && l === 'wave~') speakOn(c, FM.j.clips.wave.lips.h, to); } else { var p = STILL[l.slice(0, -1)] && l.slice(-1) === '~' ? STILL[l.slice(0, -1)] : l; face(T[p], p === 'talk', p); body(T[p], p === 'talk' ? 1 : 0, to); } }
    if (!was) { HT = [1, 0, 0, 1, 0, 0]; HX = H0; one(look, null); return; }
    F.a = target(F.a, cv.width, cv.height); F.b = target(F.b, cv.width, cv.height); var h0 = head(was), h1 = head(look), k = sm(m), h = h0.map(function (v, i) { return v + (h1[i] - v) * k; }); carry(h, h0); one(was, F.a); carry(h, h1); one(look, F.b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.mix.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, F.b.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.a.t);
    gl.uniform1i(P.mix.u.pic, 0); gl.uniform1i(P.mix.u.face, 1); gl.uniform1f(P.mix.u.m, sm(m)); gl.disableVertexAttribArray(1); attr(0, B.full, 2); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND);
  }

  /* ---------- running ---------- */
  function stop(why) { dead = true; on = false; if (FM) for (var n in FM.c) { FM.c[n].v.pause(); FM.c[n].v.remove(); URL.revokeObjectURL(FM.c[n].v.src); } if (box) box.classList.remove('rig'); if (cv) cv.remove(); if (why === 'slow') try { sessionStorage.setItem('chalkline:emma', 'slow'); } catch (e) {} }
  var last = 0, rcT = 0, slow = 0, cnt = 0, cap = 760, gap = 10, tick = 0, pace = 17, tired = false;   // gap 10: a 120 Hz screen still gets 60 pictures a second
  function size(now) {
    if (now - rcT < 400 && R.rc) return; rcT = now; var r = box.getBoundingClientRect(); R.rc = r; if (!r.width) return;
    var w = Math.min(cap, Math.round(r.width * VW / IH * Math.min(3, window.devicePixelRatio || 1))), h = Math.round(w * VH / VW); if (cv.width !== w) { cv.width = w; cv.height = h; }
    var k = clamp(w / VW * 1.5, .8, 3); F.face = target(F.face, Math.round(PW * k), Math.round(PH * k));
  }
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame); hook();
    if (document.hidden || root.dataset.t !== 'emma' || root.style.display === 'none') { last = now; pauseFilms(); return; }
    var pan = on && window.__camAt && now - window.__camAt < 250;
    pace += (Math.min(60, now - tick) - pace) * .15; tick = now; tired = pan && (tired || pace > 21);   // while the board slides, a device that is falling behind draws her less often, but never stops: she may be talking
    if (now - last < (tired ? cap > 420 ? 26 : 60 : pan && cap <= 420 ? 30 : gap)) return; var raw = now - last, dt = Math.min(.05, raw / 1000); last = now;
    try {
      size(now); if (!R.rc || !R.rc.width) return; var t = G('TL'), S = t && t.step, st = root.dataset.s || 'idle'; mouthNow(now, dt, st, S); move(now, dt, st, S); draw(now);
      if (!on) { on = true; box.classList.add('rig'); }
    } catch (e) { stop(); if (window.console) console.warn('Emma falls back to her still portrait:', e && e.message); return; }
    // a device that cannot keep up gets a smaller, calmer drawing first, and today's portrait if that is not enough
    if (!pan && ++cnt > 40 && raw < 400) { slow += ((raw > 52 ? 1 : 0) - slow) * .02; if (slow > .6) { slow = 0; cnt = 0; if (cap > 420) { cap = 420; gap = 30; rcT = 0; if (FM) { FM.on = false; pauseFilms(); } } else stop('slow'); } }
  }
  function image(n) { return new Promise(function (ok, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = function () { no(Error('Emma picture ' + n)); }; i.src = BASE + n; }); }
  function start() {
    box = root.querySelector('.ckGirl'); if (!box) { setTimeout(start, 500); return; }
    Promise.all([fetch(BASE + 'rig.json').then(function (r) { if (!r.ok) throw Error('Emma data'); return r.json(); }), image('talk.webp'), image('idle.webp'), image('think.webp'), image('parts.png'),
      fetch(BASE + 'mouth.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return image('mouth.webp').then(function (i) { return [j, i]; }); }).catch(function () { return null; })]).then(function (a) {
      D = a[0]; cv = document.createElement('canvas'); cv.className = 'gr'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;pointer-events:none;left:' + (VX / IH * 100).toFixed(3) + '%;top:' + (VY / IH * 100).toFixed(3) + '%;width:' + (VW / IH * 100).toFixed(3) + '%;height:' + (VH / IH * 100).toFixed(3) + '%;transform:scale(.95);transform-origin:46% 100%';
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
      P.body = program(VS_BODY, FS_BODY, ['p', 'w']); P.face = program(VS_FACE, FS_FACE, ['q', 'r']); P.mix = program(VS_MIX, FS_MIX, ['q']);
      T.talk = texture(a[1], 1); T.idle = texture(a[2], 1); T.think = texture(a[3], 1); T.parts = texture(a[4], 0); sheet(); grid();
      if (a[5]) { useMouth(a[5][0]); J.aw = a[5][1].naturalWidth; J.ah = a[5][1].naturalHeight; T.mouth = texture(a[5][1], 0); P.mouth = program(VS_FACE, FS_MOUTH, ['q', 'r']); if (J.eyes) { P.eyes = program(VS_FACE, FS_EYES, ['q', 'r']); var b = J.eyes.box, c = b[0] + b[2], d = b[1] + b[3]; B.eyes = buf(gl.ARRAY_BUFFER, new Float32Array([b[0], b[1], 0, 0, 0, 0, c, b[1], 0, 0, 0, 0, b[0], d, 0, 0, 0, 0, c, d, 0, 0, 0, 0])); } B.muv = buf(gl.ARRAY_BUFFER, J.uv); B.mpos = buf(gl.ARRAY_BUFFER, J.pos, gl.DYNAMIC_DRAW); B.mix = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(J.ix)); } box.appendChild(cv); last = performance.now(); requestAnimationFrame(frame); films();
    }).catch(function (e) { stop(); if (window.console) console.warn(e && e.message); });
  }
  // after the lesson page has settled: she is never what a student waits for
  var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(start, { timeout: 2500 }); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  window.__emma = { state: R, muscles: M, test: function (o) { return { S3: TB, on: on, dead: dead, pose: pose, look: look, films: FM }; }, draw: function (o) { for (var k in o) if (k !== 'm' && k !== 'pose' && k !== 'from') R[k] = o[k]; if (o.m) M.set(o.m); if (o.pose) { pose = look = o.pose; was = o.from || null; fadeMs = 330; fadeAt = performance.now() - 165; } size(performance.now() + 1e6); draw(performance.now()); }, hold: function () { dead = true; } };
})();
