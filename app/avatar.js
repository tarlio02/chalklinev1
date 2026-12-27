/* CHOOSE YOUR AVATAR: opened once after signing in, and later from the Dashboard, the profile and the leaderboard (clAvatar in index.html).
   The pictures are app/avatars/a1-a24: cute toy animals, our own drawings; the server knows the same names. ClAvatars.open({ first, current, save }) / close() */
(function(){
'use strict';
var ALL = [['a1', 'Fox with a scarf'], ['a2', 'Panda'], ['a3', 'Unicorn'], ['a4', 'Frog'], ['a5', 'Koala'], ['a6', 'Ginger cat with headphones'], ['a7', 'Penguin in a woolly hat'], ['a8', 'Bear with glasses'], ['a9', 'Axolotl'], ['a10', 'Lion'], ['a11', 'Black cat'], ['a12', 'Elephant'], ['a13', 'Owl in a graduation cap'], ['a14', 'Puppy'], ['a15', 'Dinosaur'], ['a16', 'Bunny'], ['a17', 'Sheep'], ['a18', 'Tiger'], ['a19', 'Robot'], ['a20', 'Hedgehog'], ['a21', 'Pig'], ['a22', 'Raccoon'], ['a23', 'Chick'], ['a24', 'Cow']];
var root = null, back = null, opt = null, pick = '';
var CSS = '#av-overlay{position:fixed;inset:0;z-index:2147482500;display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));background:rgba(11,20,64,.5);font-family:"DM Sans",system-ui,sans-serif;color:#0B1440;animation:avF .2s ease both}' +
  'html.cl-dark #av-overlay{background:rgba(225,228,234,.62)}@keyframes avF{from{opacity:0}}@keyframes avU{from{opacity:0;transform:translateY(22px) scale(.98)}}@keyframes avP{from{transform:scale(.8);opacity:.3}}' +
  '#av{position:relative;width:100%;max-width:520px;max-height:100%;display:flex;flex-direction:column;background:#fff;border-radius:30px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(11,20,64,.5);animation:avU .38s cubic-bezier(.2,.85,.3,1.05) both;outline:none}' +
  '#av .hd{flex:none;display:flex;align-items:center;gap:16px;background:#0B1440;color:#fff;padding:18px 20px}#av .hd>div{flex:1;min-width:0}#av.x .hd{padding-right:58px}#av h2{margin:0;font:800 23px/1.15 "DM Sans",system-ui,sans-serif;letter-spacing:-.02em;color:#fff}#av .hd p{margin:5px 0 0;font:500 14px/1.4 "DM Sans",system-ui,sans-serif;color:rgba(255,255,255,.82)}' +
  '#av .pv{flex:none;width:88px;height:88px;border-radius:50%;box-sizing:border-box;border:3px solid #fff;background:#24336F;overflow:hidden;display:grid;place-items:center}#av .pv img{width:100%;height:100%;display:block;animation:avP .28s cubic-bezier(.2,.9,.3,1.2) both}#av .pv svg{width:46px;height:46px;opacity:.7}' +
  '#av .x{position:absolute;right:12px;top:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.94);color:#0B1440;font:700 18px/1 system-ui;cursor:pointer;padding:0;z-index:2}' +
  '#av .gr{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:12px;padding:18px 18px 20px;align-content:start}' +
  '#av .gr button{position:relative;aspect-ratio:1;width:100%;border:0;padding:0;border-radius:50%;background:#E8EEF9;cursor:pointer;transition:transform .16s,box-shadow .16s;box-shadow:0 0 0 0 #2563EB;-webkit-tap-highlight-color:transparent}#av .gr img{display:block;width:100%;height:100%;border-radius:50%}' +
  '#av .gr button[aria-checked=true]{box-shadow:0 0 0 3px #fff,0 0 0 6.5px #2563EB}#av .gr button[aria-checked=true]::after{content:"";position:absolute;right:-3px;bottom:-3px;width:23px;height:23px;border-radius:50%;border:2.5px solid #fff;background:#2563EB url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'white\' stroke-width=\'4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 12.5l4 4 8-9\'/%3E%3C/svg%3E") center/15px no-repeat}' +
  '@media (hover:hover){#av .gr button:hover{transform:scale(1.06)}}#av .ft{flex:none;padding:12px 18px 18px;border-top:1px solid #E6ECF6}#av .go{width:100%;min-height:50px;border:0;border-radius:99px;background:#0B1440;color:#fff;font:800 16px/1.2 "DM Sans",system-ui,sans-serif;cursor:pointer}#av .go:disabled{background:#E3E9F4;color:#5A6B86;cursor:default}' +
  '#av :focus-visible{outline:3px solid #60A5FA;outline-offset:4px}html.cl-dark #av .hd{filter:invert(1) hue-rotate(180deg)}html.cl-dark #av .hd img{filter:none!important}' +
  '@media (max-height:520px){#av .hd{padding:10px 18px}#av .pv{width:56px;height:56px}#av h2{font-size:19px}#av .ft{padding:8px 18px 10px}#av .go{min-height:42px}}@media (max-width:359px){#av .pv{width:70px;height:70px}#av h2{font-size:20px}}@media (prefers-reduced-motion:reduce){#av-overlay,#av,#av .pv img{animation:none}#av .gr button{transition:none}}';
function src(id){ return '/app/avatars/' + id + '.webp'; }
function $(q){ return root.querySelector(q); }
function choose(id, focus){
  pick = id; [].forEach.call(root.querySelectorAll('.gr button'), function(b, i){ var on = b.dataset.id === id; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on || !id && !i ? 0 : -1; if(on && focus) b.focus(); });
  if(!id) return; var i = new Image(); i.alt = ''; i.src = src(id); $('.pv').textContent = ''; $('.pv').appendChild(i); $('.go').disabled = false; $('.go').textContent = opt.first ? 'Continue' : 'Save';
}
function keys(e){
  if(e.key === 'Escape'){ if(!opt.first){ e.preventDefault(); e.stopPropagation(); close(); } return; }
  var b = [].slice.call(root.querySelectorAll('.gr button')), at = b.indexOf(document.activeElement), d = { ArrowRight:1, ArrowLeft:-1, ArrowDown:0, ArrowUp:0 }[e.key];
  if(d != null && at >= 0){ e.preventDefault(); if(!d){ var y = b[0].offsetTop, per = 1; while(per < b.length && b[per].offsetTop === y) per++; d = e.key === 'ArrowDown' ? per : -per; } var to = at + d; if(to >= 0 && to < b.length) choose(b[to].dataset.id, true); return; }
  if(e.key !== 'Tab') return; var f = [].filter.call(root.querySelectorAll('button'), function(x){ return !x.disabled && x.tabIndex >= 0; }), a = f[0], z = f[f.length - 1]; if(!f.length) return;
  if(e.shiftKey && (document.activeElement === a || document.activeElement === root.firstChild)){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
}
function open(o){
  if(root) return; opt = o || {}; back = document.activeElement; if(!document.getElementById('av-css')){ var st = document.createElement('style'); st.id = 'av-css'; st.textContent = CSS; document.head.appendChild(st); }
  root = document.createElement('div'); root.id = 'av-overlay'; root.className = 'open';
  root.innerHTML = '<div id="av" role="dialog" aria-modal="true" aria-labelledby="av-t" aria-describedby="av-d" tabindex="-1"' + (opt.first ? '' : ' class="x"') + '><div class="hd"><span class="pv" aria-hidden="true"><svg viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="8" r="4.4"/><path d="M3.5 21c.6-4.7 4.1-7 8.5-7s7.9 2.3 8.5 7z"/></svg></span><div><h2 id="av-t">Choose your avatar</h2><p id="av-d">Other students see it on the leaderboard, never your real name.</p></div></div>' +
    (opt.first ? '' : '<button type="button" class="x" aria-label="Close">✕</button>') + '<div class="gr" role="radiogroup" aria-label="Avatars"></div><div class="ft"><button type="button" class="go" disabled>Pick one to continue</button></div></div>';
  var g = $('.gr'); ALL.forEach(function(a){ var b = document.createElement('button'), i = document.createElement('img'); b.type = 'button'; b.dataset.id = a[0]; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', a[1]); i.alt = ''; i.draggable = false; i.decoding = 'async'; i.src = src(a[0]); b.appendChild(i); b.onclick = function(){ choose(a[0]); }; g.appendChild(b); });
  if(!opt.first) $('button.x').onclick = close; $('.go').onclick = function(){ if(!pick) return; var id = pick, s = opt.save; close(); if(s) s(id); };
  root.addEventListener('mousedown', function(e){ if(e.target === root && !opt.first) close(); }); document.addEventListener('keydown', keys, true); document.body.appendChild(root); choose(ALL.some(function(a){ return a[0] === opt.current; }) ? opt.current : ''); $('#av').focus();
  if(pick){ var c = $('[aria-checked=true]'); if(c) g.scrollTop = Math.max(0, c.offsetTop - g.offsetTop - g.clientHeight / 2 + 40); }
}
function close(){ if(!root) return; root.remove(); root = null; document.removeEventListener('keydown', keys, true); try{ if(back && back.focus) back.focus(); }catch(e){} }
window.ClAvatars = { open:open, close:close, isOpen:function(){ return !!root; }, isFirst:function(){ return !!root && !!opt.first; } };
})();
