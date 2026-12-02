/* AVTO YUVISH / YOQILG'I QUYISH MANZILLARI (xaritada) */
import { $, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter } from '../core/router.js';
import { getLocation } from '../core/geo.js';
import { toast, sheet, pageHead } from '../core/ui.js';
import { makeMap, icons, navLinks } from '../core/maps.js';
import { need } from '../auth/authModal.js';

export async function locationsPage(type, title) {
  if (!need(() => locationsPage(type, title), "Manzillarni ko'rish uchun ro'yxatdan o'ting")) return;
  enter('locs:' + type, () => locationsPage(type, title), 'home');
  await getLocation();
  render(`<div class="col full">${pageHead(esc(title))}<div class="card flush"><div class="mapbox" id="map"></div></div></div>`);
  const r = await api(`/api/locations?location_type=${type}`);
  const list = r.ok ? r.d : [];
  const map = makeMap($('#map'), [S.lat, S.lng], 12);
  L.marker([S.lat, S.lng], { icon: icons.user }).addTo(map);
  if (!list.length) toast("Hozircha xaritada manzil qo'shilmagan");
  list.forEach(l => {
    if (l.latitude == null) return;
    L.marker([l.latitude, l.longitude], { icon: icons.svc }).addTo(map).on('click', () =>
      sheet(`<h3>${esc(l.name)}</h3><p class="muted sm ic-line">${I('pin', 13)} ${esc(l.address || '')}</p>${navLinks(l.latitude, l.longitude)}`));
  });
}
