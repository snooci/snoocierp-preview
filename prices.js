'use strict';
(async () => {
  const el = id => document.getElementById(id);
  const support = el('support'), town = el('town'), cards = el('cards'), more = el('more');
  const radios = [...document.querySelectorAll('.areas input')];
  const make = (tag,text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const normal = str => str.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const money = new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'});
  const dollars = cents => money.format(cents/100).replace('-', '−');
  let data;
  try {
    const response = await fetch('prices.json');
    if (!response.ok) throw Error();
    data = await response.json();
  } catch {
    el('count').textContent = 'Prices couldn’t load. Please reload or open the NDIA schedules below.';
    return;
  }
  const {items,towns} = data,areas=['Most of Australia','Remote','Very remote'];
  support.disabled = town.disabled = false;
  for (const item of items) {
    let words = normal(item.name); if(/saturday|sunday/.test(words))words+=' weekend';
    if (words.includes('self care')) words += ' personal care shower showering';
    if (words.includes('access community')) words += ' community access activities outings';
    item.search = words+' '+normal(item.code);
  }
  let results=[], shown=0;
  function card(i,area) {
    const c = make('article',''), h = make('h3',i.name);
    const r = i.registered[area], u = i.unregistered.length ? i.unregistered[area] : r;
    const unit = i.unit.toLowerCase();
    const line = make('p',i.code+' · '+areas[area]+' · per '+unit);
    const prices = make('dl','');
    const row = (label,value) => prices.append(make('dt',label),make('dd',value));
    row('Today',dollars(i.december[area]));
    row('From 1 January 2027 · Registered',dollars(r));
    row('From 1 January 2027 · Unregistered',u===null?'N/A':dollars(u));
    const delta = make('div',u===null?'No unregistered price listed':u===r?'Same price':dollars(r-u)+' less per '+unit+' if unregistered');
    c.append(line,h,prices,delta);
    return c;
  }
  function showMore(focus=false) {
    const area=radios.findIndex(r=>r.checked);
    const next=results.slice(shown,shown+6).map(i=>card(i,area));
    cards.append(...next);
    shown+=next.length;
    more.hidden=shown>=results.length;
    if (focus && next.length) {
      next[0].tabIndex=-1;
      next[0].focus();
    }
  }
  function search() {
    const q=normal(support.value); el('clear-search').hidden=!support.value;
    shown=0;
    cards.replaceChildren();
    more.hidden=true;
    if (!q) {
      el('count').textContent='';
      return;
    }
    const parts=q.split(' ');
    results=items.filter(i=>normal(i.code)===q);
    if (!results.length && /^[0-9 ]+$/.test(q)){
      const digits=q.replaceAll(' ','');
      results=items.filter(i=>i.code.replaceAll('_','')===digits);
      if(!results.length)results=items.filter(i=>i.code.replaceAll('_','').includes(digits)||i.search.includes(q));
    }
    if (!results.length) results=items.filter(i=>parts.every(p=>i.search.includes(p)));
    const rank=i=>normal(i.code)===q?0:i.name.includes('Standard')?1:2;
    results.sort((a,b)=>rank(a)-rank(b));
    el('count').textContent=results.length ? results.length+' matching '+(results.length===1?'item':'items')+' · '+areas[radios.findIndex(r=>r.checked)] : 'No matching items. Try shower, weekend or 0107.';
    showMore();
  }
  function findTown() {
    const q=normal(town.value), box=el('matches');
    box.replaceChildren();
    if (!q) return;
    if (!/[a-z]/.test(q)) {box.textContent='Enter the town name. A postcode alone can’t tell you the pricing area.';return;}
    const hits=[];
    for (const t of towns) {
      for (const name of t.locations.split(/, */)) {
        if (normal(name).includes(q) || normal(name+' '+t.state+' '+t.postcode)===q)
          hits.push({name,t});
      }
    }
    hits.sort((a,b)=>Number(normal(b.name)===q)-Number(normal(a.name)===q));
    if (!hits.length) box.textContent='No match in the isolated towns lists. Look up the town in the Health Workforce Locator above.';
    for (const {name,t} of hits.slice(0,8)) {
      const entry=make('div','');
      entry.append(make('strong',name+' · '+t.state+' '+t.postcode+' · '+areas[t.area]+' (MM '+(5+t.area)+')'),make('small','NDIA enclave: '+t.enclave));
      const use=make('button','Use '+areas[t.area]);
      use.type='button';
      use.onclick=()=>{radios[t.area].checked=true;radios[t.area].dispatchEvent(new Event('change'));el('helper').open=false;
        if(!el('estimate').hidden){radios[t.area].focus();el('estimate').scrollIntoView({block:'start'});}
        else support.focus();};
      entry.append(use);box.append(entry);
    }
    if (hits.length>8) box.append(make('p','Type more of the town name to narrow the list.'));
  }
  more.onclick=()=>showMore(true);
  radios.forEach(r=>r.onchange=search);
  support.oninput=search;el('clear-search').onclick=()=>{support.value='';search();support.focus()};
  town.oninput=findTown;
  search();findTown();
})();
