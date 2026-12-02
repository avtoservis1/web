/* Sevimlilar (yurakcha): ustalar, servislar, xizmat turlari
   Backend: /api/favorites/ids, /api/favorites/toggle */
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { I } from '../core/icons.js';
import { toast } from '../core/ui.js';
import { need } from '../auth/authModal.js';

let IDS = null;        // {master:Set("usta:servis"), service:Set, service_type:Set}
let loading = null;

export async function loadFavIds(force) {
  if (!S.uid) { IDS = null; return null; }
  if (IDS && !force) return IDS;
  if (!loading) loading = api(`/api/favorites/ids?user_id=${S.uid}`, { keep: true }).then(r => {
    const d = r.ok && r.d ? r.d : {};
    IDS = { master: new Set((d.master || []).map(String)), service: new Set((d.service || []).map(String)), service_type: new Set((d.service_type || []).map(String)) };
    loading = null;
    return IDS;
  });
  return loading;
}
export const resetFavs = () => { IDS = null; };

const keyOf = (kind, id, sid) => kind === 'master' && sid != null ? `${id}:${sid}` : String(id);
export const isFav = (kind, id, sid) => !!(IDS && IDS[kind] && (IDS[kind].has(keyOf(kind, id, sid)) || IDS[kind].has(String(id))));

/** Yurakcha tugmasi HTML */
export const heart = (kind, id, sid) =>
  `<button type="button" class="heart ${isFav(kind, id, sid) ? 'on' : ''}" data-fav="${kind}" data-fid="${id}" ${sid != null ? `data-fsid="${sid}"` : ''} aria-label="Sevimlilarga qo'shish">${I(isFav(kind, id, sid) ? 'heartFill' : 'heart', 18)}</button>`;

/** Sahifadagi barcha yurakchalarni holatiga moslash */
export async function paintHearts(root = document) {
  if (!S.uid) return;
  await loadFavIds();
  root.querySelectorAll('[data-fav]').forEach(b => {
    const on = isFav(b.dataset.fav, b.dataset.fid, b.dataset.fsid);
    b.classList.toggle('on', on);
    b.innerHTML = I(on ? 'heartFill' : 'heart', 18);
  });
}

async function toggle(b) {
  const kind = b.dataset.fav, id = +b.dataset.fid, sid = b.dataset.fsid != null ? +b.dataset.fsid : null;
  if (!need(() => toggle(b), "Sevimlilarga qo'shish uchun tizimga kiring")) return;
  b.disabled = true;
  const r = await api('/api/favorites/toggle', { m: 'POST', b: { user_id: +S.uid, kind, item_id: id, service_id: sid } });
  b.disabled = false;
  if (!r.ok) return toast(r.msg || "Saqlab bo'lmadi", 'er');
  await loadFavIds(true);
  const on = isFav(kind, id, sid);
  document.querySelectorAll(`[data-fav="${kind}"][data-fid="${id}"]`).forEach(x => { x.classList.toggle('on', on); x.innerHTML = I(on ? 'heartFill' : 'heart', 18); });
  toast(on ? "Sevimlilarga qo'shildi" : 'Sevimlilardan olib tashlandi');
}

/* Global: yurakcha bosilganda — ota elementning bosilishi ishlamaydi */
export function initFavorites() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggle(b);
  }, true);
}
