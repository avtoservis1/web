/* BUYURTMALARIM: ro'yxat (faol / tarix), buyurtma sahifasi, bekor qilish, chat */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter, go, onLeave } from '../core/router.js';
import { money, fmtDT } from '../core/format.js';
import { toast, ask, pageHead, empty } from '../core/ui.js';
import { makeMap, roadRoute, icons, navLinks } from '../core/maps.js';
import { need } from '../auth/authModal.js';
import { orderRow, statusTag } from '../components/rows.js';
import { reviewModal } from '../components/reviews.js';
import { trackScreen } from '../core/activity.js';

const ACTIVE = ['pending', 'accepted', 'on_way', 'arrived'];
let tab = 'active';

export async function ordersPage(initialTab) {
  if (!need(ordersPage, "Buyurtmalaringizni ko'rish uchun tizimga kiring")) return;
  if (typeof initialTab === 'string') tab = initialTab;
  enter('orders', ordersPage, 'orders');
  const r = await api('/api/orders?user_id=' + S.uid);
  const all = (r.ok ? r.d : []).slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  const act = all.filter(o => ACTIVE.includes(o.status)), hist = all.filter(o => !ACTIVE.includes(o.status));
  render(`<div class="col full">${pageHead('Buyurtmalarim', { back: 'home' })}
    <div class="seg tabs"><button data-t="active">Faol <i>${act.length}</i></button><button data-t="history">Tarix <i>${hist.length}</i></button></div>
    <div class="card" id="oList"></div></div>`);
  const draw = () => {
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const list = tab === 'active' ? act : hist;
    $('#oList').innerHTML = list.length ? `<div class="list">${list.map(orderRow).join('')}</div>`
      : empty(tab === 'active' ? "Hozircha faol buyurtmalar yo'q" : "Buyurtmalar tarixi bo'sh", 'file') + (tab === 'active' ? `<div class="center"><button class="btn" data-p="types">Xizmat tanlash</button></div>` : '');
    $$('#oList [data-ord]').forEach(el => el.onclick = () => orderDetailPage(+el.dataset.ord));
  };
  $$('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  draw();
}

export const historyPage = () => ordersPage('history');

/* Holat bosqichlari */
const STEPS = [['pending', 'Yuborildi'], ['accepted', 'Qabul qilindi'], ['on_way', "Yo'lda"], ['arrived', 'Yetib keldi'], ['completed', 'Yakunlandi']];
const progress = st => {
  if (st === 'cancelled') return `<div class="note bad">${I('x', 14)} Buyurtma bekor qilingan</div>`;
  const k = STEPS.findIndex(s => s[0] === st);
  return `<ol class="progress">${STEPS.map((s, i) => `<li class="${i < k ? 'done' : i === k ? 'on' : ''}"><span></span>${s[1]}</li>`).join('')}</ol>`;
};

export async function orderDetailPage(id) {
  if (!need(() => orderDetailPage(id))) return;
  enter('order:' + id, () => orderDetailPage(id), 'orders');
  trackScreen('order_detail', id);
  const r = await api('/api/orders/' + id);
  if (!r.ok) { toast('Buyurtma topilmadi', 'er'); return go('orders'); }
  const o = r.d;
  const drv = (o.driver_location && ['accepted', 'on_way'].includes(o.status)) ? o.driver_location : null;
  const svc = o.service || {};
  render(`<div class="col full narrow">
    ${pageHead('Buyurtma #' + o.id, { right: statusTag(o.status) })}
    <div class="card">${progress(o.status)}</div>
    <div class="card">
      <div class="row"><span>Servis</span><b>${esc(svc.name || '—')}</b></div>
      ${o.master ? `<div class="row"><span>Usta</span><b>${esc(o.master.name)}</b></div>` : ''}
      <div class="row"><span>Xizmat</span><b>${esc(o.category || '—')}</b></div>
      ${svc.address ? `<div class="row"><span>Manzil</span><b>${esc(svc.address)}</b></div>` : ''}
      ${o.scheduled_at ? `<div class="row"><span>Bron vaqti</span><b>${fmtDT(o.scheduled_at)}</b></div>` : ''}
      ${o.price ? `<div class="row"><span>Narx</span><b class="ok-t">${money(o.price)}</b></div>` : ''}
      ${o.liters ? `<div class="row"><span>Yoqilg'i</span><b>${o.liters} l · ${esc(o.fuel_type || '')}</b></div>` : ''}
      ${o.description ? `<div class="row"><span>Izoh</span><b>${esc(o.description)}</b></div>` : ''}
      <div class="row"><span>Yaratilgan</span><b>${fmtDT(o.created_at)}</b></div>
    </div>
    ${drv ? `<div class="card flush"><div class="mapbox sm" id="map"></div></div>` : ''}
    ${!drv && o.status === 'accepted' && svc.latitude ? `<div class="card"><h2 class="sec">Servisga yo'nalish</h2>${navLinks(svc.latitude, svc.longitude)}</div>` : ''}
    <div class="actions">
      <button class="btn" id="chatBtn">${I('chat', 16)} Chat</button>
      ${svc.phone ? `<a class="btn o" href="tel:${esc(svc.phone)}">${I('phone', 16)} Qo'ng'iroq</a>` : ''}
      ${o.status === 'completed' ? `<button class="btn" id="revBtn">${I('star', 16)} Baholash</button>` : ''}
      ${o.status === 'pending' ? `<button class="btn o dng-o" id="cancelBtn">${I('x', 16)} Bekor qilish</button>` : ''}
    </div></div>`);
  if (drv) {
    const map = makeMap($('#map'), [drv.lat, drv.lng], 14);
    L.marker([drv.lat, drv.lng], { icon: icons.driver }).addTo(map);
    if (o.user_latitude) {
      L.marker([o.user_latitude, o.user_longitude], { icon: icons.user }).addTo(map);
      roadRoute({ lat: drv.lat, lng: drv.lng }, { lat: o.user_latitude, lng: o.user_longitude }).then(p => L.polyline(p, { color: '#2f6bff', weight: 5 }).addTo(map));
    }
  }
  /* Faol buyurtma holati har 15 soniyada yangilanadi */
  if (ACTIVE.includes(o.status)) {
    const t = setInterval(async () => {
      const x = await api('/api/orders/' + id, { keep: true });
      if (x.ok && x.d.status !== o.status && S.view === 'order:' + id) orderDetailPage(id);
    }, 15000);
    onLeave(() => clearInterval(t));
  }
  $('#chatBtn').onclick = () => chatPage(id, svc.name || 'Chat');
  $('#revBtn') && ($('#revBtn').onclick = () => reviewModal(o));
  $('#cancelBtn') && ($('#cancelBtn').onclick = async () => {
    if (!await ask('Buyurtmani bekor qilasizmi?', 'Bu amalni ortga qaytarib bo\'lmaydi.', { ok: 'Bekor qilish', cancel: 'Yo\'q', danger: true })) return;
    const x = await api(`/api/orders/${id}/status`, { m: 'PUT', b: { status: 'cancelled' } });
    if (!x.ok) return toast(x.msg || "Bekor qilib bo'lmadi", 'er');
    toast('Buyurtma bekor qilindi'); orderDetailPage(id);
  });
}

/* ---------- chat ---------- */
export async function chatPage(orderId, name) {
  if (!need(() => chatPage(orderId, name))) return;
  enter('chat:' + orderId, () => chatPage(orderId, name), 'orders');
  render(`<div class="col full narrow chatpage">
    ${pageHead(esc(name))}
    <div class="card chatcard">
      <div class="chat" id="ch"></div>
      <form class="chatbar" id="cf"><input id="cm" placeholder="Xabar yozing..." autocomplete="off" aria-label="Xabar"><button class="send" aria-label="Yuborish">${I('send', 17)}</button></form>
    </div></div>`);
  let last = '';
  const draw = async () => {
    const r = await api('/api/chat/' + orderId, { keep: true });
    const box = $('#ch'); if (!box) return;
    const l = r.ok ? r.d : [];
    const sig = JSON.stringify(l.map(m => m.id ?? m.created_at));
    if (sig === last) return; last = sig;
    box.innerHTML = l.length ? l.map(m => `<div class="msg ${String(m.sender_id) === String(S.uid) ? 'me' : ''}">${String(m.sender_id) === String(S.uid) ? '' : `<b>${esc(m.sender_name || '')}</b>`}${esc(m.message)}<time>${fmtDT(m.created_at).slice(-5)}</time></div>`).join('')
      : `<div class="empty"><p>Xabarlar yo'q. Usta bilan shu yerda yozishishingiz mumkin.</p></div>`;
    box.scrollTop = box.scrollHeight;
    api(`/api/chat/read?order_id=${orderId}&user_id=${S.uid}`, { m: 'POST' });
  };
  await draw();
  const t = setInterval(draw, 3000);
  onLeave(() => clearInterval(t));
  $('#cf').onsubmit = async e => {
    e.preventDefault();
    const txt = $('#cm').value.trim(); if (!txt) return;
    $('#cm').value = '';
    const r = await api(`/api/chat?sender_id=${S.uid}`, { m: 'POST', b: { order_id: orderId, message: txt } });
    if (!r.ok) { $('#cm').value = txt; return toast(r.msg || 'Xabar yuborilmadi', 'er'); }
    draw();
  };
  $('#cm').focus();
}
