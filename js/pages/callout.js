/* CHAQIRUVLAR: evakuator, benzin, elektrik, avto yuvish */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter } from '../core/router.js';
import { money } from '../core/format.js';
import { getLocation, requireLocation } from '../core/geo.js';
import { loadPricing } from '../core/data.js';
import { toast, sheet, closeSheet, pageHead, empty } from '../core/ui.js';
import { CALLOUT_TITLE } from '../config.js';
import { need } from '../auth/authModal.js';
import { svcRow } from '../components/rows.js';
import { paintHearts } from '../components/favorites.js';
import { ensureCar } from './booking.js';
import { orderDetailPage } from './orders.js';

const LIST_TITLE = { evacuator: 'Evakuatorlar', fuel: 'Benzin yetkazib beruvchilar', electric: 'Elektriklar', carwash: 'Avto yuvish' };

export async function callOutList(kind) {
  if (!need(() => callOutList(kind), `${CALLOUT_TITLE[kind] || 'Chaqiruv'} uchun ro'yxatdan o'ting`)) return;
  enter('callout:' + kind, () => callOutList(kind), 'home');
  await getLocation();
  const r = await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=50&category=${kind}`);
  const list = r.ok ? r.d : [];
  const title = LIST_TITLE[kind] || 'Ijrochilar';
  render(`<div class="col full">${pageHead(title)}
    <div class="card">${list.length ? `<div class="list">${list.map(s => svcRow(s)).join('')}</div>` : empty(`Hozircha faol ${title.toLowerCase()} yo'q`, 'truck')}</div></div>`);
  $$('#view [data-svc]').forEach(el => el.onclick = () => callOutSheet(list.find(x => x.id === +el.dataset.svc)));
  paintHearts();
}

export async function callOutSheet(s) {
  if (!need(() => callOutSheet(s))) return;
  await loadPricing();
  const type = s.provider_type, isFuel = type === 'fuel';
  const hasUrgency = type === 'evacuator' || type === 'fuel';
  let fuelType = null, isUrgent = hasUrgency ? null : false;
  const P = S.pricing || {};
  const ft = P.fuel_types || [];
  const total = () => {
    if (isFuel) { if (!fuelType) return null; const l = parseFloat($('#cl').value); if (!(l > 0)) return null; return (P.fuel_delivery_fee || 0) + l * ((ft.find(f => f.id === fuelType) || {}).price_per_liter || 0); }
    if (type === 'electric' || type === 'carwash') return P[type + '_price'] || 0;
    return P.evacuator_price ?? null;
  };
  const drawTotal = () => {
    const t = total();
    $('#totV').textContent = t == null ? '—' : t === 0 ? "Kelishiladi" : money(t);
    $('#cfBtn').disabled = !(t != null && isUrgent != null && (!isFuel || fuelType));
  };
  sheet(`<h3>${CALLOUT_TITLE[type] || 'Chaqiruv'}</h3><p class="muted sm">${esc(s.name)}</p>
    ${isFuel ? `<div class="field mt"><label for="cl">Necha litr kerak?</label><div class="stepper-in"><button type="button" id="lm">−</button><input id="cl" type="number" value="10" min="1" max="200"><button type="button" id="lp">+</button></div></div>
      <div class="field"><label>Yoqilg'i turi</label><div class="chips" id="ftChips">${ft.map(f => `<span class="chip" data-ft="${esc(f.id)}">${esc(f.label)} · ${money(f.price_per_liter)}/l</span>`).join('')}</div></div>` : ''}
    ${hasUrgency ? `<div class="field mt"><label>Chaqiruv turi</label><div class="urg"><button type="button" id="uY" class="u-y">${I('zap', 16)} Shoshilinch</button><button type="button" id="uN" class="u-n">${I('check', 16)} Shoshilinch emas</button></div></div>` : ''}
    <div class="total"><span>${isFuel ? 'Yetkazib berish + yoqilg\'i' : 'Chaqiruv narxi'}</span><b id="totV">—</b></div>
    <button class="btn w lg" id="cfBtn" disabled>Chaqirishni tasdiqlash</button>`);
  if (isFuel) {
    $('#cl').oninput = drawTotal;
    $('#lm').onclick = () => { $('#cl').value = Math.max(1, (+$('#cl').value || 0) - 5); drawTotal(); };
    $('#lp').onclick = () => { $('#cl').value = Math.min(200, (+$('#cl').value || 0) + 5); drawTotal(); };
    $$('#ftChips .chip').forEach(c => c.onclick = () => { fuelType = c.dataset.ft; $$('#ftChips .chip').forEach(x => x.classList.toggle('on', x === c)); drawTotal(); });
  }
  if (hasUrgency) {
    $('#uY').onclick = () => { isUrgent = true; $('#uY').classList.add('on'); $('#uN').classList.remove('on'); drawTotal(); };
    $('#uN').onclick = () => { isUrgent = false; $('#uN').classList.add('on'); $('#uY').classList.remove('on'); drawTotal(); };
  }
  drawTotal();
  $('#cfBtn').onclick = async () => {
    if (!S.locOK) { const l = await requireLocation(); if (!l) return toast('Joylashuv yoqilishi shart', 'er'); }
    const liters = isFuel ? parseFloat($('#cl').value) : null;
    if (!await ensureCar()) return;
    const b = { service_id: s.id, category: s.provider_type, user_latitude: S.lat, user_longitude: S.lng, order_type: 'now', is_urgent: isUrgent };
    if (isFuel) { b.liters = liters; b.fuel_type = fuelType; }
    const r = await api('/api/orders?user_id=' + S.uid, { m: 'POST', b });
    if (!r.ok) return toast(r.msg || 'Chaqiruv yuborilmadi', 'er');
    closeSheet(); toast('Chaqiruv yuborildi', 'ok'); orderDetailPage(r.d.id);
  };
}
