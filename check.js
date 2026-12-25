'use strict';
(()=>{
const $=id=>document.getElementById(id), steps=$('steps'), fields=[...steps.querySelectorAll('fieldset')];
const chosen=i=>[...fields[i].querySelectorAll(':checked')];
const lines=(id,list)=>$(id).replaceChildren(...list.map(text=>{const p=document.createElement('p');p.textContent=text;return p}));
let advance,step=1,editing=false,summary='';
const registered=()=>chosen(0)[0]?.value==='yes';
function assess(reg,work,pay,items,Rates){
 const indirect=work.includes('sub')||work.includes('platform');
 const directUnregistered=reg==='no'&&!indirect;
 const rules=[directUnregistered&&items.includes('sil')
   ? 'Yes, for SIL. It has needed registration since 1 July 2026. Unregistered providers had until 1 October 2026 to apply. If you haven’t applied, you can’t deliver SIL until you’re registered.'
   : directUnregistered&&pay.includes('agency')
   ? 'Yes, for NDIA-managed work. NDIA-managed funding can only pay a registered provider. That was already the rule, and the 1 January price change doesn’t affect it.'
   : reg==='yes'
   ? 'You’re already registered. Check that your registration covers each support.'
   : 'You don’t have to register by 1 January because of this price change. The price change and registration are separate.'];
 if(!directUnregistered&&items.includes('sil'))rules.push('Mandatory registration for SIL providers began on 1 July 2026. Check the Commission’s transition pathway for your situation.');
 if(work.includes('platform'))rules.push('NDIS digital platform providers must register. Ask your platform how its registration affects your work.');
 if(work.includes('sub'))rules.push('Ask the provider whose registration covers the work and who is responsible for delivering it.');
 if((!directUnregistered&&pay.includes('agency'))||(!pay.includes('agency')&&pay.includes('unknown')))rules.push('NDIA-managed funding requires a registered provider.');
 if(reg==='unsure')rules.push('Check your registration status with the Commission.');
 if(reg!=='yes'&&!items.includes('sil'))rules.push('Registration is due to expand to more high-risk supports from 1 July 2027. The final list is still to come.');
 let finding='Likely not affected',calc=false,why=[],change='';
 const unknown=reason=>{finding='We can’t tell yet';why=indirect?[reason,'Ask the provider or platform “Who invoices the person you support, and are they registered?”']:[reason]};
 if(pay.length===1&&pay.includes('self')){
   why=['No NDIS price limit applies to self-managed work.'];change='Check again if a plan manager starts paying your invoices.';
 }else if(indirect){
   unknown('The published information doesn’t tell us how another provider or platform sets your pay.');
 }else if(reg==='yes'&&pay.includes('unknown')){
   finding='Check who pays for this support';
   why=['The lower limits apply to some plan-managed work.','Check with the person you support or their family about who pays your invoices.'];
 }else if(reg==='yes'&&pay.includes('plan')&&items.includes('other')){
   finding='We need your support item to tell';
   why=['The lower limits apply to specific support items.','Ask for the support item number and check the price below. Then check that your registration covers it.'];
 }else if(reg==='yes'&&pay.includes('plan')&&items.some(Rates.has)){
   finding='Check what your registration covers';
   why=['If your registration covers this support, the lower limits don’t apply to it.','If it doesn’t, check the registration groups on your certificate and ask the NDIA which limit applies before you set your rate.'];
 }else if(reg==='yes'){
   why=['These lower limits are for unregistered providers.'];change='Check again if your registration changes.';
 }else if(!items.some(Rates.has)&&!items.includes('other')){
   why=['The draft list shows no change for this support.'];change='Check again if you add another support.';
 }else if(reg==='unsure')unknown('Check your registration on the Commission’s provider register.');
 else if(pay.includes('unknown'))unknown('Check with the person you support or their family about who pays your invoices.');
 else if(!pay.includes('plan'))unknown('NDIA-managed funding requires a registered provider. Check who pays before providing support.');
 else if(!items.some(Rates.has))unknown('We need the support item number. Ask for it and check the price below.');
 else{
   finding='Likely affected';calc=true;
   why=['From 1 January 2027, the draft limits may lower what you can charge for some plan-managed visits. They don’t apply to self-managed hours.'];
 }
 // Registration takes priority over the price finding for direct providers.
 if(directUnregistered&&(items.includes('sil')||pay.includes('agency'))){
   const sil=items.includes('sil'),agency=pay.includes('agency');
   finding=sil?'You’d need to register for SIL':'You’d need to register for this work';
   const notices=[];
   if(sil)notices.push('Supported Independent Living has needed registration since 1 July 2026.');
   if(agency)notices.push('NDIA-managed funding can only pay a registered provider.');
   why=notices.concat(calc?why:[]);
   change='';
 }
 if(change)why.push(''+change);
 if(reg==='waiting'&&finding!=='Likely not affected')why.push('For a first application, the unregistered limit applies to affected work until you’re registered. If you’re renewing, check your current status on the provider register.');
 return {finding,calc,why,rules};
}
function nextStep(finding,why){
 const outcome=$('outcome'),wayfwd=document.querySelector('.wayfwd'),said=why.join(' ');
 let box=$('nextstep');
 if(!box){box=document.createElement('p');box.id='nextstep';$('whyprice').after(box)}
 const link=(text,href,out)=>{const a=document.createElement('a');a.className='action';a.textContent=text;a.href=href;if(out)a.rel='noopener';return a};
 const talking=finding==='Likely affected'||finding.startsWith('You’d need');
 let main;
 if(talking)main=link('See how Registration works','registration.html');
 else if(said.includes('support item number'))main=link('Look up your support item','does-this-apply.html#specific');
 else if(finding==='Check what your registration covers'||said.includes('provider register'))main=link('Search the provider register','https://www.ndiscommission.gov.au/provider-registration/find-registered-provider',true);
 else if(registered())main=link('See how the five tools work together','platform.html');
  else if(finding==='Likely not affected')main=link('Get NDIS updates','#updates');
 else{
  const ask=said.includes('provider or platform')?'Who invoices the person you support, and are they registered?':'Who pays for this support: a plan manager, the person or their family, or the NDIA?';
  main=document.createElement('button');main.type='button';main.className='action';main.textContent='Copy the question to ask';
  main.onclick=async()=>{try{await navigator.clipboard.writeText(ask);main.textContent='Question copied'}catch{main.replaceWith(document.createTextNode(ask))}};
 }
 box.replaceChildren(main);
 for(const other of outcome.querySelectorAll('.action'))if(!box.contains(other))other.classList.add('secondary');
 for(const other of outcome.querySelectorAll('.checklinks a.action'))other.hidden=false;
}
function arrangements(work){
 let box=$('arrange');
 const mixed=work.includes('own')&&(work.includes('sub')||work.includes('platform'));
 if(box){const n=$('nextstep');if(n&&box.contains(n))$('whyprice').after(n);box.remove()}
 if(!mixed)return [];
 const ask='Who invoices the person you support, and are they registered?';
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 box=el('div');box.id='arrange';
 const list=el('ol');
 for(const [head,body] of [['Your own invoices.',' Answer again for that work only: who pays you, and which supports.'],
   ['Work someone else invoices.',' Ask them: “'+ask+'”']]){const li=el('li');li.append(el('strong',head),body);list.append(li)}
 const own=el('button','Check my own invoices');own.type='button';own.className='action';
 own.onclick=()=>{
  for(const x of fields[1].querySelectorAll('input'))if(x.value==='sub'||x.value==='platform')x.checked=false;
  for(const f of [fields[2],fields[3]])f.querySelectorAll('input').forEach(x=>x.checked=false);
  $('selected').textContent='0 selected';$('extras').open=false;editing=false;go(3);
 };
 let next=$('nextstep');if(!next){next=el('p');next.id='nextstep'}
 next.replaceChildren(own);
 box.append(el('h3','Check each arrangement separately'),el('p','You ticked your own invoices and work that someone else invoices. One result can’t cover both.'),list,next,el('small','We’ll keep your answer about registration. You’ll choose who pays and your supports again.'));
 $('finding').after(box);
 return ['Check each arrangement separately. One result can’t cover both.','Your own invoices: start again and choose only “I send my own invoices”, then who pays and the supports for that work.','Work someone else invoices: ask them “'+ask+'”'];
}
function result(){
 const [[reg],work,pay,items]=fields.map((_,i)=>i&&registered()?[]:chosen(i).map(x=>x.value));
 const {finding,calc,why,rules}=assess(reg,work,pay,items,Rates);
 const mixedWork=work.includes('own')&&(work.includes('sub')||work.includes('platform'));
 $('finding').textContent=finding==='Likely affected'?'Check the draft limit against your rate':finding;lines('whyprice',mixedWork?why.filter(t=>!t.startsWith('Ask the provider or platform')):why);lines('whyreg',rules);
 $('finding').dataset.tone=finding==='Likely not affected'?'green':finding.startsWith('We')?'grey':'amber';
 $('higher').hidden=!calc;
 for(const a of document.querySelectorAll('#outcome .keep>a[href^="registration.html"]'))a.hidden=registered();
 document.querySelector('.needreg h3').textContent=registered()?'Your registration':'Will I need to register?';
 document.querySelector('.wayfwd').hidden=reg==='yes';
 document.querySelector('.wayfwd h3').textContent=reg==='waiting'||finding.startsWith('You’d need')?'About registering':'If you decide to register';
 if(!calc){
  const first=$('whyprice').firstElementChild,cut=first.textContent.indexOf('. ');
  if(cut>0){const rest=document.createElement('p');rest.textContent=first.textContent.slice(cut+2);first.textContent=first.textContent.slice(0,cut+1);first.after(rest)}
 }
 const guide=arrangements(work);
 if(!guide.length)nextStep(finding,why);
 else{const n=$('nextstep');for(const other of $('outcome').querySelectorAll('.action'))if(!n.contains(other))other.classList.add('secondary');for(const other of $('outcome').querySelectorAll('.checklinks a.action'))other.hidden=false}
 $('source').textContent='NDIA draft limits from 1 Jan 2027';
 $('adjust').open=calc;
 const ab=$('answer-detail');if(ab)ab.open=!matchMedia('(max-width:899px)').matches;
 document.querySelector('.method').open=false;
 $('answers').replaceChildren();
 const answers=(registered()?fields.slice(0,1):fields).map((f,i)=>{
   const row=document.createElement('div'),label=document.createElement('strong'),b=document.createElement('button');
   label.textContent=f.querySelector('legend').textContent;
   const value=chosen(i).map(n=>n.nextElementSibling.textContent).join(', ');
   b.textContent='Change';b.setAttribute('aria-label','Change · '+label.textContent);
   b.onclick=()=>{editing=true;go(i+1)};
   const answer=document.createElement('span');answer.textContent=value;row.append(label,b,answer);$('answers').append(row);
   return label.textContent+' '+value;
 });
 $('copied').textContent='';
 Rates.show(calc,(registered()?[]:chosen(3)).map(x=>[x.value,x.nextElementSibling.textContent]),pay,figures=>{
   const resultLabel=$('finding').textContent;
   const head='SnoociERP · '+new Date().toLocaleDateString('en-AU',{timeZone:'Australia/Melbourne'})+'\nDraft prices v1.2 · 1 January 2027 · General information, not advice.\n\n'+resultLabel+'\n'+[...guide,...why].join('\n')+'\n'+figures;
   summary=head+'\n\nBased on your answers\n'+answers.join('\n')+'\n\nWill I need to register?\n'+rules.join('\n');
   const paper=$('print-body');
   paper.replaceChildren();
   const line=(tag,content)=>{const n=document.createElement(tag);n.textContent=content;paper.append(n)};
   line('time',head.split(' · ')[1].split('\n')[0]);
   line('div','Draft prices v1.2 · 1 January 2027 · General information, not advice.');
   line('h2',resultLabel);guide.forEach(t=>line('div',t));line('div',why.join(' '));
   line('h3','Will I need to register?');line('div',rules.join(' '));
   if(calc){
    line('h3','Today and from 1 January');
    line('div',figures);
    line('h3','Weeks and pricing area');
    line('div',$('weeks').value+' weeks · '+document.querySelector('.areas input:checked+span').textContent);
   }
   line('h3','Your answers');
   answers.forEach(a=>line('div',a));
   $('email').href='mailto:?subject=My%20NDIS%20price%20check&body='+encodeURIComponent(head.length>1100?head.slice(0,head.lastIndexOf('\n',1100)):head);
 });
}
function show(n,focus=true){
 clearTimeout(advance);
 const missing=fields.findIndex((_,i)=>!chosen(i).length);
 step=registered()&&n>1?5:missing<0?n:Math.min(n,missing+1);
 if(step!==n)history.replaceState(null,'','#'+step);
 fields[2].querySelector('legend').textContent=chosen(1).some(x=>x.value==='sub')?'Who pays for the support?':'Who pays your invoices?';
 if(n===5&&step<5)editing=false;
 const done=step===5;
 if(done)editing=false;
 $('progress').textContent=done?'Your result':'Question '+step+' of 4';
 [...$('segments').children].forEach((s,i)=>{s.className=i+1<step?'done':i+1===step?'current':'';s.setAttribute('aria-current',i+1===step?'step':'false')});
 if(step===4&&$('extras').querySelector(':checked'))$('extras').open=true;
 document.querySelector('.checkintro').hidden=step!==1||editing;
 $('outcome').hidden=!done;steps.hidden=done;
 fields.forEach((f,i)=>f.hidden=i!==step-1);
 steps.querySelector('.err').textContent='';
 $('back').hidden=step===1&&!editing;
 $('next').textContent=editing?'Update result':step===4?'See my result':'Next';
 if(done)result();else Rates.hide();
 if(focus){
  (done?$('finding'):fields[step-1].querySelector('legend')).focus({preventScroll:true});
  (done||innerWidth>=768?$('journey'):fields[step-1]).scrollIntoView({behavior:'instant'});
 }
}
function go(n){history.pushState(null,'','#'+n);show(n)}
steps.addEventListener('click',e=>{
 const tile=e.target.closest('label');
 if(!tile||step!==1||!e.detail)return;
 clearTimeout(advance);
 advance=setTimeout(()=>{if(step===1&&chosen(0).length)go(editing?5:2)},250);
});
steps.onkeydown=()=>clearTimeout(advance);
$('extras').ontoggle=()=>{$('extras').querySelector('summary').textContent=$('extras').open?'Show fewer supports':'Show more supports (6)'};
steps.onchange=e=>{
 const el=e.target;
 if(el.name==='q3'&&el.checked)chosen(2).forEach(x=>{if((x.value==='unknown')!==(el.value==='unknown'))x.checked=false});
 $('selected').textContent=chosen(3).length+' selected';
 steps.querySelector('.err').textContent='';
};
$('next').onclick=()=>{
 if(!chosen(step-1).length){steps.querySelector('.err').textContent='Choose an answer to continue.';fields[step-1].querySelector('input').focus();return}
 go(editing?5:step+1);
};
$('back').onclick=()=>{if(editing&&!chosen(step-1).length)return $('next').click();go(editing?5:step-1)};
$('print').onclick=()=>window.print();
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(summary);$('copied').textContent='Summary copied.'}
 catch{const box=document.createElement('textarea');box.readOnly=true;box.value=summary;box.setAttribute('aria-label','Copy this summary');$('copied').replaceChildren(box);box.select()}
};
function reset(){
 clearTimeout(advance);$('extras').open=false;editing=false;summary='';
 steps.querySelectorAll('input').forEach(x=>x.checked=false);$('selected').textContent='0 selected';
 $('town').value=$('support').value='';$('matches').replaceChildren();$('helper').open=false;
 $('support').dispatchEvent(new Event('input'));
 $('email').href='mailto:';['answers','copied','print-body','whyreg','whyprice','finding'].forEach(id=>$(id).replaceChildren());
 Rates.reset();
}
$('restart').onclick=()=>{reset();history.replaceState(null,'','#1');show(1)};
window.addEventListener('popstate',()=>{if($('checker')&&location.hash==='#checker'){editing=false;show(1,false)}else if(/^#[1-5]$/.test(location.hash)){editing=false;show(+location.hash[1])}});
window.addEventListener('pagehide',reset);
window.addEventListener('pageshow',e=>{if(e.persisted){history.replaceState(null,'','#1');show(1,false)}});
if(location.search==='?lookup')history.replaceState(null,'',location.pathname+'#specific');
if((!location.hash&&!$('checker'))||/^#[1-5]$/.test(location.hash))history.replaceState(null,'','#1');
show(1,false);
function anchor(){
 if($('checker')&&location.hash==='#updates')document.querySelector('.updates-fold').open=true;
 if(location.hash==='#helper'){$('helper').open=true;if(!$('estimate').hidden)$('adjust').open=true}
 if(['#specific','#helper'].includes(location.hash))requestAnimationFrame(() => $(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
}
window.addEventListener('hashchange',anchor);anchor();
})();
