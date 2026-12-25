// Technical page: mark the current section in the bar, and open a fold when a link points inside it.
(() => {
  const nav = document.querySelector('.tech-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('.local-l a')];
  const parts = links.map(a => document.getElementById(a.hash.slice(1))).map(p => p);
  let current;
  const mark = () => {
    const line = nav.getBoundingClientRect().bottom + innerHeight * 0.3;
    let i = 0;
    parts.forEach((p, n) => { if (p.getBoundingClientRect().top <= line) i = n; });
    if (links[i] === current) return;
    if (current) current.removeAttribute('aria-current');
    current = links[i];
    current.setAttribute('aria-current', 'true');
    const row = nav.firstElementChild;
    row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
  };
  let waiting = false;
  addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; mark(); });
  }, { passive: true });
  mark();

  // The log starts open. On a phone it starts closed, to keep the story short.
  const log = document.querySelector('.tech-more-log');
  if (log && matchMedia('(max-width: 759px)').matches) log.open = false;

  // On a phone, show the short version first, with a button for the rest.
  const shorten = (box, later, label) => {
    if (!box || !matchMedia('(max-width: 759px)').matches) return;
    later.forEach(e => e.classList.add('tech-later'));
    box.classList.add('tech-short');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tech-expand';
    button.textContent = label;
    button.addEventListener('click', () => {
      box.classList.remove('tech-short');
      const first = later[0];
      first.tabIndex = -1;
      first.focus({ preventScroll: true });
      button.remove();
      // The short version can have several hidden rows above its button.
      const rect = first.getBoundingClientRect();
      if (rect.top < Math.max(0, nav.getBoundingClientRect().bottom) + 8 || rect.bottom > innerHeight) {
        first.scrollIntoView({block: 'center', behavior: 'instant'});
      }
    });
    box.after(button);
  };
  const line = document.querySelector('.tech-map ol');
  if (line) shorten(line, [...line.querySelectorAll('dl > div:not(:nth-child(2))')], 'Show what each tool keeps');
  const steps = document.getElementById('sp-chain');
  if (steps) shorten(steps, [...steps.children].slice(0, 3), 'Show the first three steps');
  const all = q => [...document.querySelectorAll(q)];
  shorten(document.querySelector('.tech-also'), all('.tech-also > div').slice(1), 'Show three more refusals');
  shorten(document.querySelector('.tech-trace'), all('.tech-trace tbody tr').slice(1), 'Show two more rows');
  shorten(document.querySelector('.tech-todo'), all('.tech-todo > li').slice(3), 'Show two more tasks');
  shorten(document.querySelector('#correction ~ figure .pr-bill dl'), all('#correction ~ figure .pr-bill dl > div').filter((e, n) => ![1, 4].includes(n)), 'Show the whole line');

  // One visit travels the line. The invoice comes back once before it is paid.
  if (line && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const says = ['V-1977', 'Mia’s checks are current', 'One hour locked', 'I-640 sent', 'Line returned', 'Reference corrected', 'Paid'];
    const at = [0, 1, 2, 3, 3, 3, 4];
    const stops = [...line.children];
    const token = document.createElement('span');
    token.className = 'tech-token';
    token.setAttribute('aria-hidden', 'true');
    line.append(token);
    let step = -1;
    const move = force => {
      const top = line.getBoundingClientRect().top;
      const part = (innerHeight * 0.72 - top) / (innerHeight * 0.56);
      const next = Math.max(0, Math.min(6, Math.floor(part * 7)));
      if (next === step && !force) return;
      step = next;
      token.dataset.step = step;
      token.textContent = says[step];
      const x = at[step] === 4 ? line.clientWidth - token.offsetWidth : stops[at[step]].offsetLeft - (step === 4 ? 40 : 0);
      token.style.transform = `translateX(${x}px)`;
      stops.forEach((s, n) => s.classList.toggle('tech-here', n <= at[step]));
    };
    addEventListener('scroll', () => requestAnimationFrame(() => move()), { passive: true });
    addEventListener('resize', () => move(true));
    move();
  }

  const reveal = () => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (!target) return;
    const fold = target.closest('details:not(.sheet)');
    if (!fold) return;
    fold.open = true;
    target.scrollIntoView();
  };
  addEventListener('hashchange', reveal);
  // A repeated click on the same link does not change the hash.
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) reveal(); });
  reveal();
})();
