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
      yes.onclick = function(){ end(true); }; no.onclick = function(){ end(false); };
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
