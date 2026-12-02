/* YAQIN ATROFDAGI SERVISLAR XARITASI */
import { $, $$, esc, render } from '../core/dom.js';
import { I, stars } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter } from '../core/router.js';
import { km } from '../core/format.js';
import { getLocation } from '../core/geo.js';
import { isTypeId } from '../core/data.js';
import { toast, sheet, closeSheet, pageHead, empty } from '../core/ui.js';
import { makeMap, roadRoute, icons, navLinks } from '../core/maps.js';
import { MOBILE_TYPES } from '../config.js';
import { need } from '../auth/authModal.js';
import { masterRow } from '../components/rows.js';
import { paintHearts } from '../components/favorites.js';
import { serviceDetail } from './services.js';
import { masterBook } from './masters.js';
import { callOutSheet } from './callout.js';

const TITLES = {
  evacuator: 'Yaqin atrofdagi evakuatorlar', fuel: 'Benzin yetkazib beruvchilar',
  electric: 'Yaqin atrofdagi elektriklar', carwash: 'Avto yuvish xizmatlari',
};

export async function nearbyMapPage(catId, catName, focus) {
  if (!need(() => nearbyMapPage(catId, catName, focus), "Xaritadan servis tanlash uchun ro'yxatdan o'ting")) return;
  enter('map:' + (focus ? 'f' + focus.id : catId || 'all'), () => nearbyMapPage(catId, catName, focus));
  await getLocation();
  const title = focus ? esc(focus.name) : (TITLES[catId] || 'Yaqin atrofdagi servislar');
  render(`<div class="col full">
    ${pageHead(title, { right: focus ? '' : `<button class="btn sm o" id="nearestBtn">${I('nav', 15)} <span class="hide-xs">Eng yaqini</span></button>` })}
    <div class="card flush"><div class="mapbox" id="map"></div></div>
    <p class="muted sm center">${focus ? "Servisgacha yo'l ko'rsatilgan" : "Servisni tanlash uchun xaritadagi belgini bosing"}</p></div>`);
  const map = makeMap($('#map'), [S.lat, S.lng], 13);
  L.marker([S.lat, S.lng], { icon: icons.user }).addTo(map);

  let services = [];
  if (focus) services = [focus];
  else {
    const r = await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=25${catId ? `&category=${encodeURIComponent(catId)}` : ''}`);
    services = r.ok ? r.d : [];
    if (!services.length) toast('Yaqin atrofda servis topilmadi');
  }
  let routeLine = null;
  const drawRoute = async s => {
    if (routeLine) map.removeLayer(routeLine);
    routeLine = L.polyline(await roadRoute({ lat: S.lat, lng: S.lng }, { lat: s.latitude, lng: s.longitude }), { color: '#2f6bff', weight: 5, opacity: .85 }).addTo(map);
  };
  const pick = async s => {
    map.setView([s.latitude, s.longitude], 14);
    drawRoute(s);
    const mastersFlow = !focus && (!catId || catId === 'auto_service' || isTypeId(catId));
    if (mastersFlow) {
      const mr = await api(`/api/services/${s.id}/masters${isTypeId(catId) ? '?category=' + catId : ''}`);
      serviceMastersSheet(s, catName || '', mr.ok ? mr.d : []);
    } else serviceSheet(s);
  };
  const pts = [];
  services.forEach(s => {
    if (s.latitude == null || s.longitude == null) return;
    pts.push([s.latitude, s.longitude]);
    L.marker([s.latitude, s.longitude], { icon: icons.svc }).addTo(map).on('click', () => pick(s));
  });
  if (!focus && pts.length) map.fitBounds([[S.lat, S.lng], ...pts.slice(0, 15)], { padding: [40, 40], maxZoom: 14 });
  if (focus && focus.latitude != null) { map.setView([focus.latitude, focus.longitude], 14); drawRoute(focus); }

  const nb = $('#nearestBtn');
  if (nb) nb.onclick = () => {
    const withLoc = services.filter(s => s.latitude != null);
    if (!withLoc.length) return toast('Servis topilmadi');
    const d = s => s.distance ?? Math.hypot(s.latitude - S.lat, s.longitude - S.lng) * 111;
    pick(withLoc.reduce((a, b) => d(a) <= d(b) ? a : b));
  };
}

/* Servis kartochkasi (pastki varaq) */
export function serviceSheet(s) {
  const callOutOnly = MOBILE_TYPES.includes(s.provider_type);
  sheet(`<h3>${esc(s.name)}</h3>
    ${s.address ? `<p class="muted sm ic-line">${I('pin', 13)} ${esc(s.address)}</p>` : ''}
    <div class="meta-line">${s.rating ? `<span>${stars(s.rating, 12)} ${(+s.rating).toFixed(1)}</span>` : ''}${s.distance != null ? `<span>${km(s.distance)}</span>` : ''}${s.car_model ? `<span>${esc(s.car_model)}</span>` : ''}</div>
    ${callOutOnly ? '' : navLinks(s.latitude, s.longitude)}
    <div class="btn-row mt">
      ${s.phone ? `<a class="btn o icon" href="tel:${esc(s.phone)}" aria-label="Qo'ng'iroq">${I('phone', 18)}</a>` : ''}
      <button class="btn w" id="sb">${callOutOnly ? 'Chaqirish' : 'Xizmatga yozilish'}</button>
    </div>`);
  $('#sb').onclick = () => { closeSheet(); callOutOnly ? callOutSheet(s) : serviceDetail(s.id); };
}

/* Xaritada servis bosilganda: shu servisdagi ustalar */
function serviceMastersSheet(s, catName, masters) {
  sheet(`<h3>${esc(s.name)}</h3>
    ${s.address ? `<p class="muted sm ic-line">${I('pin', 13)} ${esc(s.address)}</p>` : ''}
    ${s.distance != null ? `<p class="muted sm">${km(s.distance)}</p>` : ''}
    ${navLinks(s.latitude, s.longitude)}
    <h2 class="sec mt">Ustani tanlang<small class="muted">Reyting bo'yicha</small></h2>
    <div class="list">${masters.length ? masters.map((m, i) => masterRow(m, i)).join('') : empty('Bu servisda usta topilmadi', 'users')}</div>
    <button class="btn o w mt" id="svcOpen">Servis sahifasi</button>`);
  $$('#sheet [data-master]').forEach(el => el.onclick = () => { closeSheet(); masterBook(masters[+el.dataset.master], catName); });
  $('#svcOpen').onclick = () => { closeSheet(); serviceDetail(s.id); };
  paintHearts($('#sheet'));
}
