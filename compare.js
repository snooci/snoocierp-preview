'use strict';
(() => {
  const table = document.querySelector('.c-tick-table'), pick = document.getElementById('cmp');
  if (!table || !pick) return;
  const heads = [...table.tHead.rows[0].cells];
  heads.slice(2).forEach((h, i) => pick.add(new Option(h.textContent.trim(), String(i + 2))));
  pick.add(new Option('All nine options', 'all'));
  const show = () => {
    const all = pick.value === 'all', on = Number(pick.value);
    table.classList.toggle('one-up', !all);
    [...table.rows].forEach(r => [...r.cells].forEach((c, i) => { c.hidden = !all && i > 1 && i !== on; }));
    document.querySelector('.ticks-hint').hidden = !all;
  };
  pick.addEventListener('change', show);
  pick.closest('.cmp-pick').hidden = false;
  show();
  addEventListener('beforeprint', () => { [...table.rows].forEach(r => [...r.cells].forEach(c => { c.hidden = false; })); });
  addEventListener('afterprint', show);
})();
