/* THE QUIZ SCENE: the moving picture above a quiz (app/quiz.html). The student picks one of two in Settings, "Quiz scene":
     summit  a lone climber on a snowy ridge at night. Every right answer is one stage higher and one lantern lit, and the sky warms towards sunrise
     core    a glass sphere that fills with light. Every right answer adds a drop
   Both follow the same rule: a right answer goes one step up, a wrong one goes one step back (never below the start), and the end is reached
   when at least half the answers were right; if not, a calm invitation to go again. Medals are drawn here too.
     var c = ClClimb(box, { scene:'summit' });  c.begin(15, [1, 0, 1]);  c.answer(true);  c.finale({ pass:true, medal:'gold' }).then(...);  c.scene('core')
   The mountain is four small pictures (app/quiz/peak-*.webp, 110 KB together, fetched only for that scene); everything else is drawn in code on one
   canvas. It draws 60 times a second only while something is happening, rests at a gentle pace in between, and stops when it is off screen, in the
   background, or when the device asks for less motion. Soft sounds (app/pop.js) go with it, each tied to the movement it belongs to: boots in the snow,
   the drop landing in the water. The Sound effects switch in Settings turns them off with all the others. */
(function(){
'use strict';
var TAU = Math.PI * 2, HERE = (document.currentScript && document.currentScript.src || 'app/climb.js').replace(/climb\.js.*$/, '');
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function lerp(a, b, t){ return a + (b - a) * t; }
function seg(t, a, b){ return clamp((t - a) / (b - a), 0, 1); }
function io(t){ return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function soft(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function out(t){ return 1 - Math.pow(1 - t, 3); }
function back(t){ var c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function near(dt, k){ return 1 - Math.exp(-dt * k); }           // how much of the way to go this frame, the same at any frame rate
function rnd(seed){ var s = seed; return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function hex(h){ return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mixc(a, b, t){ return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function rgb(a, k){ return (k == null ? 'rgb(' : 'rgba(') + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + (k == null ? '' : ',' + k) + ')'; }
function lin(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); for(var i = 0; i < a.length; i += 2) g.addColorStop(a[i], a[i + 1]); return g; }
function rad(c, x, y, r0, r1, a, x2, y2){ var g = c.createRadialGradient(x2 == null ? x : x2, y2 == null ? y : y2, r0, x, y, r1); for(var i = 0; i < a.length; i += 2) g.addColorStop(a[i], a[i + 1]); return g; }
function ell(c, x, y, rx, ry, f, rot){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); if(f){ c.fillStyle = f; c.fill(); } }
function star5(c, r, k){ c.beginPath(); for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * (k || .47) : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }
// a soft round light, drawn once per colour and reused
var GLOW = {};
function glow(c, x, y, r, col, a){
  var g = GLOW[col]; if(!g){ g = GLOW[col] = document.createElement('canvas'); g.width = g.height = 128; var q = g.getContext('2d'); q.fillStyle = rad(q, 64, 64, 0, 64, [0, 'rgba(' + col + ',1)', .18, 'rgba(' + col + ',.55)', .45, 'rgba(' + col + ',.17)', .75, 'rgba(' + col + ',.035)', 1, 'rgba(' + col + ',0)']); q.fillRect(0, 0, 128, 128); }
  if(a <= .003 || r <= 0) return; var o = c.globalAlpha; c.globalAlpha = o * Math.min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
}

/* ---------------- the medal ---------------- */
var METAL = {
  gold:  { a:'#FFF3B8', b:'#FFD24A', c:'#F0A81C', d:'#B86F08', e:'#8A4E05', glow:'255,205,80' },
  silver:{ a:'#FFFFFF', b:'#DDE6F3', c:'#A9B8CF', d:'#6E7F9C', e:'#4C5B77', glow:'205,222,250' },
  bronze:{ a:'#FFE0C2', b:'#EFA76C', c:'#CC7638', d:'#8C4517', e:'#5F2D0D', glow:'245,170,110' }
};
// turn: 0 faces you, half a turn shows its back. shine: 0..1 sweeps a gleam across it.
function medal(c, x, y, r, kind, turn, shine, ribbon){
  var m = METAL[kind] || METAL.gold, k = Math.cos(turn || 0), w = Math.max(.05, Math.abs(k)), side = Math.sin(turn || 0) * r * .16, i;
  c.save(); c.translate(x, y);
  if(ribbon !== false){
    [[-1, '#1D4ED8', '#3B82F6'], [1, '#2563EB', '#60A5FA']].forEach(function(q){
      var s = q[0]; c.save();
      c.beginPath(); c.moveTo(s * r * .04 - r * .2, -r * .98); c.lineTo(s * r * .04 + r * .2, -r * .98); c.lineTo(s * r * .66 + r * .24, -r * 2.05); c.lineTo(s * r * .66 - r * .24, -r * 2.05); c.closePath();
      c.fillStyle = lin(c, 0, -r * 2.05, 0, -r, [0, q[2], 1, q[1]]); c.fill(); c.clip();
      c.beginPath(); c.moveTo(s * r * .04, -r * .9); c.lineTo(s * r * .66, -r * 2.1); c.lineWidth = r * .13; c.strokeStyle = '#FFD45E'; c.stroke(); c.restore();
    });
    c.lineWidth = r * .1; c.strokeStyle = m.d; c.beginPath(); c.arc(0, -r * 1.05, r * .17, 0, TAU); c.stroke(); c.lineWidth = r * .045; c.strokeStyle = m.b; c.stroke();
  }
  // the edge, seen while it turns
  if(Math.abs(side) > .4){ c.fillStyle = lin(c, 0, -r, 0, r, [0, m.c, .5, m.e, 1, m.d]); c.beginPath(); c.ellipse(side, 0, w * r, r, 0, 0, TAU); c.ellipse(0, 0, w * r, r, 0, 0, TAU); c.fill(); c.fillRect(Math.min(0, side), -r * .98, Math.abs(side), r * 1.96); }
  c.scale(w * (k < 0 ? -1 : 1), 1);
  c.beginPath(); for(i = 0; i <= 72; i++){ var a = i / 72 * TAU, q = r * (1 + .028 * Math.cos(a * 18)); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath();
  c.fillStyle = lin(c, -r * .7, -r, r * .7, r, [0, m.a, .35, m.b, .62, m.c, 1, m.d]); c.fill();
  c.beginPath(); c.arc(0, 0, r * .82, 0, TAU); c.fillStyle = lin(c, -r * .6, -r * .7, r * .6, r * .7, [0, m.d, .5, m.c, 1, m.a]); c.fill();
  c.beginPath(); c.arc(0, 0, r * .76, 0, TAU); c.fillStyle = rad(c, 0, 0, 0, r * .95, [0, m.b, .7, m.c, 1, m.d], -r * .25, -r * .35); c.fill();
  if(k > 0){
    c.save(); c.translate(0, r * .03); star5(c, r * .5); c.fillStyle = m.d; c.fill(); c.translate(-r * .02, -r * .045); star5(c, r * .5); c.fillStyle = lin(c, -r * .4, -r * .5, r * .4, r * .5, [0, '#fff', .3, m.a, 1, m.b]); c.fill();
    c.globalAlpha = .5; c.beginPath(); for(i = 0; i < 5; i++){ var b = -Math.PI / 2 + i * TAU / 5; c.moveTo(0, 0); c.lineTo(Math.cos(b) * r * .5, Math.sin(b) * r * .5); c.lineTo(Math.cos(b + TAU / 10) * r * .235, Math.sin(b + TAU / 10) * r * .235); } c.fillStyle = m.c; c.fill(); c.restore();
  } else { c.strokeStyle = m.d; c.lineWidth = r * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * .3, 0); c.lineTo(-r * .06, r * .24); c.lineTo(r * .34, -r * .24); c.stroke(); }
  if(shine > 0 && shine < 1){ c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); var p = lerp(-1.9, 1.9, shine) * r; c.transform(1, 0, -.45, 1, 0, 0); c.fillStyle = lin(c, p - r * .38, 0, p + r * .38, 0, [0, 'rgba(255,255,255,0)', .5, 'rgba(255,255,255,.85)', 1, 'rgba(255,255,255,0)']); c.fillRect(p - r * .4, -r * 1.2, r * .8, r * 2.4); c.restore(); }
  c.beginPath(); c.ellipse(-r * .38, -r * .56, r * .26, r * .11, -.65, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  c.restore();
}

/* ---------------- the pictures of the mountain ---------------- */
var PIC = { got:null, wait:[] };
function pics(cb){
  if(PIC.got){ cb && cb(); return; } if(cb) PIC.wait.push(cb); if(PIC.busy) return; PIC.busy = true;
  var all = ['night', 'dawn', 'far', 'cloud'], o = {}, left = all.length, bad = false;
  all.forEach(function(k){ var i = new Image(), end = function(ok){ if(!ok) bad = true; if(--left) return; PIC.busy = false; if(bad) return; PIC.got = o; PIC.wait.splice(0).forEach(function(f){ f(); }); };
    i.onload = function(){ o[k] = i; end(true); }; i.onerror = function(){ end(false); }; i.decoding = 'async'; i.src = HERE + 'quiz/peak-' + k + '.webp'; });
}

/* ---------------- SUMMIT ----------------
   One world, 1200 wide. The ridge below is where the mountain meets the sky in the pictures: x, y, x, y ... from base camp to the top. */
var RIDGE = [96, 489, 105, 479.2, 114, 469.5, 123, 458.2, 132, 449.2, 141, 445.5, 150, 438.8, 159, 434.2, 168, 430.5, 177, 423, 186, 414.8, 195, 407.2, 204, 402.8, 213, 399, 222, 396.8, 231, 392.2, 240, 390.8, 249, 387, 258, 384.8, 267, 384, 276, 380.2, 285, 377.2, 294, 372.8, 303, 372.8, 312, 368.2, 321, 365.2, 330, 364.5, 339, 361.5, 348, 358.5, 357, 354, 366, 351, 375, 349.5, 384, 347.2, 393, 345, 402, 342, 411, 338.2, 420, 333.8, 429, 328.5, 438, 321, 447, 312, 456, 308.2, 465, 304.5, 474, 300.8, 483, 294.8, 492, 293.2, 501, 290.2, 510, 288, 519, 285, 528, 282, 537, 279.8, 546, 276.8, 555, 273, 564, 269.2, 573, 262.5, 582, 255.8, 591, 249.8, 600, 245.2, 609, 237, 618, 236.6, 627, 236.2, 636, 232.5, 645, 227.2, 654, 218.2, 663, 205.5, 672, 190.5, 681, 181.5, 690, 165.8, 699, 147.8, 708, 135, 711, 128.2];
var PX = [], PY = [], PL = [0], LEN = 0;
(function(){ for(var i = 0; i < RIDGE.length; i += 2){ PX.push(RIDGE[i]); PY.push(RIDGE[i + 1]); } for(i = 1; i < PX.length; i++) PL.push(LEN = PL[i - 1] + Math.hypot(PX[i] - PX[i - 1], PY[i] - PY[i - 1])); })();
function onRidge(s){   // the point a given distance along the ridge
  if(s <= 0) return [PX[0] + s * .8, PY[0] - s * .22]; if(s >= LEN) return [PX[PX.length - 1] + (s - LEN) * .5, PY[PY.length - 1] + (s - LEN) * .5];
  var a = 0, b = PL.length - 1, m; while(b - a > 1){ m = (a + b) >> 1; if(PL[m] <= s) a = m; else b = m; } var u = (s - PL[a]) / (PL[b] - PL[a]); return [lerp(PX[a], PX[b], u), lerp(PY[a], PY[b], u)];
}
var SKY = [['#040819', '#0B1746', '#1D3478', '#3A57A0'], ['#0E1A4C', '#2C3F88', '#746FB0', '#D39AA6'], ['#2F62B4', '#86ACDD', '#F6CBA6', '#FFE0A8']].map(function(r){ return r.map(hex); });
var CLOUDC = ['#5570BC', '#C99FC4', '#FFDCC4'].map(hex), FARC = ['#2B4694', '#8C78B4', '#E8A7A0'].map(hex);
function tri(r, d){ return d < .5 ? mixc(r[0], r[1], d * 2) : mixc(r[1], r[2], d * 2 - 1); }

function Summit(E){
  var c = E.c, cam = { x:0, y:0, z:1, ax:0, ay:0 }, mist = 0, d = 0, slip = 0, tin = {}, foot = 0, footT = -1, flakes = [], r = rnd(5), i, starTile = null, starKey = '';
  for(i = 0; i < 34; i++) flakes.push([r(), r(), .5 + r() * 1.1, .5 + r()]);
  function stage(){ return E.pos / (E.n + 1); }
  function here(){ return onRidge(stage() * LEN); }
  function X(wx){ return (wx - cam.x) * cam.z + cam.ax; }
  function Y(wy){ return (wy - cam.y) * cam.z + cam.ay; }
  function aim(){   // where the camera wants to be
    var W = E.W, H = E.H, tall = H > W * 1.15, top = E.top, p = here(), z = tall ? clamp(W / 235, 1.1, 1.75) : clamp(Math.min((H - top) / 150, W / 300), .9, 1.7), u = E.act && E.act.k === 'rise' ? soft(seg(E.act.t / E.act.d, .35, 1)) : E.mode === 'land' ? 1 : 0;
    var o = { x:p[0], y:p[1], z:z, ax:W * (tall ? .4 : .37), ay:tall ? H * .6 : top + (H - top) * .7 };
    if(E.mode === 'retry'){ o.x = PX[0] - 14; o.y = PY[0]; o.z = z * 1.12; o.ax = W * (tall ? .5 : W > 520 ? .5 : .52); o.ay = H * (tall ? .66 : .78); }
    if(u){ var e = PX.length - 1, q = { x:PX[e], y:PY[e], z:tall ? clamp(W / 330, .8, 1.2) : clamp(Math.min(H / 300, W / 460), .74, 1.15), ax:W * (tall ? .5 : W > 520 ? .64 : .67), ay:H * (tall ? .56 : .42) }; for(var k in q) o[k] = lerp(o[k], q[k], u); }
    return o;
  }
  function light(){ return E.mode === 'land' ? 1 : E.mode === 'retry' ? .04 : E.act && E.act.k === 'rise' ? lerp(stage() * .74, 1, soft(E.act.t / E.act.d)) : stage() * .74; }
  function snap(){ if(!E.W) return; var o = aim(); for(var k in o) cam[k] = o[k]; mist = sea(); d = light(); }
  function sea(){ return cam.y + (E.H - cam.ay) / cam.z * (E.mode === 'land' ? .66 : E.mode === 'retry' ? .62 : .8); }   // how high the clouds stand: they follow him up

  /* -------- tinted copies, made again only when the light has changed -------- */
  function tint(name, col){
    var k = Math.round(d * 24), t = tin[name]; if(t && t.k === k) return t.c; var im = PIC.got[name]; if(!t) t = tin[name] = { c:document.createElement('canvas') };
    var w = t.c.width = im.naturalWidth, h = t.c.height = im.naturalHeight, q = t.c.getContext('2d'); t.k = k; q.drawImage(im, 0, 0);
    if(name === 'far'){ q.globalCompositeOperation = 'source-atop'; q.fillStyle = rgb(col, clamp(d * 1.25, 0, .8)); q.fillRect(0, 0, w, h); }
    else { q.globalCompositeOperation = 'multiply'; q.fillStyle = lin(q, 0, 0, 0, h, [0, rgb(mixc(col, [255, 255, 255], .3)), .5, rgb(col), 1, rgb(mixc(col, d > .4 ? [150, 112, 168] : [26, 42, 104], .55))]); q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'screen'; q.fillStyle = rgb(mixc([0, 0, 0], tri([[30, 48, 120], [118, 84, 150], [170, 128, 150]], d), .62)); q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); }
    return t.c;
  }
  function band(y, h, off, a){   // a strip of cloud right across, wrapping round
    if(!PIC.got){ c.globalAlpha = a; c.fillStyle = lin(c, 0, y, 0, y + h, [0, rgb(tri(CLOUDC, d), 0), .5, rgb(tri(CLOUDC, d), .8), 1, rgb(tri(CLOUDC, d))]); c.fillRect(0, y, E.W, E.H - y); c.globalAlpha = 1; return; }
    var t = tint('cloud', tri(CLOUDC, d)), w = Math.round(h * t.width / t.height * E.D) / E.D, x = -Math.round((((off % w) + w) % w) * E.D) / E.D; c.globalAlpha = a; for(; x < E.W; x += w) c.drawImage(t, x, y, w, h); c.globalAlpha = 1;
    if(y + h * .8 < E.H){ c.fillStyle = rgb(mixc(tri(CLOUDC, d), d > .4 ? [150, 112, 168] : [26, 42, 104], .4), a); c.fillRect(0, y + h * .72, E.W, E.H); }
  }
  function sky(){
    var W = E.W, H = E.H, s = [0, 1, 2, 3].map(function(k){ return rgb(d < .5 ? mixc(SKY[0][k], SKY[1][k], d * 2) : mixc(SKY[1][k], SKY[2][k], d * 2 - 1)); });
    c.fillStyle = lin(c, 0, 0, 0, H * .92, [0, s[0], .38, s[1], .74, s[2], 1, s[3]]); c.fillRect(0, 0, W, H);
    var a = clamp(1 - d * 1.7, 0, 1); if(a > 0){
      var key = W + 'x' + H; if(key !== starKey){ starKey = key; starTile = document.createElement('canvas'); starTile.width = Math.ceil(W * E.D); starTile.height = Math.ceil(H * E.D); var q = starTile.getContext('2d'), m = rnd(7); q.scale(E.D, E.D); q.fillStyle = '#fff'; for(var i = 0; i < W * H / 900; i++){ var y = Math.pow(m(), 1.35) * H, b = m(); q.globalAlpha = (.25 + .7 * b * b) * (1 - y / H * .6); ell(q, m() * W, y, .35 + b * b * .75, .35 + b * b * .75, '#fff'); } }
      c.globalAlpha = a; c.drawImage(starTile, 0, 0, W, H); var m2 = rnd(23); for(i = 0; i < 9; i++){ var tx = m2() * W, ty = m2() * H * .6, tw = .5 + .5 * Math.sin(E.T * (1 + m2()) + i * 2); glow(c, tx, ty, 5, '255,255,255', a * tw * .9); } c.globalAlpha = 1;
    }
    // the sun: first only a warmth behind the ranges, then the real thing beside the top
    var sx = lerp(W * .9, X(PX[PX.length - 1] + 118), soft(seg(d, .6, 1))), sy = d > .74 ? lerp(H * .8, Y(PY[PY.length - 1] + 74), soft(seg(d, .74, 1))) : H * .8, R = Math.max(W, H); c.globalCompositeOperation = 'lighter';
    glow(c, sx, lerp(H * .9, sy, seg(d, .3, .8)), R * lerp(.5, .85, d), '255,168,110', clamp((d - .12) * .7, 0, .4) * (d > .74 ? 1 - .45 * seg(d, .74, 1) : 1)); if(d > .74){ var q2 = seg(d, .74, 1); glow(c, sx, sy, 120 * cam.z, '255,206,140', q2 * .36); glow(c, sx, sy, 46 * cam.z, '255,240,205', q2 * .8); }
    c.globalCompositeOperation = 'source-over'; if(d > .78) ell(c, sx, sy, 15 * cam.z, 15 * cam.z, 'rgba(255,253,242,' + seg(d, .78, .95) + ')');
    return [sx, sy];
  }
  function mountains(){
    var W = E.W, H = E.H, z = cam.z, g = stage();
    if(!PIC.got){   // still on their way: a plain mountain, the same shape
      c.beginPath(); c.moveTo(X(-60), H + 9); c.lineTo(X(20), Y(545)); for(var i = 0; i < PX.length; i++) c.lineTo(X(PX[i]), Y(PY[i])); [[760, 212], [835, 280], [888, 274], [960, 318], [1035, 350], [1110, 452], [1200, 570], [1280, 640]].forEach(function(p){ c.lineTo(X(p[0]), Y(p[1])); }); c.lineTo(X(1280), H + 9); c.closePath();
      c.fillStyle = lin(c, 0, Y(130), 0, Y(620), [0, rgb(tri([[140, 170, 230], [150, 140, 190], [250, 224, 205]], d)), .5, rgb(tri([[46, 68, 138], [92, 88, 148], [150, 128, 170]], d)), 1, rgb(tri([[20, 34, 86], [96, 86, 146], [186, 146, 182]], d))]); c.fill(); return;
    }
    var f = tint('far', tri(FARC, d)), fw = Math.max(W * 1.15, 520), fh = fw * f.height / f.width, fy = lerp(H * .46, H * .62, g) - (E.mode === 'land' ? H * .06 : 0), fx = -(cam.x - 100) * .12 * z;
    c.globalAlpha = .6; c.drawImage(f, fx - fw * .52, fy - fh * .02, fw, fh); c.drawImage(f, fx + fw * .62, fy, fw, fh); c.globalAlpha = .95; c.drawImage(f, fx + fw * .06, fy + fh * .1, fw, fh); c.globalAlpha = 1;
    band(fy + fh * .62, Math.max(70, H * .4), cam.x * .3 * z + E.T * 2, .7);
    var m = soft(seg(d, .16, .92)), x = X(0), y = Y(120), w = 1200 * z, h = 559.5 * z; if(m < .995) c.drawImage(PIC.got.night, x, y, w, h); if(m > .005){ c.globalAlpha = m; c.drawImage(PIC.got.dawn, x, y, w, h); c.globalAlpha = 1; }
  }
  // the way up: a stake for every stage, its lantern lit once he has been there
  function lanterns(){
    var z = cam.z, gap = LEN / (E.n + 1), at = E.pos * gap, i, p, a, k = Math.min(1, gap / 26), s0 = Math.max(0, at - 640 / z);
    if(at > 1){ c.beginPath(); for(var s = s0; ; s += 6){ if(s > at) s = at; p = onRidge(s); c[s === s0 ? 'moveTo' : 'lineTo'](X(p[0]), Y(p[1]) - .6 * z); if(s === at) break; } c.lineJoin = c.lineCap = 'round'; c.strokeStyle = 'rgba(255,186,96,.16)'; c.lineWidth = 7 * z; c.stroke(); c.strokeStyle = 'rgba(255,214,146,.72)'; c.lineWidth = 1.15 * z; c.stroke(); }
    for(i = 1; i <= E.n; i++){
      p = onRidge(i * gap); var x = X(p[0]), y = Y(p[1]); if(x < -40 || x > E.W + 40) continue;
      a = clamp((E.pos - i) * 4 + 1, 0, 1); if(slip && E.act && i === E.act.from) a *= Math.sin(E.T * 60) > 0 ? 1 : .25;
      c.strokeStyle = a > .5 ? '#5B4A3E' : 'rgba(18,28,66,.8)'; c.lineWidth = 1.1 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 1.5 * z); c.lineTo(x, y - 7.5 * k * z); c.stroke(); var ly = y - 9.5 * k * z;
      if(a > .02){ glow(c, x, ly, 25 * k * z, '255,178,84', a * (.78 + .1 * Math.sin(E.T * 2.3 + i * 1.9))); ell(c, x, ly, 1.9 * k * z, 2.5 * k * z, 'rgba(255,238,200,' + a + ')'); }
      if(a < .98) ell(c, x, ly, 1.5 * k * z, 2 * k * z, 'rgba(196,212,250,' + (1 - a) * .55 + ')');
    }
  }
  function flag(){   // the pennant at the very top
    var e = PX.length - 1, x = X(PX[e]) + 7 * cam.z, y = Y(PY[e]) + 5 * cam.z, z = cam.z, u = E.mode === 'land' ? out(seg(E.wt, .1, .7)) : 0, i; if(x > E.W + 60 || x < -60 || !u) return;
    c.strokeStyle = '#EEF3FF'; c.lineWidth = 1.2 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 40 * u * z); c.stroke();
    c.beginPath(); c.moveTo(x, y - 40 * u * z); for(i = 0; i <= 10; i++) c.lineTo(x + i * 2.7 * u * z, y + (-40 * u + Math.sin(E.T * 6.4 - i * .62) * i * .22 + i * .32) * z); for(i = 10; i >= 0; i--) c.lineTo(x + i * 2.7 * u * z, y + (-26.5 * u + Math.sin(E.T * 6.4 - i * .62) * i * .22 - i * .34) * z); c.closePath(); c.fillStyle = lin(c, x, 0, x + 27 * z, 0, [0, '#1D4ED8', .5, '#3B82F6', 1, '#2563EB']); c.fill();
  }
  /* -------- the climber. Everything is placed in the world, so his boots stay where he put them -------- */
  function bone(x0, y0, x1, y1, a, b, bend){ var dx = x1 - x0, dy = y1 - y0, D = Math.min(Math.hypot(dx, dy) || .01, a + b - .02), t = Math.atan2(dy, dx), q = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)) * bend; return [x0 + Math.cos(t + q) * a, y0 + Math.sin(t + q) * a, x0 + Math.cos(t) * D, y0 + Math.sin(t) * D]; }
  function line(w, col, p){ c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
  function strides(){ return Math.max(1, Math.round(LEN / (E.n + 1) / 13)); }   // how often he puts the same boot down between two lanterns
  function climber(){
    var gap = LEN / (E.n + 1), cyc = strides(), st = gap / cyc, ph = ((E.pos * cyc) % 1 + 1) % 1, s = E.pos * gap, B, q = st / 4, feet = [], i, f, rel, up, p, L = clamp(d * 1.15, 0, 1), sit = E.mode === 'retry', win = E.mode === 'land' ? soft(seg(E.wt, .15, .7)) : 0;
    if(E.mode === 'land') s = LEN - 1; B = onRidge(s); if(sit) B = [PX[0] + 5, PY[0]];
    for(i = 0; i < 2; i++){ f = (ph + i * .5) % 1; if(f < .5){ rel = lerp(q, -q, f * 2); up = 0; } else { rel = lerp(-q, q, io(f * 2 - 1)); up = Math.sin((f * 2 - 1) * Math.PI) * 3.4; } p = onRidge(s + rel * (slip ? 1 - slip : 1) - slip * (8 + i * 3.4)); feet.push([p[0], p[1] - up]); }
    var ahead = onRidge(s + 9), behind = onRidge(s - 9), steep = clamp((behind[1] - ahead[1]) / Math.max(4, ahead[0] - behind[0]), 0, 2.4), moving = !!E.act && /up|rise/.test(E.act.k), br = Math.sin(E.T * 1.9) * .25;
    var hip = [B[0] - .4 - steep * .8, B[1] - 14.2 + Math.abs(Math.sin(ph * TAU)) * -.5 * (moving ? 1 : 0)], lean = lerp(.07, .17, moving ? 1 : 0) + Math.min(.42, steep * .2);
    feet.forEach(function(o){ var dx = o[0] - hip[0]; hip[1] = Math.max(hip[1], o[1] - Math.sqrt(Math.max(4, 228 - dx * dx))); });
    if(slip){ hip[0] = lerp(hip[0], B[0] - 1, slip); hip[1] = lerp(hip[1], B[1] - 5.6, slip); lean = lerp(lean, 1 - .0 * steep, slip); }
    if(sit){ hip = [B[0] - 3, B[1] - 3.4]; feet = [[B[0] + 7.4, B[1] - .3], [B[0] + 9.4, B[1] + .1]]; lean = .1 + br * .02; }
    lean *= 1 - win * .85;
    var sh = [hip[0] + Math.sin(lean) * 10.4, hip[1] - Math.cos(lean) * (10.4 + br * .5)], hd = [sh[0] + Math.sin(lean * .7) * 4.8 + .5, sh[1] - Math.cos(lean * .7) * 4.8], dir = -Math.atan2(steep, 1) * .55 + Math.sin(E.T * .7) * .05;
    var P = mixc([28, 34, 66], [44, 50, 92], L), J = mixc([168, 60, 58], [240, 98, 62], L), Jd = mixc([112, 38, 52], [186, 62, 58], L), K = mixc([22, 30, 62], [36, 52, 104], L), far = rgb(mixc(P, [10, 14, 34], .35)), boot = rgb(mixc([14, 18, 36], [46, 38, 56], L));
    c.save(); c.translate(cam.ax - cam.x * cam.z, cam.ay - cam.y * cam.z); c.scale(cam.z, cam.z); if(!sit){ c.save(); c.translate(B[0], B[1]); c.rotate(-Math.atan2(steep, 1)); ell(c, -2, .6, 8, 1.5, 'rgba(6,12,40,.3)'); c.restore(); }
    if(!sit && !win){   // the beam of his headlamp, and where it falls on the snow
      var beam = (1 - d * .85) * (slip ? .55 + .45 * Math.sin(E.T * 45) : 1), a0 = dir + slip * .5, l = 92; if(beam > .03){ c.save(); c.translate(hd[0] + 3, hd[1] - .8); c.rotate(a0); c.beginPath(); c.moveTo(0, -.6); c.lineTo(l, -19); c.quadraticCurveTo(l + 9, 0, l, 19); c.lineTo(0, .6); c.closePath(); c.fillStyle = lin(c, 0, 0, l + 4, 0, [0, 'rgba(255,244,214,' + .52 * beam + ')', .35, 'rgba(255,240,205,' + .2 * beam + ')', 1, 'rgba(255,240,205,0)']); c.fill(); c.restore(); var lit = onRidge(s + 34); glow(c, lit[0], lit[1], 24, '255,238,205', .26 * beam); }
    }
    glow(c, B[0], B[1] - 12, 34, '255,206,140', .2 * (1 - d * .6));
    var pole = onRidge(s + 7.2 + (moving ? feet[1][0] - B[0] : 1) * .9), reach;
    // far side: leg, arm
    var k = bone(hip[0] - .3, hip[1], feet[1][0], feet[1][1] - 1.6, 7.6, 8, -1); line(3.3, far, [hip[0] - .3, hip[1], k[0], k[1], k[2], k[3]]); line(2.9, boot, [k[2] - .5, k[3] + .5, k[2] + 2, k[3] + .8]);
    var sw = Math.sin(ph * TAU) * 3.2 * (moving ? 1 : .15), h1 = [lerp(sh[0] + 3.4 - sw, sh[0] - 6.4, win), lerp(sh[1] + 8.4, sh[1] - 8.6 - Math.sin(E.T * 3) * .5, win)]; if(slip) h1 = [lerp(h1[0], ahead[0] - 1, slip), lerp(h1[1], ahead[1] - 1.5, slip)]; if(sit) h1 = [sh[0] + 6, sh[1] + 5];
    k = bone(sh[0], sh[1] + 1, h1[0], h1[1], 5.2, 5.4, win ? -1 : 1); line(2.6, rgb(Jd), [sh[0], sh[1] + 1, k[0], k[1], k[2], k[3]]); ell(c, k[2], k[3], 1.4, 1.4, boot);
    // the pack
    c.save(); c.translate((hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2); c.rotate(lean); c.beginPath(); c.moveTo(-1, -6.4); c.quadraticCurveTo(-7.4, -6.8, -7.6, -1.6); c.lineTo(-7, 3.6); c.quadraticCurveTo(-6.6, 5, -1, 4.6); c.closePath(); c.fillStyle = rgb(K); c.fill(); c.fillStyle = rgb(mixc([196, 150, 60], [255, 212, 94], L)); c.fillRect(-7.2, -7.7, 6.2, 2.1); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-6.6, -.6); c.lineTo(-1.2, -.6); c.stroke();
    // jacket
    c.beginPath(); c.moveTo(-2.9, 5.9); c.quadraticCurveTo(-3.7, -1, -2.6, -5.4); c.quadraticCurveTo(0, -7.4, 2.7, -5.3); c.quadraticCurveTo(3.9, 0, 3.2, 5.9); c.quadraticCurveTo(0, 7, -2.9, 5.9); c.closePath(); c.fillStyle = lin(c, -3.4, 0, 3.6, 0, [0, rgb(Jd), .55, rgb(J), 1, rgb(mixc(J, [255, 214, 170], .15 + L * .35))]); c.fill(); c.strokeStyle = rgb(K); c.lineWidth = .9; c.beginPath(); c.moveTo(-1.5, -6); c.quadraticCurveTo(1.4, -2, -1.8, 2.2); c.stroke(); c.restore();
    // near leg
    k = bone(hip[0] + .4, hip[1], feet[0][0], feet[0][1] - 1.6, 7.6, 8, -1); line(3.6, rgb(P), [hip[0] + .4, hip[1], k[0], k[1], k[2], k[3]]); line(3, boot, [k[2] - .5, k[3] + .5, k[2] + 2.2, k[3] + .8]);
    // head: helmet, face, lamp
    ell(c, hd[0] + .5, hd[1] + .7, 2.5, 2.9, rgb(mixc([128, 84, 72], [214, 150, 112], L))); line(2.6, rgb(J), [sh[0] + .3, sh[1] - .7, hd[0] - .2, hd[1] + 3]); c.beginPath(); c.arc(hd[0], hd[1] - .2, 3.35, Math.PI * .93 + dir * .4, Math.PI * 2.02 + dir * .4); c.closePath(); c.fillStyle = rgb(mixc([176, 190, 226], [250, 250, 255], L)); c.fill();
    if(!sit && d < .97) { glow(c, hd[0] + 3.2, hd[1] - 1, 7, '255,246,220', 1 - d * .85); ell(c, hd[0] + 3.1, hd[1] - 1, .95, .95, '#FFF9E6'); }
    // near arm with the ice axe or the pole
    if(sit) reach = [sh[0] + 6.6, sh[1] + 4.6]; else if(win) reach = [sh[0] + 5.4, sh[1] - 9 + Math.sin(E.T * 3 + .6) * .5]; else { reach = [pole[0] - 1.6, pole[1] - 11 + steep * 3.4]; if(slip) reach = [lerp(reach[0], ahead[0] + 1.5, slip), lerp(reach[1], ahead[1] - 1, slip)]; }
    k = bone(sh[0] + .4, sh[1] + 1, reach[0], reach[1], 5.2, 5.6, win ? 1 : 1);
    if(win) line(1, '#D7E2FA', [k[2] - 1, k[3] + 4, k[2] + 1.6, k[3] - 8, k[2] - 2, k[3] - 8.4, k[2] + 4.6, k[3] - 6.6]); else if(slip > .4) line(1, '#D7E2FA', [k[2] - 4, k[3] - 2.4, k[2] + 2.4, k[3] - .6, k[2] + 2.8, k[3] + 3]); else if(!sit) line(.8, '#D7E2FA', [k[2], k[3] - .6, pole[0], pole[1] + .4]);
    line(2.9, rgb(J), [sh[0] + .4, sh[1] + 1, k[0], k[1], k[2], k[3]]); ell(c, k[2], k[3], 1.55, 1.55, boot);
    if(sit){ c.fillStyle = '#DCE6FB'; c.fillRect(k[2] - .4, k[3] - 2.4, 3, 3.4); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .7; for(i = 0; i < 2; i++){ var v = (E.T * .35 + i * .5) % 1; c.globalAlpha = Math.sin(v * Math.PI) * .8; c.beginPath(); c.moveTo(k[2] + 1, k[3] - 3 - v * 9); c.quadraticCurveTo(k[2] + 2.6 * Math.sin(v * 5 + i), k[3] - 5.4 - v * 9, k[2] + 1.2, k[3] - 7.4 - v * 9); c.stroke(); } c.globalAlpha = 1; }
    if(L > .25 && !sit){ c.globalCompositeOperation = 'lighter'; line(.9, 'rgba(255,196,130,' + .5 * L + ')', [sh[0] + 2.6, sh[1] + .4, hip[0] + 3, hip[1] - 1]); c.beginPath(); c.arc(hd[0], hd[1] - .2, 3.2, -1.1, .1); c.stroke(); c.globalCompositeOperation = 'source-over'; }
    c.restore();
  }
  function camp(){   // base camp: a lit tent on its ledge
    var x = X(PX[0] - 8), y = Y(PY[0]), z = cam.z; if(x < -170 * z || y > E.H + 80 || x > E.W + 200) return; var g = .82 + .1 * Math.sin(E.T * 1.7) + .05 * Math.sin(E.T * 4.1), s0 = mixc([112, 140, 208], [196, 170, 206], d), s1 = mixc([30, 46, 104], [128, 104, 160], d);
    c.save(); c.translate(x, y); c.scale(z, z);
    c.beginPath(); c.moveTo(-150, 96); c.quadraticCurveTo(-104, 34, -76, 12); c.quadraticCurveTo(-60, -1, -44, .4); c.lineTo(6, -.4); c.quadraticCurveTo(20, -2.4, 31, -11); c.bezierCurveTo(26, 6, 9, 14, 2, 34); c.bezierCurveTo(-5, 56, -34, 110, -60, 330); c.lineTo(-200, 330); c.lineTo(-200, 150); c.quadraticCurveTo(-170, 120, -150, 96); c.closePath(); c.fillStyle = lin(c, 0, -4, 0, 78, [0, rgb(mixc(s0, [255, 255, 255], .18)), .16, rgb(s0), 1, rgb(s1)]); c.fill();
    c.save(); c.clip(); c.beginPath(); c.moveTo(34, -13); c.bezierCurveTo(26, 6, 9, 14, 2, 34); c.bezierCurveTo(-5, 56, -34, 110, -60, 330); c.lineTo(-110, 330); c.bezierCurveTo(-66, 110, -26, 42, -14, 22); c.bezierCurveTo(-6, 8, 14, 2, 34, -13); c.fillStyle = rgb(mixc([16, 28, 78], [92, 72, 132], d), .42); c.fill(); c.scale(1, .3); glow(c, -26, 6, 74, '255,170,84', .95 * g * (1 - d * .5)); c.restore();
    glow(c, -34, -9, 48, '255,160,76', .5 * g * (1 - d * .5));
    c.beginPath(); c.moveTo(-55, 1); c.quadraticCurveTo(-52, -20, -34, -21.4); c.quadraticCurveTo(-16, -20, -13, 1); c.closePath(); c.fillStyle = rad(c, -33, -3, 1, 25, [0, 'rgb(255,' + Math.round(222 * g + 14) + ',150)', .45, '#FF9F48', 1, '#C2532B']); c.fill();
    c.strokeStyle = 'rgba(110,38,22,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-55, 1); c.quadraticCurveTo(-39, -17, -34, -21.4); c.quadraticCurveTo(-29, -17, -13, 1); c.moveTo(-34, -21.4); c.lineTo(-34, -15); c.stroke(); c.beginPath(); c.moveTo(-28.5, 1); c.quadraticCurveTo(-27.6, -11.4, -22.6, -11.4); c.quadraticCurveTo(-17.4, -9, -16.6, 1); c.closePath(); c.fillStyle = 'rgba(96,34,24,.55)'; c.fill();
    c.restore();
  }
  function snow(){
    var W = E.W, H = E.H, g = stage(), a = (.3 + .4 * g) * (E.mode === 'land' ? .5 : 1), wind = 13 + g * 34; c.fillStyle = '#fff';
    flakes.forEach(function(f){ var x = ((f[0] * (W + 40) + E.T * wind * f[3] - cam.x * cam.z * f[3] * .6) % (W + 40) + W + 40) % (W + 40) - 20, y = ((f[1] * (H + 20) + E.T * 15 * f[3] - cam.y * cam.z * f[3] * .6) % (H + 20) + H + 20) % (H + 20) - 10; c.globalAlpha = a * (.4 + .6 * f[3] / 1.5); c.beginPath(); c.arc(x, y, f[2], 0, TAU); c.fill(); }); c.globalAlpha = 1;
  }
  function plume(){   // powder blowing off the top
    var e = PX.length - 1, x = X(PX[e]), y = Y(PY[e]), z = cam.z; if(x > E.W + 40) return; for(var i = 0; i < 9; i++){ var u = (E.T * .16 + i / 9) % 1; glow(c, x + (6 + u * 96) * z, y + (3 + Math.sin(i * 2.4 + E.T * .6) * 3 - u * 7) * z, (6 + u * 24) * z, d > .55 ? '255,232,214' : '178,200,250', Math.sin(u * Math.PI) * .2); }
  }
  return {
    dur:function(q){ return q ? .52 : 1.15; }, hit:.97, up:io, down:function(u){ return soft(seg(u, .13, .46)); }, rise:function(k){ return clamp(.36 * k, 1.3, 3.1); }, failDur:1.5,
    failing:function(u){ if(u > .5 && E.mode === 'climb'){ E.mode = 'retry'; E.pos = 0; snap(); } },
    reset:snap, moved:snap,
    tint:function(){ tin = {}; },
    on:function(name){
      var p = here(), x = p[0], y = p[1];
      if(name === 'step') E.dust(16, function(){ return { w:1, x:x + (Math.random() - .5) * 8, y:y - 9, vx:(Math.random() - .5) * 46, vy:-14 - Math.random() * 34, g:26, l:.8 + Math.random() * .6, r:.7 + Math.random() * .9, c:'255,214,140' }; });
      if(name === 'slip') E.snd('slide'); if(name === 'win') E.snd('gust', { d:2 }); if(name === 'fail') E.snd('gust', { d:1.5, v:1.3 });
      if(name === 'slip') E.dust(26, function(){ return { w:1, x:x + (Math.random() - .7) * 12, y:y - 2, vx:-26 - Math.random() * 60, vy:-8 - Math.random() * 34, g:92, l:.6 + Math.random() * .6, r:.7 + Math.random() * 1.5, c:'222,232,255', at:.14 + Math.random() * .3 }; });
      if(name === 'win') E.dust(E.award === 'gold' ? 70 : 44, function(){ return { x:Math.random() * E.W, y:E.H * (.35 + Math.random() * .8), vx:(Math.random() - .5) * 9, vy:-10 - Math.random() * 24, g:0, l:2 + Math.random() * 3, r:.6 + Math.random() * 1.1, c:'255,226,160', at:Math.random() * 2.2, tw:1 }; });
    },
    pop:function(){ var p = here(); return [X(p[0]) + 3 * cam.z, Y(p[1]) - 42 * cam.z]; },
    at:function(o){ return [X(o.x), Y(o.y), cam.z]; },
    settled:function(){ var o = aim(); return Math.abs(cam.x - o.x) * cam.z < .5 && Math.abs(cam.z - o.z) < .004 && Math.abs(d - light()) < .004; },
    tick:function(dt){
      var o = aim(), fast = E.act && E.act.k === 'rise' ? 9 : 3.4, k = near(dt, fast), q; for(q in o) cam[q] = lerp(cam[q], o[q], q === 'x' || q === 'y' ? k : near(dt, 2.6)); mist = lerp(mist, sea(), near(dt, 1.5)); d = lerp(d, light(), near(dt, E.act && E.act.k === 'rise' ? 6 : 1.6));
      var a = E.act, on = Math.floor(E.pos * strides() * 2 + .02); if(on !== foot){ if(a && (a.k === 'up' || a.k === 'rise') && E.T - footT > .135){ footT = E.T; E.snd('boot', { f:on & 1, v:.85 + Math.random() * .3 }); } foot = on; }   // a boot lands
      slip = a && a.k === 'down' ? soft(seg(a.t / a.d, .02, .17)) * (1 - soft(seg(a.t / a.d, .66, .98))) : 0; if(slip < .01) slip = 0;
    },
    draw:function(){
      var W = E.W, H = E.H, sun = sky(); mountains(); plume(); lanterns(); camp(); flag(); climber();
      var z = cam.z, bh = Math.max(110, H * (H > W * 1.15 ? .34 : .5)); band(Y(mist) - bh * .12, bh, cam.x * 1.25 * z + E.T * 7, .96); snow();
      if(d > .8){ var q = seg(d, .8, 1), pulse = .9 + .1 * Math.sin(E.T * .9); c.globalCompositeOperation = 'lighter'; glow(c, sun[0], sun[1], Math.max(W, H) * .34, '255,196,130', .2 * q * pulse); c.globalCompositeOperation = 'source-over'; }
      if(E.act && E.act.k === 'fail'){ var u = E.act.t / E.act.d, a = Math.sin(clamp(u, 0, 1) * Math.PI); c.fillStyle = 'rgba(132,152,206,' + clamp(a * 1.25, 0, 1) + ')'; c.fillRect(0, 0, W, H); }
      if(E.mode === 'retry' && E.wt > 0) E.say('Rest up, then go again', W / 2, H > W * 1.15 ? H * .3 : Math.max(E.top + 24, H * .2), seg(E.wt, .1, .8));
    }
  };
}

/* ---------------- CORE ---------------- */
function Core(E){
  var c = E.c, N = 56, h = new Float32Array(N), v = new Float32Array(N), lv = .06, hot = 0, warm = 0, drop = 0, rings = [], beat = 0, pull = 0, tiles = {}, tk = '', r = rnd(12), bub = [], i, lit = 0;
  for(i = 0; i < 22; i++) bub.push([r(), r(), .4 + r() * .9, .5 + r()]);
  var BLUE = { top:hex('#8FE0FF'), mid:hex('#2F86FF'), low:hex('#0A2C9C'), glow:'70,150,255' }, HOT = { top:hex('#FFFFFF'), mid:hex('#9FDBFF'), low:hex('#3E8BFF') }, SAD = { top:hex('#F3C6E6'), mid:hex('#9A4FC4'), low:hex('#2B1660') };
  function geo(){
    var W = E.W, H = E.H, tall = H > W * 1.15, top = E.top, u = E.mode === 'climb' && !(E.act && E.act.k === 'rise') ? 0 : 1, R = tall ? Math.min(W * .315, (H - top) * .27) : Math.min((H - top) * .37, W * .27); if(u && !tall) R = Math.min(H * .335, W * .27);
    return { x:W / 2, y:tall ? top + (H - top) * .47 : top + (H - top) * (u ? .5 : .5), R:R };
  }
  var G = { x:0, y:0, R:1 };
  function want(){ return E.mode === 'land' ? .985 : E.mode === 'retry' ? .1 : .06 + .8 * E.pos / (E.n + 1); }
  function kick(x, a, w){ for(var i = 0; i < N; i++){ var q = (i / (N - 1) * 2 - 1 - x) / w; v[i] += a * Math.exp(-q * q); } }
  function wave(t){ var p = clamp((t + 1) / 2, 0, 1) * (N - 1), a = Math.min(N - 2, Math.floor(p)); return lerp(h[a], h[a + 1], p - a); }
  function level(){ return G.y + G.R * .94 * (1 - 2 * lv); }
  function col(k){ return mixc(mixc(BLUE[k], HOT[k], hot), SAD[k], warm * .8); }
  function tile(name, draw){ var key = [E.W, E.H, E.D, Math.round(G.R)].join(); if(key !== tk){ tk = key; tiles = {}; } var t = tiles[name]; if(!t){ t = tiles[name] = document.createElement('canvas'); var S = G.R * 2.6; t.width = t.height = Math.ceil(S * E.D); var q = t.getContext('2d'); q.scale(E.D, E.D); q.translate(S / 2, S / 2); draw(q, G.R); t.s = S; } return t; }
  function put(t, x, y){ c.drawImage(t, x - t.s / 2, y - t.s / 2, t.s, t.s); }
  function surface(k, front){   // the edge of the liquid, seen a little from above
    var y = level() - G.y, rx = Math.sqrt(Math.max(1, G.R * G.R * .884 - y * y)), ry = rx * .17, a, n = 26; for(var i = 0; i <= n; i++){ a = i / n * Math.PI; var x = -Math.cos(a) * rx, e = Math.sin(a); c[i || !k ? 'lineTo' : 'moveTo'](G.x + x, G.y + y + (front ? ry * e : -ry * e) + (wave(x / G.R) + Math.sin(x * .06 + E.T * 2.2) * .7 + Math.sin(x * .11 - E.T * 3) * .4) * (.35 + .65 * e) * (front ? 1 : .6)); } return { rx:rx, ry:ry, y:y };
  }
  function liquid(){
    var x = G.x, y = G.y, R = G.R, t = col('top'), m = col('mid'), l = col('low'), ys = level(), bright = .72 + .28 * lv + beat * .25;
    var yy = ys - y, Ri = R * .94, a = Math.asin(clamp(yy / Ri, -.999, .999)); c.save(); c.beginPath(); c.arc(x, y, Ri, 0, TAU); c.clip();
    c.beginPath(); surface(true, true); c.arc(x, y, Ri, a, Math.PI - a, false); c.closePath(); c.fillStyle = lin(c, 0, ys - 4, 0, y + R, [0, rgb(mixc(m, t, .35 + beat * .4)), .28, rgb(m), 1, rgb(l)]); c.fill();
    c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; var cy = lerp(y + R * .5, y + R * .06, lv); glow(c, x, cy, R * (1.05 + .1 * Math.sin(E.T * 1.6)), hot > .5 ? '220,244,255' : warm > .4 ? '255,120,170' : '90,190,255', (.42 + lv * .5) * bright); glow(c, x + Math.sin(E.T * .7) * R * .3, cy + R * .1, R * .5, '170,225,255', .3 * bright * (1 - warm));
    // slow ribbons of light and the bubbles
    c.lineCap = 'round'; for(var i = 0; i < 4; i++){ var q = E.T * (.35 + i * .07) + i * 1.9, ry = y + R * (.75 - i * .32) + Math.sin(q) * R * .06; c.strokeStyle = 'rgba(190,232,255,' + (.055 + .03 * Math.sin(q * 1.7)) + ')'; c.lineWidth = R * (.09 + .03 * Math.sin(q)); c.beginPath(); c.moveTo(x - R, ry); c.bezierCurveTo(x - R * .4, ry - R * .24 * Math.sin(q), x + R * .3, ry + R * .26 * Math.cos(q * .8), x + R, ry - R * .1); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; bub.forEach(function(b){ var u = (b[1] + E.T * .09 * b[3] * (1 + pull * 3 + beat * 2)) % 1, by = y + R * .9 - u * (R * 1.9), bx = x + (b[0] - .5) * R * 1.5 + Math.sin(E.T * 1.3 + b[1] * 9) * 3; if(by < ys + 5) return; var o = Math.min(1, (by - ys) / 16); c.strokeStyle = 'rgba(228,246,255,' + .6 * o + ')'; c.lineWidth = .8; c.beginPath(); c.arc(bx, by, b[2] * R * .022 + .5, 0, TAU); c.stroke(); }); c.restore();
    // the top of the liquid
    c.beginPath(); var s = surface(true, false), yb = y + s.y; for(i = 26; i >= 0; i--){ var an = i / 26 * Math.PI, xx = -Math.cos(an) * s.rx, e = Math.sin(an); c.lineTo(x + xx, yb + s.ry * e + (wave(xx / R) + Math.sin(xx * .06 + E.T * 2.2) * .7 + Math.sin(xx * .11 - E.T * 3) * .4) * (.35 + .65 * e)); } c.closePath();
    c.fillStyle = lin(c, x - s.rx, yb - s.ry, x + s.rx, yb + s.ry, [0, rgb(mixc(m, t, .5), .92), .45, rgb(mixc(t, [255, 255, 255], .35 + beat * .4), .95), 1, rgb(mixc(m, t, .25), .92)]); c.fill(); c.strokeStyle = 'rgba(232,248,255,.75)'; c.lineWidth = 1.1; c.stroke();
    c.save(); c.clip(); rings.forEach(function(q){ var u = q.a / q.l; for(var k = 0; k < 2; k++){ var w = out(clamp(u - k * .14, 0, 1)); if(w <= 0) continue; c.strokeStyle = 'rgba(255,255,255,' + (1 - u) * .75 + ')'; c.lineWidth = 1.6 * (1 - u) + .3; c.beginPath(); c.ellipse(x + q.x * s.rx * .3, yb, s.rx * w * .95, s.ry * w * .95, 0, 0, TAU); c.stroke(); } }); c.restore(); c.restore();
  }
  function glassBack(q, R){
    ell(q, 0, 0, R, R, rad(q, 0, 0, R * .2, R, [0, 'rgba(70,110,210,.10)', .75, 'rgba(90,130,230,.13)', 1, 'rgba(140,180,255,.30)']));
    ell(q, 0, -R * .985, R * .15, R * .045, 'rgba(10,18,50,.9)');
  }
  function glassFront(q, R){
    q.save(); q.beginPath(); q.arc(0, 0, R, 0, TAU); q.clip();
    q.fillStyle = rad(q, 0, 0, R * .74, R, [0, 'rgba(190,220,255,0)', .62, 'rgba(190,220,255,.07)', .9, 'rgba(205,228,255,.26)', 1, 'rgba(232,243,255,.62)']); q.fillRect(-R, -R, R * 2, R * 2);
    q.fillStyle = lin(q, 0, R * .3, 0, R, [0, 'rgba(4,10,36,0)', 1, 'rgba(4,10,36,.34)']); q.fillRect(-R, 0, R * 2, R);
    // a window reflected top left, and its small echo bottom right
    q.save(); q.rotate(-.72); q.beginPath(); q.ellipse(0, -R * .80, R * .42, R * .115, 0, Math.PI, TAU); q.ellipse(0, -R * .80, R * .42, R * .035, 0, TAU, Math.PI, true); q.closePath(); q.ellipse(0, -R * .72, R * .40, R * .06, 0, 0, TAU); q.fillStyle = lin(q, 0, -R * .95, 0, -R * .62, [0, 'rgba(255,255,255,.62)', 1, 'rgba(255,255,255,.06)']); q.fill(); q.restore();
    q.strokeStyle = 'rgba(255,255,255,.30)'; q.lineCap = 'round'; q.lineWidth = R * .035; q.beginPath(); q.arc(0, 0, R * .885, .22, .92); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.16)'; q.lineWidth = R * .018; q.beginPath(); q.arc(0, 0, R * .8, .34, .74); q.stroke(); q.restore();
    q.strokeStyle = 'rgba(226,239,255,.55)'; q.lineWidth = 1.1; q.beginPath(); q.arc(0, 0, R - .5, 0, TAU); q.stroke();
    // the opening the drops fall through
    q.strokeStyle = 'rgba(214,230,255,.85)'; q.lineWidth = 1.5; q.beginPath(); q.ellipse(0, -R * .99, R * .17, R * .05, 0, 0, TAU); q.stroke();
  }
  function room(){
    var W = E.W, H = E.H, x = G.x, y = G.y, R = G.R, S = Math.max(W, H), p = lv * (1 - warm * .5) + hot * .5; c.fillStyle = lin(c, 0, 0, 0, H, [0, '#050918', .62, '#0A1536', 1, '#060C22']); c.fillRect(0, 0, W, H);
    glow(c, x, y, S * .85, '42,92,220', .2 + p * .42 + beat * .14); if(warm > .02) glow(c, x, y, S * .6, '224,92,70', warm * .3); if(hot > .01) glow(c, x, y, S * .8, '150,205,255', hot * .55);
    // the floor it stands over
    var fy = y + R * 1.36; c.save(); c.translate(x, fy); c.scale(1, .12); glow(c, 0, 0, R * 2.7, warm > .5 ? '224,110,86' : '88,160,255', .32 + p * .5 + beat * .2); glow(c, 0, 0, R * 1.1, '196,228,255', .2 + p * .5); c.restore();
    c.fillStyle = lin(c, x - R * .55, 0, x + R * .55, 0, [0, '#0C1638', .3, '#3A5296', .5, '#8FAEE8', .7, '#334A8C', 1, '#0A1330']); c.beginPath(); c.ellipse(x, y + R * 1.17, R * .44, R * .075, 0, 0, Math.PI); c.lineTo(x - R * .36, y + R * 1.06); c.quadraticCurveTo(x, y + R * 1.16, x + R * .36, y + R * 1.06); c.closePath(); c.fill(); c.strokeStyle = 'rgba(170,205,255,.4)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y + R * 1.17, R * .44, R * .075, 0, .1, Math.PI - .1); c.stroke();
  }
  function dial(){   // one mark for every question, all the way round to the goal
    var x = G.x, y = G.y, q = G.R * 1.2, n = E.n + 1, a0 = Math.PI * .74, span = Math.PI * 1.52, gap = Math.min(.05, span / n * .3), w = clamp(G.R * .05, 3, 7), i, on; c.lineCap = 'butt';
    for(i = 0; i < n; i++){
      on = clamp((E.mode === 'land' ? n : E.pos) - i, 0, 1); var a = a0 + span * i / n + gap / 2, b = a0 + span * (i + 1) / n - gap / 2, last = i === n - 1; c.lineWidth = w; c.strokeStyle = last ? 'rgba(255,212,94,.34)' : 'rgba(140,170,240,.2)'; c.beginPath(); c.arc(x, y, q, a, b); c.stroke();
      if(on > 0){ var k = i / Math.max(1, n - 1); c.strokeStyle = last ? '#FFD45E' : rgb(mixc(mixc([64, 132, 255], [150, 226, 255], k), [255, 255, 255], hot * .5)); c.beginPath(); c.arc(x, y, q, a, lerp(a, b, on)); c.stroke(); if(i === Math.ceil(E.pos) - 1 || E.mode === 'land' && last) glow(c, x + Math.cos(b) * q, y + Math.sin(b) * q, w * 3.6, last ? '255,212,94' : '130,205,255', .8 * on); }
    }
  }
  function falling(){
    if(!drop) return; var u = drop, y0 = G.y - G.R * 1.75, y1 = level(), y = lerp(y0, y1, u * u), k = clamp(u * 5, 0, 1), r = G.R * .062, st = 1 + u * .5; glow(c, G.x, y, r * 6.5, '120,205,255', .85 * k);
    c.globalAlpha = k; c.beginPath(); c.moveTo(G.x, y - r * 2.1 * st); c.bezierCurveTo(G.x + r * .5, y - r, G.x + r, y - r * .3, G.x + r, y + r * .2); c.arc(G.x, y + r * .2, r, 0, Math.PI, false); c.bezierCurveTo(G.x - r, y - r * .3, G.x - r * .5, y - r, G.x, y - r * 2.1 * st); c.closePath(); c.fillStyle = rad(c, G.x, y, 0, r * 1.7, [0, '#FFFFFF', .5, '#C9EEFF', 1, '#4DA9FF'], G.x - r * .3, y); c.fill(); c.globalAlpha = 1;
  }
  function leak(){   // on a wrong answer a little runs out underneath
    if(pull < .02) return; var x = G.x, y0 = G.y + G.R * .93, y1 = G.y + G.R * 1.12, w = G.R * .05 * pull; c.fillStyle = lin(c, 0, y0, 0, y1, [0, 'rgba(255,190,160,' + .95 * pull + ')', 1, 'rgba(226,104,82,' + .9 * pull + ')']); c.fillRect(x - w / 2, y0, w, y1 - y0); glow(c, x, y1, G.R * .3, '255,130,100', .6 * pull);
  }
  return {
    dur:function(q){ return q ? .5 : 1.05; }, hit:.4, up:function(u){ return back(seg(u, .4, 1)); }, down:function(u){ return soft(seg(u, .1, .72)); }, rise:function(k){ return clamp(.24 * k, 1.1, 2.3); }, failDur:1.3,
    failing:function(u, from){ E.pos = from * (1 - io(seg(u, .05, .9))); }, tint:function(){},
    reset:function(){ if(!E.W) return; G = geo(); lv = want(); hot = E.mode === 'land' ? 1 : 0; warm = drop = pull = beat = 0; rings = []; h.fill(0); v.fill(0); }, moved:function(){ G = geo(); lv = want(); },
    on:function(name){
      if(name === 'step') E.snd('drip', { p:1 + .35 * clamp(E.pos / (E.n + 1), 0, 1) }); if(name === 'slip') E.snd('drain', { d:.85 }); if(name === 'rise') E.snd('fill', { d:E.act.d }); if(name === 'fail') E.snd('drain', { d:1.2 });   // the fuller the glass, the higher the plop
      if(name === 'step'){ kick(0, 210, .13); rings.push({ a:0, l:1.15, x:0 }); beat = 1; E.dust(12, function(){ var a = (Math.random() - .5) * 2; return { x:G.x + a * G.R * .12, y:level() - 2, vx:a * 46, vy:-46 - Math.random() * 60, g:210, l:.62, r:.8 + Math.random() * 1.3, c:'206,240,255' }; }); }
      if(name === 'slip'){ kick(-.4, -120, .3); kick(.45, 110, .3); }
      if(name === 'win'){ kick(0, 260, .3); rings.push({ a:0, l:1.6, x:0 }); E.dust(E.award === 'gold' ? 64 : 40, function(){ var a = Math.random() * TAU, q = G.R * (1.05 + Math.random() * .4); return { x:G.x + Math.cos(a) * q, y:G.y + Math.sin(a) * q, vx:Math.cos(a) * 16, vy:Math.sin(a) * 16 - 7, g:0, l:1.6 + Math.random() * 2.6, r:.6 + Math.random() * 1.2, c:Math.random() < .5 ? '255,232,170' : '200,232,255', at:Math.random() * 1.8, tw:1 }; }); }
    },
    pop:function(){ return [G.x, G.y - G.R * .32]; }, at:function(o){ return [o.x, o.y, 1]; },
    settled:function(){ return Math.abs(lv - want()) < .003 && Math.abs(G.y - geo().y) < .4 && Math.abs(G.R - geo().R) < .4 && beat < .03 && !rings.length; },
    tick:function(dt){
      var g = geo(), k = near(dt, 5), a = E.act, i, s; G = { x:lerp(G.x, g.x, k), y:lerp(G.y, g.y, k), R:lerp(G.R, g.R, k) }; lv = lerp(lv, want(), near(dt, a && a.k === 'up' ? 22 : a && a.k === 'rise' ? 12 : 7));
      drop = a && a.k === 'up' && a.t / a.c < .4 ? clamp(a.t / a.c / .4, .001, 1) : 0; pull = lerp(pull, a && (a.k === 'down' && a.t / a.d > .06 && a.t / a.d < .66 || a.k === 'fail' && a.t / a.d < .85) ? 1 : 0, near(dt, 12)); warm = lerp(warm, a && (a.k === 'down' && a.t / a.d < .62) ? 1 : E.mode === 'retry' ? .0 : 0, near(dt, 7));
      hot = lerp(hot, E.mode === 'land' ? 1 : a && a.k === 'rise' ? io(clamp(a.t / a.d, 0, 1)) * .7 : 0, near(dt, 6)); beat *= Math.exp(-dt * 2.6);
      if(a && a.k === 'rise'){ kick(Math.sin(E.T * 9) * .7, 13, .2); beat = Math.max(beat, .5); } if(pull > .3) kick(Math.sin(E.T * 7) * .5, -7, .24);
      for(var q = 0; q < 2; q++){ s = Math.min(dt, .034) / 2; for(i = 0; i < N; i++){ var l = h[Math.max(0, i - 1)], m = h[Math.min(N - 1, i + 1)]; v[i] += ((l + m - 2 * h[i]) * 1500 - h[i] * 26 - v[i] * 3.1) * s; } for(i = 0; i < N; i++) h[i] = clamp(h[i] + v[i] * s, -G.R * .2, G.R * .2); }
      for(i = rings.length; i--;){ rings[i].a += dt; if(rings[i].a > rings[i].l) rings.splice(i, 1); }
    },
    draw:function(){
      room(); var x = G.x, y = G.y, R = G.R, u = E.mode === 'land' ? E.wt : 0, i;
      if(E.mode === 'land') for(i = 0; i < 4; i++){   // it is alight: slow rings of light going out
        var k = u * .24 - i * .25; if(k < 0) continue; k = k % 1; c.strokeStyle = 'rgba(176,220,255,' + Math.sin(k * Math.PI) * .4 + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, R * (1.28 + k * 1.1), 0, TAU); c.stroke();
      }
      dial(); put(tile('back', glassBack), x, y); leak(); liquid(); put(tile('front', glassFront), x, y); falling();
      if(E.mode === 'land' && u < .7){ var f = seg(u, 0, .12) * (1 - seg(u, .12, .7)); glow(c, x, y, R * 3.6, '255,255,255', f); }
      if(E.mode === 'retry' && E.wt > 0){ E.say('Ready to', x, y - R * .24, seg(E.wt, .1, .7), R * .25); E.say('go again?', x, y + R * .06, seg(E.wt, .1, .7), R * .25); }
    },
    prize:function(){ return { x:G.x, y:G.y + G.R * .16, R:G.R * .56, from:G.R * .9, glow:'235,248,255' }; }
  };
}

/* ---------------- the part both share: the steps, the clock, the medal ---------------- */
var SCENES = { summit:Summit, core:Core };
window.ClClimb = function(box, opt){
  opt = opt || {};
  var cv = document.createElement('canvas'); cv.className = 'qc-canvas'; cv.setAttribute('aria-hidden', 'true'); box.insertBefore(cv, box.firstChild);
  var c = cv.getContext('2d'), last = 0, raf = 0, seen = true, dead = false, manual = false, step = 0, queue = [], parts = [], pops = [], S = null, name = '', fine = 2, late = 0;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  // what a scene can see. mode: climb while answering, land after reaching the end, retry after falling short. wt: seconds since then
  var quiet = false;   // set while the clock is run through at once, so its sounds don't all come together
  var E = { snd:function(n, x){ if(!quiet && !calm() && window.clSfx) try{ window.clSfx(n, x); }catch(e){} },
    c:c, W:0, H:0, D:1, T:0, top:34, n:10, pos:0, act:null, mode:'climb', award:null, wt:0,
    dust:function(k, make){ for(var i = 0; i < k; i++){ var p = make(); p.a = -(p.at || 0); p.s = Math.random() * 6; parts.push(p); } if(parts.length > 220) parts.splice(0, parts.length - 220); },
    say:function(t, x, y, a, px){ if(a <= 0) return; a = soft(a); c.save(); c.globalAlpha = a; c.font = '700 ' + (px || clamp(Math.min(E.W / 21, E.H / 13), 14, 22)) + "px 'DM Sans',system-ui,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(4,9,30,.55)'; c.shadowBlur = 12; c.fillStyle = '#fff'; c.fillText(t, x, y + (1 - a) * 8); c.restore(); } };
  function calm(){ return still && still.matches; }
  function size(){
    var w = box.clientWidth, h = box.clientHeight; if(!w || !h) return false; var d = Math.min(fine, window.devicePixelRatio || 1); E.top = opt.top == null ? 34 : opt.top;
    if(w === E.W && h === E.H && d === E.D) return true; E.W = w; E.H = h; E.D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; S.moved(); return true;
  }
  function pick(k){ k = SCENES[k] ? k : 'summit'; if(k === name) return false; name = k; S = SCENES[k](E); parts = []; pops = []; if(k === 'summit' && !PIC.got) pics(function(){ if(dead) return; S.tint(); if(E.W && !raf) draw(); }); return true; }

  function go(a){ a.t = 0; E.act = a; if(a.start) a.start(); }
  function done(){ var a = E.act; E.act = null; if(a && a.end) a.end(); if(!E.act && queue.length) go(queue.shift()); }
  function up(){
    var c0 = S.dur(queue.length > 1); return { k:'up', c:c0, d:c0 + .18, start:function(){ this.from = Math.round(E.pos); }, run:function(){
      var u = clamp(this.t / this.c, 0, 1); E.pos = this.from + S.up(u); if(u >= S.hit && !this.hit){ this.hit = 1; S.on('step'); pop('+1', '#FFFFFF', '255,214,140'); } }, end:function(){ E.pos = this.from + 1; } };
  }
  function down(){
    return { k:'down', d:1.35, start:function(){ this.from = Math.round(E.pos); this.to = Math.max(0, this.from - 1); S.on('slip'); }, run:function(){
      var u = clamp(this.t / this.d, 0, 1); E.pos = lerp(this.from, this.to, S.down(u)); if(u >= .3 && !this.hit){ this.hit = 1; if(this.to < this.from) pop('\u22121', '#FFC4B2', '255,130,100'); } }, end:function(){ E.pos = this.to; } };
  }
  function pop(t, col, g){ var p = S.pop(); pops.push({ a:0, t:t, c:col, g:g, x:p[0], y:p[1] }); }
  function tick(dt){
    var a = E.act, i, p; E.T += dt; if(E.mode !== 'climb') E.wt += dt; if(a){ a.t += dt; if(a.run) a.run(dt); if(E.act === a && a.t >= a.d) done(); } else if(queue.length) go(queue.shift());
    for(i = parts.length; i--;){ p = parts[i]; p.a += dt; if(p.a < 0) continue; if(p.a > p.l){ parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for(i = pops.length; i--;){ pops[i].a += dt; if(pops[i].a > 1.2) pops.splice(i, 1); } S.tick(dt);
  }
  function drawParts(){ parts.forEach(function(p){ if(p.a < 0) return; var q = p.w ? S.at(p) : [p.x, p.y, 1], u = p.a / p.l, f = Math.min(1, u * 8) * clamp((1 - u) * 2.2, 0, 1) * (p.tw ? .55 + .45 * Math.sin(E.T * 5 + p.s) : 1), r = p.r * q[2]; glow(c, q[0], q[1], r * 4.5, p.c, f * .55); c.fillStyle = 'rgba(' + p.c + ',' + f + ')'; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fill(); }); }
  function prize(){   // the medal: it comes up turning, settles, and catches the light now and then
    if(E.mode !== 'land' || !E.award) return; var W = E.W, H = E.H, tall = H > W * 1.15, a = E.wt - .35, m = METAL[E.award], o = S.prize ? S.prize() : tall ? { x:W * .5, y:H * .27, R:Math.min(W * .17, H * .11), from:H * .2 } : { x:W * (W > 520 ? .3 : .28), y:H * .56, R:Math.min(W * .125, H * .2), from:H * .3 }; if(a <= 0) return;
    var u = clamp(a / 1.3, 0, 1), e = out(u), turn = (1 - e) * TAU * 1.5 + (u >= 1 ? Math.sin((a - 1.3) * 1.1) * .26 : 0), y = o.y + (1 - e) * o.from, al = clamp(a / .35, 0, 1), fl = Math.sin(E.T * 1.3) * o.R * .03;
    glow(c, o.x, y, o.R * 3.1, o.glow || m.glow, al * .62); glow(c, o.x, y, o.R * 1.7, '255,255,255', al * .3); c.save(); c.globalAlpha = al; medal(c, o.x, y + fl, o.R * (.7 + .3 * e), E.award, turn, a > 1.5 ? ((a - 1.5) % 4.2) / .9 : 0); c.restore();
  }
  function track(){   // how far along he is, on the left edge
    if(E.mode !== 'climb' || opt.map === false || name === 'core') return; var x = 17, t = E.top + 22, b = E.H - 24, h = b - t; if(h < 50) return; var y = b - h * clamp(E.pos / (E.n + 1), 0, 1); c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, t); c.lineTo(x, b); c.stroke(); c.strokeStyle = '#FFD08A'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, b); c.stroke(); glow(c, x, y, 13, '255,190,100', .7); ell(c, x, y, 4.4, 4.4, '#fff');
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, t - 13); c.lineTo(x + 9, t - 9.6); c.lineTo(x, t - 6.2); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, t - 13); c.lineTo(x, t - 1); c.stroke();
  }
  function draw(){
    c.setTransform(E.D, 0, 0, E.D, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; S.draw(); drawParts(); prize();
    pops.forEach(function(q){ var u = q.a / 1.2, e = back(clamp(q.a / .3, 0, 1)); c.save(); c.globalAlpha = 1 - seg(u, .6, 1); c.translate(q.x, q.y - out(u) * 18); c.scale(e, e); glow(c, 0, 0, 26, q.g, .55); c.font = "800 17px 'DM Sans',system-ui,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(4,9,30,.7)'; c.shadowBlur = 6; c.fillStyle = q.c; c.fillText(q.t, 0, 0); c.restore(); }); track();
  }

  /* -------- the clock -------- */
  function busy(){ return !!E.act || queue.length || pops.length || parts.length > 0 || E.mode !== 'climb' && E.wt < 3 || !S.settled(); }
  function frame(now){
    raf = 0; if(dead || manual) return; var dt = Math.min(.12, (now - last) / 1000 || .016);
    if(!busy() && now - last < 30){ raf = requestAnimationFrame(frame); return; }     // resting: about 30 drawings a second are plenty
    if(busy() && fine > 1){ late = clamp(late + (now - last > 42 ? 1 : -2), 0, 99); if(late > 14){ late = 0; fine = fine > 1.5 ? 1.4 : 1; } }   // a slow device gets a slightly softer picture instead of a jerky one
    last = now; if(size()){ tick(dt); draw(); } if(seen && !document.hidden && !calm()) raf = requestAnimationFrame(frame);
  }
  function wake(){ if(dead || manual || raf) return; if(calm()){ settle(); return; } last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  // less motion wanted: everything jumps to where it ends, in one drawing
  function settle(){ var i = 0; if(!size()) return; while((E.act || queue.length) && i++ < 4000) tick(.05); if(E.mode !== 'climb') E.wt = 1.9; for(i = 0; i < 60; i++) S.tick(.05); parts = []; pops = []; S.moved(); draw(); }
  var io2 = window.IntersectionObserver && new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) wake(); }); if(io2) io2.observe(cv);
  var ro = window.ResizeObserver && new ResizeObserver(function(){ if(!dead && size()){ if(!raf) draw(); wake(); } }); if(ro) ro.observe(box);
  document.addEventListener('visibilitychange', vis); function vis(){ if(!document.hidden) wake(); }
  function walk(marks){ var p = 0; (marks || []).forEach(function(m){ if(m === 1) p++; else if(m === 0) p = Math.max(0, p - 1); }); return p; }
  function reset(){ E.act = null; queue = []; parts = []; pops = []; E.mode = 'climb'; E.award = null; E.wt = 0; }
  pick(opt.scene);
  var me = {
    canvas:cv, medal:medal,
    // total questions, and what is already answered: 1 right, 0 wrong, anything else skipped
    begin:function(total, marks){ reset(); E.n = Math.max(1, total); E.pos = step = walk(marks); if(size()){ S.reset(); draw(); } wake(); return step; },
    answer:function(ok){ queue.push(ok ? up() : down()); step = ok ? step + 1 : Math.max(0, step - 1); wake(); return step; },
    // a mark was changed after a second look: go to where it should be
    sync:function(marks){ var to = walk(marks), a = E.act, at = !a ? Math.round(E.pos) : a.k === 'up' ? a.from + 1 : a.k === 'down' ? a.to : Math.round(E.pos), i; queue = []; for(i = at; i < to; i++) queue.push(up()); for(i = at; i > to; i--) queue.push(down()); step = to; wake(); return to; },
    step:function(){ return step; },
    moveTo:function(el, o){ el.insertBefore(cv, el.firstChild); if(ro){ ro.disconnect(); ro.observe(el); } box = el; for(var k in o || {}) opt[k] = o[k]; E.W = 0; if(size() && !raf) draw(); wake(); },
    // the other picture, at the same place in the same quiz
    scene:function(k){ if(k == null) return name; if(!pick(k)) return name; if(E.W || size()){ S.reset(); draw(); } wake(); return name; },
    // the end: { pass, medal }. The promise is kept when the end is reached, or when the invitation to go again is up
    finale:function(o){ return new Promise(function(ok){
      queue = []; if(E.act && E.act.end) E.act.end(); E.act = null; E.award = o.pass && o.medal || null; var from = E.pos, d;
      if(o.pass){ d = S.rise(E.n + 1 - from); queue.push({ k:'rise', d:d, start:function(){ S.on('rise'); }, run:function(){ E.pos = lerp(from, E.n + 1, io(clamp(this.t / d, 0, 1))); }, end:function(){ E.pos = E.n + 1; E.mode = 'land'; E.wt = 0; S.on('win'); ok(); } }); }
      else { d = S.failDur; queue.push({ k:'fail', d:d, start:function(){ S.on('fail'); }, run:function(){ S.failing(clamp(this.t / d, 0, 1), from); }, end:function(){ E.pos = 0; E.mode = 'retry'; E.wt = 0; ok(); } }); }
      wake(); if(calm()) ok();
    }); },
    // the picture after it is all over (looking back at an old quiz)
    rest:function(o, total){ reset(); E.n = Math.max(1, total || E.n); E.award = o.pass && o.medal || null; E.mode = o.pass ? 'land' : 'retry'; E.pos = o.pass ? E.n + 1 : 0; E.wt = 2.4; if(size()){ S.reset(); draw(); } wake(); },
    skip:function(){ var i = 0, was = !!E.act; quiet = true; while((queue.length || E.act) && i++ < 400) tick(.03); quiet = false; if(was) E.snd('hush'); if(E.mode !== 'climb') E.wt = Math.max(E.wt, 1.8); S.moved(); },
    stop:function(){ dead = true; cancelAnimationFrame(raf); if(io2) io2.disconnect(); if(ro) ro.disconnect(); document.removeEventListener('visibilitychange', vis); cv.remove(); },
    _hand:function(){ manual = true; cancelAnimationFrame(raf); raf = 0; }, _tick:function(dt){ if(size()){ tick(dt); draw(); } }, _state:function(){ return { scene:name, pos:E.pos, mode:E.mode, act:E.act && E.act.k, q:queue.length, parts:parts.length, raf:!!raf, wt:E.wt, pics:!!PIC.got }; }
  };
  return me;
};
window.ClClimb.load = function(k){ if(k !== 'core') pics(); };   // fetch the mountain early, while the quiz is being written
window.ClMedal = medal;
})();
