/* SHARED LIVE LESSON, the whiteboard's side (app/live.js holds the connection, the link and the friends).
   The lesson is not filmed. The host's app sends what Emma is about to teach (her words, and every object as it stands on the board after each step) and
   the friend's app plays that turn itself: the same writing, pointer and voice, sharp on any screen. Each step waits for the host to begin it (gate), so
   both hear the same sentence at the same time. Between turns whatever changed on the host's board (ink, answers, undo) follows as a small difference.
   app/whiteboard.html calls: bind, turnStart, gate, turnEnd, stat, log. Both sides also check in every few seconds; anyone who missed something asks for the
   whole board again.
     host -> guest   snap, file, turn, step, end, sync, stat, log, pause, go, seek, ka, set, asked, no, moved, bye        guest -> host   hi, ask, bye */
(function(){
'use strict';
var P = null; try{ P = parent !== window && parent.ClLive || null; }catch(e){}
var g0 = null; try{ g0 = P && P.guest ? P.guest() : null; }catch(e){}
var B = null, room = null, host = null, LB;
function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
// Maps, Sets and the odd Infinity survive the trip; functions do not travel
function enc(v){ return JSON.stringify(v, function(k, x){ return x instanceof Map ? { $m:Array.from(x) } : x instanceof Set ? { $s:Array.from(x) } : typeof x === 'number' && !isFinite(x) ? { $n:String(x) } : typeof x === 'function' ? undefined : x; }); }
function dec(t){ return JSON.parse(t, function(k, x){ if(k === '__proto__' || k === 'constructor') return undefined; if(x && typeof x === 'object'){ if(Array.isArray(x.$m)) return new Map(x.$m); if(Array.isArray(x.$s)) return new Set(x.$s); if(typeof x.$n === 'string') return Number(x.$n); } return x; }); }
var J = JSON.stringify;
// friends may only just have met: phone numbers, addresses and handles are not passed on
function contact(t){ return /[^\s@]+@[^\s@]+\.[a-z]{2,}|https?:\/\/|\bwww\.|(^|\s)@[\w.]{3,}|(?:\+|\b0)\d(?:[\s()-]?\d){7,}|\b\d{3}[\s-]\d{3}[\s-]\d{4}\b|\b(snapchat|insta(gram)?|whats\s?app)\b|\b(add|dm|text|message|call|follow) me\b|\bmy (number|cell|phone|snap|insta|ig|discord|telegram|address)\b/i.test(String(t)); }

/* ================= the host ================= */
var S = null;   // what the friends already have: els, order, specs, files; the turn being played
function fresh(){ return { els:new Map(), order:[], specs:new Map(), files:new Set(), q:0, n:0, turn:null, log:[], stat:'', asks:[], known:{} }; }
function tell(t, d){ if(!room || !S) return; S.q++; room.send(t, Object.assign({ q:S.q }, d || {})); }
function crowd(){ return !!(host && host.people().length); }
function bare(e){ var o = Object.assign({}, e), c = e.customData && e.customData.chalk; if(c && c.id) o.customData = Object.assign({}, e.customData, { chalk:{ id:c.id, kind:c.kind, ref:1 } }); return o; }
function sendFiles(to){
  var a = B.api(), f = a && a.getFiles() || {}, use = new Set(); B.live().forEach(function(e){ if(e.type === 'image' && e.fileId && !e.isDeleted) use.add(e.fileId); });
  Object.keys(f).forEach(function(id){ if(String(id).indexOf('cp-') === 0 || !to && S.files.has(id) || to && !use.has(id) && !S.turn || !f[id] || !f[id].dataURL || f[id].dataURL.length > 6e6) return; if(!to) S.files.add(id); var d = { id:id, m:f[id].mimeType, u:f[id].dataURL }; if(to) room.send('file', d, to); else tell('file', d); });
}
// what changed on the board since the last time
function flush(from){
  if(!room || !S || S.turn || !B.ready()) return; var up = [], order = [], seen = new Set(), dirty = false, els = B.withPages(from || B.live());
  els.forEach(function(e){ if(e.isDeleted) return; seen.add(e.id); order.push(e.id); var was = S.els.get(e.id), v = e.version + ':' + e.versionNonce; if(was && was.r === e && was.v === v) return; dirty = true; var j = J(bare(e)); if(!was || was.j !== j) up.push(j); S.els.set(e.id, { r:e, v:v, j:j }); });
  var del = []; S.els.forEach(function(x, id){ if(!seen.has(id)){ del.push(id); S.els.delete(id); } }); if(!dirty && !del.length && order.length === S.order.length) return;
  var sp = [], spd = [], now = B.specs(from); now.forEach(function(o, id){ var j = enc(o); if(S.specs.get(id) !== j){ S.specs.set(id, j); sp.push([id, j]); } }); S.specs.forEach(function(j, id){ if(!now.has(id)){ S.specs.delete(id); spd.push(id); } });
  var had = new Set(S.order), guess = S.order.filter(function(id){ return seen.has(id); }).concat(order.filter(function(id){ return !had.has(id); })), same = guess.length === order.length && guess.every(function(id, i){ return id === order[i]; }); S.order = order;
  if(!up.length && !del.length && !sp.length && !spd.length && same) return; sendFiles(); tell('sync', { up:up, del:del, sp:sp, spd:spd, ord:same ? undefined : order, c:order.length });
}
function snap(to){
  if(!room || !S || !B.ready()) return; if(!S.turn){ flush(); S.known = {}; } sendFiles(to); var T = S.turn;
  room.send('snap', { q:S.q, els:Array.from(S.order, function(id){ var x = S.els.get(id); return x && x.j; }).filter(Boolean), sp:Array.from(S.specs), hs:B.geo(), title:title(), log:S.log.slice(-60), stat:S.stat, ask:host.canAsk(), paused:B.TL.paused,
    turn:T ? { m:T.m, st:T.steps, i:T.i, at:T.i >= 0 ? B.TL.now() : 0 } : null }, to);
}
function title(){ var t = ''; try{ t = B.title(); }catch(e){} return String(t || 'Live lesson').slice(0, 80); }
var asked = null;
function pump(){   // a friend's question waits for its turn, like a hand up
  if(!S || !S.asks.length || asked || !B.free()) return; var a = S.asks.shift(); asked = a; tell('asked', { by:a.name, mid:a.mid }); toast(a.name + ' asked Emma');
  B.askNow('My friend ' + a.name + ', who is in this lesson with me, asks: ' + a.q).then(function(ok){ if(ok === false) tell('no', { mid:a.mid, why:'time' }); }, function(){}).then(function(){ asked = null; });
}
function hear(m){
  if(!S || !host) return; if(m.t === '_up'){ if(S.met) tell('ka', { n:S.n }); return; } if(m.t.charAt(0) === '_') return; var p = host.find(m.from), d = m.d || {};
  if(!p){ if(m.t === 'hi' || m.t === 'ask'){ var tries = S.known['?' + m.from] = (S.known['?' + m.from] || 0) + 1; if(tries < 6) host.refresh().then(function(){ if(S && host && host.find(m.from)) hear(m); }); } return; }
  if(m.t === 'hi'){ S.met = true; if(S.said !== m.from + (p.at || '') && !S.known[m.from]){ S.known[m.from] = 1; if(!S.greeted) S.greeted = {}; if(!S.greeted[m.from]){ S.greeted[m.from] = 1; toast(p.name + ' joined'); } } if(!S.els.size && !S.turn) flush(); snap(m.from); host.changed(); }
  else if(m.t === 'bye'){ toast(p.name + ' left'); if(S.greeted) delete S.greeted[m.from]; setTimeout(function(){ if(host) host.refresh(); }, 900); }
  else if(m.t === 'ask'){
    var q = String(d.x || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, 300); if(!q) return; if(contact(q)) return tell('no', { mid:m.from, why:'contact' }); if(!host.canAsk()) return tell('no', { mid:m.from, why:'off' }); if(S.asks.some(function(a){ return a.mid === m.from; }) || asked && asked.mid === m.from) return tell('no', { mid:m.from, why:'one' });
    S.asks.push({ mid:m.from, name:p.name, q:q }); tell('asked', { mid:m.from, wait:1 }); pump();
  }
}

/* ================= the guest ================= */
var GS = null;   // mirror of the host's board: els, order, specs; the turn being played
function clean(j){   // only what a board is made of
  var e = null; try{ e = dec(j); }catch(x){} if(!e || typeof e !== 'object' || typeof e.id !== 'string' || !/^(rectangle|ellipse|diamond|line|arrow|text|freedraw|image)$/.test(e.type)) return null; e.link = null; delete e.src; delete e.html; return e;
}
function store(d, all){
  if(all){ GS.els.clear(); GS.specs.clear(); GS.order = []; }
  (d.sp || []).forEach(function(x){ var o = null; try{ o = dec(x[1]); }catch(e){} if(o && o.id === x[0]) GS.specs.set(x[0], o); }); (d.spd || []).forEach(function(id){ GS.specs.delete(id); }); (d.del || []).forEach(function(id){ GS.els.delete(id); });
  (d.up || d.els || []).forEach(function(j){ var e = clean(j); if(!e) return; if(!GS.els.has(e.id)) GS.order.push(e.id); GS.els.set(e.id, e); }); if(Array.isArray(d.ord)) GS.order = d.ord.filter(function(id){ return GS.els.has(id); }); else GS.order = GS.order.filter(function(id){ return GS.els.has(id); });
}
function apply(){
  if(!B || !B.api() || !GS) return; var first = new Set(), els = [];
  GS.order.forEach(function(id){ var e = GS.els.get(id), c = e && e.customData && e.customData.chalk; if(!e) return; if(c && c.id){ var o = GS.specs.get(c.id); if(!o) return; var full = !first.has(c.id); first.add(c.id); e = Object.assign({}, e, { customData:Object.assign({}, e.customData, { chalk:full ? Object.assign({}, o) : { id:c.id, kind:c.kind, ref:1 } }) }); } else e = Object.assign({}, e); els.push(e); });
  B.show(els);
}
function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function hi(){ if(!GS || GS.over) return; GS.asking = Date.now(); room.send('hi', {}); }
function again(){ if(Date.now() - (GS.asking || 0) > 3000) hi(); }
function unturn(m){ return dec(m.x); }
function play(T, late){
  var g = { n:T.n, steps:new Map(), at:{}, max:-1, ended:0, late:late || null }; if(late) (late.st || []).forEach(function(s){ put(g, s); });
  GS.want = g; GS.chain = GS.chain.then(function(){
    if(GS.want !== g && GS.want && (GS.want.n > g.n + 1 || GS.want.n === g.n) || GS.over) return; apply(); if(T.hs) B.setGeo(T.hs); GS.cur = g; var x; try{ x = unturn(T); }catch(e){ return; }
    var board = B.specs(), SM = new Map(); (x.order || []).forEach(function(id){ var s = x.S.get(id) || board.get(id); if(s) SM.set(id, s); });
    var res = { S:SM, per:x.per.map(function(p){ var sn = new Map(); p.snap.forEach(function(o, id){ var s = o || SM.get(id); if(s) sn.set(id, Object.assign({}, s)); }); return Object.assign({}, p, { snap:sn }); }), pending:new Map(), errs:[], skip:[] };
    B.setRate(T.rate || 1); note(''); return B.play({ steps:x.steps }, res).catch(function(e){ console.warn('[live] turn', e); }).then(function(){ var t0 = Date.now(); return (function hold(){ if(g.ended || GS.over || Date.now() - t0 > 90000 || GS.want !== g) return; return wait(120).then(hold); })(); }).then(function(){ if(GS.cur === g) GS.cur = null; apply(); show(); });
  });
}
function put(g, s){ if(!s) return; g.steps.set(s.i, s); g.at[s.i] = Date.now(); if(s.i > g.max) g.max = s.i; }
function listen(m){
  if(!GS || GS.over) return; var d = m.d || {};
  if(m.t === '_up'){ hi(); return; } if(m.t === '_down'){ note('Reconnecting…'); return; } if(m.t === '_unsigned'){ P && g0.rekey(); return; }
  GS.heard = Date.now(); GS.away = false; if(m.t !== 'ka') GS.did = GS.heard;
  if(d.q != null && m.t !== 'snap' && m.t !== 'ka'){ if(!GS.on || d.q > GS.q + 1){ if(GS.on) again(); if(!GS.on) return; } GS.q = Math.max(GS.q, d.q); }
  if(m.t === 'snap'){
    if(GS.want) GS.want.ended = 1; if(GS.cur){ B.hush(); GS.cur.ended = 1; } GS.on = true;   // whatever was playing is replaced by this
    GS.q = d.q; GS.allow = d.ask !== false; store(d, true); if(d.hs) B.setGeo(d.hs); B.setLog(d.log || []); head(d.title); GS.chain = GS.chain.then(function(){ apply(); if(!GS.home){ GS.home = true; B.home(); if(innerWidth < 600 && innerHeight > innerWidth && d.hs && d.hs[0] < 1.6) setTimeout(function(){ if(!GS.over) toast('Turn your phone sideways'); }, 2500); } }); GS.stat = d.stat || ''; show(); ask();
    if(d.turn && d.turn.m) play(d.turn.m, { i:d.turn.i, t:d.turn.at || 0, at:Date.now(), st:d.turn.st }); if(d.paused) B.TL.pause(); else B.TL.resume(); return;
  }
  if(m.t === 'file'){ if(typeof d.u === 'string' && /^data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]/i.test(d.u) && typeof d.id === 'string') B.api().addFiles([{ id:d.id, mimeType:String(d.m || 'image/png'), dataURL:d.u, created:Date.now() }]); return; }
  if(m.t === 'ka'){ if(GS.on && d.q > GS.q) again(); return; }
  if(m.t === 'turn'){ var c = GS.cur; if(c && !c.ended) c.ended = 1; if(c) setTimeout(function(){ if(GS && GS.cur === c) B.hush(); }, 4500); play(d); return; }
  if(m.t === 'step'){ var g = GS.want; if(g && g.n === d.n) put(g, d); return; }
  if(m.t === 'end'){ var w = GS.want; if(w && w.n === d.n){ w.ended = Date.now(); if(d.cut && GS.cur === w) B.hush(); } return; }
  if(m.t === 'sync'){ store(d); if(!GS.cur) GS.chain = GS.chain.then(apply); if(d.c !== GS.order.length) again(); return; }
  if(m.t === 'stat'){ GS.stat = d.s || ''; show(); return; }
  if(m.t === 'log'){ B.log(d.w, d.x); return; }
  if(m.t === 'pause'){ B.TL.pause(); note(GS.host + ' paused the lesson'); return; } if(m.t === 'go'){ B.TL.resume(); note(''); return; }
  if(m.t === 'seek'){ if(GS.cur && GS.cur.n === d.n && B.TL.turn && B.TL.turn.i === d.i) B.TL.request(d.k, d.s); return; }
  if(m.t === 'set'){ if('ask' in d){ GS.allow = !!d.ask; ask(); } if(d.title) head(d.title); return; }
  if(m.t === 'asked'){ if(d.mid === room.o.mid) toast(d.wait ? 'Question sent' : 'Emma is answering'); else if(!d.wait && d.by) toast(d.by + ' asked Emma'); return; }
  if(m.t === 'no'){ if(d.mid === room.o.mid) toast(d.why === 'time' ? 'No lesson time left today' : d.why === 'off' ? 'Questions are off' : d.why === 'contact' ? 'No contact details, please' : 'Wait for Emma’s answer'); return; }
  if(m.t === 'moved'){ if(d.out !== room.o.mid) g0.rekey(); else end('You were removed'); return; }
  if(m.t === 'bye') end('Lesson ended');
}
function end(t){ if(!GS || GS.over) return; GS.over = true; try{ B.hush(); }catch(e){} g0.over(t); }
// the line under the board while Emma is quiet
function show(){ if(GS.cur) return; var s = GS.stat; B.stat(/think|look|draw|check|load|listen/i.test(s) ? s : 'idle'); if(!/idle|speaking/.test(s) && s) note(/listen/.test(s) ? GS.host + ' is talking to Emma' : ''); }
function ask(){ var q = document.getElementById('q'); if(!q) return; q.placeholder = GS.allow ? 'Ask Emma…' : 'Questions are off'; q.disabled = !GS.allow; document.body.classList.toggle('lb-noask', !GS.allow); }
function head(t){ var b = document.getElementById('lb-t'); if(b && t) b.textContent = t; }

/* ================= shared bits of screen ================= */
var CSS = '#lb-b{height:24px;box-sizing:border-box;padding:0 10px;border-radius:999px;border:1.5px solid #2563EB;background:#EFF6FF;color:#1D4ED8;font:700 11px/1 "DM Sans",system-ui,sans-serif;display:flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap}#lb-b svg{width:14px;height:14px;flex:none}#lb-b.on{background:#E5484D;border-color:#E5484D;color:#fff}' +
  '#lb-toast{position:fixed;z-index:2147481000;left:50%;top:calc(var(--tb,30px) + 14px + env(safe-area-inset-top,0px));transform:translate(-50%,-12px);max-width:calc(100vw - 32px);padding:11px 18px;border-radius:999px;background:#0B1440;color:#fff;font:600 14.5px/1.3 "DM Sans",system-ui,sans-serif;text-align:center;box-shadow:0 14px 34px -12px rgba(11,20,64,.6);opacity:0;transition:opacity .22s,transform .22s;pointer-events:none}#lb-toast.on{opacity:1;transform:translate(-50%,0)}' +
  'body.lb-guest:not(#_):not(#_) #menub,body.lb-guest:not(#_):not(#_) #ur,body.lb-guest:not(#_):not(#_) #dbar,body.lb-guest:not(#_):not(#_) #drawbtn,body.lb-guest:not(#_):not(#_) #attach,body.lb-guest:not(#_):not(#_) #liveb,body.lb-guest:not(#_):not(#_) #scan,body.lb-guest:not(#_):not(#_) #replay,body.lb-guest:not(#_):not(#_) #recb,body.lb-guest:not(#_):not(#_) #exit,body.lb-guest:not(#_):not(#_) #ltimer,body.lb-guest:not(#_):not(#_) #wkbox,body.lb-guest:not(#_):not(#_) #resume,body.lb-guest:not(#_):not(#_) #intake,body.lb-guest:not(#_):not(#_) #sel,body.lb-guest:not(#_):not(#_) #dopts,body.lb-guest:not(#_):not(#_) #tocb,body.lb-guest:not(#_):not(#_) #lb-b,body.lb-guest:not(#_):not(#_) #mic,body.lb-guest:not(#_):not(#_) #qin,body.lb-guest:not(#_):not(#_) #tlbar,body.lb-guest:not(#_):not(#_) #lessondone,body.lb-guest:not(#_):not(#_) #voice,body.lb-guest:not(#_):not(#_) #toc,body.lb-guest:not(#_):not(#_) .ui:has(#mic),body.lb-guest:not(#_):not(#_) .ui:has(#liveb),body.lb-guest:not(#_):not(#_) .tl-f{display:none!important}body.lb-noask #send{opacity:.4;pointer-events:none}' +
  '#lb-h{position:fixed;z-index:60;left:10px;top:calc(3px + var(--sat-use,0px));height:26px;max-width:calc(100vw - 128px);display:flex;align-items:center;gap:7px;font:700 12.5px/1 "DM Sans",system-ui,sans-serif;color:#0B1440;white-space:nowrap}#lb-h i{flex:none;width:9px;height:9px;border-radius:50%;background:#E5484D;animation:lbP 1.6s ease-in-out infinite}@keyframes lbP{50%{opacity:.35}}#lb-h span{overflow:hidden;text-overflow:ellipsis}#lb-h span+span{color:#64748B;font-weight:500}' +
  '#lb-x{height:24px;box-sizing:border-box;padding:0 12px;border-radius:999px;border:0;background:#0B1440;color:#fff;font:700 11.5px/1 "DM Sans",system-ui,sans-serif;cursor:pointer}#lb-w{position:absolute;inset:0;z-index:40;display:grid;place-items:center;background:rgba(255,255,255,.75);font:600 16px/1.4 "DM Sans",system-ui,sans-serif;color:#334155;text-align:center;padding:20px}#lb-n{position:fixed;z-index:61;left:50%;transform:translateX(-50%);top:calc(var(--tb,30px) + 12px + env(safe-area-inset-top,0px));padding:8px 15px;border-radius:999px;background:#FFF4D6;color:#7A4B00;font:600 13.5px/1.25 "DM Sans",system-ui,sans-serif;max-width:calc(100vw - 30px);text-align:center}#lb-n:empty{display:none}@media (max-width:520px){#lb-t{display:none}}@media (max-width:430px){#lb-b svg{display:none}#lb-b{padding:0 8px}}@media (max-width:359px){#topr #fs{display:none!important}}@media (prefers-reduced-motion:reduce){#lb-h i{animation:none}#lb-toast{transition:none}}';
var tt = 0; function toast(t){ var e = document.getElementById('lb-toast'); if(!e){ e = el('div'); e.id = 'lb-toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = t; void e.offsetWidth; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(function(){ e.classList.remove('on'); }, 3600); }
function note(t){ var e = document.getElementById('lb-n'); if(!e){ if(!t) return; e = el('div'); e.id = 'lb-n'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = t; }
var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 20c.6-3.8 3.4-6 7-6s6.400 2.200 7 6"/><path d="M19 8v6M16 11h6"/></svg>';
function css(){ if(document.getElementById('lb-css')) return; var s = el('style'); s.id = 'lb-css'; s.textContent = CSS; document.head.appendChild(s); }
function button(){
  var r = document.getElementById('topr'); if(!r || document.getElementById('lb-b')) return; css(); var b = el('button'); b.id = 'lb-b'; b.type = 'button'; b.innerHTML = ICON + '<span></span>'; b.title = 'Invite a friend to this lesson'; r.insertBefore(b, r.firstChild); LB.badge(-1); var ex = document.getElementById('exit'); if(ex && innerWidth <= 430) ex.textContent = 'Exit';   // room for the lesson timer beside it on a phone
  b.onclick = function(){ try{ parent.postMessage({ clInvite:{ title:title() } }, '*'); }catch(e){} };
}

LB = window.clLB = {
  // a friend's own lesson clock (the shell asks every few seconds): it runs while the lesson does
  watching:function(){ if(!GS || GS.over || !GS.on || GS.away) return false; if(GS.cur) GS.did = Date.now(); return Date.now() - (GS.did || 0) < 180000; },
  timeUp:function(){ var t0 = Date.now(); (function go(){ if(!GS || GS.over) return; if(GS.cur && Date.now() - t0 < 60000) return setTimeout(go, 700); GS.over = true; try{ B.hush(); }catch(e){} g0.timeUp(); })(); },   // Emma finishes what she is saying
  host:false, guest:!!g0, geo:null, get hostName(){ return GS ? GS.host : ''; },
  // the whiteboard is ready and hands over its controls
  bind:function(b){
    B = b; css(); if(g0){
      GS = { els:new Map(), order:[], specs:new Map(), q:0, chain:Promise.resolve(), cur:null, want:null, host:g0.host.name, heard:Date.now(), allow:true, stat:'' }; document.body.classList.add('lb-guest'); var h = el('div'); h.id = 'lb-h'; h.appendChild(el('i')); h.appendChild(el('span', '', 'Live with ' + GS.host)); var t = el('span', '', g0.title); t.id = 'lb-t'; h.appendChild(t); document.body.appendChild(h);
      var x = el('button', '', 'Leave'); x.id = 'lb-x'; x.type = 'button'; x.onclick = function(){ g0.leave(); }; document.getElementById('topr').appendChild(x); ask(); return;
    }
    button(); var tl = B.TL, pa = tl.pause, re = tl.resume, rq = tl.request; tl.pause = function(){ var was = tl.paused; pa.call(tl); if(LB.host && !was && tl.paused) tell('pause'); }; tl.resume = function(){ var was = tl.paused; re.call(tl); if(LB.host && was && !tl.paused) tell('go'); }; tl.request = function(k, t){ var i = tl.turn ? tl.turn.i : -1; rq.call(tl, k, t); if(LB.host && S && S.turn) tell('seek', { n:S.n, k:k, s:t || 0, i:i }); };
    setInterval(function(){ var a = document.getElementById('ltimer'), c = document.getElementById('tocb') || document.getElementById('lb-b'); if(a && c && c.offsetWidth) a.style.visibility = a.getBoundingClientRect().right > c.getBoundingClientRect().left + 1 ? 'hidden' : ''; }, 1500);   // on a narrow phone the timer gives way instead of being cut in half
    setInterval(function(){ if(LB.host){ if(!B.TL.turn) flush(); pump(); } }, 450); setInterval(function(){ if(LB.host && crowd()) room.send('ka', { q:S.q, n:S.n }); }, 9000);
    var on = P && P.host ? P.host() : null; if(on) LB.hostOn(on.room, on.face);
  },
  // the guest's board is on screen
  ready:function(){
    if(!g0) return; room = g0.room; room.on = listen; if(room.up) hi(); note('Joining the lesson…'); var t0 = Date.now(); (function look(){ if(GS.over) return; if(GS.on){ note(''); return; } if(Date.now() - (GS.asking || 0) > 4000) hi(); if(Date.now() - t0 > 14000) note('Waiting for ' + GS.host + ' to open the lesson…'); setTimeout(look, 500); })();
    setInterval(function(){ if(GS.over || !GS.on) return; if(Date.now() - GS.heard > 32000 && !GS.away){ GS.away = true; note(GS.host + ' is away. The lesson goes on when they’re back.'); } else if(!GS.away && Date.now() - GS.heard < 12000 && /away|Reconnecting/.test((document.getElementById('lb-n') || {}).textContent || '')) note(''); }, 2000);
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ B.hush(); } });
  },
  hostOn:function(r, h){ var same = S && LB.host; room = r; host = h; if(!same) S = fresh(); LB.host = true; r.on = hear; S.log = B.logs().slice(-60); LB.badge(h.people().length); if(!same){ if(LB.cur && B.TL.turn) LB.share(true); else flush(); } if(r.up) hear({ t:'_up' }); },
  hostOff:function(){ LB.host = false; S = null; asked = null; LB.badge(-1); },
  moved:function(r){ room = r; r.on = listen; }, asking:function(on){ if(LB.host) tell('set', { ask:!!on }); },
  badge:function(n){ var b = document.getElementById('lb-b'); if(!b) return; b.classList.toggle('on', n >= 0 && n > 0); b.querySelector('span').textContent = n > 0 ? n + ' here' : 'Invite'; b.setAttribute('aria-label', n > 0 ? n + (n === 1 ? ' friend' : ' friends') + ' in this lesson' : 'Invite a friend to this lesson'); },

  // ---- called while Emma teaches (host)
  turnStart:function(plan, res){ var n = LB.count = (LB.count || 0) + 1; LB.cur = { n:n, plan:plan, res:res, base:B ? B.live().slice() : [] }; if(LB.host) LB.share(); return n; },
  share:function(mid){   // mid: sharing began while this turn was already playing
    var C = LB.cur, plan = C.plan, res = C.res; if(!S) return; S.turn = null; try{
      flush(mid ? C.base : null); var T = { n:(S.n = C.n), i:-1, S:new Map(), sn:[], steps:[] }, up = new Map(), order = Array.from(res.S.keys()); res.S.forEach(function(o, id){ var j = enc(o); T.S.set(id, j); if(S.specs.get(id) !== j) up.set(id, o); });
      var per = res.per.map(function(p){ var m = new Map(), k = new Map(); p.snap.forEach(function(o, id){ var j = enc(o); k.set(id, j); m.set(id, j === T.S.get(id) ? null : o); }); T.sn.push(k); return { changed:p.changed, deleted:p.deleted, touched:p.touched, ptrs:p.ptrs, snap:m, born:p.born }; });
      T.m = { n:T.n, hs:B.geo(), rate:B.TL.rate, x:enc({ steps:plan.steps.map(function(s){ return { say:s.say, commands:s.commands }; }), S:up, order:order, per:per }) }; S.turn = T; sendFiles(); tell('turn', T.m);
      if(mid && B.TL.turn) for(var i = 0; i <= B.TL.turn.i; i++){ T.i = i; T.steps[i] = { n:T.n, i:i, ch:Array.from(res.per[i].changed) }; }
    }catch(e){ console.warn('[live] turn not shared', e); S.turn = null; }
  },
  turnEnd:function(n, cut){ if(LB.cur && LB.cur.n === n) LB.cur = null; if(!S || !S.turn || S.turn.n !== n) return; S.turn = null; tell('end', { n:n, cut:!!cut }); setTimeout(flush, 30); },
  // every step passes here just before Emma starts it. host: tells the friends. guest: waits for the host, and catches up when behind
  gate:function(i, res, p, dead){
    if(LB.host){ var T = S && S.turn; if(!T) return; try{
      var d = { n:T.n, i:i, S:[], sn:[], ch:Array.from(p.changed), tc:Array.from(p.touched) }; res.S.forEach(function(o, id){ var j = enc(o); if(T.S.get(id) !== j){ T.S.set(id, j); d.S.push([id, j]); } }); p.snap.forEach(function(o, id){ var j = enc(o); if(T.sn[i].get(id) !== j){ T.sn[i].set(id, j); d.sn.push([id, j]); } });
      T.i = i; T.steps[i] = d; sendFiles(); tell('step', d); }catch(e){ console.warn('[live] step', e); } return; }
    if(!GS || !GS.cur) return; var g = GS.cur, t0 = Date.now(), L = g.late;
    return (function look(){
      if(dead()) return Promise.resolve(); var s = g.steps.get(i); if(!s && GS.want !== g) return Promise.resolve('skip');   // the lesson has moved on without this turn
      if(!s && !g.ended && Date.now() - t0 < 120000) return wait(30).then(look);
      if(s){ (s.S || []).forEach(function(x){ var o = dec(x[1]), was = res.S.get(x[0]); if(was) Object.assign(was, o); else res.S.set(x[0], o); }); (s.sn || []).forEach(function(x){ p.snap.set(x[0], dec(x[1])); }); if(s.ch){ var ch = new Set(s.ch); Array.from(p.changed).forEach(function(id){ if(!ch.has(id)){ p.changed.delete(id); p.snap.delete(id); } }); } }
      if(L){ if(i < L.i) return Promise.resolve('skip'); if(i === L.i) return Promise.resolve({ at:L.t + (Date.now() - L.at) / 1000 }); g.late = L = null; }
      var next = g.at[i + 1]; if(next && Date.now() - next > 2500 || g.ended > 1 && Date.now() - g.ended > 2500) return Promise.resolve('skip'); var lag = s ? (Date.now() - g.at[i]) / 1000 : 0; return Promise.resolve(lag > 3.5 ? { at:lag - 1 } : null);
    })();
  },
  stat:function(t){ if(LB.host && S && S.stat !== t && crowd()){ S.stat = t; clearTimeout(S.st); S.st = setTimeout(function(){ if(S) tell('stat', { s:S.stat }); }, 120); } },
  log:function(w, t){ if(w === 'you' && contact(t)) t = '•••'; if(LB.host && S){ S.log.push([w, String(t).slice(0, 4000)]); if(S.log.length > 80) S.log.shift(); if(crowd()) tell('log', { w:w, x:String(t).slice(0, 4000) }); } },
  // ---- the guest's side of the ask box
  ask:function(){ var q = document.getElementById('q'), x = q.value.trim(); if(!x || !GS.on) return; if(!GS.allow) return toast('Questions are off'); if(contact(x)) return toast('No contact details, please'); if(Date.now() - (GS.sentAt || 0) < 5000) return toast('One moment…'); GS.sentAt = Date.now(); q.value = ''; q.blur(); room.send('ask', { x:x.slice(0, 300) }); },
  _s:function(){ return { S:S, GS:GS }; }
};
})();
