/* BUYURTMA BERISH + mashina tekshiruvi */
import { $, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter } from '../core/router.js';
import { requireLocation } from '../core/geo.js';
import { toast, sheet, closeSheet, ask, pageHead } from '../core/ui.js';
import { need } from '../auth/authModal.js';
import { orderDetailPage } from './orders.js';

/* Mashina qo'shish varaqasi. true — qo'shildi */
export function addCarSheet() {
  return new Promise(res => {
    sheet(`<h3>Mashina qo'shish</h3>
      <div class="field"><label for="cm">Model</label><input id="cm" placeholder="Masalan: Cobalt"></div>
      <div class="grid2">
        <div class="field"><label for="cy">Yili</label><input id="cy" inputmode="numeric" maxlength="4" placeholder="2023"></div>
        <div class="field"><label for="cc">Rangi</label><input id="cc" placeholder="Oq"></div>
      </div>
      <div class="field"><label for="cp">Davlat raqami</label><input id="cp" placeholder="01 A 123 BC" autocapitalize="characters"></div>
      <div class="field"><label>Yoqilg'i turi</label><div class="chips" id="cf">${['Benzin', 'Gaz', 'Dizel', 'Elektr'].map(f => `<span class="chip" data-f="${f}">${f}</span>`).join('')}</div></div>
      <button class="btn w lg" id="cs">Saqlash</button>`);
    let fuel = null;
    document.querySelectorAll('#cf .chip').forEach(c => c.onclick = () => { fuel = c.dataset.f; document.querySelectorAll('#cf .chip').forEach(x => x.classList.toggle('on', x === c)); });
    let saved = false;
    const wrap = $('#sheetWrap');
    const obs = new MutationObserver(() => { if (wrap.hidden) { obs.disconnect(); res(saved); } });
    obs.observe(wrap, { attributes: true, attributeFilter: ['hidden'] });
    $('#cs').onclick = async () => {
      const model = $('#cm').value.trim(); if (!model) return toast('Modelni kiriting');
      const b = $('#cs'); b.disabled = true;
      const r = await api('/api/cars?user_id=' + S.uid, { m: 'POST', b: { model, plate_number: $('#cp').value.trim() || null, year: +$('#cy').value || null, color: $('#cc').value.trim() || null, fuel_type: fuel, is_primary: false } });
      b.disabled = false;
      if (!r.ok) return toast(r.msg || "Mashina qo'shilmadi", 'er');
      saved = true; closeSheet(); toast("Mashina qo'shildi", 'ok');
    };
  });
}

export async function ensureCar() {
  const r = await api('/api/cars?user_id=' + S.uid, { keep: true });
  if (r.ok && r.d.length) return true;
  if (!await ask('Mashina kerak', "Buyurtma berish uchun avval mashinangiz ma'lumotlarini kiriting.", { ok: "Mashina qo'shish" })) return false;
  return addCarSheet();
}

/* ---------- buyurtma sahifasi ---------- */
export async function bookingPage(o) {
  if (!need(() => bookingPage(o), "Buyurtma berish uchun ro'yxatdan o'ting")) return;
  enter('booking', () => bookingPage(o));
  let loc = null, orderType = o.closed ? 'scheduled' : 'now';
  const minDT = (() => { const d = new Date(Date.now() + 30 * 60000); d.setSeconds(0, 0); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); })();
  render(`<div class="col full narrow">
    ${pageHead('Buyurtmani rasmiylashtirish')}
    <div class="card">
      <div class="locst" id="locSt"></div>
      <div class="row"><span>Servis</span><b>${esc(o.serviceName)}</b></div>
      ${o.masterName ? `<div class="row"><span>Usta</span><b>${esc(o.masterName)}</b></div>` : ''}
      <div class="row"><span>Xizmat</span><b>${esc(o.category)}</b></div>
    </div>
    <div class="card">
      <h2 class="sec">Qachon?</h2>
      <div class="seg"><button id="tNow" class="${orderType === 'now' ? 'on' : ''}">${I('zap', 15)} Hozir</button><button id="tSch" class="${orderType === 'scheduled' ? 'on' : ''}">${I('cal', 15)} Bron qilish</button></div>
      ${o.closed ? `<p class="note warn">${I('clock', 14)} Servis hozir yopiq — faqat ish vaqtiga bron qilish mumkin</p>` : ''}
      <div id="schBox" class="field mt" ${orderType === 'scheduled' ? '' : 'hidden'}><label for="schIn">Sana va vaqt</label><input id="schIn" type="datetime-local" min="${minDT}"></div>
      <div class="field mt"><label for="note">Izoh (ixtiyoriy)</label><textarea id="note" rows="3" placeholder="Masalan: mashina ovoz chiqaryapti..."></textarea></div>
    </div>
    <div class="sticky-cta"><button class="btn w lg" id="submitBtn">Buyurtmani tasdiqlash</button></div>
  </div>`);
  const checkLoc = async () => {
    const box = $('#locSt'); if (!box) return;
    box.innerHTML = `<span class="spin dark"></span> Joylashuv aniqlanmoqda...`;
    loc = await requireLocation();
    if (!$('#locSt')) return;
    box.className = 'locst ' + (loc ? 'ok' : 'bad');
    box.innerHTML = loc ? `${I('check', 15)} Joylashuv aniqlandi` : `${I('pin', 15)} Joylashuv o'chiq — buyurtma uchun majburiy. <a class="link" id="rl2">Qayta urinish</a>`;
    $('#rl2') && ($('#rl2').onclick = checkLoc);
  };
  checkLoc();
  const setType = t => { orderType = t; $('#tNow').classList.toggle('on', t === 'now'); $('#tSch').classList.toggle('on', t !== 'now'); $('#schBox').hidden = t === 'now'; };
  $('#tNow').onclick = () => o.closed ? toast('Servis hozir yopiq — faqat bron qilish mumkin') : setType('now');
  $('#tSch').onclick = () => setType('scheduled');
  $('#submitBtn').onclick = async () => {
    let sched = null;
    if (orderType === 'scheduled') { const v = $('#schIn').value; if (!v) return toast('Bron uchun sana va vaqtni tanlang'); sched = new Date(v).toISOString(); }
    if (!loc) { await checkLoc(); if (!loc) return toast('Buyurtma uchun joylashuvni yoqish shart', 'er'); }
    if (!await ensureCar()) return;
    const btn = $('#submitBtn'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
    const r = await api('/api/orders?user_id=' + S.uid, { m: 'POST', b: {
      service_id: o.serviceId, master_id: o.masterId || undefined, category: o.category,
      description: $('#note').value.trim() || undefined, user_latitude: S.lat, user_longitude: S.lng,
      order_type: orderType, scheduled_at: sched || undefined, car_type: S.carType === 'Krossover' ? 'crossover' : 'sedan',
    } });
    if (!r.ok) { btn.disabled = false; btn.textContent = 'Buyurtmani tasdiqlash'; return toast(r.msg || 'Buyurtma yaratilmadi', 'er'); }
    toast('Buyurtma yuborildi', 'ok');
    orderDetailPage(r.d.id);
  };
}
