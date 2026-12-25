'use strict';
/* Round 16 motion. Plays once when in view; transform and opacity only. Reduced motion, or no IntersectionObserver or
   Web Animations: nothing runs and the marked-up final frame shows. The Registration animation has a visible
   Pause / Play / Replay control (WCAG 2.2.2); the system picture's two pieces run under 5 s and don't loop. */
(()=>{
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const chain=document.querySelector('.b5-chain');
 if(chain){
  document.documentElement.classList.add('b5-mo');
  const size=()=>{
   const a=chain.querySelector('.is-visit'),b=chain.querySelector('.is-inv');if(!a||!b)return;
   const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
   chain.style.setProperty('--col',(rb.left-ra.left)+'px');chain.style.setProperty('--row',(rb.top-ra.top)+'px')
  };
  size();addEventListener('resize',size);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){size();e.target.classList.add('play');io.unobserve(e.target)}}),{threshold:.3});
  document.querySelectorAll('.b5-chain, .b5-shot').forEach(el=>io.observe(el))
 }
 const fig=document.querySelector('.ra');
 if(!fig||!fig.animate)return;
 // Codes, titles, types and folders as in a built pack (pack-a and its REG-001). a = the answer the document depends on.
 const DOCS=[
  {c:'SUP-008',y:'Procedure',t:'Community participation',f:'sup',a:1},
  {c:'SUP-005',y:'Procedure',t:'Support Delivery and Progress Notes',f:'sup'},
  {c:'ENV-002',y:'Procedure',t:'Supporting a person with medication',out:'You don\u2019t help with medication.',a:2},
  {c:'SUP-017',y:'Procedure',t:'Group and centre activities',f:'sup',a:3},
  {c:'INC-001',y:'Procedure',t:'Responding to and reporting incidents',f:'sup'},
  {c:'RG-02',y:'Form',t:'Incident and immediate response',f:'saf'},
  {c:'RG-03',y:'Form',t:'Complaint and response',f:'saf'},
  {c:'RIG-002',y:'Procedure',t:'Privacy and confidentiality',f:'sup'},
  {c:'RG-67',y:'Form',t:'Service agreement',f:'saf'},
  {c:'RSK-003',y:'Procedure',t:'Safe work at home and in the community',f:'sup'}
 ];
 const STEP=950,START=900,E='cubic-bezier(.2,.8,.2,1)',NS='http://www.w3.org/2000/svg';
 const slot=fig.querySelector('.ra-slot'),done=fig.querySelector('.ra-done'),btn=fig.querySelector('.ra-ctl'),lbl=btn.querySelector('span');
 const qs=fig.querySelectorAll('.ra-q'),st=fig.querySelectorAll('.ra-st span');
 let anims=[],state='idle',seen;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n};
 DOCS.forEach(d=>{
  const card=el('div','ra-doc'+(d.out?' out':''));
  card.append(el('div','c',d.c+' \u00b7 '+d.y),el('div','t',d.t));
  if(d.out)card.append(el('div','x','Left out'),el('div','why',d.out));
  else{
   const ln=el('div','ln');for(let i=0;i<5;i++)ln.append(document.createElement('i'));
   const ok=document.createElementNS(NS,'svg');ok.setAttribute('class','ok');ok.setAttribute('viewBox','0 0 26 26');
   const c=document.createElementNS(NS,'circle');c.setAttribute('cx','13');c.setAttribute('cy','13');c.setAttribute('r','11');c.setAttribute('fill','#16181a');
   const p=document.createElementNS(NS,'path');p.setAttribute('d','M8 13.3l3.2 3.2 6.6-7');p.setAttribute('fill','none');p.setAttribute('stroke','#fff');
   p.setAttribute('stroke-width','2.4');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');
   ok.append(c,p);card.append(ln,ok)
  }
  slot.insertBefore(card,done);d.el=card
 });
 // The first animation on an element also fills backwards (its start state shows before it runs); later ones fill forwards only.
 const a=(node,kf,delay,dur,easing)=>{
  const fill=seen.has(node)?'forwards':'both';seen.add(node);
  const x=node.animate(kf,{delay,duration:dur,easing:easing||E,fill});x.pause();anims.push(x);return x
 };
 function build(){
  anims.forEach(x=>x.cancel());anims=[];seen=new WeakSet();
  const s=slot.getBoundingClientRect(),sx=s.left+s.width/2,sy=s.top+s.height/2,used={};
  const end=START+DOCS.length*STEP+300;
  a(st[2],[{opacity:0},{opacity:0}],0,1,'linear');
  a(st[0],[{opacity:1},{opacity:1}],0,1,'linear');a(st[0],[{opacity:1},{opacity:0}],700,250,'linear');
  a(st[1],[{opacity:0},{opacity:1}],750,250,'linear');a(st[1],[{opacity:1},{opacity:0}],end,250,'linear');
  a(st[2],[{opacity:0},{opacity:1}],end+50,250,'linear');
  qs.forEach((q,i)=>a(q,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],100+i*180,320));
  fig.querySelectorAll('.ra-fold .sh').forEach(sh=>a(sh,[{opacity:0,transform:'translateY(14px)'},{opacity:0,transform:'translateY(14px)'}],0,1,'linear'));
  a(done,[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],end+100,450);
  DOCS.forEach((d,i)=>{
   const t=START+i*STEP,card=d.el;
   if(d.a!=null)a(qs[d.a].querySelector('.rg'),[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.75},{opacity:0}],t,900,'linear');
   a(card,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],t,260);
   if(d.out){
    a(card.querySelector('.t'),[{opacity:1},{opacity:.45}],t+300,250,'linear');
    a(card.querySelector('.x'),[{opacity:0,transform:'rotate(-6deg) scale(1.5)'},{opacity:1,transform:'rotate(-6deg) scale(1)'}],t+280,240,'cubic-bezier(.3,1.4,.5,1)');
    a(card.querySelector('.why'),[{opacity:0},{opacity:1}],t+420,200,'linear');
    a(card,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(12px)'}],t+720,230,'ease-in');
    return
   }
   card.querySelectorAll('.ln i').forEach((l,j)=>a(l,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],t+140+j*75,240));
   a(card.querySelector('.ok'),[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)'}],t+520,200,'cubic-bezier(.3,1.5,.5,1)');
   const f=fig.querySelector('[data-f="'+d.f+'"] .ra-fold'),r=f.getBoundingClientRect();
   const dx=r.left+r.width/2-sx,dy=r.top+r.height*.45-sy;
   a(card,[{transform:'none',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.18)',opacity:.9,offset:.85},{transform:'translate('+dx+'px,'+(dy+6)+'px) scale(.14)',opacity:0}],t+700,360,'cubic-bezier(.5,0,.3,1)');
   used[d.f]=used[d.f]||0;
   const sh=f.querySelectorAll('.sh')[used[d.f]++];
   if(sh)a(sh,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],t+1000,260);
   a(f.querySelector('.fr'),[{transform:'none'},{transform:'scaleY(.92)'},{transform:'none'}],t+1010,260,'ease-out')
  });
  const last=anims.reduce((m,x)=>{const e=x.effect.getComputedTiming().endTime;return e>m.e?{e,x}:m},{e:0}).x;
  last.finished.then(()=>{if(state==='playing')setBtn('replay')},()=>{})
 }
 const MAP={playing:['Pause','Pause the animation','M2 1h3v10H2zM7 1h3v10H7z'],paused:['Play','Play the animation','M2 1l9 5-9 5z'],
  replay:['Replay','Replay the animation','M6 1.5a4.5 4.5 0 1 1-4.3 3.2M1.2 1.5v3.5h3.5']};
 function setBtn(s){
  state=s==='replay'?'done':s;const m=MAP[s],p=btn.querySelector('path');
  lbl.textContent=m[0];btn.setAttribute('aria-label',m[1]);p.setAttribute('d',m[2]);
  if(s==='replay'){p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.6')}
  else{p.setAttribute('fill','currentColor');p.removeAttribute('stroke')}
 }
 const play=()=>{anims.forEach(x=>x.play());setBtn('playing')},pause=()=>{anims.forEach(x=>x.pause());setBtn('paused')};
 btn.addEventListener('click',()=>{
  if(state==='playing')pause();
  else if(state==='done'||state==='idle'){build();play()}
  else play()
 });
 // Positions are measured when it first plays, so a band that was closed (phones) is measured after it opens.
 fig.classList.add('is-live');setBtn('paused');state='idle';
 if(slot.getBoundingClientRect().width)build();
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&state==='idle'){build();play();io.disconnect()}},{threshold:.5});
 io.observe(fig);
 let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(state==='done'){build();anims.forEach(x=>x.finish());state='done'}},200)})
})();

/* Round 18: the "How it works for you" strip. Dots show which panel is in view on phones and move to a panel. */
(()=>{
 const strip=document.getElementById('hw-strip'),dots=document.querySelector('.hw-dots');
 if(!strip||!dots||!('IntersectionObserver' in window))return;
 const panels=[...strip.children],btns=[...dots.querySelectorAll('button')];
 dots.hidden=false;
 const narrow=matchMedia('(max-width:1023.98px)');
 function mark(i){
   panels.forEach((panel,j)=>panel.toggleAttribute('data-shown',i===j));
   btns.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
 }
 const nearest=()=>{
   const centre=strip.getBoundingClientRect().left+strip.clientWidth/2;
   const d=panels.map(x=>Math.abs(x.getBoundingClientRect().left+x.clientWidth/2-centre));
   return d.indexOf(Math.min(...d));
 };
 const place=(i,smooth)=>{
   mark(i);
   const left=panels[i].offsetLeft-panels[0].offsetLeft;
   strip.scrollTo({left,top:0,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
 };
 let frame=0;
 function sync(){
   frame=0;if(!narrow.matches)return;
   const i=nearest();if(!panels[i].hasAttribute('data-shown'))mark(i);
   if(strip.scrollTop)strip.scrollTop=0;
 }
 function fit(){strip.toggleAttribute('data-fit',narrow.matches);mark(nearest())}
 fit();narrow.addEventListener('change',fit);
 strip.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(sync)},{passive:true});
 strip.addEventListener('focusin',e=>{
   const i=panels.findIndex(x=>x.contains(e.target));
   if(narrow.matches&&i>=0&&i!==nearest())place(i,false);
 });
 btns.forEach((b,i)=>b.addEventListener('click',()=>{
   place(i,true);
   if(strip.getBoundingClientRect().top<92)strip.scrollIntoView({block:'start',behavior:'instant'});
 }));
})();

/* Round 18.11: journey bar, in the film's chapter order. The step for the section in view is marked;
   on phones the bar hides while scrolling down and returns on scrolling up. */
(()=>{
 const bar=document.getElementById('journey-bar');if(!bar)return;
 const mast=document.querySelector('.mast'),links=[...bar.querySelectorAll('a')],ol=bar.firstElementChild;
 const starts=links.map(a=>{const s=document.querySelector(a.dataset.from);return s&&!s.offsetParent?(s.closest('.qr-band')||s):s});
 const setTop=()=>document.documentElement.style.setProperty('--jtop',(!mast?64:mast.classList.contains('is-tall')?0:mast.offsetHeight)+'px');
 setTop();addEventListener('resize',setTop);
 let cur=-1;
 // A link with keyboard focus stays in view, ahead of the section marker. Only the bar scrolls, never the page.
 const held=()=>bar.querySelector('a:focus-visible');
 const reveal=a=>{const b=ol.getBoundingClientRect(),r=a.getBoundingClientRect();if(r.left<b.left+16)ol.scrollLeft-=b.left+16-r.left;else if(r.right>b.right-16)ol.scrollLeft+=r.right-b.right+16};
 const mark=i=>{if(i===cur)return;cur=i;links.forEach((a,j)=>{if(i===j){a.setAttribute('aria-current','step');const l=a.offsetLeft-ol.offsetLeft;if(!held()&&(l<ol.scrollLeft||l+a.offsetWidth>ol.scrollLeft+ol.clientWidth))ol.scrollLeft=Math.max(0,l-16)}else a.removeAttribute('aria-current')})};
 const pick=()=>{const line=innerHeight*.45;let i=0;starts.forEach((s,j)=>{if(s&&s.getBoundingClientRect().top<line)i=j});mark(i)};
 if('IntersectionObserver' in window){const io=new IntersectionObserver(pick,{rootMargin:'-45% 0px -54% 0px'});starts.forEach(s=>s&&io.observe(s))}
 const phone=matchMedia('(max-width:899.98px)');let last=scrollY,tick=false;
 addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;const y=scrollY;
  const hero=document.querySelector('.v90-hero');const past=!hero||hero.getBoundingClientRect().bottom<0;
  if(!phone.matches)bar.classList.remove('is-hidden');else if(!held()&&(!past||y>last+4))bar.classList.add('is-hidden');else if(y<last-4)bar.classList.remove('is-hidden');
  last=y;pick()})},{passive:true});
 bar.addEventListener('focusin',()=>{bar.classList.remove('is-hidden');const a=held();if(a){reveal(a);requestAnimationFrame(()=>{if(held()===a)reveal(a)})}});
 bar.addEventListener('focusout',e=>{if(phone.matches&&!bar.contains(e.relatedTarget)){const h=document.querySelector('.v90-hero');if(h&&h.getBoundingClientRect().bottom>=0)bar.classList.add('is-hidden')}});
 if(phone.matches&&scrollY<10)bar.classList.add('is-hidden');
 pick();
})();

/* Round 18.11: the How it works strip is folded on phones (open from 700 px, and open when JavaScript is off). */
(()=>{const d=document.getElementById('hw-fold');if(!d)return;const wide=matchMedia('(min-width:700px)');const set=()=>{d.open=wide.matches};set();wide.addEventListener('change',set)})();

/* Round 18.13: the security fold is closed on phones (open from 700 px, and open when JavaScript is off). */
(()=>{const d=document.getElementById('sec-fold');if(!d)return;const wide=matchMedia('(min-width:700px)');const set=()=>{d.open=wide.matches};set();wide.addEventListener('change',set)})();
