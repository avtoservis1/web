/* AVTOZAPCHASTLAR: katalog, qidiruv, filtrlar, mahsulot, do'kon, do'konlar xaritasi
   Backend: /api/autoparts/{meta,brands,brands/:id/models,products,products/:id,sellers/:id,map} */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api, paintImages, imageUrl } from '../core/api.js';
import { enter } from '../core/router.js';
import { money, km, prettyPhone } from '../core/format.js';
import { getLocation } from '../core/geo.js';
import { toast, sheet, closeSheet, pageHead, empty, skeleton } from '../core/ui.js';
import { makeMap, icons, navLinks } from '../core/maps.js';
import { need } from '../auth/authModal.js';
import { productCard } from '../components/rows.js';

let META = null, BRANDS = null;
async function loadMeta() {
  if (!META) { const r = await api('/api/autoparts/meta'); META = r.ok ? r.d : { categories: [], sorts: [], tuning_groups: [] }; }
  if (!BRANDS) { const r = await api('/api/autoparts/brands'); BRANDS = r.ok ? r.d : []; }
}

const PAGE = 20;

/**
 * opts: {category, tuning_group, brand_id, model_id, seller_id, q, title}
 */
export async function autopartsPage(opts = {}) {
  if (!need(() => autopartsPage(opts), "Avtozapchastlarni ko'rish uchun ro'yxatdan o'ting")) return;
  const key = 'parts' + (opts.seller_id ? ':s' + opts.seller_id : opts.category ? ':' + opts.category : '');
  enter(key, () => autopartsPage(opts), 'parts');
  await Promise.all([loadMeta(), getLocation()]);
  const F = { q: opts.q || '', category: opts.category || '', tuning_group: opts.tuning_group || '', brand_id: opts.brand_id || '', model_id: opts.model_id || '', seller_id: opts.seller_id || '', sort: 'newest', discount_only: false, in_stock: false, page: 1 };
  let seller = null;
  if (F.seller_id) { const r = await api(`/api/autoparts/sellers/${F.seller_id}?lat=${S.lat}&lng=${S.lng}`); seller = r.ok ? r.d : null; }

  render(`<div class="col full">
    ${pageHead(esc(opts.title || (seller ? seller.name : 'Avtozapchastlar')), { back: 'history', right: seller ? '' : `<button class="btn sm o" id="pMap">${I('map', 15)} <span class="hide-xs">Do'konlar xaritasi</span></button>` })}
    ${seller ? sellerCard(seller) : ''}
    <div class="card parts-filters">
      <label class="search inline wide">${I('search', 16)}<input id="pq" placeholder="Masalan: Nexia 3 fara" value="${esc(F.q)}" aria-label="Qidirish"></label>
      ${seller ? '' : `<div class="chips scroll" id="pCat"><span class="chip" data-c="">Barchasi</span>${(META.categories || []).map(c => `<span class="chip" data-c="${esc(c.id)}">${esc(c.name)}</span>`).join('')}</div>
      <div class="chips scroll" id="pGrp" hidden>${(META.tuning_groups || []).map(g => `<span class="chip" data-g="${esc(g.id)}">${esc(g.name)}</span>`).join('')}</div>`}
      <div class="filters-row">
        ${seller ? '' : `<select id="pBrand" aria-label="Avtomobil markasi"><option value="">Barcha markalar</option>${(BRANDS || []).map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select>
        <select id="pModel" aria-label="Model" disabled><option value="">Model</option></select>`}
        <select id="pSort" aria-label="Saralash">${(META.sorts || []).map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select>
        <span class="chip ci" id="pDisc">${I('tag', 13)} Chegirmalar</span>
        <span class="chip ci" id="pStock">${I('check', 13)} Mavjud</span>
      </div>
    </div>
    <div id="pRes"></div>
    <div class="center"><button class="btn o" id="pMore" hidden>Yana ko'rsatish</button></div>
  </div>`);

  const paintChips = () => {
    $$('#pCat .chip').forEach(c => c.classList.toggle('on', c.dataset.c === F.category));
    const g = $('#pGrp'); if (g) { g.hidden = F.category !== 'tuning'; $$('#pGrp .chip').forEach(c => c.classList.toggle('on', c.dataset.g === F.tuning_group)); }
    $('#pDisc').classList.toggle('on', F.discount_only); $('#pStock').classList.toggle('on', F.in_stock);
  };
  let seq = 0, items = [];
  const load = async (append) => {
    const my = ++seq;
    if (!append) { F.page = 1; items = []; $('#pRes').innerHTML = `<div class="card">${skeleton(3)}</div>`; }
    const qs = new URLSearchParams({ page: F.page, limit: PAGE, sort: F.sort, lat: S.lat, lng: S.lng });
    ['q', 'category', 'tuning_group', 'brand_id', 'model_id', 'seller_id'].forEach(k => { if (F[k]) qs.set(k, F[k]); });
    if (F.discount_only) qs.set('discount_only', 'true');
    if (F.in_stock) qs.set('in_stock', 'true');
    const r = await api('/api/autoparts/products?' + qs);
    if (my !== seq || !$('#pRes')) return;
    const d = r.ok && r.d ? r.d : { items: [], has_more: false, total: 0 };
    items = items.concat(d.items || []);
    $('#pRes').innerHTML = items.length
      ? `<p class="muted sm res-count">${d.total ?? items.length} ta mahsulot</p><div class="prodgrid">${items.map(productCard).join('')}</div>`
      : `<div class="card">${empty("Hech narsa topilmadi. Filtrlarni o'zgartirib ko'ring.", 'box')}</div>`;
    $('#pMore').hidden = !d.has_more;
    $$('#pRes [data-prod]').forEach(el => el.onclick = () => productSheet(+el.dataset.prod));
    paintImages($('#pRes'));
  };

  let qt;
  $('#pq').oninput = () => { clearTimeout(qt); qt = setTimeout(() => { F.q = $('#pq').value.trim(); load(); }, 350); };
  $$('#pCat .chip').forEach(c => c.onclick = () => { F.category = c.dataset.c; if (F.category !== 'tuning') F.tuning_group = ''; paintChips(); load(); });
  $$('#pGrp .chip').forEach(c => c.onclick = () => { F.tuning_group = F.tuning_group === c.dataset.g ? '' : c.dataset.g; paintChips(); load(); });
  $('#pSort').value = F.sort;
  $('#pSort').onchange = () => { F.sort = $('#pSort').value; load(); };
  $('#pDisc').onclick = () => { F.discount_only = !F.discount_only; paintChips(); load(); };
  $('#pStock').onclick = () => { F.in_stock = !F.in_stock; paintChips(); load(); };
  $('#pMore').onclick = () => { F.page++; load(true); };
  $('#pMap') && ($('#pMap').onclick = () => partsMapPage());
  const brand = $('#pBrand');
  if (brand) {
    const fillModels = async () => {
      const m = $('#pModel');
      m.innerHTML = '<option value="">Model</option>'; m.disabled = !F.brand_id;
      if (!F.brand_id) return;
      const r = await api(`/api/autoparts/brands/${F.brand_id}/models`, { keep: true });
      const list = r.ok && r.d ? (r.d.models || []) : [];
      m.innerHTML = '<option value="">Barcha modellar</option>' + list.map(x => `<option value="${x.id}">${esc(x.name)}${x.product_count ? ` (${x.product_count})` : ''}</option>`).join('');
      m.value = F.model_id || '';
    };
    brand.value = F.brand_id;
    brand.onchange = () => { F.brand_id = brand.value; F.model_id = ''; fillModels(); load(); };
    $('#pModel').onchange = () => { F.model_id = $('#pModel').value; load(); };
    fillModels();
  }
  paintChips();
  load();
}

/* ---------- mahsulot ---------- */
export async function productSheet(id) {
  if (!need(() => productSheet(id))) return;
  sheet(`<div class="skl"><div class="skeleton tall"></div><div class="skeleton"></div></div>`);
  const r = await api(`/api/autoparts/products/${id}?lat=${S.lat}&lng=${S.lng}`, { keep: true });
  if (!r.ok) { closeSheet(); return toast('Mahsulot topilmadi', 'er'); }
  const p = r.d, s = p.seller || {};
  const compat = [p.brand?.name, (p.models || []).map(m => m.name).join(', ')].filter(Boolean).join(' · ');
  sheet(`<div class="pd-img" id="pdImg">${I('box', 40)}${p.has_discount && p.discount_percent ? `<span class="badge-sale">-${p.discount_percent}%</span>` : ''}</div>
    <h3 class="mt">${esc(p.name)}</h3>
    <div class="prod-price lg"><span>${money(p.price)}</span>${p.old_price ? `<s>${money(p.old_price)}</s>` : ''}</div>
    <div class="meta-line"><span class="tag ${p.in_stock === false ? 'x' : ''}">${esc(p.stock_status || (p.in_stock === false ? 'Mavjud emas' : 'Mavjud'))}</span><span>${esc(p.category_name || '')}${p.tuning_group_name ? ' · ' + esc(p.tuning_group_name) : ''}</span></div>
    ${compat ? `<div class="row"><span>Mos keladi</span><b>${esc(compat)}</b></div>` : ''}
    ${p.description ? `<p class="pd-desc">${esc(p.description)}</p>` : ''}
    <div class="seller-mini">
      <div class="ic c2 sq">${I('store', 20)}</div>
      <div class="item-b"><b>${esc(s.name || "Do'kon")}</b><small class="muted">${esc(s.seller_type_name || '')}${s.address ? ' · ' + esc(s.address) : ''}${s.distance_km != null ? ' · ' + km(s.distance_km) : ''}</small></div>
    </div>
    <div class="btn-row">
      ${s.phone ? `<a class="btn" href="tel:${esc(s.phone)}">${I('phone', 16)} Qo'ng'iroq</a>` : ''}
      ${s.id ? `<button class="btn o" id="pdShop">${I('store', 16)} Do'kon</button>` : ''}
    </div>
    ${navLinks(s.latitude, s.longitude)}`);
  if (p.has_image) imageUrl(`/api/autoparts/products/${p.id}/image?size=800`).then(u => { const el = $('#pdImg'); if (u && el) { el.style.backgroundImage = `url("${u}")`; el.classList.add('img'); el.querySelector('svg')?.remove(); } });
  $('#pdShop') && ($('#pdShop').onclick = () => { closeSheet(); autopartsPage({ seller_id: s.id }); });
}

/* ---------- do'kon kartasi ---------- */
const sellerCard = s => `<div class="card seller-card">
  <div class="ic c2 sq lg">${I('store', 24)}</div>
  <div class="item-b"><b>${esc(s.name)}</b><small class="muted">${esc(s.seller_type_name || '')}${s.product_count != null ? ` · ${s.product_count} ta mahsulot` : ''}</small>${s.address ? `<small class="muted">${I('pin', 12)} ${esc(s.address)}${s.distance_km != null ? ' · ' + km(s.distance_km) : ''}</small>` : ''}</div>
  ${s.phone ? `<a class="btn sm" href="tel:${esc(s.phone)}">${I('phone', 14)} ${esc(prettyPhone(s.phone))}</a>` : ''}
  ${navLinks(s.latitude, s.longitude)}</div>`;

/* ---------- do'konlar xaritasi ---------- */
export async function partsMapPage() {
  if (!need(partsMapPage)) return;
  enter('partsmap', partsMapPage, 'parts');
  await getLocation();
  render(`<div class="col full">${pageHead("Avtozapchast do'konlari")}<div class="card flush"><div class="mapbox" id="map"></div></div><div class="card" id="shopList"></div></div>`);
  const r = await api(`/api/autoparts/map?lat=${S.lat}&lng=${S.lng}`);
  const list = r.ok ? r.d : [];
  const map = makeMap($('#map'), [S.lat, S.lng], 12);
  L.marker([S.lat, S.lng], { icon: icons.user }).addTo(map);
  const open = s => {
    sheet(`<h3>${esc(s.name)}</h3><p class="muted sm">${esc(s.seller_type_name || '')} · ${s.product_count || 0} ta mahsulot${s.distance_km != null ? ' · ' + km(s.distance_km) : ''}</p>
    ${s.address ? `<p class="muted sm ic-line">${I('pin', 13)} ${esc(s.address)}</p>` : ''}
    <div class="btn-row mt">${s.phone ? `<a class="btn o" href="tel:${esc(s.phone)}">${I('phone', 16)} Qo'ng'iroq</a>` : ''}<button class="btn" id="shopGo">${I('box', 16)} Mahsulotlar</button></div>
    ${navLinks(s.latitude, s.longitude)}`);
    $('#shopGo').onclick = () => { closeSheet(); autopartsPage({ seller_id: s.id }); };
  };
  const pts = [];
  list.forEach(s => {
    if (s.latitude == null) return;
    pts.push([s.latitude, s.longitude]);
    L.marker([s.latitude, s.longitude], { icon: icons.shop }).addTo(map).on('click', () => open(s));
  });
  if (pts.length) map.fitBounds([[S.lat, S.lng], ...pts], { padding: [40, 40], maxZoom: 14 });
  $('#shopList').innerHTML = `<h2 class="sec">Do'konlar</h2>` + (list.length ? `<div class="list">${list.map((s, i) => `<div class="item" data-shop="${i}"><div class="ic c2 sq">${I('store', 20)}</div><div class="item-b"><b>${esc(s.name)}</b><small class="muted">${s.product_count || 0} ta mahsulot${s.distance_km != null ? ' · ' + km(s.distance_km) : ''}</small></div><span class="chev">${I('chev', 18)}</span></div>`).join('')}</div>` : empty("Hozircha do'konlar yo'q", 'store'));
  $$('#shopList [data-shop]').forEach(el => el.onclick = () => open(list[+el.dataset.shop]));
}
