/* THE LEADERBOARD: the top five students in the world and your own place. Opened from the sidebar and from the end of a quiz (openLeaderboard in index.html).
   It shows only what the worker sends: usernames, avatars (our own pictures, app/avatars), levels, points, medals and ranks. ClBoard.open() / ClBoard.close() */
(function(){
'use strict';
var root = null, back = null, data = null, busy = false, at = 0;
var METAL = { gold:['#FFF1B0', '#FFC93C', '#D98B0C', '#8A5206'], silver:['#FFFFFF', '#CBD7E8', '#8E9FBC', '#4C5B77'], bronze:['#FFDDBD', '#E29A5E', '#A95A24', '#5F2D0D'] };
function coin(k, size, label, no){
  var m = METAL[k], id = 'lb' + k + (++at);
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 40 40" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".45" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[2] + '"/></linearGradient></defs>' +
    '<circle cx="20" cy="20" r="19" fill="url(#' + id + ')"/><circle cx="20" cy="20" r="14.6" fill="none" stroke="' + m[2] + '" stroke-width="1.8" opacity=".75"/>' + (no ? '<text x="20" y="27" text-anchor="middle" font-family="DM Sans,system-ui,sans-serif" font-weight="800" font-size="20" fill="' + m[3] + '">' + no + '</text>' : '<path d="M20 9.6l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1-6.3-3.5-6.3 3.5 1.3-7.1-5.2-4.9 7.1-.9z" fill="' + m[0] + '" stroke="' + m[3] + '" stroke-opacity=".45" stroke-width="1.1" stroke-linejoin="round"/>') + '</svg>';
}
var CSS = '#lb-ov{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));background:rgba(11,20,64,.45);font-family:"DM Sans",system-ui,sans-serif;color:#0B1440;animation:lbF .2s ease both}' +
  'html.cl-dark #lb-ov{background:rgba(225,228,234,.62)}@keyframes lbF{from{opacity:0}}@keyframes lbU{from{opacity:0;transform:translateY(22px) scale(.98)}}' +
  '#lb{position:relative;width:100%;max-width:480px;max-height:100%;display:flex;flex-direction:column;background:#fff;border-radius:30px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(11,20,64,.5);animation:lbU .38s cubic-bezier(.2,.85,.3,1.05) both;outline:none}' +
  '#lb .hd{position:relative;flex:none;background:linear-gradient(120deg,#2563EB,#4F8DFB);color:#fff;padding:20px 134px 18px 22px;min-height:52px}#lb .hd h2{margin:0;font:800 25px/1.12 "DM Sans",system-ui,sans-serif;letter-spacing:-.02em;color:#fff}#lb .hd p{margin:4px 0 0;font:600 14px/1.35 "DM Sans",system-ui,sans-serif;color:rgba(255,255,255,.88)}' +
  '#lb .hd img{position:absolute;right:52px;bottom:-9px;width:82px;height:auto;filter:drop-shadow(0 7px 7px rgba(11,20,64,.3))!important}#lb .x{position:absolute;right:12px;top:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.94);color:#0B1440;font:700 18px/1 system-ui;cursor:pointer;z-index:2;padding:0}' +
  '#lb .bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 12px 16px}#lb ol{list-style:none;margin:0;padding:0;display:grid;gap:7px}' +
  '#lb .r{display:grid;grid-template-columns:34px 48px minmax(0,1fr) auto;align-items:center;gap:10px;min-height:66px;padding:8px 14px 8px 8px;border-radius:20px;background:#F4F7FC;animation:lbU .4s cubic-bezier(.2,.85,.3,1) both}' +
  '#lb .r.p1{background:#FFF3CD}#lb .r.p2{background:#EAF0F8}#lb .r.p3{background:#FFE9DA}#lb .r.me{background:#DCEBFF;box-shadow:inset 0 0 0 2.5px #2563EB}' +
  '#lb .n{justify-self:center;position:relative;display:flex;align-items:center;justify-content:center;font:800 17px/1 "DM Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#475569;min-width:34px}#lb .n svg{display:block}#lb .n.long{font-size:13px}' +
  '#lb .f{position:relative;width:48px;height:48px;border:0;padding:0;border-radius:50%;background:#C9D8F2;color:#0B1440;display:grid;place-items:center;font:800 19px/1 "DM Sans",system-ui,sans-serif}#lb .f img{width:100%;height:100%;display:block;border-radius:50%}#lb .f b{position:absolute;right:-5px;bottom:-3px;min-width:22px;height:22px;padding:0 4px;box-sizing:border-box;display:grid;place-items:center;border:2px solid #fff;border-radius:99px;background:#0B1440;color:#fff;font:800 11px/1 "DM Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums}' +
  '#lb .u{min-width:0}#lb .u b{display:flex;align-items:center;gap:7px;font:800 16px/1.2 "DM Sans",system-ui,sans-serif;min-width:0}#lb .u b>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lb .you{flex:none;background:#2563EB;color:#fff;border-radius:99px;padding:3px 8px;font:800 11.5px/1.1 "DM Sans",system-ui,sans-serif}' +
  '#lb .m{display:flex;align-items:center;gap:10px;margin-top:4px;font:700 13px/1 "DM Sans",system-ui,sans-serif;color:#475569;font-variant-numeric:tabular-nums}#lb .m .you{color:#fff;margin-right:-2px}#lb .m span{display:inline-flex;align-items:center;gap:4px}#lb .m svg{display:block}' +
  '#lb .pt{text-align:right;font:800 19px/1 "DM Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums}#lb .pt small{display:block;margin-top:3px;font:600 12px/1 "DM Sans",system-ui,sans-serif;color:#64748B}' +
  '#lb .gap{display:flex;justify-content:center;gap:5px;padding:9px 0 10px}#lb .gap i{width:5px;height:5px;border-radius:50%;background:#B6C2D6}' +
  '#lb .nm{display:flex;align-items:center;gap:8px;margin:12px 4px 0}#lb .nm p{flex:1;margin:0;font:500 14px/1.45 "DM Sans",system-ui,sans-serif;color:#475569}#lb button.t{flex:none;border:0;border-radius:99px;background:#EEF2FA;color:#0B1440;font:700 14px/1 "DM Sans",system-ui,sans-serif;padding:12px 16px;cursor:pointer}#lb button.go{background:#0B1440;color:#fff}#lb button:disabled{opacity:.55;cursor:default}' +
  '#lb form{display:flex;flex-wrap:wrap;gap:8px;margin:12px 4px 0}#lb form input{flex:1 1 170px;min-width:0;height:44px;box-sizing:border-box;border:2px solid #D5DFEE;border-radius:14px;padding:0 13px;font:700 16px/1 "DM Sans",system-ui,sans-serif;color:#0B1440;background:#fff}#lb form input:focus{outline:none;border-color:#2563EB}#lb form p{flex:1 0 100%;margin:0;font:600 13.5px/1.4 "DM Sans",system-ui,sans-serif;color:#64748B}#lb form p.bad{color:#B4311C}' +
  '#lb .how{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 16px;margin:14px 0 0;padding:12px 0 0;border-top:1px solid #E6ECF6;font:700 13.5px/1 "DM Sans",system-ui,sans-serif;color:#475569}#lb .how span{display:inline-flex;align-items:center;gap:6px}' +
  '#lb .msg{text-align:center;padding:26px 18px 20px}#lb .msg h3{margin:0 0 6px;font:800 20px/1.2 "DM Sans",system-ui,sans-serif;color:#0B1440}#lb .msg p{margin:0 auto 16px;max-width:330px;font:500 15px/1.5 "DM Sans",system-ui,sans-serif;color:#475569}#lb .msg .cs{display:flex;justify-content:center;margin:0 0 14px}#lb .msg .cs svg{margin:0 -5px}#lb .msg .cs svg:nth-child(2){transform:translateY(-9px) scale(1.18);z-index:1}' +
  '#lb .sk{height:62px;border-radius:20px;background:linear-gradient(100deg,#EEF2FA 30%,#F9FBFF 50%,#EEF2FA 70%) 0 0/300% 100%;animation:lbS 1.3s linear infinite}@keyframes lbS{from{background-position:100% 0}to{background-position:-50% 0}}' +
  '#lb :focus-visible{outline:3px solid #3B82F6;outline-offset:2px}#lb:focus-visible{outline:none}' +
  'html.cl-dark #lb .hd,html.cl-dark #lb .r,html.cl-dark #lb .how svg,html.cl-dark #lb .cs svg{filter:invert(1) hue-rotate(180deg)}html.cl-dark #lb .hd img,html.cl-dark #lb .r img{filter:none!important}' +
  '@media (max-width:359px){#lb .r{grid-template-columns:30px 40px minmax(0,1fr) auto;gap:8px;padding:8px 11px 8px 6px}#lb .f{width:40px;height:40px}#lb .n{min-width:0}#lb .m{gap:7px}#lb .hd{padding-right:112px;padding-left:18px}#lb .hd h2{font-size:21px}#lb .hd img{width:60px;right:50px;bottom:-5px}}@media (max-height:480px){#lb .hd{padding-top:12px;padding-bottom:10px}#lb .hd img{width:58px;bottom:-4px}}@media (prefers-reduced-motion:reduce){#lb-ov,#lb,#lb .r,#lb .sk{animation:none}}';
function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
var num = function(n){ return Number(n || 0).toLocaleString('en'); };
function medals(s){
  var d = el('div', 'm'); [['gold', 'gold'], ['silver', 'silver'], ['bronze', 'bronze']].forEach(function(k){ var x = el('span'); x.innerHTML = coin(k[0], 16); x.appendChild(document.createTextNode(num(s[k[0]]))); x.setAttribute('aria-label', num(s[k[0]]) + ' ' + k[1]); d.appendChild(x); }); return d;
}
// the avatar with the level on it; the first letter of the username until they have chosen one
function face(s){
  var f = el('span', 'f'), src = window.clAvatar ? clAvatar.src(s.avatar) : ''; f.setAttribute('role', 'img'); f.setAttribute('aria-label', 'Level ' + (s.level || 1));
  if(src){ var i = el('img'); i.alt = ''; i.draggable = false; i.onerror = function(){ i.replaceWith(document.createTextNode(s.username.charAt(0).toUpperCase())); }; i.src = src; f.appendChild(i); } else f.appendChild(document.createTextNode(s.username.charAt(0).toUpperCase()));
  f.appendChild(el('b', '', num(s.level || 1))); return f;
}
function row(s, i, me){
  var r = el(me === 'own' ? 'div' : 'li', 'r' + (s.rank <= 3 && s.rank ? ' p' + s.rank : '') + (me ? ' me' : '')); r.style.animationDelay = i * 50 + 'ms'; if(me) r.setAttribute('aria-current', 'true');
  var n = el('div', 'n' + (s.rank > 9999 ? ' long' : '')); if(s.rank && s.rank <= 3) n.innerHTML = coin(['gold', 'silver', 'bronze'][s.rank - 1], 32, 'Rank ' + s.rank, s.rank); else { n.textContent = s.rank ? num(s.rank) : '–'; n.setAttribute('aria-label', s.rank ? 'Rank ' + num(s.rank) : 'No rank yet'); }
  var u = el('div', 'u'), b = el('b'); b.appendChild(el('span', '', s.username)); u.appendChild(b); var ml = medals(s); if(me) ml.insertBefore(el('span', 'you', 'You'), ml.firstChild); u.appendChild(ml);
  var p = el('div', 'pt', num(s.points)); p.appendChild(el('small', '', s.points === 1 ? 'point' : 'points')); r.appendChild(n); r.appendChild(face(s)); r.appendChild(u); r.appendChild(p); return r;
}
function body(){ return root.querySelector('.bd'); }
function how(b){ var h = el('div', 'how'); [['gold', '100 points'], ['silver', '70'], ['bronze', '50']].forEach(function(k){ var x = el('span'); x.innerHTML = coin(k[0], 18); x.appendChild(document.createTextNode(k[1])); x.setAttribute('aria-label', k[0] + ' medal: ' + k[1]); h.appendChild(x); }); b.appendChild(h); }
function message(title, text, btn, fn){
  var b = body(), m = el('div', 'msg'), c = el('div', 'cs'); b.textContent = ''; c.innerHTML = coin('silver', 46) + coin('gold', 46) + coin('bronze', 46); m.appendChild(c); m.appendChild(el('h3', '', title)); m.appendChild(el('p', '', text));
  if(btn){ var g = el('button', 't go', btn); g.type = 'button'; g.onclick = fn; m.appendChild(g); } b.appendChild(m); return m;
}
function loading(){ var b = body(); b.textContent = ''; b.setAttribute('aria-busy', 'true'); for(var i = 0; i < 5; i++){ var s = el('div', 'sk'); s.style.marginBottom = '7px'; b.appendChild(s); } var t = el('span', '', 'Loading the leaderboard'); t.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; b.appendChild(t); }
function show(){
  var b = body(), top = data.top || [], me = data.me; b.removeAttribute('aria-busy'); b.textContent = '';
  root.querySelector('.hd p').textContent = data.students > 5 ? 'Top 5 of ' + num(data.students) + ' students worldwide' : 'Top students worldwide';
  if(!top.length){ message('Be the first', 'Finish a quiz with at least half the answers right to win a medal and take first place.', me ? '' : 'Got it', close); name(body(), me); how(body()); return; }
  var ol = el('ol'); ol.setAttribute('aria-label', 'Top five'); top.forEach(function(s, i){ ol.appendChild(row(s, i, s.me)); }); b.appendChild(ol);
  if(!top.some(function(s){ return s.me; })){
    if(me && me.points){ var g = el('div', 'gap'); g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i><i></i><i></i>'; b.appendChild(g); b.appendChild(row(me, 6, 'own')); }
    else { var n = el('div', 'nm'); n.appendChild(el('p', '', 'You’re not ranked yet. Finish a quiz with at least half the answers right to win your first medal and your place in the world.')); b.appendChild(n); }
  }
  name(b, me); how(b);
}
// the name other students see
function name(b, me){
  if(!me) return; var w = el('div', 'nm'), p = el('p'); p.appendChild(document.createTextNode('Others see you as ')); p.appendChild(el('strong', '', me.username)); w.appendChild(p); var a = el('button', 't', 'Avatar'), c = el('button', 't', 'Name'); a.type = c.type = 'button'; a.setAttribute('aria-label', 'Change your avatar'); c.setAttribute('aria-label', 'Change your name on the leaderboard'); a.onclick = function(){ try{ clAvatar.open().catch(function(){}); }catch(e){} }; w.appendChild(a); w.appendChild(c); b.appendChild(w);
  c.onclick = function(){
    var f = el('form'), i = el('input'), s = el('button', 't go', 'Save'), note = el('p', '', 'Letters, numbers or _. Please don’t use your full name.'); i.value = me.username; i.maxLength = 16; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.setAttribute('aria-label', 'Your username'); s.type = 'submit'; note.setAttribute('role', 'status'); f.appendChild(i); f.appendChild(s); f.appendChild(note); w.replaceWith(f); i.focus(); i.select();
    f.onsubmit = function(e){
      e.preventDefault(); var v = i.value.trim(), bad = function(t){ note.textContent = t; note.className = 'bad'; s.disabled = false; s.textContent = 'Save'; i.focus(); };
      if(v === me.username){ f.replaceWith(w); return; } if(!/^[A-Za-z0-9_]{3,16}$/.test(v)) return bad('Use 3 to 16 letters, numbers or _.');
      s.disabled = true; s.textContent = 'Saving…';
      post('/leaderboard/name', { name:v }).then(function(r){ if(!root) return; if(r.ok){ me.username = r.d.username; data.top.forEach(function(x){ if(x.me) x.username = me.username; }); show(); } else bad(r.d && r.d.error && r.d.error.code === 'name' ? r.d.error.message : 'That didn’t save. Please try again.'); }, function(){ if(root) bad('That didn’t save. Please try again.'); });
    };
  };
}
function post(path, o){ return Promise.resolve(window.clAuthToken ? clAuthToken() : null).then(function(){ return workerFetch(path, { method:'POST', body:JSON.stringify(o || {}) }); }).then(function(r){ return r.json().catch(function(){ return null; }).then(function(d){ return { ok:r.ok && !!d, status:r.status, d:d }; }); }); }
// their own avatar and XP go along, so their row is up to date
function mine0(){ try{ return clAvatar.ok(shellUser.avatar) ? { avatar:shellUser.avatar, xp:clAvatar.xp() } : {}; }catch(e){ return {}; } }
function load(){
  if(busy) return; if(!data) loading();
  if(!signedIn()){ signIn(); return; } busy = true;
  var mine = root, slow = new Promise(function(_, no){ setTimeout(function(){ no(new Error('slow')); }, 15000); });
  Promise.race([post('/leaderboard', mine0()), slow]).then(function(r){ busy = false; if(root !== mine){ if(root) load(); return; } if(r.status === 401){ signIn(); return; } if(!r.ok || !r.d.top) throw new Error('board ' + r.status); data = r.d; show(); })
    .catch(function(){ busy = false; if(root !== mine || !root) return; if(data) return; body().removeAttribute('aria-busy'); message('The leaderboard is taking a break', 'It didn’t load this time. Your points and medals are safe.', 'Try again', load); });
}
function signedIn(){ try{ var s = readWorkerSession(); return !!(s && s.token); }catch(e){ return true; } }
function signIn(){ body().removeAttribute('aria-busy'); message('Sign in to see it', 'Sign in to see the top students and win your own place.', 'Sign in', function(){ close(); try{ openStartModal(true); }catch(e){} }); }
function keys(e){
  if(window.ClAvatars && ClAvatars.isOpen()) return;
  if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); return; } if(e.key !== 'Tab') return;
  var f = [].filter.call(root.querySelectorAll('button,input'), function(x){ return !x.disabled && x.offsetParent; }), a = f[0], z = f[f.length - 1]; if(!f.length) return; if(e.shiftKey && (document.activeElement === a || document.activeElement === root.firstChild)){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
}
function open(){
  if(root) return; back = document.activeElement; if(!document.getElementById('lb-css')){ var st = el('style'); st.id = 'lb-css'; st.textContent = CSS; document.head.appendChild(st); }
  root = el('div'); root.id = 'lb-ov'; root.innerHTML = '<div id="lb" role="dialog" aria-modal="true" aria-labelledby="lb-t" tabindex="-1"><div class="hd"><h2 id="lb-t">Leaderboard</h2><p>Top students worldwide</p><img src="app/candy/trophy.webp" alt="" draggable="false"></div><button type="button" class="x" aria-label="Close">✕</button><div class="bd"></div></div>';
  root.addEventListener('mousedown', function(e){ if(e.target === root) close(); }); root.querySelector('.x').onclick = close; document.addEventListener('keydown', keys, true); document.body.appendChild(root); root.firstChild.focus();
  data = null; load();
}
function close(){ if(!root) return; root.remove(); root = null; document.removeEventListener('keydown', keys, true); try{ if(back && back.focus) back.focus(); }catch(e){} }
// a new avatar was chosen while the board is open
function newFace(id){ if(!root || !data) return; if(data.me) data.me.avatar = id; (data.top || []).forEach(function(x){ if(x.me) x.avatar = id; }); show(); }
window.ClBoard = { open:open, close:close, face:newFace };
})();
