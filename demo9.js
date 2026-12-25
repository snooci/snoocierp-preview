'use strict';
/* Mia's Tuesday: a small walk-through of the Visit App design, in real HTML so it can be read, enlarged and
   used with a keyboard or screen reader. Without JavaScript the picture it replaces stays in place. */
(() => {
  document.querySelectorAll('.d9').forEach(root => {
    const app = root.querySelector('.d9-app'), say = root.querySelector('.d9-say');
    if (!app) return;
    const screens = [...app.querySelectorAll('[data-d9]')], clock = app.querySelector('.d9-clock');
    const wrap = root.closest('[data-d9-wrap]') || root, hint = root.nextElementSibling;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = (id, move, note) => {
      const next = screens.find(s => s.dataset.d9 === id);
      if (!next) return;
      screens.forEach(s => { s.hidden = s !== next; });
      wrap.dataset.at = id;
      if (clock && !note) clock.textContent = next.dataset.time || '9:41';
      if (hint && hint.classList.contains('d9-hint') && move) hint.textContent = (note ? note + ' ' : '') + 'Step ' + (screens.indexOf(next) + 1) + ' of ' + screens.length;
      if (!move) return;
      const h = next.querySelector('h3');
      if(id==='clash')next.querySelector('.d9-sub').textContent=note || 'Three visits today.';
      if(note && hint)hint.textContent='Step 1 of '+screens.length;
      const date=app.querySelector('.d9-date');
      if(date)date.textContent='Step '+(screens.indexOf(next)+1)+' of '+screens.length;
      if(hint&&hint.classList.contains('d9-hint'))hint.hidden=true;
      h.tabIndex = -1; h.focus({ preventScroll: true });
      const sub = next.querySelector('.d9-sub');
      if (say) say.textContent = (note ? note + ' ' : '') + 'Step ' + (screens.indexOf(next) + 1) + ' of ' + screens.length + '. ' + h.textContent + (sub && sub.textContent !== note ? ' ' + sub.textContent : '');
      // Bring the step's buttons into view if the phone screen has cut them off.
      const r = root.getBoundingClientRect();
      const top=(document.querySelector('.mast')?.getBoundingClientRect().height || 64)+58;
      const end=(hint && !hint.hidden && hint.classList.contains('d9-hint') ? hint : root).getBoundingClientRect().bottom;
      const first=next.querySelector('[data-go]'), fb=first&&first.getBoundingClientRect();
      if(fb&&(fb.bottom>innerHeight-24||fb.top<top)){window.scrollBy({top:fb.bottom-innerHeight+32,behavior:calm?'instant':'smooth'});return}
      const hb=h.getBoundingClientRect(); if(hb.top<top-50 || hb.bottom>innerHeight-60){
        const shift=(end-r.top+top < innerHeight-8) ? end-innerHeight+8 : r.top-top;
        window.scrollBy({top:shift,behavior:calm?'instant':'smooth'});
      }
    };
    app.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (b) { e.preventDefault(); show(b.dataset.go, true, b.dataset.note); }
    });
    app.hidden = false;
    root.classList.add('is-live');
    show('clash', false);
  });
})();
