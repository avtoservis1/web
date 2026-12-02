/* Bosh sahifa banner karuseli.
   Bannerlar backenddan (/api/banners — admin paneldan boshqariladi) olinadi;
   bo'lmasa mahalliy rasmlar ko'rsatiladi. Har 4 soniyada almashadi, suriladi. */
import { $, esc } from '../core/dom.js';
import { api, imageUrl } from '../core/api.js';
import { LOCAL_BANNERS } from '../config.js';
import { onLeave } from '../core/router.js';

const H = { i: 0, hold: false, last: Date.now(), timer: null, items: [] };
let linkHandler = () => {};
export const setBannerLinkHandler = fn => { linkHandler = fn; };

let remote = null;
async function loadBanners() {
  if (remote) return remote;
  const r = await api('/api/banners', { keep: true });
  const list = r.ok && Array.isArray(r.d) ? r.d : (r.d && r.d.items) || [];
  const out = await Promise.all(list.map(async b => ({ ...b, src: await imageUrl(b.image_url || b.image_path || `/api/banners/${b.id}/image`) })));
  remote = out.filter(b => b.src);
  return remote;
}

export const heroHTML = () => `<div class="hero" id="hero" aria-roledescription="carousel">
  ${LOCAL_BANNERS.map((f, k) => slide({ src: f, title: 'GoFix' }, k)).join('')}
  <div class="hdots" id="heroDots"></div></div>`;

const slide = (b, k) => `<div class="hs ${k === 0 ? 'on' : ''}" data-k="${k}" ${b.link_type && b.link_type !== 'none' ? 'data-link="1"' : ''}><img src="${esc(b.src)}" alt="${esc(b.title || 'GoFix banner')}" draggable="false" ${k ? 'loading="lazy"' : ''}></div>`;

function dots() {
  const box = $('#hero'); if (!box) return;
  const n = box.querySelectorAll('.hs').length;
  $('#heroDots').innerHTML = n > 1 ? Array.from({ length: n }, (_, j) => `<i data-k="${j}" class="${j === H.i ? 'on' : ''}"></i>`).join('') : '';
}

function show(k, dir = 1) {
  const box = $('#hero'); if (!box) return;
  const sl = [...box.querySelectorAll('.hs')]; if (sl.length < 2) return;
  k = ((k % sl.length) + sl.length) % sl.length;
  if (k === H.i || !sl[H.i]) return;
  H.last = Date.now();
  const cur = sl[H.i], nxt = sl[k];
  sl.forEach(x => { if (x !== cur && x !== nxt) x.classList.remove('on', 'out', 'rev', 'left'); });
  nxt.classList.add('reset'); nxt.classList.remove('on', 'out', 'rev'); nxt.classList.toggle('left', dir < 0);
  void nxt.offsetWidth; nxt.classList.remove('reset');
  cur.classList.remove('on', 'left'); cur.classList.add('out'); cur.classList.toggle('rev', dir < 0); nxt.classList.add('on');
  H.i = k;
  box.querySelectorAll('.hdots i').forEach((d, j) => d.classList.toggle('on', j === k));
  setTimeout(() => {
    if (cur.classList.contains('out')) { cur.classList.add('reset'); cur.classList.remove('out', 'rev', 'left'); void cur.offsetWidth; cur.classList.remove('reset'); }
  }, 1250);
}

/* Bosh sahifa chizilgandan keyin chaqiriladi */
export async function mountHero() {
  H.i = 0; H.last = Date.now();
  const box = $('#hero'); if (!box) return;
  box.querySelectorAll('img').forEach(img => img.onerror = () => { img.closest('.hs')?.remove(); reindex(); });
  dots();
  bindGestures(box);
  clearInterval(H.timer);
  H.timer = setInterval(() => { if (H.hold || document.hidden || Date.now() - H.last < 4000) return; show(H.i + 1, 1); }, 500);
  onLeave(() => clearInterval(H.timer));

  const list = await loadBanners();
  if (!list.length || !$('#hero')) return;
  H.items = list;
  box.querySelectorAll('.hs').forEach(e => e.remove());
  box.insertAdjacentHTML('afterbegin', list.map(slide).join(''));
  H.i = 0; dots();
}

function reindex() {
  const box = $('#hero'); if (!box) return;
  const sl = [...box.querySelectorAll('.hs')];
  if (!sl.length) { box.style.display = 'none'; return; }
  sl.forEach((x, j) => { x.classList.remove('out', 'rev', 'left'); x.classList.toggle('on', j === 0); });
  H.i = 0; dots();
}

function bindGestures(box) {
  let x0 = null, moved = false;
  box.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; x0 = e.clientX; moved = false; H.hold = true; });
  box.addEventListener('pointerup', e => {
    H.hold = false;
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { moved = true; show(H.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
  });
  box.addEventListener('pointerleave', () => { H.hold = false; x0 = null; });
  box.addEventListener('mouseenter', () => { H.hold = true; });
  box.addEventListener('click', e => {
    const d = e.target.closest('.hdots i');
    if (d) { const k = +d.dataset.k; return show(k, k > H.i ? 1 : -1); }
    if (moved) return;
    const s = e.target.closest('.hs[data-link]');
    if (s && H.items[+s.dataset.k]) linkHandler(H.items[+s.dataset.k]);
  });
}
