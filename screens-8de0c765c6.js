
function inlineErrors(form){
 const fields=[...form.querySelectorAll('input:not([type=radio]):not([type=checkbox]),select,textarea')].filter(f=>f.id!=='website'&&f.name!=='website');
 const clear=f=>{f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby');const p=document.getElementById(f.id+'-err');if(p){p.hidden=true;p.textContent=''}};
 for(const f of fields){
  const p=document.createElement('p');p.className='field-err';p.id=f.id+'-err';p.hidden=true;f.after(p);
  f.addEventListener('invalid',()=>{f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',p.id);p.textContent=f.validationMessage;p.hidden=false});
  const check=()=>setTimeout(()=>{if(f.validity.valid)clear(f)},0);
  f.addEventListener('input',check);f.addEventListener('change',check)
 }
 form.addEventListener('reset',()=>fields.forEach(clear))
}

if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  for (const link of document.querySelectorAll('.zoom')) {
    const panel = document.getElementById(link.hash.slice(1));
    const dialog = document.createElement('dialog');
    dialog.className = 'viewer';
    dialog.setAttribute('aria-labelledby', panel.getAttribute('aria-labelledby'));
    dialog.setAttribute('aria-describedby', panel.id + '-help');
    panel.querySelector('p').id = panel.id + '-help';
    const close = document.createElement('button');
    close.className = 'dismiss';
    close.textContent = 'Close';
    close.autofocus = true;
    panel.querySelector('.dismiss').replaceWith(close);
    dialog.append(...panel.childNodes);
    panel.replaceWith(dialog);
    dialog.id = link.hash.slice(1);
    link.setAttribute('aria-haspopup','dialog');
    function showScreen() {
      const chapter = link.closest('details');
      if (chapter) chapter.open = true;
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector('.pan').scrollTo(0,0);
    }
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showScreen();
    });
    function followFragment() {
      if (location.hash === link.hash) showScreen();
      else if (dialog.open) dialog.close();
    }
    window.addEventListener('hashchange', followFragment);
    followFragment();
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (location.hash === link.hash) location.replace('#' + link.id);
      link.focus();
    });
  }
}
if(document.querySelector('#get-started form')){
 const form=document.querySelector('#get-started form');
 const status=form.querySelector('[role="status"]');
 const first=form.querySelector('#first'),mail=form.querySelector('#mail'),region=form.querySelector('#region');
 const states=Array.from(region.options,o=>o.value).filter(Boolean);
 inlineErrors(form);status.tabIndex=-1;
 // In-page error for the "started your registration" radios (round 18.1)
 {const radios=[...form.querySelectorAll('input[name=started]')],set=radios[0].closest('fieldset');
  const p=document.createElement('p');p.className='field-err';p.id='started-err';p.hidden=true;set.append(p);
  radios.forEach(r=>{r.addEventListener('invalid',()=>{radios.forEach(x=>{x.setAttribute('aria-invalid','true');x.setAttribute('aria-describedby','started-err')});p.textContent='Choose Yes, No or Not sure.';p.hidden=false});
   r.addEventListener('change',()=>{radios.forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')});p.hidden=true;p.textContent=''})});
  form.addEventListener('reset',()=>{p.hidden=true;p.textContent='';radios.forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')})})}
 function validate(){
   first.setCustomValidity(first.value && (!/\p{L}/u.test(first.value)||first.value.length>80)?'Enter a first name using letters.':'');
   mail.setCustomValidity(mail.value && (mail.value.length>254||!/^\S+@[^@\s]+\.[^@\s.]+$/.test(mail.value))?'Enter an email address like name@example.com.':'');
   region.setCustomValidity(region.value && !states.includes(region.value)?'Choose a state or territory from the list.':'');
 }
 form.addEventListener('input',validate);
 form.addEventListener('change',validate);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  validate();
  if(!form.reportValidity()||form.getAttribute('aria-busy')==='true')return;
  const payload={website:form.querySelector('#website').value,kind:'pilot',name:first.value,email:mail.value,region:region.value,started:form.elements.started.value};
  const controls=Array.from(form.elements).filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  form.setAttribute('aria-busy','true');
  status.textContent='Sending…';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
    if(response.status===400){status.textContent='Your message wasn’t sent. Please check your details and try again.';return}if(response.status===429){status.textContent='Your message wasn’t sent because there have been several attempts. Please wait a few minutes and try again.';return}if(response.status!==201||(await response.json()).received !== true)throw Error();
    form.reset();
    validate();
    status.textContent='Thanks. We’ve received your details. We’ll email you about preparing your registration documents.';
  }catch{
    status.textContent='We can’t tell if your message reached us. Please try again later or email info@snoociai.com.';
  }finally{
    clearTimeout(timer);
    controls.forEach(el=>el.disabled=false);
    form.removeAttribute('aria-busy');
    status.focus({preventScroll:true});
    status.scrollIntoView({block:'center'});
  }
});
 form.addEventListener('input',()=>{status.textContent=''});
 window.addEventListener('pagehide',()=>{form.reset();status.textContent='';validate()});
 form.querySelector('button').disabled=false;
}

if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
 for (const [index,shot] of document.querySelectorAll('.guide .shot').entries()) {
  const parent=shot.closest('li');
  const title=parent.querySelector('h3').lastChild.textContent;
  const open=document.createElement('button');
  open.className='shot-button';
  open.type='button';
  open.setAttribute('aria-label','Enlarge example: '+title);
  open.setAttribute('aria-haspopup','dialog');
  open.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';
  parent.append(open);
  shot.onclick=()=>open.click();
  open.onclick=()=>{
   const dialog=document.createElement('dialog');
   dialog.className='example';
   dialog.setAttribute('aria-labelledby','example-title');
   dialog.innerHTML='<header><h2 id="example-title"></h2><button type="button" autofocus>Close</button></header><div class="detail" tabindex="0" role="region" aria-label="Example screen"></div>';
   dialog.querySelector('h2').textContent=title;
   const copy=shot.cloneNode(true);
   copy.classList.toggle('question',index===0);
   dialog.querySelector('.detail').append(copy);
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.onclose=()=>{dialog.remove();open.focus({preventScroll:true})};
   document.body.append(dialog);
   dialog.showModal();
  };
 }
}

// Keep the news heading in view while content above it settles.
const newsHeading=document.getElementById('articles');
if(newsHeading){
 let cancel=()=>{};
 function alignNews(){
  cancel();
  if(location.hash!=='#articles')return;
  const controller=new AbortController();
  const {signal}=controller;
  let observer,timer;
  cancel=()=>{controller.abort();observer?.disconnect();clearTimeout(timer)};
  for(const event of ['wheel','touchmove','keydown','pointerdown']){
   window.addEventListener(event,cancel,{signal,passive:true});
  }
  const correct=()=>{
   if(signal.aborted||location.hash!=='#articles')return;
   const top=newsHeading.getBoundingClientRect().top;
   if(Math.abs(top-36)>1)window.scrollBy({top:top-36,behavior:'instant'});
  };
  const settle=async()=>{
   await document.fonts.ready;
   if(signal.aborted||location.hash!=='#articles')return;
   newsHeading.focus({preventScroll:true});
   observer=new ResizeObserver(()=>requestAnimationFrame(correct));
   observer.observe(document.body);
   for(const block of document.querySelectorAll('main>section'))observer.observe(block);
   requestAnimationFrame(correct);
   timer=setTimeout(()=>{correct();cancel()},2500);
  };
  if(document.readyState==='complete')settle();
  else window.addEventListener('load',settle,{once:true,signal});
 }
 window.addEventListener('hashchange',alignNews);
 window.addEventListener('pagehide',()=>cancel());
 alignNews();
}
