for(const movie of document.querySelectorAll('.movie')){
 const get=s=>movie.querySelector(s);
 const video=get('video'),controls=get('.transport'),toggle=get('.toggle');
 const seek=get('input'),caption=get('.spoken'),clock=get('.clock'),zoom=get('.zoom-film');
 const title=zoom&&movie.closest("#workbook")?'Mia’s story':zoom?'SnoociERP Registration':'the Visit App';
 const track=video.textTracks[0];
 const steps=zoom?[]:[...document.querySelectorAll('[data-route]')];
 const initial=[...caption.childNodes].map(n=>n.cloneNode(true));
 if(!track)continue;
 let broken=false;
 video.controls=false;
 track.mode='hidden';

 controls.hidden=false;
 function update(){
  if(broken)return;
  const t=video.currentTime;
  seek.value=t;
  clock.textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  seek.setAttribute('aria-valuetext',clock.textContent);
  if(track.activeCues?.length){
   const text=track.activeCues[0].text;
   if(caption.textContent!==text){
    caption.replaceChildren();
    for(const part of text.split(/(SnoociERP|SnoociAI)/)){
     if(part==='SnoociERP'||part==='SnoociAI'){
      const word=document.createElement('span'),suffix=document.createElement('span');
      word.className='word-s';suffix.className='brand-end';suffix.textContent=part.slice(6);
      word.append('Snooci',suffix);caption.append(word);
     }else caption.append(part);
    }
   }
  }
  else if(!t&&caption.textContent!==initial.map(n=>n.textContent).join(''))caption.replaceChildren(...initial.map(n=>n.cloneNode(true)));
  else if(t&&zoom&&caption.textContent)caption.replaceChildren();
  steps.forEach((item,i)=>{
   const at=[9.5,4,17.5,55.3,57,58.6][i];
   item.classList.toggle('done',i<3 && t>=at);
   item.classList.toggle('lit',t>=at && t<[14,9.5,51.1,57,58.6,60.3][i] && !video.ended);
  });
 }
 function state(){
  if(broken)return;
  toggle.textContent=video.ended?'Replay':video.paused?'Play':'Pause';
  toggle.setAttribute('aria-label',toggle.textContent+' '+title);

  update();
 }
 function failed(){
  broken=true;
  toggle.textContent='Retry';
  toggle.setAttribute('aria-label','Retry '+title);
  caption.setAttribute('role','alert');
  caption.textContent='The recording couldn’t play. Try again or read the transcript below.';
 }
 function play(){
  if(broken){
   broken=false;
   caption.removeAttribute('role');
   caption.replaceChildren(...initial.map(n=>n.cloneNode(true)));
   video.load();
  }
  if(video.paused)video.play().catch(e=>{if(e.name!=='AbortError')failed()});
  else video.pause();
 }
 toggle.onclick=video.onclick=play;
 if (movie.closest('#workbook')) {
  const phone = matchMedia('(max-width: 767px)');
  const original = video.poster;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'poster-play';
  button.setAttribute('aria-label', 'Play Mia’s registration film');
  button.setAttribute('title', 'Play');
  button.onclick = play;
  video.after(button);
  function posterState() {
   button.hidden = !phone.matches || !video.paused || video.currentTime > 0;
   if (!video.currentTime && video.paused) video.poster = phone.matches ? 'mia-film-opening.webp?v=33a9a3c5ca' : original;
  }
  phone.addEventListener('change', posterState);
  video.addEventListener('play', posterState);
  video.addEventListener('seeked', posterState);
  video.addEventListener('error', () => { button.hidden = true; });
  posterState();
 }

 seek.oninput=()=>{if(!video.readyState)video.preload='auto';video.currentTime=Number(seek.value)};
 track.oncuechange=update;
 video.onerror=failed;
 for(const e of ['play','pause','ended'])video.addEventListener(e,state);
 for(const e of ['timeupdate','seeked','loadedmetadata'])video.addEventListener(e,update);
 if(zoom){
  const sound=document.createElement('button');
  sound.type='button';sound.className='zoom-film';
  const say=()=>{sound.textContent=video.muted?'Unmute':'Mute';sound.setAttribute('aria-label',(video.muted?'Turn the sound on for ':'Mute ')+title)};
  sound.onclick=()=>{video.muted=!video.muted;say()};video.addEventListener('volumechange',say);say();zoom.before(sound);
  video.addEventListener('webkitbeginfullscreen',()=>{track.mode='showing'});
  video.addEventListener('webkitendfullscreen',()=>{track.mode='hidden'});
  let hidden=[];
  const phone=matchMedia('(max-width:767.98px)');
  const native=()=>phone.matches&&typeof video.webkitEnterFullscreen==='function';
  const big=()=>native()?'Full screen':'Enlarge';
  zoom.textContent=big();
  function closeExpanded(){
   movie.classList.remove('expanded');
   hidden.forEach(el=>el.inert=false);
   hidden=[];
   zoom.textContent=big();
   zoom.focus();
  }
  const change=()=>{zoom.textContent=document.fullscreenElement===movie?'Close':big()};
  document.addEventListener('fullscreenchange',change);
  zoom.onclick=async()=>{
   if(native()){video.webkitEnterFullscreen();return}
   if(movie.classList.contains('expanded'))return closeExpanded();
   if(document.fullscreenElement===movie)return document.exitFullscreen();
   if(movie.requestFullscreen)try{await movie.requestFullscreen();return}catch{}
   for(let child=movie;child!==document.body;child=child.parentElement){
    for(const other of child.parentElement.children){
     if(other!==child&&!other.inert){other.inert=true;hidden.push(other)}
    }
   }
   movie.classList.add('expanded');
   zoom.textContent='Close';
   zoom.focus();
  };
  movie.addEventListener('keydown',e=>{if(e.key==='Escape'&&movie.classList.contains('expanded'))zoom.click()});
 }
}

// RC10 NSW example, one worker, groups 0125 and 0136, no other extras.
for (const demo of document.querySelectorAll('.mia[data-plain-groups]')) {
 const items = [['med','medication','ENV-002','RG-04'],['meals','mealtimes','ENV-003','RG-05'],['money','money','ENV-004','RG-06'],['waste','waste','ENV-005','RG-08']];
 const update = () => {
  const selected = items.filter(([name]) => demo.querySelector('input[name="'+name+'"]').checked);
  const p = 38 + selected.length, f = 51 + selected.length;
  demo.querySelector('[role=status] strong').textContent='Leah’s list has '+(p+f)+' audit documents. That’s '+p+' procedures and '+f+' forms.';
  demo.querySelector('.mia-extra').textContent=selected.length ? 'Added for '+selected.map(([,label,procedure,form])=>label+' ('+procedure+' and '+form+')').join(', ')+'.' : 'Try adding a task to see what changes.';
  demo.querySelector('.mia-scope').textContent='In this example, each task adds a procedure and a form.';
 };
 demo.addEventListener('change',update);
 update();
 demo.hidden=false;
}
const breakfast = document.querySelector('.v90-scene');
if (breakfast) {
  const enabled = matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
  function syncBreakfast() {
    const current = breakfast.querySelector('video');
    if (!enabled.matches) {
      if (current) {
        current.pause();
        current.remove();
        current.replaceChildren();
        current.load();
      }
      return;
    }
    if (current) return;
    const clip = document.createElement('video');
    clip.setAttribute('aria-hidden', 'true');
    clip.muted = clip.defaultMuted = clip.autoplay = clip.loop = clip.playsInline = true;
    clip.poster = breakfast.querySelector('img').currentSrc || 'wide.webp';
    clip.setAttribute('muted','');
    for (const format of ['mp4', 'webm']) {
      const source = document.createElement('source');
      source.type = 'video/' + format;
      source.src = breakfast.dataset[format];
      clip.append(source);
    }
    clip.addEventListener('playing', () => clip.classList.add('started'));
    clip.addEventListener('error', () => clip.classList.remove('started'));
    breakfast.append(clip);
  }
  window.addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(() => {
    enabled.addEventListener('change', syncBreakfast);
    syncBreakfast();
  })), {once:true});
}

// The film's first scene carries the old product name, so playback starts at the second scene.
const connectFilm = document.querySelector('#connect-film video');
if (connectFilm) connectFilm.addEventListener('timeupdate', () => { if (connectFilm.currentTime < 6.9) connectFilm.currentTime = 6.95; });
