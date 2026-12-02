/* Navigatsiya: sahifalar ro'yxati, tarix (telefondagi "orqaga" tugmasi), tozalash */
import { $ } from './dom.js';
import { S } from './state.js';
import { resetNav } from './api.js';
import { closeSheet, closeModal, loading, syncLock } from './ui.js';
import { killMaps } from './maps.js';

const PAGES = {};
export const registerPages = obj => Object.assign(PAGES, obj);

/* Sahifadan chiqqanda bajariladigan tozalashlar (taymerlar, xaritalar...) */
let cleanups = [];
export const onLeave = fn => cleanups.push(fn);
function runCleanups() { const c = cleanups; cleanups = []; c.forEach(f => { try { f(); } catch (e) { /* */ } }); }

const listeners = [];
export const onNavigate = fn => listeners.push(fn);

/* ---------- tarix ---------- */
const STACK = [];          // [{key, thunk}]
let fromHistory = false;

/**
 * Har bir sahifa chizilishidan oldin chaqiriladi.
 * key — sahifaning noyob kaliti (bir xil kalit qayta chizilsa tarixga qo'shilmaydi)
 * thunk — sahifani qayta ochish funksiyasi (orqaga qaytganda)
 * nav — chap menyuda qaysi bo'lim yonib turishi
 */
export function enter(key, thunk, nav) {
  resetNav();
  runCleanups();
  killMaps();
  closeSheet();
  closeModal();
  document.body.classList.remove('menu');
  syncLock();
  if (nav) S.page = nav;
  S.view = key;
  document.body.dataset.page = key.split(':')[0];
  if (!fromHistory) {
    const top = STACK[STACK.length - 1];
    if (top && top.key === key) top.thunk = thunk;
    else {
      STACK.push({ key, thunk });
      const st = { i: STACK.length - 1 }, url = '#' + key.split(':')[0];
      /* birinchi sahifa tarixga qo'shilmaydi — "orqaga" saytdan chiqaradi */
      if (STACK.length === 1) history.replaceState(st, '', url);
      else history.pushState(st, '', url);
    }
  }
  fromHistory = false;
  listeners.forEach(f => f(key));
  window.scrollTo(0, 0);
  $('#view').innerHTML = loading();
}

window.addEventListener('popstate', e => {
  const i = e.state && e.state.i;
  closeSheet(); closeModal();
  if (i == null || !STACK[i]) { STACK.length = 0; go('home'); return; }  // tashqi hash — boshidan
  STACK.length = i + 1;
  fromHistory = true;
  STACK[i].thunk();
});

/* Joriy sahifani qayta chizish (masalan, tizimga kirgandan keyin) */
export function refresh() {
  const top = STACK[STACK.length - 1];
  if (!top) return go('home');
  fromHistory = true;
  top.thunk();
}

/* Orqaga: tarix bo'lsa — oldingi sahifa, bo'lmasa — bosh sahifa */
export function back() {
  if (STACK.length > 1) history.back();
  else go('home');
}

/* Asosiy bo'limlarga o'tish */
export function go(p, arg) {
  const fn = PAGES[p] || PAGES.home;
  if (!PAGES[p]) p = 'home';
  return fn(arg);
}

/* [data-p] — har qanday joyda bosilsa shu bo'limga o'tadi */
export function initRouter() {
  document.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { e.preventDefault(); return back(); }
    const a = e.target.closest('[data-p]');
    if (!a) return;
    e.preventDefault();
    go(a.dataset.p);
  });
}

export const startPage = () => {
  const h = location.hash.replace('#', '');
  return PAGES[h] ? h : 'home';
};
