/* SHARED LIVE LESSONS AND FRIENDS, the app's side (the whiteboard's side is app/live-board.js, the rules are in worker.js and tools/db/live_lessons.sql).
     ClLive.open(lesson)   the Invite sheet: the link, friends, who is here. lesson: { title } when it is opened from a lesson
     ClLive.join(code)     somebody opened a link, or tapped an invitation
     ClLive.look()         the app was told something changed (a friend request, an invitation)
   Students like you: only for those who chose to be seen, only within their own age group (the worker decides), only usernames, avatars and shared subjects.
   The lesson goes from browser to browser over one private Supabase Realtime channel. Every message is locked with the room's key (AES-GCM) and
   everything the host says is signed (ECDSA), so only the host can steer the lesson. Nothing of it is kept anywhere. */
(function(){
'use strict';
var H = null, G = null, F = null, root = null, ov = null, back = null, opts = null, msg = '', busy = '', askName = '', lastLook = 0, bannerAt = '', JOIN = 'chalkline:live:join', INN = 'cl_live_in', MINE = 'cl_live_mine';
var te = new TextEncoder(), td = new TextDecoder();
function b64(u){ var b = ''; for(var i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); }
function un64(t){ var b = atob(t), u = new Uint8Array(b.length); for(var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function b64u(u){ return b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(t){ t = t.replace(/-/g, '+').replace(/_/g, '/'); return un64(t + '==='.slice((t.length + 3) % 4)); }
function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function signedIn(){ return typeof shellUser !== 'undefined' && !!(shellUser && shellUser.sub); }
function say(t){ try{ clSay(t); }catch(e){} }
function post(path, o){
  return Promise.resolve(window.clAuthToken ? clAuthToken() : null).then(function(){ return workerFetch(path, { method:'POST', body:JSON.stringify(o || {}) }); }).then(function(r){
    return r.json().catch(function(){ return null; }).then(function(d){ if(r.ok && d) return d; var e = new Error(d && d.error && d.error.message || 'That didn’t work. Try again.'); e.code = d && d.error && d.error.code || ''; e.told = !!(d && d.error && d.error.message && r.status < 500); throw e; }); });
}
var words = function(e){ return e && e.told ? e.message : 'That didn’t work. Try again.'; };

/* ---------------- the private connection ---------------- */
var PIECE = 110000;   // characters in one broadcast (the service allows 256 KB)
function squeeze(u, how){ return new Response(new Blob([u]).stream().pipeThrough(how)).arrayBuffer().then(function(a){ return new Uint8Array(a); }); }
function Room(o){ this.o = o; this.on = null; this.up = false; this.dead = false; this.parts = {}; this.outP = Promise.resolve(); this.inP = Promise.resolve(); this.lost = 0; }
Room.prototype = {
  open:function(){
    var me = this, o = this.o; this.key = crypto.subtle.importKey('raw', unb64u(o.secret), 'AES-GCM', false, ['encrypt', 'decrypt']);
    if(!o.host) this.pub = crypto.subtle.importKey('raw', unb64u(o.pub), { name:'ECDSA', namedCurve:'P-256' }, false, ['verify']); this.link(); return this;
  },
  link:function(){
    var me = this, sc = window.__clSupa; if(this.dead || !sc) return; if(this.ch) try{ sc.removeChannel(this.ch); }catch(e){}
    this.up = false; this.parts = {}; var ch = this.ch = sc.channel(this.o.topic, { config:{ broadcast:{ self:false } } });
    ch.on('broadcast', { event:'m' }, function(m){ if(me.ch === ch) me.take(m && m.payload); }).subscribe(function(s){
      if(me.dead || me.ch !== ch) return;
      if(s === 'SUBSCRIBED'){ me.up = true; me.lost = 0; if(me.on) me.on({ t:'_up' }); return; }
      if(s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED'){ me.up = false; if(me.on) me.on({ t:'_down' }); clearTimeout(me.re); me.re = setTimeout(function(){ me.link(); }, Math.min(8000, 700 * Math.pow(1.7, me.lost++))); }
    });
  },
  // messages leave one after another, big ones in pieces
  send:function(t, d, to){
    var me = this, o = this.o; this.outP = this.outP.then(function(){
      if(me.dead || !me.up) return; var u = te.encode(JSON.stringify({ t:t, d:d, to:to || undefined })), z = u.length > 900 && typeof CompressionStream === 'function', iv = crypto.getRandomValues(new Uint8Array(12)), id = b64u(crypto.getRandomValues(new Uint8Array(6))), ch = me.ch;
      return (z ? squeeze(u, new CompressionStream('gzip')) : Promise.resolve(u)).then(function(p){ return me.key.then(function(k){ return crypto.subtle.encrypt({ name:'AES-GCM', iv:iv }, k, p); }); }).then(function(ct){
        ct = new Uint8Array(ct); return (o.host ? crypto.subtle.sign({ name:'ECDSA', hash:'SHA-256' }, o.priv, ct) : Promise.resolve(null)).then(function(sg){
          var b = b64(ct), n = Math.ceil(b.length / PIECE) || 1, i = 0, r = o.host ? 'h' : o.mid;
          return (function go(){ if(me.dead || me.ch !== ch) return; ch.send({ type:'broadcast', event:'m', payload:Object.assign({ i:id, k:i, n:n, r:r, d:b.slice(i * PIECE, (i + 1) * PIECE) }, i ? {} : { iv:b64(iv), z:z ? 1 : 0, s:sg ? b64(new Uint8Array(sg)) : undefined }) }); if(++i < n) return wait(45).then(go); })();
        }); });
    }).catch(function(e){ console.warn('[live] not sent', t, e && e.message); });
    return this.outP;
  },
  take:function(p){
    var me = this, o = this.o; if(!p || typeof p.i !== 'string' || !(p.n >= 1 && p.n <= 400) || !(p.k >= 0 && p.k < p.n) || typeof p.d !== 'string') return; if(o.host ? p.r === 'h' : p.r !== 'h') return;   // guests listen to the host, the host to guests
    var q = this.parts[p.i]; if(!q){ if(Object.keys(this.parts).length > 40) this.parts = {}; q = this.parts[p.i] = { a:[], c:0, at:Date.now() }; } if(q.a[p.k] !== undefined) return; q.a[p.k] = p.d; q.c++; if(p.k === 0) q.h = p; if(q.c < p.n) return; delete this.parts[p.i];
    this.inP = this.inP.then(function(){
      var ct = un64(q.a.join('')), h = q.h; return (o.host ? Promise.resolve(true) : me.pub.then(function(k){ return !!h.s && crypto.subtle.verify({ name:'ECDSA', hash:'SHA-256' }, k, un64(h.s), ct); })).then(function(good){
        if(!good){ if(me.on) me.on({ t:'_unsigned' }); return; }
        return me.key.then(function(k){ return crypto.subtle.decrypt({ name:'AES-GCM', iv:un64(h.iv) }, k, ct); }).then(function(a){ a = new Uint8Array(a); return h.z ? squeeze(a, new DecompressionStream('gzip')) : a; }).then(function(a){
          if(a.length > 4e7) return; var m = JSON.parse(td.decode(a)); if(!m || typeof m.t !== 'string' || m.t.charAt(0) === '_' || m.to && m.to !== o.mid) return; m.from = h.r; if(me.on && !me.dead) me.on(m); }); });
    }).catch(function(e){ console.warn('[live] message skipped', e && e.message); });
  },
  close:function(){ this.dead = true; clearTimeout(this.re); try{ if(this.ch) window.__clSupa.removeChannel(this.ch); }catch(e){} this.on = null; }
};
var hidAt = 0;
document.addEventListener('visibilitychange', function(){ if(document.hidden){ hidAt = Date.now(); return; } if(hidAt && Date.now() - hidAt > 4000){ if(H) H.room.link(); if(G) G.room.link(); } hidAt = 0; });   // a phone drops the connection in the background without saying so
addEventListener('online', function(){ if(H) H.room.link(); if(G) G.room.link(); });

/* ---------------- the host ---------------- */
function makeKeys(){ return crypto.subtle.generateKey({ name:'ECDSA', namedCurve:'P-256' }, false, ['sign', 'verify']).then(function(k){ return crypto.subtle.exportKey('raw', k.publicKey).then(function(r){ return { priv:k.privateKey, pub:b64u(new Uint8Array(r)) }; }); }); }
function board(){ try{ return frames.whiteboard.contentWindow.clLB || null; }catch(e){ return null; } }
var starting = null;
function start(){
  if(H) return Promise.resolve(H); if(starting) return starting; var keep = ''; try{ keep = sessionStorage.getItem(MINE) || ''; }catch(e){}
  return starting = makeKeys().then(function(k){ return post('/live/start', { title:(opts && opts.title || '').slice(0, 80), pub:k.pub, resume:keep }).then(function(d){
    H = { code:d.code, cap:d.cap, people:d.people || [], me:d.me, ask:true, sub:shellUser.sub, room:new Room({ host:true, topic:d.topic, secret:d.secret, priv:k.priv }).open() }; try{ sessionStorage.setItem(MINE, d.code); }catch(e){}
    H.beat = setInterval(beat, 60000); var b = board(); if(b) b.hostOn(H.room, hostFace()); paint(); return H; }); }).finally(function(){ starting = null; });
}
function hostFace(){ return { me:H.me, title:function(t){ opts = Object.assign(opts || {}, { title:t }); }, people:function(){ return H ? H.people : []; }, find:function(mid){ return H && H.people.filter(function(p){ return p.mid === mid; })[0] || null; }, refresh:beat, canAsk:function(){ return !!(H && H.ask); }, say:say, changed:function(){ badge(); } }; }
function beat(){ if(!H) return Promise.resolve(); var c = H.code; return post('/live/beat', { code:c }).then(function(d){ if(!H || H.code !== c) return; H.people = d.people || []; paint(); badge(); }).catch(function(e){ if(e.code === 'gone' && H && H.code === c) stop(true); }); }
function stop(quiet){
  if(!H) return; var h = H; H = null; clearInterval(h.beat); try{ sessionStorage.removeItem(MINE); }catch(e){} var b = board(); if(b) b.hostOff(); h.room.send('bye', {}).then(function(){ return wait(150); }).then(function(){ h.room.close(); }); post('/live/end', { code:h.code }).catch(function(){}); badge(); if(!quiet) say('Sharing stopped');
}
function remove(p){
  if(!H) return; busy = 'rm' + p.mid; paint(); var h = H; post('/live/remove', { code:h.code, mid:p.mid }).then(function(d){
    // everyone still welcome fetches the new key; the one who was removed is refused
    return h.room.send('moved', { out:p.mid }).then(function(){ return wait(200); }).then(function(){ if(H !== h) return; var o = h.room.o; h.room.close(); h.people = d.people || []; h.room = new Room({ host:true, topic:d.topic, secret:d.secret, priv:o.priv }).open(); var b = board(); if(b) b.hostOn(h.room, hostFace()); say(p.name + ' removed'); });
  }).catch(function(e){ msg = words(e); }).then(function(){ busy = ''; paint(); badge(); });
}
function badge(){ var b = board(); if(b && b.badge) b.badge(H ? H.people.length : -1); }

/* ---------------- the guest ---------------- */
function enter(d){
  leave(true); G = { code:d.code, title:d.title, host:d.host, me:d.me, mid:d.mid, room:new Room({ host:false, topic:d.topic, secret:d.secret, pub:d.pub, mid:d.mid }).open() };
  try{ sessionStorage.setItem(INN, d.code); localStorage.removeItem(JOIN); }catch(e){} close(); freshBoard(); navTo('whiteboard', true, { joinLive:true });
}
function freshBoard(){ try{ frames.whiteboard.srcdoc = ''; loaded.whiteboard = false; }catch(e){} }
// a friend's time is their own: counted by the lesson clock in the shell, and once a minute by the server
function day(){ var d = new Date(), p = function(n){ return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function timeUp(){ if(G) leave(); try{ close(); clLimits.paywall('lesson'); }catch(e){} }
setInterval(function(){ if(!G || document.hidden) return; var g = G, b = board(); if(!b || !b.watching || !b.watching()) return; post('/live/watch', { code:g.code, day:day() }).catch(function(e){ if(e.code === 'plan_limit' && G === g) b.timeUp(); }); }, 60000);
function rekey(){ var g = G; if(!g || g.re) return; g.re = true; post('/live/join', { code:g.code, day:day() }).then(function(d){ if(G !== g) return; var on = g.room.on; g.room.close(); g.room = new Room({ host:false, topic:d.topic, secret:d.secret, pub:d.pub, mid:d.mid }); g.room.on = on; g.room.open(); var b = board(); if(b && b.moved) b.moved(g.room); }, function(e){ if(G === g && e.code === 'plan_limit') timeUp(); else if(G === g && e.told) over(e.code === 'removed' ? 'You were removed' : 'Lesson ended'); }).then(function(){ setTimeout(function(){ g.re = false; }, 4000); }); }
function leave(quiet){ if(!G) return; var g = G; G = null; try{ sessionStorage.removeItem(INN); }catch(e){} g.room.send('bye', {}).then(function(){ g.room.close(); }); post('/live/leave', { code:g.code }).catch(function(){}); if(!quiet){ navTo('home', true, null); freshBoard(); } }
function over(text){ if(!G) return; var g = G; G = null; g.room.close(); try{ sessionStorage.removeItem(INN); }catch(e){} card({ face:g.host, h:text, yes:'OK', go:function(){ close(); } }); navTo('home', true, null); freshBoard(); }

/* ---------------- sheets ---------------- */
var CSS = '#lv-overlay{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));background:rgba(11,20,64,.45);font-family:"DM Sans",system-ui,sans-serif;color:#0B1440;animation:lvF .2s ease both}html.cl-dark #lv-overlay{background:rgba(225,228,234,.62)}@keyframes lvF{from{opacity:0}}@keyframes lvU{from{opacity:0;transform:translateY(22px) scale(.98)}}' +
  '#lv{position:relative;width:100%;max-width:460px;max-height:100%;display:flex;flex-direction:column;background:#fff;border-radius:30px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(11,20,64,.5);animation:lvU .38s cubic-bezier(.2,.85,.3,1.05) both;outline:none}#lv *{box-sizing:border-box}' +
  '#lv .hd{position:relative;flex:none;padding:20px 62px 14px 22px}#lv h2{margin:0;font:800 23px/1.15 "DM Sans",system-ui,sans-serif;letter-spacing:-.02em}#lv .hd p{margin:6px -46px 0 0;font:500 14.5px/1.4 "DM Sans",system-ui,sans-serif;color:#475569}#lv .x{position:absolute;right:14px;top:14px;width:40px;height:40px;border:0;border-radius:50%;background:#EEF3FC;color:#0B1440;font:700 16px/1 "DM Sans",system-ui,sans-serif;cursor:pointer}' +
  '#lv .bd{overflow-y:auto;overscroll-behavior:contain;padding:2px 18px 20px;min-height:0}#lv h3{margin:20px 4px 9px;font:800 15px/1.2 "DM Sans",system-ui,sans-serif;color:#0B1440;display:flex;align-items:center;gap:8px}#lv h3 em{font:600 13px/1 "DM Sans",system-ui,sans-serif;color:#64748B;margin-left:auto}' +
  '#lv button.b{border:0;border-radius:999px;min-height:44px;padding:0 18px;background:#0B1440;color:#fff;font:700 15px/1.1 "DM Sans",system-ui,sans-serif;cursor:pointer;white-space:nowrap}#lv button.s{background:#EEF3FC;color:#0B1440}#lv button.w{width:100%}#lv button.sm{min-height:38px;padding:0 14px;font-size:14px}#lv button:disabled{opacity:.55;cursor:default}#lv button.no{background:transparent;color:#B42318;min-height:44px}' +
  '#lv .sh{display:flex;justify-content:space-between;gap:4px;padding:4px 2px 2px}#lv .sh>*{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:7px;padding:4px 0;border:0;border-radius:16px;background:none;color:#0B1440;text-decoration:none;cursor:pointer;font:600 12.5px/1.1 "DM Sans",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}#lv .sh>*:active{background:#EEF3FC}#lv .sh img,#lv .sh svg{width:52px;height:52px;display:block;object-fit:contain}#lv .sh span{white-space:nowrap}#lv .sh a:first-child img{transform:scale(1.14)}@media (max-width:430px){#lv .sh{gap:2px}#lv .sh>*{font-size:11.5px;letter-spacing:-.01em}}' +
  '#lv .r{display:flex;align-items:center;gap:11px;padding:8px 8px 8px 9px;border-radius:20px;background:#F6F9FE;margin:0 0 7px;min-height:60px}#lv .r .n{flex:1;min-width:0;font:700 15.5px/1.2 "DM Sans",system-ui,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lv .r .n small{display:block;margin-top:3px;font:500 13px/1.2 "DM Sans",system-ui,sans-serif;color:#64748B;overflow:hidden;white-space:normal;text-wrap:balance}#lv .r .g{display:flex;gap:6px;flex:none}#lv .r.more{flex-wrap:wrap}#lv .r.more .g{width:100%}#lv .r.more .g .b{flex:1}#lv .bd>h3:first-child{margin-top:4px}#lv .find p{margin:9px 6px 0;text-align:center;font:500 13px/1.4 "DM Sans",system-ui,sans-serif;color:#64748B}#lv .find p+.b{margin-top:10px}.lv-f u{position:absolute;right:-1px;bottom:-1px;width:14px;height:14px;border-radius:50%;background:#22A565;border:2.5px solid #F6F9FE}' +
  '.lv-f{position:relative;flex:none;width:44px;height:44px;border-radius:50%;background:#DBE7FF;display:grid;place-items:center;font:800 18px/1 "DM Sans",system-ui,sans-serif;color:#1D4ED8}.lv-f img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}#lv form{display:flex;gap:8px}#lv input[type=text]{flex:1;min-width:0;height:46px;border:1.5px solid #D5DFF0;border-radius:999px;padding:0 17px;font:500 16px/1 "DM Sans",system-ui,sans-serif;color:#0B1440;background:#fff;outline:none}#lv input[type=text]:focus{border-color:#2563EB;box-shadow:0 0 0 3px rgba(37,99,235,.14)}' +
  '#lv .t{margin:8px 6px 0;font:600 14px/1.4 "DM Sans",system-ui,sans-serif;color:#1D4ED8}#lv .t.bad{color:#B42318}#lv .q{margin:8px 6px 0;font:500 13.5px/1.45 "DM Sans",system-ui,sans-serif;color:#64748B}#lv .sw{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:10px 12px 10px 16px;border:0;border-radius:20px;background:#F6F9FE;text-align:left;cursor:pointer;font:700 15px/1.25 "DM Sans",system-ui,sans-serif;color:#0B1440}#lv .sw small{display:block;margin-top:2px;font:500 13px/1.3 "DM Sans",system-ui,sans-serif;color:#64748B}#lv .sw i{flex:none;margin-left:auto;width:46px;height:28px;border-radius:14px;background:#CBD5E1;position:relative;transition:background .2s}#lv .sw i::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}#lv .sw[aria-checked=true] i{background:#22A565}#lv .sw[aria-checked=true] i::after{transform:translateX(18px)}' +
  '#lv.card{text-align:center;padding:30px 24px 22px;max-width:400px}#lv.card .lv-f{width:92px;height:92px;margin:0 auto 14px;font-size:36px}#lv.card h2{font-size:24px}#lv.card p:empty{margin:0 0 18px}#lv.card p{margin:8px auto 18px;max-width:310px;font:500 15.5px/1.5 "DM Sans",system-ui,sans-serif;color:#475569}#lv.card p b{color:#0B1440}#lv.card .b{width:100%;margin-top:8px}#lv.card .live,.lv-dot{display:inline-flex;align-items:center;gap:7px}.lv-dot i{width:9px;height:9px;border-radius:50%;background:#E5484D;animation:lvP 1.6s ease-in-out infinite}@keyframes lvP{50%{opacity:.35}}' +
  '#lv .sk{height:60px;border-radius:20px;margin:0 0 7px;background:linear-gradient(100deg,#EEF2FA 30%,#F9FBFF 50%,#EEF2FA 70%) 0 0/300% 100%;animation:lvS 1.3s linear infinite}@keyframes lvS{from{background-position:100% 0}to{background-position:-50% 0}}#lv :focus-visible,#lv-bn :focus-visible{outline:3px solid #3B82F6;outline-offset:2px}' +
  '#lv-bn{position:fixed;z-index:2147482400;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);width:min(440px,calc(100vw - 20px));display:flex;align-items:center;gap:11px;padding:10px 10px 10px 12px;border-radius:24px;background:#fff;color:#0B1440;box-shadow:0 18px 44px -14px rgba(11,20,64,.45),0 0 0 1px rgba(11,20,64,.06);font-family:"DM Sans",system-ui,sans-serif;animation:lvD .35s cubic-bezier(.2,.85,.3,1.05) both}@keyframes lvD{from{opacity:0;transform:translate(-50%,-18px)}}#lv-bn div{flex:1;min-width:0;font:700 14.5px/1.25 "DM Sans",system-ui,sans-serif}#lv-bn div small{display:block;margin-top:2px;font:500 13px/1.3 "DM Sans",system-ui,sans-serif;color:#64748B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lv-bn button{flex:none;border:0;border-radius:999px;min-height:44px;padding:0 16px;background:#0B1440;color:#fff;font:700 14.5px/1 "DM Sans",system-ui,sans-serif;cursor:pointer}#lv-bn button.n{background:#EEF3FC;color:#0B1440;width:44px;padding:0}' +
  '@media (max-width:359px){#lv .sh img,#lv .sh svg{width:44px;height:44px}#lv .sh>*{font-size:10.5px;letter-spacing:-.02em}#lv .bd{padding-left:12px;padding-right:12px}#lv .r{gap:8px}#lv .r .g{gap:4px}#lv button.sm{padding:0 11px}#lv .r .n{font-size:14px}#lv .r .n small{font-size:12.5px}#lv .r .lv-f{width:36px;height:36px}#lv .r button[aria-label]{padding:0 8px}}@media (prefers-reduced-motion:reduce){#lv-overlay,#lv,#lv-bn,.lv-dot i,#lv .sk{animation:none!important}}';
function css(){ if(document.getElementById('lv-css')) return; var s = document.createElement('style'); s.id = 'lv-css'; s.textContent = CSS; document.head.appendChild(s); }
function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
function btn(text, cls, go, id){ var b = el('button', cls || 'b', text); b.type = 'button'; b.onclick = go; if(id && busy === id){ b.disabled = true; } return b; }
function face(p){ var f = el('span', 'lv-f'), src = p && window.clAvatar ? clAvatar.src(p.avatar) : '', a = String(p && p.name || '?').charAt(0).toUpperCase(); f.setAttribute('aria-hidden', 'true'); if(src){ var i = el('img'); i.alt = ''; i.draggable = false; i.className = 'cl-keep-img'; i.onerror = function(){ i.replaceWith(document.createTextNode(a)); }; i.src = src; f.appendChild(i); } else f.textContent = a; if(p && p.online) f.appendChild(el('u')).title = 'Online'; return f; }
function shell(cls, label){
  css(); if(!ov){ back = document.activeElement; ov = el('div'); ov.id = 'lv-overlay'; ov.className = 'open'; ov.onclick = function(e){ if(e.target === ov && root && !root.classList.contains('card')) close(); }; ov.onkeydown = keys; document.body.appendChild(ov); }
  var n = el('div', cls || ''); n.id = 'lv'; n.tabIndex = -1; n.setAttribute('role', 'dialog'); n.setAttribute('aria-modal', 'true'); n.setAttribute('aria-label', label); return n;
}
function keys(e){
  if(e.key === 'Escape'){ e.stopPropagation(); close(); return; } if(e.key !== 'Tab' || !root) return;
  var a = [].filter.call(root.querySelectorAll('button:not(:disabled),input,a[href]'), function(x){ return x.offsetParent; }); if(!a.length) return; var i = a.indexOf(document.activeElement); if(e.shiftKey && i <= 0){ e.preventDefault(); a[a.length - 1].focus(); } else if(!e.shiftKey && i === a.length - 1){ e.preventDefault(); a[0].focus(); }
}
function close(){ if(!ov) return; ov.remove(); ov = root = null; msg = ''; askName = ''; try{ if(back && back.focus) back.focus(); }catch(e){} back = null; }
function card(o){   // one thing to read, one thing to tap
  var n = shell('card', o.h); n.appendChild(face(o.face)); if(o.live){ var d = el('span', 'lv-dot', ''); d.appendChild(el('i')); d.appendChild(document.createTextNode('Live now')); d.style.cssText = 'font:700 14px/1 "DM Sans",system-ui,sans-serif;color:#B42318;justify-content:center;margin-bottom:10px'; n.appendChild(d); }
  n.appendChild(el('h2', '', o.h)); var p = el('p'); if(o.b) p.appendChild(el('b', '', o.b)); n.appendChild(p); if(o.t) { var t = el('div', 't bad', o.t); t.style.margin = '-8px 0 14px'; t.setAttribute('role', 'alert'); n.appendChild(t); }
  n.appendChild(btn(o.yes, 'b', o.go, 'card')); if(o.no) n.appendChild(btn(o.no, 'b s', o.nogo || close)); put(n);
}
function put(n){ var top = root && root.querySelector('.bd') ? root.querySelector('.bd').scrollTop : 0, inp = root && document.activeElement === root.querySelector('input'); if(root){ n.style.animation = 'none'; root.replaceWith(n); } else ov.appendChild(n); root = n; var b = n.querySelector('.bd'); if(b) b.scrollTop = top; var i = n.querySelector('input'); if(inp && i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); } else if(!n.contains(document.activeElement)) n.focus({ preventScroll:true }); }

function link(){ return 'https://chalklinestudy.com/join?live=' + H.code; }
function copy(b){
  var t = link(), l = b.querySelector('span'), was = l.textContent, ok = function(){ l.textContent = 'Copied'; setTimeout(function(){ if(b.isConnected) l.textContent = was; }, 1800); };
  (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(ok, function(){ var a = el('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); ok(); }catch(e){} a.remove(); });
}
function words2(){ var t = (opts && opts.title || '').replace(/\s*\(grade[^)]*\)/i, '').trim(); return (t && !/^live lesson$/i.test(t) ? 'Learn ' + t + ' with me, live: ' : 'Join my live lesson: '); }
// one tap opens the app they already use, with the message written, so they only choose who gets it
function shareRow(){
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Mac/.test(ua) && navigator.maxTouchPoints > 1, droid = /Android/.test(ua), L = encodeURIComponent(link()), T = encodeURIComponent(words2() + link()), fb = 'https://www.facebook.com/sharer/sharer.php?u=' + L, w = el('div', 'sh'), logo = function(n){ return '<img src="/social/' + n + '.svg" alt="" draggable="false">'; };
  var a = [['WhatsApp', logo('whatsapp'), 'https://wa.me/?text=' + T]];
  if(ios) a.push(['Messenger', logo('messenger'), 'fb-messenger://share/?link=' + L]); else if(droid) a.push(['Messenger', logo('messenger'), 'intent://share/?link=' + L + '#Intent;scheme=fb-messenger;package=com.facebook.orca;S.browser_fallback_url=' + encodeURIComponent(fb) + ';end']);
  a.push(['Facebook', logo('facebook'), fb]); if(ios || droid) a.push(['Messages', '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="24" fill="#22A565"/><path d="M24 12c-7.700 0-14 4.900-14 11 0 3.500 2.100 6.600 5.300 8.600-.2 1.700-1 3.300-2.300 4.600 2.800-.2 5.200-1.200 7-2.500 1.300.2 2.600.4 4 .4 7.700 0 14-5 14-11.100S31.700 12 24 12z" fill="#fff"/></svg>', 'sms:?&body=' + T]); else a.push(['Email', '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="24" fill="#2563EB"/><path d="M13 17h22v15H13zM13 17l11 9 11-9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/></svg>', 'mailto:?subject=' + encodeURIComponent('Join my live lesson') + '&body=' + T]);
  a.forEach(function(x){ var e = el('a'); e.href = x[2]; if(/^https/.test(x[2])){ e.target = '_blank'; e.rel = 'noopener'; } e.innerHTML = x[1]; e.appendChild(el('span', '', x[0])); e.setAttribute('aria-label', 'Invite with ' + x[0]); w.appendChild(e); });
  var m = el('button'); m.type = 'button'; if(navigator.share && (ios || droid)){ m.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="24" fill="#E6ECF8"/><circle cx="15" cy="24" r="2.800" fill="#0B1440"/><circle cx="24" cy="24" r="2.800" fill="#0B1440"/><circle cx="33" cy="24" r="2.800" fill="#0B1440"/></svg>'; m.appendChild(el('span', '', 'More')); m.onclick = function(){ navigator.share({ title:'Chalkline live lesson', text:words2().replace(/: $/, ''), url:link() }).catch(function(){}); }; }
  else { m.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="24" fill="#E6ECF8"/><path d="M21 27l6-6M19 23l-3 3a5 5 0 0 0 7 7l3-3M29 25l3-3a5 5 0 0 0-7-7l-3 3" fill="none" stroke="#0B1440" stroke-width="2.600" stroke-linecap="round"/></svg>'; m.appendChild(el('span', '', 'Copy link')); m.onclick = function(){ copy(m); }; }
  w.appendChild(m); w.setAttribute('role', 'toolbar'); w.setAttribute('aria-label', 'Invite with'); return w; // a toolbar is also left in one row on phones (index.html, cl-two)
}
function note(b, text, bad){ if(!text) return; var t = el('div', 't' + (bad ? ' bad' : ''), text); t.setAttribute('role', 'status'); b.appendChild(t); }
function paint(){
  if(!opts || root && root.classList.contains('card') || !ov && !opts.want) return; opts.want = false; var inLesson = !!opts.lesson, n = shell('', inLesson ? 'Invite' : 'Friends'), h = el('div', 'hd'), b = el('div', 'bd');
  h.appendChild(el('h2', '', inLesson ? 'Invite' : 'Friends')); var x = btn('✕', 'x', close); x.setAttribute('aria-label', 'Close'); h.appendChild(x); n.appendChild(h); n.appendChild(b);
  if(inLesson){
    if(H){
      b.appendChild(shareRow()); if(H.cap === 1 && H.people.length) b.appendChild(el('div', 'q', 'Pro and Max: up to 5 friends'));
      if(H.people.length){ var hh = el('h3', '', 'In the lesson'); hh.appendChild(el('em', '', H.people.length + ' of ' + H.cap)); b.appendChild(hh); H.people.forEach(function(p){ var r = row(p, 'Level ' + (p.level || 1)); var k = btn('Remove', 'b s sm', function(){ remove(p); }, 'rm' + p.mid); r.g.appendChild(k); b.appendChild(r); }); }
      var sw = el('button', 'sw'); sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(H.ask)); var st = el('span', '', 'Friends can ask Emma'); sw.appendChild(st); sw.appendChild(el('i')); sw.onclick = function(){ H.ask = !H.ask; var bd = board(); if(bd) bd.asking(H.ask); paint(); }; b.appendChild(sw);
    } else if(opts.err){ note(b, opts.err, true); var ag = btn('Try again', 'b w', function(){ opts.err = ''; paint(); begin(); }); ag.style.marginTop = '12px'; b.appendChild(ag); }
    else { b.appendChild(el('div', 'sk')); }
  }
  if(F){
    if(F.asks.length){ b.appendChild(el('h3', '', 'Friend requests')); F.asks.forEach(function(p){ var r = row(p, 'Level ' + (p.level || 1)); r.g.appendChild(btn('Accept', 'b sm', function(){ set(p, 'yes'); }, 'y' + p.name)); var no = btn('✕', 'b s sm', function(){ set(p, 'no'); }); no.setAttribute('aria-label', 'Decline ' + p.name); r.g.appendChild(no); b.appendChild(r); }); }
    if(!inLesson && F.invites.length){ b.appendChild(el('h3', '', 'Invitations')); F.invites.forEach(function(v){ var r = row(v.from, v.title); r.g.appendChild(btn('Join', 'b sm', function(){ join(v.code); })); b.appendChild(r); }); }
    if(!inLesson) near(b);
    b.appendChild(el('h3', '', inLesson ? 'Friends' : 'Your friends'));
    F.friends.forEach(function(p){
      var here = H && H.people.some(function(q){ return q.name === p.name; }), sent = H && H.asked && H.asked[p.name], r = row(p, 'Level ' + (p.level || 1));
      if(inLesson) r.g.appendChild(here ? tag('Here') : sent ? tag('Invited') : (function(){ var k = btn('Invite', 'b sm', function(){ invite(p); }, 'i' + p.name); if(!H) k.disabled = true; return k; })());
      else { if(opts.sure === p.name) acts(r, p, true); var m = btn('⋯', 'b s sm', function(){ opts.sure = p.name; paint(); }); m.setAttribute('aria-label', 'Remove, block or report ' + p.name); if(opts.sure !== p.name) r.g.appendChild(m); }
      b.appendChild(r); });
    var f = el('form'), i = el('input'); i.type = 'text'; i.placeholder = 'Username'; i.maxLength = 16; i.autocapitalize = 'off'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Friend’s username'); i.value = askName; i.oninput = function(){ askName = i.value; }; if(F.friends.length) f.style.marginTop = '10px'; f.appendChild(i); var ad = btn('Add', 'b', null, 'add'); ad.type = 'submit'; f.appendChild(ad); f.onsubmit = function(e){ e.preventDefault(); add(i.value.trim()); }; b.appendChild(f);
    note(b, msg.replace(/^!/, ''), msg.charAt(0) === '!');
    F.sent.forEach(function(p){ var r = row(p, 'Request sent'); r.style.marginTop = '7px'; r.g.appendChild(btn('Cancel', 'b s sm', function(){ set(p, 'remove'); })); b.appendChild(r); });
    if(inLesson){ var fs = btn('Find students like you', 'b s w', function(){ open(null); }); fs.style.margin = '10px 0 0'; b.appendChild(fs); } else if(F.me) b.appendChild(el('div', 'q', 'You: ' + F.me.name));
  } else if(opts.fe) note(b, 'That didn’t work. Try again.', true); else { b.appendChild(el('h3', '', 'Friends')); b.appendChild(el('div', 'sk')); }
  if(inLesson && H){ var e = btn('Stop sharing', 'b no w', function(){ stop(); close(); }); e.style.marginTop = '12px'; b.appendChild(e); }
  put(n);
}
function acts(r, p, friend){ r.classList.add('more'); if(friend) r.g.appendChild(btn('Remove', 'b s sm', function(){ opts.sure = ''; set(p, 'remove'); })); r.g.appendChild(btn('Block', 'b s sm', function(){ opts.sure = ''; set(p, 'block'); })); r.g.appendChild(btn('Report', 'b s sm', function(){ opts.sure = ''; set(p, 'report'); })); r.g.appendChild(btn('Cancel', 'b s sm', function(){ opts.sure = ''; paint(); })); }
var SUBJ = { maths:'Maths', statistics:'Statistics', physics:'Physics', chemistry:'Chemistry', biology:'Biology', science:'Science', economics:'Economics', accounting:'Accounting', business:'Business', finance:'Finance', marketing:'Marketing', geography:'Geography', history:'History', english:'English', languages:'Languages', computing:'Computing', engineering:'Engineering', psychology:'Psychology', sociology:'Sociology', law:'Law', politics:'Politics', philosophy:'Philosophy', medicine:'Medicine', art:'Art', music:'Music' };
var FIND = [['statistics', /statist|probabil|econometr|\bstats?\b/], ['maths', /math|algebra|calcul|geometr|trigon/], ['physics', /physic|mechanics/], ['chemistry', /chem/], ['biology', /biolog|life science|genetic|botany|zoolog|anatom|physiolog/], ['science', /natural science|general science|\bscience\b(?! of)|combined science/], ['economics', /econom/], ['accounting', /account|audit|tax/], ['business', /business|commerce|management|entrepren/], ['finance', /financ|invest/], ['marketing', /marketing|advertis/], ['geography', /geograph/], ['history', /histor/], ['english', /english|literature/], ['languages', /afrikaans|zulu|xhosa|shona|sotho|french|spanish|german|portuguese|mandarin|chinese|latin|language/], ['computing', /comput|program|coding|software|informat|data sci|\bict\b|\bit\b/], ['engineering', /engineer/], ['psychology', /psycholog/], ['sociology', /sociolog|anthropolog/], ['law', /\blaw\b|legal/], ['politics', /politic|government|international relations/], ['philosophy', /philosoph|ethics/], ['medicine', /medic|nursing|pharm|dentist/], ['art', /\bart\b|design|drawing/], ['music', /music/]];
// what they study, as plain subjects: the names they gave their courses never leave the app
function studies(){
  var sub = shellUser.sub; return Promise.resolve(typeof lsGet === 'function' ? lsGet('chalkline:courses:' + sub) : localStorage.getItem('chalkline:courses:' + sub)).catch(function(){ return null; }).then(function(v){ var a = []; try{ a = JSON.parse(v || '[]') || []; }catch(e){}
    var t = a.map(function(x){ return String(x && x.name || x); }).concat(shellUser.major || ''), out = {}; t.forEach(function(x){ x = x.toLowerCase(); var hit = 0; FIND.forEach(function(f){ if(f[0] === 'science' && hit) return; if(f[1].test(x)){ out[f[0]] = 1; hit = 1; } }); }); return Object.keys(out).slice(0, 12); });
}
function show(on){
  busy = 'near'; paint(); return studies().then(function(l){ var o = { on:on, level:shellUser.eduLevel || '', grade:shellUser.grade || '', subjects:l }; return post('/friends/show', o).then(function(d){ F = d; msg = ''; opts && (opts.level = false); try{ localStorage.setItem('chalkline_seen_as:' + shellUser.sub, JSON.stringify(o)); }catch(e){} dot(); }); }).catch(function(e){ if(e.code === 'level'){ if(opts) opts.level = true; } else msg = '!' + words(e); }).then(function(){ busy = ''; paint(); });
}
// a new course or grade: what others match on follows
function keepMe(){ if(!F || !F.near || !F.near.on) return; studies().then(function(l){ var o = JSON.stringify({ on:true, level:shellUser.eduLevel || '', grade:shellUser.grade || '', subjects:l }), k = 'chalkline_seen_as:' + shellUser.sub, was = ''; try{ was = localStorage.getItem(k); }catch(e){} if(was !== o) post('/friends/show', JSON.parse(o)).then(function(d){ F = d; try{ localStorage.setItem(k, o); }catch(e){} dot(); if(root && opts && !root.classList.contains('card')) paint(); }).catch(function(){}); }); }
function common(p){ var s = (p.same || []).map(function(x){ return SUBJ[x] || ''; }).filter(Boolean), t = s.length > 2 ? s.slice(0, 2).join(', ') + ' +' + (s.length - 2) : s.join(', '); return t || 'Same grade'; }
function near(b){
  var N = F.near || { on:false, list:[] };
  if(!N.on){
    var c = el('div', 'find'); 
    if(opts.level){ c.appendChild(el('p', '', 'Add your grade first')); c.appendChild(btn('Open profile', 'b w', function(){ close(); try{ openProfileModal(); }catch(e){} })); } else c.appendChild(btn(busy === 'near' ? 'One moment…' : 'Find students like you', 'b w', function(){ show(true); }, 'near')); if(!opts.level) c.appendChild(el('p', '', 'They’ll see your username, avatar, level and subjects')); b.appendChild(c); return;
  }
  var on = N.list.filter(function(p){ return p.online; }).length, h = el('h3', '', 'Students like you'); h.appendChild(el('em', '', on ? on + ' online' : '')); b.appendChild(h);
  N.list.slice(0, opts.all ? 12 : 5).forEach(function(p){ var r = row(p, common(p)); if(opts.sure === p.name) acts(r, p); else { r.g.appendChild(btn('Add', 'b sm', function(){ addNear(p); }, 'n' + p.name)); var m = btn('⋯', 'b s sm', function(){ opts.sure = p.name; paint(); }); m.setAttribute('aria-label', 'Block or report ' + p.name); r.g.appendChild(m); } b.appendChild(r); });
  if(!opts.all && N.list.length > 5){ var al = btn('Show all', 'b s w sm', function(){ opts.all = true; paint(); }); b.appendChild(al); }
  if(!N.list.length) b.appendChild(el('div', 'q', 'Nobody online yet'));
  var sw = el('button', 'sw'); sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', 'true'); var st = el('span', '', 'Show me to students'); sw.appendChild(st); sw.appendChild(el('i')); sw.onclick = function(){ show(false); }; b.appendChild(sw);
}
function addNear(p){ busy = 'n' + p.name; paint(); post('/friends/ask', { name:p.name }).then(function(d){ msg = d.say === 'friends' ? 'You’re friends' : ''; return load(); }, function(e){ msg = '!' + words(e); }).then(function(){ busy = ''; paint(); }); }
function tag(t){ var s = el('span', '', t); s.style.cssText = 'padding:0 12px;font:700 14px/1 "DM Sans",system-ui,sans-serif;color:#15803D'; return s; }
function row(p, small){ var r = el('div', 'r'), n = el('div', 'n', p.name); r.appendChild(face(p)); n.appendChild(el('small', '', small)); r.appendChild(n); r.g = el('div', 'g'); r.appendChild(r.g); return r; }
function invite(p){ if(!H) return; busy = 'i' + p.name; paint(); post('/live/invite', { code:H.code, name:p.name }).then(function(){ if(H) (H.asked = H.asked || {})[p.name] = 1; msg = ''; }, function(e){ msg = '!' + words(e); }).then(function(){ busy = ''; paint(); }); }
function add(name){
  if(!name) return; if(!/^[A-Za-z0-9_]{3,16}$/.test(name)){ msg = '!Check the username'; return paint(); } busy = 'add'; msg = ''; paint();
  post('/friends/ask', { name:name }).then(function(d){ askName = ''; msg = d.say === 'friends' ? 'You’re friends' : d.say === 'already' ? 'Already friends' : 'Request sent'; return load(); }, function(e){ msg = '!' + words(e); }).then(function(){ busy = ''; paint(); });
}
function set(p, what){ busy = 'y' + p.name; paint(); post('/friends/set', { name:p.name, what:what }).then(function(){ msg = what === 'block' ? p.name + ' blocked' : what === 'report' ? p.name + ' reported and blocked' : ''; return load(); }, function(e){ msg = '!' + words(e); }).then(function(){ busy = ''; paint(); }); }
function load(){ return post('/friends', {}).then(function(d){ F = d; dot(); return d; }); }
// the row on the Dashboard, and the dot on Friends in the sidebar
function strip(){ try{ var N = F.near || { on:false, list:[] }, on = N.list.filter(function(p){ return p.online; }), pals = F.friends.filter(function(p){ return p.online; }), src = function(p){ return window.clAvatar ? clAvatar.src(p.avatar) : ''; }; frames.home.contentWindow.postMessage({ clFriends:{ on:N.on, asks:F.asks.length, invites:F.invites.length, near:on.length, pals:pals.length, faces:F.asks.concat(pals, on, N.list).map(src).filter(function(x, i, a){ return x && a.indexOf(x) === i; }).slice(0, 3) } }, '*'); }catch(e){} }
function here(){ if(!signedIn() || document.hidden || !F || !F.near || !F.near.on) return; post('/friends/here', {}).catch(function(){}); }
setInterval(here, 120000); setInterval(function(){ if(root && opts && !opts.lesson && !root.classList.contains('card') && !busy && !document.hidden && !opts.sure && !askName) load().then(paint).catch(function(){}); }, 40000);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) setTimeout(here, 1500); });
function dot(){ strip(); try{ var n = F ? F.asks.length + F.invites.length : 0; Object.keys(frames).forEach(function(k){ var d = frames[k].contentDocument; if(!d) return; d.querySelectorAll('.sb-friends').forEach(function(a){ a.classList.toggle('new', n > 0); }); }); }catch(e){} }
function begin(){ start().catch(function(e){ if(opts) opts.err = e && e.told ? e.message : 'That didn’t work. Try again.'; }).then(paint); }
function open(lesson){
  if(!signedIn()){ try{ openStartModal(true); }catch(e){} return; } if(G){ guestSheet(); return; }
  close(); opts = { lesson:!!lesson, title:lesson && lesson.title || '', want:true, err:'', fe:false, sure:'', all:false, level:false }; paint(); if(lesson) begin(); load().catch(function(){ if(opts) opts.fe = true; }).then(paint);
}
function guestSheet(){ card({ face:G.host, live:true, h:'Leave the lesson?', yes:'Stay', go:close, no:'Leave', nogo:function(){ close(); leave(); } }); }

/* ---------------- joining ---------------- */
function join(code){
  code = String(code || ''); if(!/^[A-Za-z0-9]{16,24}$/.test(code)) return; hideBanner(); if(G && G.code === code) return; opts = null; var peek = null;
  function show(t){
    if(!peek){ return; } if(!peek.open){ try{ localStorage.removeItem(JOIN); }catch(e){} card({ face:peek.host, h:'Lesson ended', yes:'OK', go:close }); return; }
    var inn = signedIn(); card({ face:peek.host, live:true, h:peek.host.name + ' invited you', b:peek.title, t:t || '', yes:inn ? busy === 'card' ? 'Joining…' : 'Join' : 'Sign in free to join', no:'Not now', nogo:function(){ try{ localStorage.removeItem(JOIN); }catch(e){} if(inn) post('/live/nothanks', { code:code }).catch(function(){}); close(); },
      go:function(){ if(!signedIn()){ keep(code); close(); try{ openStartModal(true); }catch(e){} return; } if(H) stop(true); try{ window.__chalkUnlock && window.__chalkUnlock(); }catch(e){} busy = 'card'; show(); clLimits.gate('lessonSec').then(function(ok){ if(!ok){ var e = new Error(); e.code = 'plan_limit'; e.wall = true; throw e; } return post('/live/join', { code:code, day:day() }); }).then(function(d){ busy = ''; enter(d); }, function(e){ busy = ''; if(e.code === 'plan_limit'){ close(); if(!e.wall) timeUp(); } else if(e.code === 'gone'){ peek.open = false; show(); } else show(words(e)); }); } });
  }
  post2('/live/peek', { code:code }).then(function(d){ peek = d; show(); }, function(){ card({ h:'The lesson didn’t open', yes:'Try again', go:function(){ close(); join(code); }, no:'Not now' }); });
}
function post2(path, o){ return workerFetch(path, { method:'POST', body:JSON.stringify(o) }).then(function(r){ if(!r.ok) throw new Error('peek'); return r.json(); }); }
function keep(code){ try{ localStorage.setItem(JOIN, JSON.stringify({ code:code, at:Date.now() })); }catch(e){} }
function kept(){ try{ var j = JSON.parse(localStorage.getItem(JOIN) || 'null'); return j && Date.now() - j.at < 36e5 ? j.code : ''; }catch(e){ return ''; } }
// once the welcome questions and the avatar are done (the tour waits for this too)
var askedFor = '';
function afterSignIn(){
  if(!signedIn()) return; var inn = ''; try{ inn = sessionStorage.getItem(INN) || ''; }catch(e){}
  if(inn && !G){ post('/live/join', { code:inn, day:day() }).then(function(d){ if(!G) enter(d); }, function(e){ if(e.told) try{ sessionStorage.removeItem(INN); }catch(x){} }); return; }   // the page was refreshed in the middle of a friend's lesson
  var c = kept(); if(!c || G || askedFor === c) return look(true); if(document.querySelector('#profile-modal-overlay.open,#av-overlay,#start-modal-overlay.open') || window.clAvatar && (clAvatar.asking() || clAvatar.due())){ setTimeout(afterSignIn, 600); return; } askedFor = c; join(c);
}
// invitations and friend requests show themselves once, quietly, at the top
function look(first){ if(!signedIn() || G || first && Date.now() - lastLook < 20000) return Promise.resolve(); lastLook = Date.now(); return load().then(function(d){ if(first){ keepMe(); here(); } if(msg.charAt(0) !== '!') msg = ''; if(root && opts && !root.classList.contains('card')) paint(); var v = d.invites[0]; if(v && bannerAt !== v.code + 'i') return banner(v.code + 'i', v.from, v.from.name + ' invited you', v.title, 'Join', function(){ join(v.code); }); var a = d.asks[0]; if(a && !root && bannerAt !== a.name + 'a') banner(a.name + 'a', a, a.name, 'Friend request', 'See', function(){ open(null); }); }).catch(function(){}); }
function hideBanner(){ var b = document.getElementById('lv-bn'); if(b) b.remove(); }
function banner(id, who, h, p, yes, go){ css(); hideBanner(); bannerAt = id; var b = el('div'); b.id = 'lv-bn'; b.setAttribute('role', 'status'); b.appendChild(face(who)); var d = el('div', '', h); d.appendChild(el('small', '', p)); b.appendChild(d); b.appendChild(btn(yes, 'y', function(){ hideBanner(); go(); })); var x = btn('✕', 'n', hideBanner); x.setAttribute('aria-label', 'Close'); b.appendChild(x); document.body.appendChild(b); setTimeout(function(){ if(b.isConnected) b.remove(); }, 25000); }

window.ClLive = {
  open:open, join:join, look:look, strip:function(){ if(F) strip(); }, leave:leave, close:close, signedIn:afterSignIn, keep:keep,
  guest:function(){ return G ? { room:G.room, host:G.host, me:G.me, title:G.title, over:over, timeUp:timeUp, rekey:rekey, leave:function(){ guestSheet(); }, say:say } : null; },
  host:function(){ return H ? { room:H.room, face:hostFace() } : null; },
  // called by navTo: another page was opened, or their own whiteboard
  nav:function(page, p){ if(G && !(page === 'whiteboard' && p && p.joinLive)){ var g = G; if(page === 'whiteboard' && !p) return; leave(true); freshBoard(); void g; } },
  out:function(){ if(H) stop(true); if(G) leave(true); F = null; opts = null; close(); hideBanner(); },
  _state:function(){ return { H:H, G:G, F:F }; }
};
})();
