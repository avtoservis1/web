/* DOM yordamchilari */
export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* #view ichiga sahifani chizish */
export function render(html) {
  const v = $('#view');
  v.innerHTML = html;
  return v;
}

/* Bir nechta elementga bitta ishlovchi */
export function on(sel, ev, fn) {
  $$(sel).forEach(el => el.addEventListener(ev, fn));
}

export const sleep = ms => new Promise(r => setTimeout(r, ms));
