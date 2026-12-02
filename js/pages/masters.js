/* USTALAR: ro'yxat, kasblar, kasb bo'yicha ustalar, usta xizmatlari */
import { $, $$, esc, render } from '../core/dom.js';
import { I, stars } from '../core/icons.js';
import { S } from '../core/state.js';
import { api, paintImages } from '../core/api.js';
import { enter } from '../core/router.js';
import { money, km } from '../core/format.js';
import { getLocation, isOpenNow, closedWarn } from '../core/geo.js';
import { loadProfs, profRank } from '../core/data.js';
import { sheet, closeSheet, pageHead, empty } from '../core/ui.js';
import { need } from '../auth/authModal.js';
import { masterRow, profCard } from '../components/rows.js';
import { heart, paintHearts } from '../components/favorites.js';
import { bookingPage } from './booking.js';

const byDistance = (a, b) => ((a.distance ?? 1e9) - (b.distance ?? 1e9)) || ((b.rating || 0) - (a.rating || 0));

/* Xizmat tanlanmasa buyurtma ustaning kasbi bo'yicha ko'rik bo'ladi (narxni usta aytadi) */
const masterCheckup = (m, prof) => { const p = m.profession || prof; return p ? p + " (ko'rik)" : 'Usta ko\'rigi'; };

/* ---------- barcha ustalar (kasb filtri bilan) ---------- */
export async function mastersPage(arg) {
  if (!need(() => mastersPage(arg), "Ustalarni ko'rish uchun ro'yxatdan o'ting")) return;
  const cat = arg && arg.cat;
  enter('masters' + (cat ? ':' + cat : ''), () => mastersPage(arg), 'masters');
  await getLocation();
  const r = await api(`/api/masters?lat=${S.lat}&lng=${S.lng}${cat ? '&category=' + encodeURIComponent(cat) : ''}`);
  const list = [...(r.ok ? r.d : [])].sort(byDistance);
  const profs = [...new Set(list.map(m => m.profession).filter(Boolean))].sort();
  let prof = null;
  render(`<div class="col full">
    ${pageHead(cat && arg.name ? esc(arg.name) : 'Ustalar', { back: cat ? 'history' : 'home' })}
    <div class="card">
      ${profs.length > 1 ? `<div class="chips scroll" id="profChips"><span class="chip on" data-pf="">Barchasi</span>${profs.map(p => `<span class="chip" data-pf="${esc(p)}">${esc(p)}</span>`).join('')}</div>` : ''}
      <div class="list" id="mList"></div></div></div>`);
  const draw = () => {
    const vis = prof ? list.filter(m => m.profession === prof) : list;
    $('#mList').innerHTML = vis.length ? vis.map((m, i) => masterRow(m, i)).join('') : empty('Hozircha ustalar mavjud emas', 'users');
    $$('#mList [data-master]').forEach(el => el.onclick = () => masterBook(vis[+el.dataset.master], arg && arg.name));
    paintHearts($('#mList'));
  };
  $$('#profChips .chip').forEach(c => c.onclick = () => { prof = c.dataset.pf || null; $$('#profChips .chip').forEach(x => x.classList.toggle('on', x === c)); draw(); });
  draw();
}

/* ---------- usta tanlangach: xizmat turini tanlatadi (ixtiyoriy) ---------- */
export async function masterBook(m, catName) {
  if (!need(() => masterBook(m, catName), "Ustaga buyurtma berish uchun ro'yxatdan o'ting")) return;
  const open = isOpenNow(m);
  if (!open && !await closedWarn(m.service_name)) return;
  const book = cat => bookingPage({ serviceName: m.service_name, serviceId: m.service_id, category: cat, masterId: m.master_id, masterName: m.name, closed: !open });
  if (catName) return book(catName);
  const r = await api('/api/services/' + m.service_id, { keep: true });
  const cats = ((r.ok && r.d.categories) || []).filter(c => c.is_active !== false);
  const sel = new Set();
  sheet(`<div class="sheet-head"><div class="ava lg">${esc((m.name || 'U')[0])}</div><div><h3>${esc(m.name)}</h3><small class="muted">${esc(m.profession || '')} · ${esc(m.service_name || '')}</small></div>${heart('master', m.master_id, m.service_id)}</div>
    <h2 class="sec mt">Xizmat turini tanlang<small class="muted">ixtiyoriy</small></h2>
    <div id="mcList"></div>
    <button class="btn w lg mt" id="mcGo">Davom etish</button>`);
  const draw = () => {
    $('#mcList').innerHTML = cats.length ? cats.map(c => { const on = sel.has(c.category); return `<div class="opt ${on ? 'sel' : ''}" data-mc="${esc(c.category)}"><span class="cb">${on ? I('check', 13) : ''}</span><span class="nm">${esc(c.category)}</span><span class="pr">${c.price ? money(c.price) : ''}</span></div>`; }).join('')
      : `<p class="muted sm">Xizmat tanlanmasa — usta ko'rigi sifatida yuboriladi, narxni usta aytadi.</p>`;
    $$('#mcList [data-mc]').forEach(el => el.onclick = () => { const n = el.dataset.mc; sel.has(n) ? sel.delete(n) : sel.add(n); draw(); });
  };
  draw();
  paintHearts($('#sheet'));
  $('#mcGo').onclick = () => { closeSheet(); book(sel.size ? [...sel].join(', ') : masterCheckup(m)); };
}

/* ---------- barcha kasblar ---------- */
export async function professionsPage() {
  if (!need(professionsPage, "Usta kategoriyalarini ko'rish uchun ro'yxatdan o'ting")) return;
  enter('profs', professionsPage, 'masters');
  await loadProfs(true);
  const all = [...(S.profs || [])].sort(profRank);
  render(`<div class="col full">${pageHead('Usta kategoriyasi', { back: 'home' })}
    <div class="card">${all.length ? `<div class="profgrid">${all.map(profCard).join('')}</div>` : empty('Hozircha kasblar mavjud emas', 'users')}</div></div>`);
  $$('#view [data-prof]').forEach(el => el.onclick = () => { const p = all.find(x => x.id === +el.dataset.prof); if (p) professionMastersPage(p); });
  paintImages();
}

/* Saralash: yaqinlik / reyting / ikkalasi birgalikda */
function sortMasters(list, byDist, byRate) {
  const D = (x, y) => (x.distance ?? 1e9) - (y.distance ?? 1e9);
  const R = (x, y) => ((y.rating || 0) - (x.rating || 0)) || ((y.review_count || 0) - (x.review_count || 0));
  const a = [...list];
  if (byDist && byRate) {
    const rd = new Map([...a].sort(D).map((m, i) => [m, i])), rr = new Map([...a].sort(R).map((m, i) => [m, i]));
    return a.sort((x, y) => ((rd.get(x) + rr.get(x)) - (rd.get(y) + rr.get(y))) || D(x, y) || R(x, y));
  }
  return a.sort(byRate ? (x, y) => R(x, y) || D(x, y) : (x, y) => D(x, y) || R(x, y));
}

/* ---------- kasb tanlandi: shu kasbdagi ustalar ---------- */
export async function professionMastersPage(prof) {
  if (!need(() => professionMastersPage(prof), `«${prof.name}» ustalarini ko'rish uchun ro'yxatdan o'ting`)) return;
  enter('prof:' + prof.id, () => professionMastersPage(prof), 'masters');
  await getLocation();
  const r = await api(`/api/masters?lat=${S.lat}&lng=${S.lng}&profession_id=${prof.id}`);
  const list = r.ok ? (r.d || []) : [];
  let byDist = true, byRate = false, vis = [];
  render(`<div class="col full">${pageHead(esc(prof.name))}
    <div class="card">
      <div class="sortbar"><small>Saralash:</small><div class="chips" id="sortChips"><span class="chip ci on" data-s="d">${I('pin', 13)} Yaqinligi</span><span class="chip ci" data-s="r">${I('star', 13)} Reytingi</span></div></div>
      <p class="sorthint" id="sortHint"></p>
      <div class="list" id="mList"></div></div></div>`);
  const draw = () => {
    vis = sortMasters(list, byDist, byRate);
    $('#sortHint').textContent = byDist && byRate ? 'Yaqinlik va reyting birgalikda hisobga olinadi' : byRate ? 'Reytingi eng yuqori usta birinchi' : 'Sizga eng yaqin usta birinchi';
    $('#mList').innerHTML = vis.length ? vis.map((m, i) => masterRow(m, i)).join('') : empty('Bu kasbda hozircha ustalar mavjud emas', 'users');
    $$('#mList [data-master]').forEach(el => el.onclick = () => masterServicesPage(vis[+el.dataset.master], prof));
    paintHearts($('#mList'));
  };
  $$('#sortChips .chip').forEach(c => c.onclick = () => {
    const k = c.dataset.s;
    if (k === 'd') { if (byDist && !byRate) return; byDist = !byDist; } else { if (byRate && !byDist) return; byRate = !byRate; }
    c.classList.toggle('on', k === 'd' ? byDist : byRate); draw();
  });
  draw();
}

/* ---------- usta sahifasi: ustaning xizmatlari → buyurtma ---------- */
export async function masterServicesPage(m, prof) {
  if (!need(() => masterServicesPage(m, prof))) return;
  const open = isOpenNow(m);
  if (!open && !await closedWarn(m.service_name)) return;
  enter('master:' + m.master_id, () => masterServicesPage(m, prof), 'masters');
  const r = await api(`/api/masters/${m.master_id}/services?service_id=${m.service_id}`);
  const list = r.ok ? (r.d || []) : [];
  const sel = new Set();
  render(`<div class="col full narrow">
    ${pageHead(esc(m.name), { right: heart('master', m.master_id, m.service_id) })}
    <div class="card master-card">
      <div class="ava xl">${esc((m.name || 'U')[0].toUpperCase())}</div>
      <div><b class="lg-t">${esc(m.name)}</b>
        <small class="pc">${esc(m.profession || prof?.name || '')}${m.experience_years ? ' · ' + m.experience_years + ' yil tajriba' : ''}</small>
        <small class="muted">${esc(m.service_name || '')}${m.distance != null ? ' · ' + km(m.distance) : ''}</small>
        <div class="svc-meta">${stars(m.rating || 0, 14)} <b>${m.review_count ? (+m.rating).toFixed(1) : '—'}</b>${m.review_count ? `<span class="muted">(${m.review_count} ta baho)</span>` : ''}</div></div>
    </div>
    <div class="card"><h2 class="sec">Ustaning xizmatlari<small class="muted">ixtiyoriy</small></h2><div id="msList"></div></div>
    <div class="sticky-cta"><div id="msTotal"></div><button class="btn w lg" id="msGo">Buyurtma berish</button></div></div>`);
  const draw = () => {
    $('#msList').innerHTML = list.length ? list.map(c => { const on = sel.has(c.category); return `<div class="opt ${on ? 'sel' : ''}" data-ms="${esc(c.category)}"><span class="cb">${on ? I('check', 13) : ''}</span><span class="nm">${esc(c.category)}</span><span class="pr">${c.price ? money(c.price) : ''}</span></div>`; }).join('')
      : `<p class="muted sm">Bu ustada xizmatlar ro'yxati yo'q — usta ko'rigi sifatida buyurtma berishingiz mumkin.</p>`;
    const sum = list.filter(c => sel.has(c.category)).reduce((t, c) => t + (+c.price || 0), 0);
    $('#msTotal').innerHTML = sel.size ? `<span>${sel.size} ta xizmat</span>${sum ? `<b>${money(sum)}</b>` : ''}` : '';
    $$('#msList [data-ms]').forEach(el => el.onclick = () => { const n = el.dataset.ms; sel.has(n) ? sel.delete(n) : sel.add(n); draw(); });
  };
  draw();
  paintHearts();
  $('#msGo').onclick = () => bookingPage({ serviceName: m.service_name, serviceId: m.service_id, category: sel.size ? [...sel].join(', ') : masterCheckup(m, prof && prof.name), masterId: m.master_id, masterName: m.name, closed: !open });
}
