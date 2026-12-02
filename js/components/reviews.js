/* Mijozlar fikrlari: har 3 soniyada almashadigan blok (yon menyu + bosh sahifa),
   barcha fikrlar varaqasi va "Fikr bildirish" oynasi */
import { $, $$, esc } from '../core/dom.js';
import { I, stars } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { toast, sheet, closeSheet, modal, closeModal } from '../core/ui.js';
import { fmtDate } from '../core/format.js';
import { need } from '../auth/authModal.js';

const RV = { list: [], i: 0, hold: false };

export const reviewBoxHTML = () => `<div class="rvhead"><b>${I('star', 16)} Mijozlar fikrlari</b><span class="rvavg"></span></div><div class="rvstage"></div><div class="rvdots"></div><button type="button" class="rvadd">${I('star', 15)} Fikr bildirish</button>`;

const clean = l => l.filter(v => v && v.rating && (v.comment || '').trim())
  .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));

export async function loadReviews() {
  const r = await api('/api/reviews?limit=20', { keep: true });
  RV.list = clean(r.ok && Array.isArray(r.d) ? r.d : []).slice(0, 12);
  RV.i = 0;
  renderReviews();
}

export function renderReviews() {
  const L = RV.list, avg = L.length ? (L.reduce((a, v) => a + (+v.rating || 0), 0) / L.length).toFixed(1) : '';
  $$('.rvbox').forEach(b => {
    b.querySelector('.rvavg').textContent = L.length ? `${avg} · ${L.length} ta fikr` : '';
    b.querySelector('.rvstage').innerHTML = L.length ? L.map((v, k) => `<div class="rvslide ${k === RV.i ? 'on' : ''}">${stars(v.rating, 14)}<p>${esc(v.comment)}</p><div class="rvwho"><span class="ava sm">${esc((v.user_name || 'M')[0].toUpperCase())}</span><span><b>${esc(v.user_name || 'Mijoz')}</b>${v.service_name ? `<small>${esc(v.service_name)}</small>` : ''}</span></div></div>`).join('')
      : `<div class="rvslide on"><p>Hozircha fikrlar yo'q. Xizmatdan foydalansangiz, birinchi bo'lib fikr bildiring!</p></div>`;
    b.querySelector('.rvdots').innerHTML = L.length > 1 ? L.map((_, k) => `<i data-k="${k}" class="${k === RV.i ? 'on' : ''}"></i>`).join('') : '';
    b.onmouseenter = () => { RV.hold = true; };
    b.onmouseleave = () => { RV.hold = false; };
  });
}

function paint() {
  $$('.rvbox').forEach(b => {
    b.querySelectorAll('.rvslide').forEach((s, k) => s.classList.toggle('on', k === RV.i));
    b.querySelectorAll('.rvdots i').forEach((d, k) => d.classList.toggle('on', k === RV.i));
  });
}

export async function allReviews() {
  if (!need(allReviews, "Barcha fikrlarni ko'rish uchun tizimga kiring")) return;
  sheet(`<h3>Mijozlar fikrlari</h3><p class="muted">Yuklanmoqda...</p>`);
  const r = await api('/api/reviews?limit=500', { keep: true });
  const out = clean(r.ok && Array.isArray(r.d) ? r.d : RV.list.slice());
  const avg = out.length ? (out.reduce((a, v) => a + (+v.rating || 0), 0) / out.length).toFixed(1) : '';
  sheet(`<h3>Mijozlar fikrlari</h3>
    <p class="muted sm">${out.length ? `${avg} · ${out.length} ta fikr` : ''}</p>
    ${out.length ? out.map(v => `<div class="rvitem"><div class="rvitem-h"><b>${esc(v.user_name || 'Mijoz')}</b>${stars(v.rating, 13)}</div>${v.service_name ? `<small class="muted">${esc(v.service_name)}</small>` : ''}<p>${esc(v.comment)}</p>${fmtDate(v.created_at) ? `<small class="muted">${fmtDate(v.created_at)}</small>` : ''}</div>`).join('') : `<p class="muted">Hozircha fikrlar yo'q.</p>`}
    <button type="button" class="btn w" id="rvAllAdd">${I('star', 15)} Fikr bildirish</button>`);
  $('#rvAllAdd').onclick = () => { closeSheet(); addReview(); };
}

export async function addReview() {
  if (!need(addReview, 'Fikr bildirish uchun tizimga kiring')) return;
  const r = await api('/api/orders?user_id=' + S.uid, { keep: true });
  const done = (r.ok ? r.d : []).filter(o => o.status === 'completed');
  const open = async id => { const x = await api('/api/orders/' + id, { keep: true }); if (!x.ok) return toast('Buyurtma topilmadi'); closeSheet(); reviewModal(x.d); };
  if (done.length === 1) return open(done[0].id);
  if (!done.length) return sheet(`<div class="center-box"><span class="big-ic">${I('star', 28)}</span><h3>Fikr bildirish</h3><p class="muted">Baho qo'yish uchun avval buyurtma berib, u yakunlanishi kerak. Xizmatdan so'ng shu yerda baholashingiz mumkin.</p><button class="btn w" data-p="types">Xizmat tanlash</button></div>`);
  sheet(`<h3>Qaysi buyurtmani baholaysiz?</h3><div class="list">${done.map(o => `<div class="item" data-rvo="${o.id}"><div class="ic c2 sq">${I('file', 18)}</div><div class="item-b"><b>#${o.id} ${esc(o.service_name || (o.service && o.service.name) || 'Buyurtma')}</b></div><span class="chev">${I('chev', 18)}</span></div>`).join('')}</div>`);
  $$('#sheet [data-rvo]').forEach(el => el.onclick = () => open(el.dataset.rvo));
}

export function reviewModal(o, after) {
  let rating = 5;
  const LB = ['', 'Yomon', 'Qoniqarsiz', 'Yaxshi', 'Juda yaxshi', "A'lo"];
  modal(`<h3>Xizmatni baholang</h3>
    <p class="muted sm">${esc((o.service && o.service.name) || 'Servis')} · buyurtma #${o.id}</p>
    <div class="rvstars" id="rvStars">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" aria-label="${i} yulduz">${I('star', 34)}</button>`).join('')}</div>
    <div class="rvlbl" id="rvLbl"></div>
    <div class="field"><label for="rvTxt">Fikringiz</label><textarea id="rvTxt" rows="4" maxlength="500" placeholder="Xizmat sizga qanday yoqdi?"></textarea></div>
    <div class="btn-row"><button type="button" class="btn o" id="rvCancel">Bekor qilish</button><button type="button" class="btn" id="rvSend">Yuborish</button></div>`);
  const paintS = () => { $$('#rvStars button').forEach(b => b.classList.toggle('on', +b.dataset.r <= rating)); $('#rvLbl').textContent = LB[rating]; };
  $$('#rvStars button').forEach(b => b.onclick = () => { rating = +b.dataset.r; paintS(); });
  paintS();
  $('#rvCancel').onclick = closeModal;
  $('#rvSend').onclick = async () => {
    const btn = $('#rvSend'); btn.disabled = true;
    const r = await api('/api/reviews?user_id=' + S.uid, { m: 'POST', b: { service_id: o.service.id, order_id: o.id, rating, comment: $('#rvTxt').value.trim() || undefined } });
    if (!r.ok) { btn.disabled = false; return toast(r.msg || 'Xatolik', 'er'); }
    closeModal(); toast('Rahmat! Fikringiz qabul qilindi.', 'ok'); loadReviews(); after && after();
  };
}

/* Yon menyudagi blok + avtomatik almashish */
export function initReviews() {
  const side = $('#sideRv');
  if (side) { side.innerHTML = reviewBoxHTML(); }
  setInterval(() => { if (RV.hold || document.hidden || RV.list.length < 2) return; RV.i = (RV.i + 1) % RV.list.length; paint(); }, 3000);
  document.addEventListener('click', e => {
    const b = e.target.closest('.rvbox'); if (!b) return;
    const d = e.target.closest('.rvdots i');
    if (d) { RV.i = +d.dataset.k; return paint(); }
    if (e.target.closest('.rvadd')) return addReview();
    allReviews();
  });
  renderReviews();
  loadReviews();
}
