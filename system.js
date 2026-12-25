'use strict';
document.documentElement.classList.add('js');
(()=>{
 const moved={builtby:'about.html',why:'about.html#story',story:'about.html',values:'about.html',security:'design.html#hosting','sec-h':'design.html#hosting','safe-detail':'design.html#hosting','how-it-works':'registration.html',road:'registration.html','road-sec':'registration.html',pack:'registration.html','pack-cap':'registration.html','auditor-checks':'registration.html'};
 const old=location.hash.slice(1),to=document.getElementById('suite')&&Object.hasOwn(moved,old)&&moved[old];
 if(to){location.replace(to.includes('#')?to:to+'#'+old);return}
 const mast=document.querySelector('.mast'),menu=document.getElementById('menu'),nav=document.getElementById('navigation');
 const resize=matchMedia('(max-width:1259px)'),compact=matchMedia('(max-width:899.98px)');
 const toggles=[...nav.querySelectorAll('.navgroup button')];
 const setMenu=open=>{menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');nav.classList.toggle('expanded',open);document.documentElement.classList.toggle('nav-open',open)};
 const setGroup=button=>toggles.forEach(b=>b.setAttribute('aria-expanded',String(button===b)));
 function close(){setMenu(false);setGroup(null)}
 menu.onclick=()=>setMenu(!nav.classList.contains('expanded'));
 toggles.forEach(button=>{
  button.onclick=()=>setGroup(button.getAttribute('aria-expanded')==='true'?null:button);
  button.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();setGroup(button);
   const links=button.parentElement.querySelectorAll('a');
   links[e.key==='ArrowDown'?0:links.length-1].focus()
  }
 });
 mast.addEventListener('keydown',e=>{
  const group=e.target.closest('.navgroup'),current=toggles.find(b=>b.getAttribute('aria-expanded')==='true');
  if(e.key==='Escape'){
   if(current){close();current.focus()}
   else if(nav.classList.contains('expanded')){close();menu.focus()}
  }
  if(!group||!current||e.target.tagName!=='A')return;
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();const list=[...group.querySelectorAll('a')];
   list[e.key==='Home'?0:e.key==='End'?list.length-1:(list.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)+list.length)%list.length].focus()
  }
 });
 document.addEventListener('click',e=>{if(!mast.contains(e.target)||e.target.closest('a'))close()});
 document.addEventListener('focusin',e=>{
  if(!mast.contains(e.target))close();
  else if(!toggles.includes(e.target)&&!e.target.closest('.navgroup')?.contains(toggles.find(b=>b.getAttribute('aria-expanded')==='true')||null))setGroup(null)
 });
 resize.addEventListener('change',close);
 const bands=[...document.querySelectorAll('.qr-band')];
 const toggleBand=(band,open)=>{
  const control=band.querySelector('.band-toggle'),panel=control.nextElementSibling;
  control.setAttribute('aria-expanded',String(open));panel.hidden=!open;
  if(!open)panel.querySelectorAll('video').forEach(v=>v.pause())
 };
 function reveal(hash,align=true){
  if(!hash||hash.length<2)return;
  const target=document.getElementById(hash.slice(1));if(!target)return;
  if(hash==='#roles'){
   const roles=target.querySelector('#role-comparison');
   if(roles)roles.open=true;
  }
  if(target.matches('details')){
   if(target.closest('.professional'))document.querySelectorAll('.professional details[open]').forEach(el=>{if(!el.contains(target))el.open=false});
   target.open=true
  }
  const band=target.closest('.qr-band');
  if(band)toggleBand(band,true);
  if(hash==='#updates'){const u=target.querySelector('details.updates-fold');if(u)u.open=true}
  let parent=target.parentElement;
  while(parent){if(parent.tagName==='DETAILS'&&!parent.classList.contains('is-live'))parent.open=true;parent=parent.parentElement}
  if(align&&(band||hash==='#updates'))requestAnimationFrame(()=>{
   target.scrollIntoView({behavior:'instant',block:'start'});
   if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
   target.focus({preventScroll:true})
  })
 }
 const syncBands=()=>{bands.forEach(b=>toggleBand(b,!compact.matches||b.classList.contains('qr-open')));reveal(location.hash)};
 for(const b of bands){
  const control=b.querySelector('.band-toggle');
  control.onclick=()=>toggleBand(b,control.getAttribute('aria-expanded')!=='true')
 }
 const folds=[...document.querySelectorAll('details.ph-fold')];
 const syncFolds=()=>document.querySelectorAll('details.ph-fold,details.ph-auto').forEach(d=>{d.open=!compact.matches;if(d.matches('.ph-fold'))d.querySelector('summary').tabIndex=compact.matches?0:-1});
 folds.forEach(d=>d.querySelector('summary').addEventListener('click',e=>{if(!compact.matches)e.preventDefault()}));
 compact.addEventListener('change',()=>{syncFolds();syncBands()});
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');
  if(link&&link.origin===location.origin&&link.pathname===location.pathname&&link.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)reveal(link.hash)
 });
 window.addEventListener('hashchange',()=>reveal(location.hash));
 syncFolds();syncBands();
 let shut=[];
 addEventListener('beforeprint',()=>{shut=folds.filter(d=>!d.open);shut.forEach(d=>d.open=true)});
 addEventListener('afterprint',()=>{shut.forEach(d=>d.open=false);shut=[]});
 // A header made tall by large text scrolls away instead of covering the page.
 const root=document.documentElement,probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;width:1rem;height:0';probe.setAttribute('aria-hidden','true');document.body.append(probe);
 const fit=()=>{root.classList.toggle('large-text',parseFloat(getComputedStyle(root).fontSize)>20);const tall=mast.offsetHeight>130;if(mast.classList.contains('is-tall')!==tall){mast.classList.toggle('is-tall',tall);dispatchEvent(new Event('resize'))}};
 fit();if('ResizeObserver' in window){const eye=new ResizeObserver(fit);eye.observe(probe);eye.observe(mast)}
 const scroll=()=>mast.classList.toggle('scrolled',scrollY>0);
 window.addEventListener('scroll',scroll,{passive:true});scroll();
 const opening=document.querySelector('.v90-scene'),motion=document.querySelector('.motion');
 if(opening){
   const sync=()=>{
     const v=opening.querySelector('video');
     motion.hidden=!v||!v.classList.contains('started');
     if(!v)return;
     const set=()=>{const playing=!v.paused;motion.hidden=!!v.error;motion.classList.toggle('playing',playing);motion.textContent=playing?'Pause':'Play';motion.setAttribute('aria-label',motion.textContent+' background video')};
     v.onplaying=set;v.onpause=set;v.onerror=()=>motion.hidden=true;
     motion.onclick=()=>v.paused?v.play().catch(()=>motion.hidden=true):v.pause();
     if(!v.paused&&v.readyState>=3)set();
   };
   new MutationObserver(sync).observe(opening,{childList:true});sync()
 }
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(!e.isIntersecting)return;
    observer.unobserve(e.target);
    if(!e.target.matches(':target')&&!e.target.contains(document.activeElement))e.target.classList.add('arrived')
   }),{rootMargin:'0px 0px 36px'});
   document.querySelectorAll('main>section, #updates').forEach(s=>{if(s.getBoundingClientRect().top>innerHeight)observer.observe(s)});
   const late=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){late.unobserve(e.target);e.target.classList.add('arrived')}}),{rootMargin:'0px 0px -35% 0px'});
   document.querySelectorAll('.figures').forEach(s=>{if(s.getBoundingClientRect().top>innerHeight*.65)late.observe(s)})
 }
})();

{
 const link=document.querySelector('.claim-zoom'), panel=document.querySelector('#claim-full');
 if(link&&panel&&panel.showModal){
  link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(!panel.querySelector('img'))panel.querySelector('div').append(link.querySelector('img').cloneNode());
   panel.showModal();
  });
  panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('button'))panel.close()});
 }
}
