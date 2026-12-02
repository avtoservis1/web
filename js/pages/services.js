/* XIZMAT TURLARI, xizmat tanlash usuli, servislar ro'yxati, servis sahifasi */
import { $, $$, esc, render } from '../core/dom.js';
import { I, stars } from '../core/icons.js';
import { S } from '../core/state.js';
import { api, paintImages } from '../core/api.js';
import { enter, go } from '../core/router.js';
import { money } from '../core/format.js';
import { getLocation, isOpenNow, closedWarn } from '../core/geo.js';
import { loadCats, isTypeId } from '../core/data.js';
import { toast, empty, pageHead } from '../core/ui.js';
import { navLinks } from '../core/maps.js';
import { NON_TYPE_CATS, MOBILE_TYPES } from '../config.js';
import { need } from '../auth/authModal.js';
import { typeRow, svcRow } from '../components/rows.js';
import { heart, paintHearts } from '../components/favorites.js';
import { nearbyMapPage } from './nearby.js';
import { mastersPage } from './masters.js';
import { bookingPage } from './booking.js';
import { callOutSheet } from './callout.js';

/* ---------- barcha xizmat turlari (Sedan / Krossover) ---------- */
export async function typesPage() {
  if (!need(typesPage, "Xizmat turlarini ko'rish uchun ro'yxatdan o'ting")) return;
  enter('types', typesPage, 'types');
  await loadCats();
  const items = S.cats.filter(c => !NON_TYPE_CATS.includes(c.id));
  render(`<div class="col full">
    ${pageHead('Xizmat turlari', { back: 'home' })}
    <div class="card">
      <div class="toolbar">
        <div class="seg" id="ctSeg"><button data-ct="Sedan" class="${S.carType === 'Sedan' ? 'on' : ''}">Sedan</button><button data-ct="Krossover" class="${S.carType === 'Krossover' ? 'on' : ''}">Krossover</button></div>
        <label class="search inline">${I('search', 16)}<input id="tq" placeholder="Xizmat nomini yozing" aria-label="Qidirish"></label>
      </div>
      <div class="list" id="tList"></div>
    </div></div>`);
  const draw = () => {
    const q = ($('#tq').value || '').toLowerCase();
    const list = items.filter(it => !q || (it.name || '').toLowerCase().includes(q));
    $('#tList').innerHTML = list.length ? list.map(c => typeRow(c)).join('') : empty('Hech narsa topilmadi');
    $$('#tList [data-type]').forEach(el => el.onclick = () => locationChoice(el.dataset.type, el.dataset.name));
    paintImages($('#tList')); paintHearts($('#tList'));
  };
  $$('#ctSeg button').forEach(b => b.onclick = () => { S.carType = b.dataset.ct; $$('#ctSeg button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#tq').oninput = draw;
  draw();
}

/* ---------- xizmat tanlangach: xarita yoki ro'yxat ---------- */
export function locationChoice(catId, name) {
  if (!need(() => locationChoice(catId, name), `«${name}» xizmatiga buyurtma berish uchun ro'yxatdan o'ting`)) return;
  enter('choice:' + catId, () => locationChoice(catId, name), NON_TYPE_CATS.includes(catId) ? 'home' : 'types');
  const mastersFlow = isTypeId(catId);
  render(`<div class="col full narrow">
    ${pageHead(esc(name), { back: NON_TYPE_CATS.includes(catId) ? 'home' : 'types' })}
    <div class="card">
      <h2 class="sec">${mastersFlow ? 'Ustani qanday tanlaysiz?' : 'Servisni qanday tanlaysiz?'}</h2>
      <p class="muted sm mb">Davom etish uchun quyidagi usullardan birini tanlang</p>
      <div class="choice" id="lc-map"><div class="ic c2 sq lg">${I('map', 24)}</div><div class="item-b"><b>Xarita orqali</b><small>${mastersFlow ? "Servislarni xaritada ko'ring, servisni bosib ustani tanlang" : "Yaqin atrofdagi servislarni xaritada ko'ring"}</small></div><span class="chev">${I('chev', 18)}</span></div>
      <div class="choice" id="lc-list"><div class="ic c4 sq lg">${I(mastersFlow ? 'users' : 'star', 24)}</div><div class="item-b"><b>${mastersFlow ? "Ustalar ro'yxatidan" : "Ro'yxatdan"}</b><small>${mastersFlow ? 'Eng yaqin ustalar birinchi' : "Servislar ro'yxatidan tanlang"}</small></div><span class="chev">${I('chev', 18)}</span></div>
    </div></div>`);
  $('#lc-map').onclick = () => nearbyMapPage(catId || 'auto_service', name);
  $('#lc-list').onclick = () => mastersFlow ? mastersPage({ cat: catId, name }) : categoryServicesPage(catId, name);
}

/* ---------- kategoriya bo'yicha servislar ---------- */
export async function categoryServicesPage(catId, name) {
  if (!need(() => categoryServicesPage(catId, name))) return;
  enter('catsvc:' + catId, () => categoryServicesPage(catId, name));
  await getLocation();
  const r = await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=25&category=${encodeURIComponent(catId)}`);
  const list = r.ok ? r.d : [];
  render(`<div class="col full">${pageHead(esc(name), { back: 'history' })}
    <div class="card">${list.length ? `<div class="list">${list.map(s => svcRow(s)).join('')}</div>` : empty("Bu xizmat turi bo'yicha hozircha servis topilmadi", 'wrench')}</div></div>`);
  $$('#view [data-svc]').forEach(el => el.onclick = () => serviceDetail(+el.dataset.svc, name));
  paintHearts();
}

/* ---------- servis sahifasi ---------- */
export async function serviceDetail(id, catName) {
  if (!need(() => serviceDetail(id, catName), "Servis ma'lumotlarini ko'rish uchun ro'yxatdan o'ting")) return;
  enter('service:' + id, () => serviceDetail(id, catName));
  const r = await api('/api/services/' + id);
  if (!r.ok) { toast('Servis topilmadi', 'er'); return go('home'); }
  const s = r.d;
  const cats = s.categories || [];
  const selected = new Set();
  if (catName) cats.filter(c => c.is_active !== false && c.category === catName).forEach(c => selected.add(c.category));
  const callOutOnly = MOBILE_TYPES.includes(s.provider_type);
  const open = isOpenNow(s);
  render(`<div class="col full narrow">
    ${pageHead(esc(s.name), { back: 'history', right: heart('service', s.id) })}
    <div class="card svc-hero">
      <div class="svc-logo ${s.logo_url ? 'img' : ''}" ${s.logo_url ? `style="background-image:url('${esc(s.logo_url)}')"` : ''}>${s.logo_url ? '' : I('wrench', 38)}</div>
      <div class="svc-info"><h2>${esc(s.name)}</h2>
        <div class="svc-meta">${stars(s.rating || 0, 15)} <b>${(+s.rating || 0).toFixed(1)}</b> <span class="muted">(${s.review_count || 0} ta baho)</span> <span class="tag ${open ? '' : 'x'}">${open ? 'Ochiq' : 'Yopiq'}</span></div></div>
    </div>
    <div class="card">
      <div class="row"><span>Manzil</span><b>${esc(s.address || '—')}</b></div>
      <div class="row"><span>Telefon</span>${s.phone ? `<a href="tel:${esc(s.phone)}" class="link">${esc(s.phone)}</a>` : '<b>—</b>'}</div>
      <div class="row"><span>Ish vaqti</span><b>${esc(s.working_hours || 'Belgilanmagan')}${s.day_off ? ', dam: ' + esc(s.day_off) : ''}</b></div>
      ${s.car_model ? `<div class="row"><span>Mashina</span><b>${esc(s.car_model)}</b></div>` : ''}
      ${s.latitude && s.longitude ? `<button class="btn o w mt" id="showMap">${I('pin', 15)} Xaritada ko'rish</button>${navLinks(s.latitude, s.longitude)}` : ''}
    </div>
    ${callOutOnly ? '' : `<div class="card"><h2 class="sec">Xizmatlar<small class="muted">Bir nechtasini tanlash mumkin</small></h2><div id="catList"></div></div>`}
    ${(s.reviews || []).length ? `<div class="card"><h2 class="sec">Fikrlar</h2>${s.reviews.slice(0, 10).map(rv => `<div class="rvitem"><div class="rvitem-h"><b>${esc(rv.user_name || 'Mijoz')}</b>${stars(rv.rating, 13)}</div>${rv.comment ? `<p>${esc(rv.comment)}</p>` : ''}</div>`).join('')}</div>` : ''}
    <div class="sticky-cta"><div id="sumBox"></div><button class="btn w lg" id="orderBtn">${callOutOnly ? 'Chaqirish' : 'Buyurtma berish'}</button></div>
  </div>`);
  const drawCats = () => {
    const box = $('#catList'); if (!box) return;
    box.innerHTML = cats.length ? cats.map(c => {
      const act = c.is_active !== false, sel = selected.has(c.category);
      return `<div class="opt ${sel ? 'sel' : ''} ${act ? '' : 'dis'}" data-cat="${esc(c.category)}"><span class="cb">${sel ? I('check', 13) : ''}</span><span class="nm">${esc(c.category)}</span><span class="pr">${c.price ? money(c.price) : ''}</span></div>`;
    }).join('') : empty("Xizmatlar ro'yxati bo'sh");
    $$('#catList [data-cat]').forEach(el => el.onclick = () => {
      if (el.classList.contains('dis')) return;
      const n = el.dataset.cat; selected.has(n) ? selected.delete(n) : selected.add(n); drawCats();
    });
    const sum = cats.filter(c => selected.has(c.category)).reduce((t, c) => t + (+c.price || 0), 0);
    $('#sumBox').innerHTML = selected.size ? `<span>${selected.size} ta xizmat</span>${sum ? `<b>${money(sum)}</b>` : ''}` : '';
  };
  drawCats();
  $('#showMap') && ($('#showMap').onclick = () => nearbyMapPage(null, null, s));
  $('#orderBtn').onclick = async () => {
    if (callOutOnly) return callOutSheet(s);
    if (!selected.size) return toast('Iltimos, avval xizmat turini tanlang');
    if (!open && !await closedWarn(s.name)) return;
    bookingPage({ serviceName: s.name, serviceId: s.id, category: [...selected].join(', '), closed: !open });
  };
  paintHearts();
}
