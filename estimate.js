'use strict';
window.Rates=(()=>{
 const $=id=>document.getElementById(id),box=$('estimate'),rates=JSON.parse(box.dataset.rates);
 const areas=[...document.querySelectorAll('.areas input')],area=()=>areas.findIndex(r=>r.checked);
 const money=n=>'$'+(n/100).toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:2});
 const amount=cents=>cents%100===0?'$'+(cents/100).toLocaleString('en-AU'):money(cents);
 const yearly=cents=>cents<100?money(cents):'$'+Math.round(cents/100).toLocaleString('en-AU');
 const has=k=>Object.hasOwn(rates,k);
 let saved={},rows=[],notify,timer;
 function hide(){
  box.closest("#outcome").classList.remove("needs-hours");
  const oldStep=document.getElementById('nextstep');if(oldStep)oldStep.hidden=false;
  $('finding').classList.remove('showing-price');
  clearTimeout(timer);
  box.hidden=$('figures').hidden=$('change-area').hidden=true;
  $('area-base').append($('area-panel'));
 }
 function reset(){
  hide();saved={};rows=[];notify=null;$('weeks').value=52;areas[0].checked=true;
  ['breakdown','weekly','weekly-summary'].forEach(id=>$(id).replaceChildren());
 }
 function refresh(now=false){
  if(box.hidden)return;
  const a=area(),region=areas[a].nextElementSibling.textContent;
  $('change-area').textContent=region+' · Change pricing area';
  let total=0,hours=0,custom=0,capped=0,omitted=0,details=[],sources=[],formula=[],body='';
  let valid=true;
  for(const input of box.querySelectorAll('input[type=number]')){
   const bad=!input.validity.valid||(input.id==='weeks'&&input.value==='');
   input.setAttribute('aria-invalid',String(bad));
   if(bad)valid=false;
   if(input.name==='rate'){
    const key=input.closest('fieldset').dataset.key+'-rate-error';
    let msg=document.getElementById(key);
    if(!msg){
     msg=document.createElement('p');msg.className='rate-warning';msg.id=key;
     input.closest('label').after(msg);
    }
    msg.hidden=!bad;
    msg.textContent=bad?'Use $0 to $500 an hour, with up to two decimal places. You can also leave the rate blank.':'';
    if(bad)input.setAttribute('aria-describedby',key);else input.removeAttribute('aria-describedby');
   }
  }
  for(const [k,label] of rows){
   if(!has(k))continue;
   const x=saved[k],p=rates[k].periods[x.when],h=Number(x.plan);
   const before=p.registered[a],after=p.unregistered[a];
   const own=x.rate===''?null:Math.round(Number(x.rate)*100),over=own!==null&&own>before;
   const mine=own!==null&&!over,rate=mine?own:before,unit=h===1?' hour':' hours';
   if(h){if(mine)custom++;else if(over)capped++;else omitted++;}
   const diff=Math.max(0,rate-after),week=diff*h;
   total+=week;hours+=h;
   sources.push(label+', '+p.time.toLowerCase()+(h?', '+h+unit:''));
   const local=$(k+'-hours').closest('fieldset').querySelector('.next-rate');
   if(local){
    local.hidden=!valid||!h;
    const limit='Draft limit '+money(after)+' an hour. ';
    const ceiling=over?'Using today’s limit of '+money(before)+' an hour. ':'';
    local.textContent=ceiling+limit+(diff?money(diff)+' less an hour × '+h+unit+' = '+money(week)+' less a week.':'No change at this rate ($0.00 a week).');
   }
   const note=mine?'Full price limit today '+money(before):over?'You entered '+money(own)+', which is above today’s limit, so we use the limit':'';
   body+='<div class="pair"><h3>'+label+'</h3><small>'+p.time+' · '+h+' plan-managed'+unit+'</small>'+
    '<div class="comparison"><div>'+(mine?'Your rate':'Today')+'<strong>'+money(rate)+'</strong></div><b><span aria-hidden="true">→</span>'+(diff?'−'+money(diff)+' an hour':'No change')+'</b><div>Draft limit<strong>'+money(after)+'</strong></div></div><small>'+[week?money(week)+' less a week':'',note].filter(Boolean).join(' · ')+'</small></div>';
   formula.push(money(diff)+' an hour × '+h+unit);
   details.push(label+' · '+p.time+(over?' · You entered '+money(own)+' an hour, above today’s limit. We used the limit of ':mine?' · Your rate '+money(own)+' · Full price limit today ':' · Today ')+money(before)+' · Draft limit from 1 Jan '+money(after)+' · '+formula.at(-1)+' = '+money(week)+' a week');
   $(k+'-hours').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===h)));
  }
  const weeklyHours=Array.from($('weekly').querySelectorAll('input[name=plan],input[name=self],input[name=agency]'));
  const allHours=weeklyHours.reduce((sum,input)=>sum+Number(input.value),0);
  if(allHours>168){valid=false;box.querySelectorAll('.next-rate').forEach(el=>el.hidden=true);for(const input of weeklyHours)if(Number(input.value))input.setAttribute('aria-invalid','true')}
  const weeks=+$('weeks').value,unit=hours===1?' hour':' hours';
  const heading=total?'Up to '+amount(total)+' less a week':!hours?'Add your weekly hours':custom&&!omitted&&!capped?'No change at your rate':'No change for these hours';
  const period=weeks===1?'1 working week':weeks+' working weeks';
  const rounding=total%1?' The weekly figure is rounded to cents. The yearly estimate uses the unrounded amount.':'';
  const annual=total?'About '+yearly(total*weeks)+' a year ('+period+')'+rounding:'';
  const basis=[custom?'your entered rate'+(custom===1?'':'s'):'',capped?'today’s limit where your rate was higher':'',omitted?'today’s limit where you left the rate blank':''].filter(Boolean).join(' and ');
  $('breakdown').innerHTML=valid&&hours?body+(details.length>1?'<div class="sum">Total · '+hours+unit+' <strong>'+money(total)+' a week</strong></div>':'')+'<small>'+region+'</small>':'';
  $('source').textContent='NDIA draft limits from 1 Jan 2027'+(valid?' · '+(details.length===1?sources[0]:details.length+' supports'+(hours?', '+hours+unit:'')):'');
  const error=allHours>168?'A week has 168 hours. You entered '+allHours+' across all supports. Reduce your hours to see an estimate.':'Check the highlighted fields. Use 0–168 hours in half-hour steps, 1–52 whole weeks and $0–$500 an hour, with up to two decimal places.';
  const render=()=>{
   $('finding').classList.toggle('showing-price',Boolean(hours&&valid&&$('finding').textContent==='Check the draft limit against your rate'));
   $('breakdown').closest('.panel').hidden=!valid||hours===0;
   const finish=document.querySelector('.calc-finish');
   if(finish){
    finish.hidden=valid&&allHours===0;
    finish.classList.toggle('invalid', !valid);
    const selfOnly=valid&&hours===0&&allHours>0;
    const reminder='Only plan-managed hours count towards this estimate. Enter those hours above to compare your rate.';
    const result=finish.querySelector('.next-result');
    if(valid)result.removeAttribute('role');else result.setAttribute('role','alert');
    $('weekly-summary').setAttribute('aria-live',valid?'polite':'off');
    finish.querySelector('.next-result b').textContent=selfOnly?'No plan-managed hours entered':valid?heading:'Check your figures';
    finish.querySelector('.next-result span').textContent=selfOnly?reminder:valid?(annual||'Your rate is at or below the draft limit for these hours.'):error;
    const links=finish.querySelectorAll('a');
    links[0].textContent='Review the result and next steps';
    const offer=document.querySelector('#nextstep a[href$="#get-started"]');
    if(offer)offer.textContent='Ask us about registering';
    const flat=valid&&hours>0&&total===0&&$('finding').textContent==='Check the draft limit against your rate';
    const move=document.getElementById('nextstep');
    if(move && offer)move.hidden=flat;
    if(move && !offer)move.hidden=false;
    const step=document.querySelector('#decision .wayfwd');
    if(step)step.hidden=flat;
    if(flat)links[0].textContent='Review your rate and hours';
    links.forEach(a=>a.hidden=!valid||!hours);
    box.closest('#outcome').classList.toggle('needs-hours',!hours||!valid);
   }
   const edit=$('hours-now');
   if(edit)edit.textContent=!valid?'Correct your figures':hours?'Change your hours or rate':'Add your weekly hours';
   $('weekly-summary').innerHTML=valid?'<strong aria-hidden="true">'+heading+'</strong><span class="announced">'+heading+'</span>'+(annual?'<b>'+annual.replace(/ \(52 working weeks\)$/,'')+'</b>':'')+(hours?'<small class="assume">Based on '+hours+' plan-managed'+unit+' a week at '+basis+'.</small>':''):error;

  };
  clearTimeout(timer);render();
  if(hours===0 && valid){
   $('weekly-summary').textContent=allHours?'Your estimate needs plan-managed hours.':'';
  }
  notify(valid?(hours?[heading,...(annual?[annual]:[]),'Plan-managed hours · '+region,...details,'Total '+money(total)+' a week'].join('\n'):heading):error);
 }
 const payments={plan:'Plan-managed',self:'Self-managed',agency:'NDIA-managed'};
 function show(active,items,pay,callback){
  hide();notify=callback;
  if(!active){callback('');return}
  box.hidden=$('figures').hidden=$('change-area').hidden=false;
  $('calc-area').append($('area-panel'));
  rows=items.map(([k,label])=>[k,rates[k]?.label||label]);
  $('weekly').replaceChildren();
  for(const [k,label] of rows){
   const f=document.createElement('fieldset');f.id='hours-'+k;f.dataset.key=k;
   $('weekly').append(f);
   f.innerHTML='<legend>'+label+'</legend>';
   if(!has(k)){
    f.innerHTML+='<p>'+(k==='other'?'Check your item number in the lookup below.':'The draft list shows no change for this support.')+'</p>';continue;
   }
   const x=saved[k]??={when:'0',plan:'0',self:'0',agency:'0',rate:''};
   const times=rates[k].periods.map((p,i)=>'<option value="'+i+'">'+p.time+'</option>').join('');
   f.innerHTML+='<label>When<select name="when">'+times+'</select></label>'+
    pay.map(t=>'<label>'+payments[t]+' hours a week<input type="number" inputmode="decimal" required min="0" max="168" step="0.5" name="'+t+'"></label>'+
    (t==='plan'?'<small>Enter your hours or choose a number below</small><div class="presets" id="'+k+'-hours">'+[10,20,30,38].map(h=>'<button type="button" value="'+h+'" aria-label="'+h+' hours">'+h+'</button>').join('')+'</div>':'<small>'+(t==='self'?'No NDIS price limit applies.':'NDIA-managed funding requires a registered provider.')+'</small>')).join('')+
    '<label>What do you charge now? (optional, $ per hour)<input type="number" name="rate" inputmode="decimal" min="0" max="500" step="0.01"></label><p class="next-rate" hidden></p>';
   if(k==='work'||k==='stay')f.innerHTML+='<small>'+(k==='work'?'Only Supports in Employment items. Capacity-building items are excluded.':'Only standard hourly short-term accommodation items. Check the item you bill for respite.')+'</small>';
   for(const n of f.querySelectorAll('[name]'))n.value=x[n.name];
  }
  refresh(true);
 }
 const edit=$('hours-now');
 const summary=box.querySelector('.calc-finish a[href="#decision"]');
 if(summary)summary.addEventListener('click',e=>{
  e.preventDefault();
  $('finding').focus({preventScroll:true});
  $('decision').scrollIntoView({block:'start'});
 });
 if(edit)edit.addEventListener('click',event=>{
  event.preventDefault();$('adjust').open=true;
  const el=box.querySelector('input[aria-invalid=true]') || $('weekly').querySelector('[name=plan]');
  if(el){el.focus({preventScroll:true});el.select();el.scrollIntoView({block:'center'})}
 });
 box.addEventListener('input',e=>{
  const n=e.target;
  if(n.name&&n.name!=='area')saved[n.closest('fieldset').dataset.key][n.name]=n.value;
  refresh();
 });
 $('weekly').onclick=e=>{if(e.target.matches('button')){
  const n=e.target.closest('fieldset').querySelector('[name=plan]');n.value=e.target.value;n.dispatchEvent(new Event('input',{bubbles:true}));
 }};
 areas.forEach(r=>r.addEventListener('change',()=>refresh()));
 $('change-area').onclick=()=>{$('adjust').open=true;areas[area()].focus();$('area-panel').scrollIntoView()};
 return {show,reset,hide,has};
})();
