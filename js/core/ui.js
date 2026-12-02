/* Umumiy UI: toast, modal oyna, pastki varaq (sheet), tasdiqlash oynasi */
import { $ } from './dom.js';
import { I } from './icons.js';

/* ---------- toast ---------- */
let toastT = null;
export function toast(m, type = '') {
  const t = $('#toast');
  t.textContent = m;
  t.className = 'toast on ' + type;
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ---------- tana skrolini qulflash (modal/sheet ochiq bo'lganda) ---------- */
function syncLock() {
  const open = !$('#modal').hidden || !$('#sheetWrap').hidden || !$('#authWrap').hidden || document.body.classList.contains('menu');
  document.body.classList.toggle('locked', open);
}
export { syncLock };

/* ---------- modal ---------- */
let modalClose = null;
export function modal(html, { onClose, wide } = {}) {
  const box = $('#box');
  box.className = 'box' + (wide ? ' wide' : '');
  box.innerHTML = `<button class="xbtn" data-close aria-label="Yopish">${I('x', 18)}</button>` + html;
  $('#modal').hidden = false;
  modalClose = onClose || null;
  box.querySelector('[data-close]').onclick = closeModal;
  syncLock();
}
export function closeModal() {
  if ($('#modal').hidden) return;
  $('#modal').hidden = true;
  const f = modalClose; modalClose = null;
  syncLock();
  f && f();
}

/* ---------- pastki varaq ---------- */
export function sheet(html) {
  $('#sheet').innerHTML = '<div class="grab"></div>' + html;
  $('#sheetWrap').hidden = false;
  syncLock();
}
export function closeSheet() {
  if ($('#sheetWrap').hidden) return;
  $('#sheetWrap').hidden = true;
  syncLock();
}

/* ---------- chiroyli tasdiqlash oynasi (native confirm o'rniga) ---------- */
export function ask(title, text, { ok = 'Ha', cancel = 'Bekor qilish', danger = false } = {}) {
  return new Promise(res => {
    let done = false;
    const fin = v => { if (done) return; done = true; closeModal(); res(v); };
    modal(`<div class="ask">
      <h3>${title}</h3>
      <p>${text}</p>
      <div class="ask-btns">
        <button class="btn o" id="askNo">${cancel}</button>
        <button class="btn ${danger ? 'dng' : ''}" id="askYes">${ok}</button>
      </div></div>`, { onClose: () => fin(false) });
    $('#askNo').onclick = () => fin(false);
    $('#askYes').onclick = () => fin(true);
  });
}

/* ---------- bo'sh / yuklanish holatlari ---------- */
export const empty = (text, icon = 'search') =>
  `<div class="empty"><span class="empty-ic">${I(icon, 26)}</span><p>${text}</p></div>`;

export const skeleton = (n = 4) =>
  `<div class="skl">${Array.from({ length: n }, () => '<div class="skeleton"></div>').join('')}</div>`;

export const loading = () => `<div class="col full">${skeleton(5)}</div>`;

/* ---------- sahifa sarlavhasi ---------- */
/* back: 'history' — oldingi sahifaga; 'home' / 'types'... — shu bo'limga; false — tugmasiz */
export const pageHead = (title, { back = 'history', backId = '', right = '' } = {}) => {
  const attr = backId ? `id="${backId}"` : back === 'history' ? 'data-back' : `data-p="${back}"`;
  return `<div class="pagehead">${back !== false ? `<button class="backbtn" ${attr} aria-label="Orqaga">${I('back', 18)}</button>` : ''}<h1>${title}</h1>${right ? `<span class="ph-sp"></span>${right}` : ''}</div>`;
};

/* Global yopish ishlovchilari */
export function initOverlays() {
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#sheetWrap').addEventListener('click', e => { if (e.target.id === 'sheetWrap') closeSheet(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#modal').hidden) closeModal();
    else if (!$('#sheetWrap').hidden) closeSheet();
  });
}
