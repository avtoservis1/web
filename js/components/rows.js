/* Qayta ishlatiladigan ro'yxat elementlari (servis, usta, kasb, xizmat turi, buyurtma, mahsulot) */
import { esc } from '../core/dom.js';
import { I, stars } from '../core/icons.js';
import { money, fmtDT, km } from '../core/format.js';
import { isOpenNow } from '../core/geo.js';
import { typePrice, typeImg } from '../core/data.js';
import { heart } from './favorites.js';

const chev = `<span class="chev">${I('chev', 18)}</span>`;

/* Servis logotipi: endi URL (/api/services/{id}/logo) yoki data: */
const logoStyle = s => s.logo_url ? ` style="background-image:url('${esc(s.logo_url)}')"` : '';

export function svcRow(s, { fav = true } = {}) {
  const open = isOpenNow(s);
  return `<div class="item" data-svc="${s.id}">
    <div class="thumb ${s.logo_url ? 'img' : ''}"${logoStyle(s)}>${s.logo_url ? '' : I('wrench', 20)}</div>
    <div class="item-b"><b>${esc(s.name)}</b>
      <small>${stars(s.rating || 0, 11)} ${s.rating ? (+s.rating).toFixed(1) : '—'}${s.distance != null ? ' · ' + km(s.distance) : ''}</small>
      ${s.address ? `<small class="muted ell">${esc(s.address)}</small>` : ''}</div>
    <div class="item-r"><span class="tag ${open ? '' : 'x'}">${open ? 'Ochiq' : 'Yopiq'}</span>${fav ? heart('service', s.id) : ''}</div>
  </div>`;
}

export function masterRow(m, i, { fav = true } = {}) {
  return `<div class="item" data-master="${i}">
    <div class="ava lg">${esc((m.name || 'U')[0].toUpperCase())}</div>
    <div class="item-b"><b>${esc(m.name)}</b>
      <small class="pc">${esc(m.profession || '')}${m.experience_years ? ' · ' + m.experience_years + ' yil tajriba' : ''}</small>
      <small class="muted ell">${esc(m.service_name || '')}${m.distance != null ? ' · ' + km(m.distance) : ''}</small></div>
    <div class="item-r"><span class="rate">${I('star', 13)} ${m.review_count ? (+m.rating).toFixed(1) : '—'}${m.review_count ? `<i>(${m.review_count})</i>` : ''}</span>${fav ? heart('master', m.master_id, m.service_id) : ''}</div>
  </div>`;
}

export const profCard = p => `<div class="pcard" data-prof="${p.id}">
  <div class="ic pi" ${p.has_image ? `data-img="/api/professions/${p.id}/image"` : ''}>${I('wrench', 26)}</div>
  <b>${esc(p.name)}</b><small>${p.masters_count || 0} usta${p.rating > 0 ? ` · <span class="pst">★</span> ${(+p.rating).toFixed(1)}` : ''}</small></div>`;

export const typeCard = c => {
  const pr = typePrice(c);
  const img = typeImg(c);
  return `<div class="pcard" data-type="${esc(c.id)}" data-name="${esc(c.name)}">
    <div class="ic pi c2" ${img ? `data-img="${img}"` : ''}>${I('wrench', 26)}</div>
    <b>${esc(c.name)}</b><small>${pr > 0 ? money(pr) + ' dan' : 'Xizmat'}</small></div>`;
};

export const typeRow = (c, { fav = true } = {}) => {
  const pr = typePrice(c);
  const img = typeImg(c);
  return `<div class="item" data-type="${esc(c.id)}" data-name="${esc(c.name)}">
    <div class="ic c2 sq" ${img ? `data-img="${img}"` : ''}>${I('wrench', 20)}</div>
    <div class="item-b"><b>${esc(c.name)}</b>${pr > 0 ? `<small class="price">${money(pr)}</small>` : ''}</div>
    <div class="item-r">${fav && !isNaN(+c.id) ? heart('service_type', c.id) : ''}${chev}</div></div>`;
};

export const linkRow = (icon, label, attrs, sub = '', tone = 'c2') => `<div class="item" ${attrs}>
  <div class="ic ${tone} sq">${I(icon, 20)}</div><div class="item-b"><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</div>${chev}</div>`;

export const STATUS = {
  pending: ['Kutilmoqda', 'w'], accepted: ['Qabul qilindi', 'n'], on_way: ["Yo'lda", 'n'],
  arrived: ['Yetib keldi', ''], completed: ['Yakunlandi', ''], cancelled: ['Bekor qilindi', 'x'],
};
export const statusTag = s => { const st = STATUS[s] || [s, 'n']; return `<span class="tag ${st[1]}">${esc(st[0])}</span>`; };

export const orderRow = o => `<div class="item" data-ord="${o.id}">
  <div class="ic c2 sq">${I('file', 20)}</div>
  <div class="item-b"><b>#${o.id} ${esc(o.service_name || '')}</b><small class="ell">${esc(o.category || '')}</small><small class="muted">${fmtDT(o.created_at)}</small></div>
  <div class="item-r">${statusTag(o.status)}</div></div>`;

/* Avtozapchast mahsuloti kartasi */
export const productCard = p => `<div class="prod" data-prod="${p.id}">
  <div class="prod-img" ${p.has_image ? `data-img="${esc(p.image_path || `/api/autoparts/products/${p.id}/image`)}?size=300"` : ''}>${I('box', 30)}
    ${p.has_discount && p.discount_percent ? `<span class="badge-sale">-${p.discount_percent}%</span>` : ''}</div>
  <div class="prod-b">
    <b class="clamp2">${esc(p.name)}</b>
    <div class="prod-price"><span>${money(p.price)}</span>${p.old_price ? `<s>${money(p.old_price)}</s>` : ''}</div>
    <small class="muted ell">${I('store', 12)} ${esc(p.seller?.name || '')}${p.distance_km != null ? ' · ' + km(p.distance_km) : ''}</small>
    ${p.in_stock === false ? '<small class="out">Mavjud emas</small>' : ''}
  </div></div>`;
