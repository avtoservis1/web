/* O'ngdan chapga bittalab almashib turadigan lenta (xizmat turlari va usta kategoriyalari).
   Kompyuterda 5, planshetda 4, telefonda 3 ta karta; qo'l yoki sichqoncha bilan suriladi. */
import { onLeave } from '../core/router.js';

export function ticker(box, items, mk, after, every = 2800) {
  const track = box.querySelector('.tick-track'); if (!track || !items.length) return;
  track.innerHTML = '';
  const L = items.length, mod = n => ((n % L) + L) % L;
  const start = Math.min(L, 7);
  let head = 0, busy = false, paused = false, last = Date.now();
  const vis = () => Math.ceil(parseFloat(getComputedStyle(box).getPropertyValue('--n')) || 5);
  const gp = () => parseFloat(getComputedStyle(box).getPropertyValue('--g')) || 12;
  const make = (i, cls) => { const w = document.createElement('div'); w.innerHTML = mk(items[mod(i)]).trim(); const el = w.firstChild; if (cls) el.classList.add(cls); return el; };
  for (let k = 0; k < start; k++) track.appendChild(make(k));
  after && after(box);

  const step = dir => {
    if (busy || !document.body.contains(track) || L <= vis()) return;
    busy = true; last = Date.now();
    const unlock = setTimeout(() => { busy = false; }, 1500);
    let gone, enter, leave = null;
    if (dir > 0) {
      gone = track.firstElementChild;
      track.appendChild(make(head + start, '')); head = mod(head + 1);
      after && after(box);
      enter = track.children[vis()];
      enter && enter.classList.add('tin');
      const dist = gone.getBoundingClientRect().width + gp();
      gone.classList.add('tout');
      track.style.transition = 'transform .7s cubic-bezier(.65,0,.35,1)';
      track.style.transform = `translateX(-${dist}px)`;
    } else {
      gone = track.lastElementChild;
      const el = make(head - 1, 'tin'); track.insertBefore(el, track.firstChild); head = mod(head - 1);
      after && after(box);
      enter = el;
      const dist = el.getBoundingClientRect().width + gp();
      track.style.transition = 'none'; track.style.transform = `translateX(-${dist}px)`; void track.offsetWidth;
      leave = track.children[vis()];
      leave && leave.classList.add('tout');
      track.style.transition = 'transform .7s cubic-bezier(.65,0,.35,1)';
      track.style.transform = 'translateX(0)';
    }
    setTimeout(() => {
      gone.remove(); track.style.transition = 'none'; track.style.transform = '';
      enter && enter.classList.remove('tin'); leave && leave.classList.remove('tout');
      busy = false; clearTimeout(unlock);
    }, 740);
  };

  const id = setInterval(() => {
    if (!document.body.contains(track)) { clearInterval(id); return; }
    if (paused || document.hidden || Date.now() - last < every - 100) return;
    step(1);
  }, every);
  onLeave(() => clearInterval(id));

  box.onmouseenter = () => { paused = true; };
  box.onmouseleave = () => { paused = false; };
  let x0 = null, dragged = false;
  const end = x => {
    if (x0 === null) return;
    const dx = x - x0; x0 = null;
    dragged = Math.abs(dx) > 10; setTimeout(() => { dragged = false; }, 0);
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    last = Date.now();
  };
  box.onpointerdown = e => { if (e.pointerType === 'mouse' && e.button !== 0) return; x0 = e.clientX; paused = true; };
  box.onpointerup = e => { end(e.clientX); if (e.pointerType !== 'mouse') setTimeout(() => { paused = false; }, 2500); };
  box.onpointercancel = () => { x0 = null; };
  box.onpointerleave = e => { if (e.pointerType === 'mouse') { end(e.clientX); paused = false; } };
  box.ondragstart = e => e.preventDefault();
  /* surilganda karta bosilmasin */
  box.addEventListener('click', e => { if (dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
