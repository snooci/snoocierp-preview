'use strict';
/* One play button for each recording. Without JavaScript the browser's own player stays. */
document.querySelectorAll('audio[controls]').forEach(a => {
  const box = document.createElement('div'), b = document.createElement('button'), r = document.createElement('input'), t = document.createElement('span');
  const name = a.getAttribute('aria-label') || 'Recording', mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  box.className = 'play'; b.type = 'button'; t.className = 'play-t'; t.textContent = 'Listen';
  r.type = 'range'; r.min = 0; r.max = 100; r.step = .5; r.value = 0; r.hidden = true; r.setAttribute('aria-label', 'Position in ' + name);
  const show = () => { b.classList.toggle('is-on', !a.paused); b.setAttribute('aria-label', (a.paused ? 'Play: ' : 'Pause: ') + name); };
  const time = () => { if (!a.duration) return; r.value = a.currentTime / a.duration * 100; t.textContent = mm(a.currentTime) + ' of ' + mm(a.duration); r.setAttribute('aria-valuetext', t.textContent); };
  b.addEventListener('click', () => { if (a.paused) { document.querySelectorAll('audio').forEach(o => { if (o !== a) o.pause(); }); a.play().catch(() => { t.textContent = 'This recording didn\u2019t load. Please try again.'; }); } else a.pause(); });
  r.addEventListener('input', () => { if (a.duration) a.currentTime = r.value / 100 * a.duration; });
  a.addEventListener('loadedmetadata', () => { r.hidden = false; time(); });
  ['play', 'pause', 'ended'].forEach(e => a.addEventListener(e, show)); a.addEventListener('timeupdate', time);
  a.controls = false; a.after(box); box.append(b, r, t); show();
});
