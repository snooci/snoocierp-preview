'use strict';
(()=>{
const track=document.querySelector('.v90-more');if(!track)return;
const cards=[...track.querySelectorAll('.v90-panel')],names=cards.map(c=>c.querySelector('.v90-label').textContent.trim());
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const at=i=>cards[i].offsetLeft-cards[0].offsetLeft;
let index=0;
const nav=document.createElement('div');nav.className='v90-dots';nav.setAttribute('role','group');nav.setAttribute('aria-label','Planned tools');
const button=(label,text,act)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.textContent=text;b.onclick=act;nav.append(b);return b};
const go=i=>{index=Math.max(0,Math.min(cards.length-1,i));track.scrollTo({left:at(index),behavior:calm.matches?'auto':'smooth'});mark()};
const prev=button('Previous tool','\u2190',()=>go(index-1));
const dots=names.map((n,i)=>button('Show '+n,'',()=>go(i)));
const next=button('Next tool','\u2192',()=>go(index+1));
function mark(){
 dots.forEach((d,i)=>i===index?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));
 prev.setAttribute('aria-disabled',index===0);next.setAttribute('aria-disabled',index===cards.length-1);
}
let timer;
track.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{
 const max=track.scrollWidth-track.clientWidth;
 index=track.scrollLeft>=max-4?cards.length-1:cards.reduce((best,_,i)=>Math.abs(at(i)-track.scrollLeft)<Math.abs(at(best)-track.scrollLeft)?i:best,0);
 mark()},80)},{passive:true});
track.addEventListener('focusin',e=>{const card=e.target.closest('.v90-panel');if(card&&track.scrollWidth>track.clientWidth){index=cards.indexOf(card);track.scrollTo({left:at(index),behavior:'auto'});mark()}});
track.after(nav);mark();
})();
