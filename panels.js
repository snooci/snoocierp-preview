'use strict';
/* "+" buttons open their detail in a panel over the page. Without JavaScript each one is an ordinary expanding section. */
(() => {
  if (!window.HTMLDialogElement) return;
  let live = null, viaLink = false;
  const close = () => { if (live) live.close(); };
  const open = (d, target) => {
    if (live && live.owner === d) { if (target) target.scrollIntoView(); return; }
    close();
    const body = d.querySelector(':scope > .sheet-in'), sum = d.querySelector(':scope > summary');
    const box = document.createElement('dialog'), x = document.createElement('button'), h = body.querySelector('h2,h3');
    box.className = 'sheetbox'; box.owner = d;
    x.type = 'button'; x.className = 'panel-x'; x.setAttribute('aria-label', 'Close');
    if (h) { h.id = h.id || d.id + '-h'; box.setAttribute('aria-labelledby', h.id); h.tabIndex = -1; }
    box.append(x, body); d.after(box);
    document.documentElement.classList.add('has-panel'); if (!(history.state && history.state.panel)) history.pushState({ panel: d.id }, '');
    x.addEventListener('click', close);
    box.addEventListener('click', e => {
      if (e.target === box) { close(); return; }
      const a = e.target.closest('a[href^="#"]');
      if (a && a.hash.length > 1 && !box.contains(document.getElementById(a.hash.slice(1)))) { viaLink = true; close(); }
    });
    box.addEventListener('close', () => {
      d.append(body); d.open = false; box.remove(); if (live === box) live = null;
      document.documentElement.classList.remove('has-panel');
      sum.focus({ preventScroll: true });
      const own = history.state && history.state.panel === d.id;
      if (own && viaLink) history.replaceState(null, ''); else if (own && !live) history.back();
      const linked = viaLink, here = () => { if (!live && document.activeElement === document.body) sum.focus({ preventScroll: true }); const r = sum.getBoundingClientRect(); if (!live && (r.top < 70 || r.bottom > innerHeight)) sum.scrollIntoView({ block: 'center', behavior: 'instant' }); };
      if (!linked) { here(); setTimeout(here, 60); setTimeout(here, 250); }
      viaLink = false;
    });
    live = box; box.showModal();
    if (target && target !== d) target.scrollIntoView(); else { box.scrollTop = 0; if (h) h.focus({ preventScroll: true }); }
  };
  document.querySelectorAll('details.sheet').forEach(d => {
    d.classList.add('is-live');
    d.addEventListener('toggle', () => { if (d.open && !(live && live.owner === d)) d.open = false; });
    d.querySelector(':scope > summary').addEventListener('click', e => { e.preventDefault(); open(d); });
  });
  const hash = () => {
    if (location.hash.length < 2) return;
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1))), d = t && t.closest('details.sheet,dialog.sheetbox');
    if (!d) return;
    for (let f = t.closest('details:not(.sheet)'); f; f = f.parentElement.closest('details:not(.sheet)')) f.open = true;
    open(d.owner || d, t);
  };
  addEventListener('hashchange', hash); hash();
  addEventListener('popstate', () => { if (live && !(history.state && history.state.panel)) close(); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash.length > 1 && a.hash === location.hash) hash(); });
  /* a laptop screen, large enough to read on a phone */
  document.querySelectorAll('.dev--lap .dev-s>img,.dev--lap .dev-s>picture>img').forEach(img => {
    if (img.closest('.nw,.annb')) return;
    const ph = img.closest('picture') && img.closest('picture').querySelector('source[media*="max-width"]');
    if (ph && /phone/.test(ph.srcset)) return;
    const dev = img.closest('.dev'), b = document.createElement('button');
    b.type = 'button'; b.className = 'zoom'; b.textContent = 'Enlarge this screen';
    (dev.closest('.lapwin') || dev).after(b);
    b.addEventListener('click', () => {
      const box = document.createElement('dialog'), x = document.createElement('button'), v = document.createElement('div'), im = new Image();
      box.className = 'sheetbox zoombox'; box.setAttribute('aria-label', 'Enlarged screen');
      x.type = 'button'; x.className = 'panel-x'; x.setAttribute('aria-label', 'Close');
      v.className = 'zoom-v'; v.tabIndex = 0; v.setAttribute('role', 'region'); v.setAttribute('aria-label', 'Screen. Scroll sideways to see all of it.');
      const src = img.closest('picture') ? img.closest('picture').querySelector('source:last-of-type') : null;
      im.alt = img.alt; im.src = (img.srcset || '').split(',').pop().trim().split(' ')[0] || img.src;
      const cue = document.createElement('p'); cue.className = 'zoom-cue'; cue.textContent = 'Swipe sideways to see the whole screen.';
      v.append(im); box.append(x, cue, v); document.body.append(box);
      document.documentElement.classList.add('has-panel');
      x.addEventListener('click', () => box.close());
      box.addEventListener('click', e => { if (e.target === box) box.close(); });
      const back = () => { if (box.open) box.close(); };
      history.pushState({ zoom: 1 }, ''); addEventListener('popstate', back);
      box.addEventListener('close', () => { removeEventListener('popstate', back); if (history.state && history.state.zoom) history.back(); box.remove(); document.documentElement.classList.remove('has-panel'); b.focus({ preventScroll: true }); });
      box.showModal();
    });
  });
  /* page menu on a phone */
  document.querySelectorAll('.local').forEach(n => {
    const b = n.querySelector('.local-b'); if (!b) return;
    b.hidden = false; n.classList.add('is-live');
    const set = v => { b.setAttribute('aria-expanded', String(v)); n.classList.toggle('is-open', v); };
    n.querySelector('.local-t').addEventListener('click', () => b.click());
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    n.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    n.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } });
  });
})();
