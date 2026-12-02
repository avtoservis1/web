/* Keshlanadigan ma'lumotnomalar: kategoriyalar, narxlar, kasblar, mashinalar */
import { S } from './state.js';
import { api } from './api.js';

export async function loadCats() {
  if (!S.cats.length) {
    const r = await api('/api/categories');
    if (r.ok) S.cats = (r.d || []).map(c => c.id === 'fuel' ? { ...c, name: 'Benzin chaqirish' } : c);
  }
  return S.cats;
}

export async function loadPricing() {
  if (!S.pricing) { const r = await api('/api/pricing'); if (r.ok) S.pricing = r.d; }
  return S.pricing;
}

export async function loadProfs(force) {
  if (force || !S.profs) { const r = await api('/api/professions'); S.profs = r.ok ? (r.d || []) : []; }
  return S.profs;
}

/* Sedan/Krossover bo'yicha narx */
export const typePrice = it => S.carType === 'Krossover'
  ? ((+it.price_crossover) || 0)
  : ((+it.price_sedan) || (+it.price) || 0);

/* Raqamli id — admin kiritgan xizmat turi (rasmi bor) */
export const isTypeId = id => id !== '' && id != null && !isNaN(+id);
export const typeImg = c => c.has_image && isTypeId(c.id) ? `/api/service-types/${c.id}/image` : '';

export const cntOf = o => +(o.orders_count || o.order_count || o.total_orders || o.orders || 0) || 0;

/* Kasblar: reyting yuqori birinchi; ustasi yo'qlari oxirida */
export const profRank = (a, b) => ((b.masters_count > 0) - (a.masters_count > 0)) || ((b.rating || 0) - (a.rating || 0)) ||
  ((b.masters_count || 0) - (a.masters_count || 0)) || String(a.name).localeCompare(String(b.name));
