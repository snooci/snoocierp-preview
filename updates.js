'use strict';
(()=>{
 const form=document.getElementById('subscribe'),status=document.getElementById('list-status');
 const sign=form.querySelector('button'),remove=document.getElementById('unsubscribe');
 const button=remove.querySelector('button');
 const section=document.getElementById('updates');
 const fold=section.querySelector('details');
 status.tabIndex=-1;
 let busy=false;
 function notice(message){
  status.textContent=message;
  fold.open=true;
  status.focus({preventScroll:true});
  status.scrollIntoView({block:'nearest'});
 }
 async function post(data,control){
  if(busy)return false;
  busy=true;
  const group=control===sign?form:remove;
  const controls=[...group.querySelectorAll('input,select,button')].filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  group.setAttribute('aria-busy','true');
  status.textContent='Please wait…';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch('/api/mailing-list',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
   if(response.status===429){notice('Please wait 10 minutes before trying again.');return false}
   if(response.status===400){notice('Please check the details and try again.');return false}
   if(response.status!==201 || (await response.json()).received !== true)throw Error();
   return true;
  }catch{
   notice('We couldn’t confirm your request. Please try again or email info@snoociai.com.');
   return false;
  }finally{
   clearTimeout(timer);
   controls.forEach(el=>el.disabled=false);
   group.removeAttribute('aria-busy');
   busy=false;
   if(location.hash.startsWith('#unsubscribe='))setTimeout(checkLink,0);
  }
 }
 sign.disabled=false;
 // In-page errors under each field, like the other forms (round 18.1). The browser's own bubbles are off.
 form.noValidate=true;
 const fields=[...form.querySelectorAll('input:not([name=website]),select')];
 const msg={name:'Enter your name using letters.',email:'Enter an email address like name@example.com.',role:'Choose the role that describes you.'};
 fields.forEach((f,i)=>{if(!f.id)f.id='sub-'+f.name;const p=document.createElement('p');p.className='field-err';p.id=f.id+'-err';p.hidden=true;f.after(p);
  const clear=()=>{if(f.validity.valid){f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby');p.hidden=true;p.textContent=''}};
  f.addEventListener('input',()=>{check(f);clear()});f.addEventListener('change',()=>{check(f);clear()})});
 function check(f){
  if(f.name==='name')f.setCustomValidity(f.value&&!/\p{L}/u.test(f.value)?msg.name:'');
  if(f.name==='email')f.setCustomValidity(f.value&&!/^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(f.value)?msg.email:'');
 }
 function show(){
  let first=null;
  fields.forEach(f=>{check(f);const p=document.getElementById(f.id+'-err');
   if(f.validity.valid){f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby');p.hidden=true;p.textContent='';return}
   f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',p.id);p.textContent=msg[f.name]||f.validationMessage;p.hidden=false;first=first||f});
  if(first){first.focus();return false}
  return true;
 }
 function showResult(title){
  document.getElementById('updates-title').textContent=title;
  fold.querySelector('summary .btn')?.setAttribute('hidden','');
  const intro=fold.querySelector('.updates-inner > div:first-child');
  if(intro&&!intro.contains(form))intro.hidden=true;
 }
 form.onsubmit=async event=>{
   event.preventDefault();
   if(busy||form.hidden)return;
   status.textContent='';
   if(!show())return;
   const data=Object.fromEntries(new FormData(form));
   if(await post({...data,kind:'updates'},sign)){
    form.reset();form.hidden=true;showResult('NDIS updates');notice('You’re on the list. Thank you for signing up.');
   }
 };
 // A future email links to /news.html#unsubscribe=<token>. A GET never removes a subscriber.
 function checkLink(){
  if(busy)return;
  if(location.hash==='#updates')fold.open=true;
  if(!location.hash.startsWith('#unsubscribe='))return;
  fold.open=true;
  showResult('Manage NDIS updates');
  remove.hidden=true;
  button.onclick=null;
  const token=location.hash.slice(13);
  history.replaceState(null,'',location.pathname+'#updates');
  form.hidden=true;
  if(!/^[a-f0-9]{64}$/.test(token)){status.textContent='Please email info@snoociai.com to unsubscribe.'}
  else {
   remove.hidden=false;
   status.textContent='Select Unsubscribe to stop receiving these updates.';
   button.onclick=async()=>{
     if(await post({kind:'unsubscribe',token},button)){
      remove.hidden=true;button.onclick=null;notice('You’ve unsubscribed from NDIS updates.');
     }
   };
  }
  document.getElementById('updates').scrollIntoView();
 }
 window.addEventListener('hashchange',checkLink);
 checkLink();
})();
