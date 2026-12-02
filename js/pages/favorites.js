/* SEVIMLILAR: ustalar, servislar, xizmat turlari (/api/favorites/items) */
import { $, $$, render } from '../core/dom.js';
import { S } from '../core/state.js';
import { api, paintImages } from '../core/api.js';
import { enter } from '../core/router.js';
import { getLocation } from '../core/geo.js';
import { pageHead, empty } from '../core/ui.js';
import { need } from '../auth/authModal.js';
import { masterRow, svcRow, typeRow } from '../components/rows.js';
import { loadFavIds, paintHearts } from '../components/favorites.js';
import { masterServicesPage } from './masters.js';
import { serviceDetail, locationChoice } from './services.js';

let tab = 'masters';

export async function favoritesPage() {
  if (!need(favoritesPage, "Sevimlilar ro'yxatini ko'rish uchun tizimga kiring")) return;
  enter('favorites', favoritesPage, 'favorites');
  await getLocation();
  const [r] = await Promise.all([api(`/api/favorites/items?user_id=${S.uid}&lat=${S.lat}&lng=${S.lng}`), loadFavIds(true)]);
  const d = r.ok && r.d ? r.d : {};
  const data = { masters: d.masters || [], services: d.services || [], service_types: d.service_types || [] };
  const T = [['masters', 'Ustalar'], ['services', 'Servislar'], ['service_types', 'Xizmatlar']];
  if (!data[tab].length) tab = (T.find(t => data[t[0]].length) || T[0])[0];
  render(`<div class="col full narrow">${pageHead('Sevimlilar', { back: 'home' })}
    <div class="seg tabs">${T.map(t => `<button data-t="${t[0]}">${t[1]} <i>${data[t[0]].length}</i></button>`).join('')}</div>
    <div class="card" id="fList"></div></div>`);
  const draw = () => {
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const list = data[tab];
    const box = $('#fList');
    if (!list.length) { box.innerHTML = empty("Bu bo'lim hozircha bo'sh. Yoqqan usta yoki servisni ♡ belgisi bilan saqlang.", 'heart'); return; }
    if (tab === 'masters') {
      box.innerHTML = `<div class="list">${list.map((m, i) => masterRow(m, i)).join('')}</div>`;
      $$('#fList [data-master]').forEach(el => el.onclick = () => masterServicesPage(list[+el.dataset.master]));
    } else if (tab === 'services') {
      box.innerHTML = `<div class="list">${list.map(s => svcRow(s)).join('')}</div>`;
      $$('#fList [data-svc]').forEach(el => el.onclick = () => serviceDetail(+el.dataset.svc));
    } else {
      box.innerHTML = `<div class="list">${list.map(c => typeRow(c)).join('')}</div>`;
      $$('#fList [data-type]').forEach(el => el.onclick = () => locationChoice(el.dataset.type, el.dataset.name));
      paintImages(box);
    }
    paintHearts(box);
  };
  $$('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  draw();
}
