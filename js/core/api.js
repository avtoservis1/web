/* Backend bilan ishlash */
import { API } from '../config.js';
import { S } from './state.js';

/* Sahifa almashganda (go) oldingi sahifaning tugallanmagan GET so'rovlari bekor qilinadi
   va hech qachon tugamaydi — eski sahifa yangisining ustiga chizilib qolmasligi uchun. */
let NAV_AC = new AbortController();
export const NEVER = () => new Promise(() => {});
export const navSignal = () => NAV_AC.signal;
export function resetNav() { NAV_AC.abort(); NAV_AC = new AbortController(); }

/* Servis/usta ro'yxatlari mijozga qarab beriladi (viewer_id) */
const withViewer = p => S.uid && /^\/api\/(services|masters)([/?]|$)/.test(p)
  ? p + (p.includes('?') ? '&' : '?') + 'viewer_id=' + encodeURIComponent(S.uid) : p;

const headers = () => {
  const h = { 'Content-Type': 'application/json' };
  if (S.token) h.Authorization = 'Bearer ' + S.token;
  return h;
};

/**
 * api('/api/x')                     — GET (sahifa almashsa bekor bo'ladi)
 * api('/api/x', {m:'POST', b:{..}}) — boshqa metodlar
 * api('/api/x', {keep:true})        — GET, lekin sahifa almashsa ham bekor bo'lmaydi
 * Natija: {ok, status, d, msg}
 */
export async function api(path, o = {}) {
  const m = o.m || 'GET';
  path = withViewer(path);
  const sig = (m === 'GET' && !o.keep) ? NAV_AC.signal : undefined;
  try {
    const r = await fetch(API + path, {
      method: m, headers: headers(),
      body: o.b ? JSON.stringify(o.b) : undefined, signal: sig,
    });
    const d = await r.json().catch(() => null);
    if (sig && sig.aborted) return NEVER();
    const detail = d && d.detail;
    const msg = typeof detail === 'string' ? detail : (Array.isArray(detail) ? 'Ma\'lumotlar noto\'g\'ri' : null);
    return { ok: r.ok, status: r.status, d, msg };
  } catch (e) {
    if (sig && sig.aborted) return NEVER();
    return { ok: false, status: 0, d: null, msg: "Server bilan aloqa yo'q" };
  }
}

/* Rasm endpointlari: ba'zilari JSON {image_url}, ba'zilari rasmning o'zini qaytaradi */
const IMG = new Map();
export function imageUrl(path) {
  if (!path) return Promise.resolve('');
  if (/^data:/.test(path)) return Promise.resolve(path);
  const url = /^https?:/.test(path) ? path : API + path;
  if (IMG.has(url)) return IMG.get(url);
  const p = fetch(url).then(async r => {
    if (!r.ok) return '';
    const ct = r.headers.get('content-type') || '';
    if (ct.includes('json')) { const d = await r.json().catch(() => null); return (d && d.image_url) || ''; }
    return url;
  }).catch(() => '');
  IMG.set(url, p);
  return p;
}

/* [data-img="/api/..."] elementlarga rasmni fon sifatida qo'yadi (lazy) */
export function paintImages(root = document) {
  root.querySelectorAll('[data-img]').forEach(async el => {
    const src = await imageUrl(el.dataset.img);
    el.removeAttribute('data-img');
    if (!src) return;
    el.style.backgroundImage = `url("${src}")`;
    el.classList.add('img');
    el.innerHTML = '';
  });
}

export { API };
