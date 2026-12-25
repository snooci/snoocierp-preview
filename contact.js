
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
const form = document.querySelector('.contact form');
const field = id => form.querySelector('#'+id);
const statusLine = form.querySelector('[role=status]');
statusLine.tabIndex = -1;
function focusContact(){
  const chosen=form.elements.reason.value==='technical';
  field('topic-title').hidden=!chosen;
  const start=field(chosen?'topic-title':'preview');
  start.focus({preventScroll:true});
  start.scrollIntoView({block:'start',behavior:'instant'});
 }
function validate() {
  field('topic-title').hidden=form.elements.reason.value!=='technical';
  field('message').maxLength=form.elements.reason.value==='technical'?2968:3000;
  const name = field('person'), email = field('mail'), phone = field('phone'), note = field('message');
  name.setCustomValidity(name.value && !/\p{L}/u.test(name.value) ? 'Enter a name using letters.' : '');
  email.setCustomValidity(email.value && !/^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(email.value) ? 'Enter an email address like name@example.com.' : '');
  phone.setCustomValidity(phone.value && !/^\+?\d{6,15}$/.test(phone.value.replace(/[\s().-]/g,'')) ? 'Enter a phone number or leave this field blank.' : '');
  note.setCustomValidity(note.value.length>note.maxLength?'Please shorten your message to '+note.maxLength+' characters.':note.value && !note.value.trim() ? 'Enter a message.' : '');
}
function clearForm() {
  form.reset();
  statusLine.textContent = '';
  validate();
}
form.addEventListener('input', () => { statusLine.textContent = ''; validate(); });
form.addEventListener('change', validate);
form.addEventListener('submit',async event=>{
  event.preventDefault();
  validate();
  if(!form.reportValidity()||form.getAttribute('aria-busy')==='true')return;
  const payload={website:form.querySelector('#website').value,kind:'contact',name:field('person').value,email:field('mail').value,phone:field('phone').value,organisation:field('org').value,reason:form.elements.reason.value==='technical'?'question':form.elements.reason.value,message:(form.elements.reason.value==='technical'?'Technical or security review — ':'')+field('message').value};
  const controls=Array.from(form.elements).filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  form.setAttribute('aria-busy','true');
  statusLine.textContent='Sending…';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
    if(response.status===429){statusLine.textContent='Please wait before trying again. Your message is still here.';return}
    if(response.status===400){statusLine.textContent='Check your contact details and message, then try again.';return}
    if(response.status!==201||(await response.json()).received !== true)throw Error();
    form.reset();
    validate();
    statusLine.textContent='Thanks. We’ve received your message. Every message is read and answered by a person.';
  }catch{
    statusLine.textContent='We can’t tell if your message reached us. Please try again later or email info@snoociai.com.';
  }finally{
    clearTimeout(timer);
    controls.forEach(el=>el.disabled=false);
    form.removeAttribute('aria-busy');
    statusLine.focus({preventScroll:true});
    statusLine.scrollIntoView({block:'center'});
  }
});
window.addEventListener('pagehide', clearForm);
inlineErrors(form);
form.querySelector('button').disabled = false;

const openerButton = document.querySelector('.open-contact');
openerButton.addEventListener('click', () => {
  if(form.getAttribute('aria-busy')==='true')return;
  form.hidden = !form.hidden;
  openerButton.setAttribute('aria-expanded', String(!form.hidden));
  if (form.hidden) clearForm();
  if (!form.hidden) {
    focusContact();
  }
});

form.querySelector('.close-form').addEventListener('click',()=>{
  openerButton.click();
  openerButton.focus();
});

document.querySelectorAll('.contact [data-reason]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (form.getAttribute('aria-busy') === 'true') return;
    form.elements.reason.value = link.dataset.reason; validate();
    if (form.hidden) openerButton.click();
    else {
      focusContact();
    }
  });
});

function openConsultation() {
  const reason = {'#consultation': 'consultation', '#team': 'manager', '#technical':'technical', '#pilot':'question'}[location.hash];
  if (reason) document.querySelector('.contact [data-reason="' + reason + '"]').click();
}
window.addEventListener('pageshow', openConsultation);
window.addEventListener('hashchange', openConsultation);
