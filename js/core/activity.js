/* Faollik statistikasi (admin paneli uchun): sessiya, heartbeat, ekran ko'rishlari.
   Faqat tizimga kirgan foydalanuvchi uchun ishlaydi; xatolar jim o'tkaziladi. */
import { api } from './api.js';
import { S } from './state.js';
import { APP_VERSION } from '../config.js';

let sid = null, hb = null, queue = [], flushT = null;

export async function startActivity() {
  if (!S.token || sid) return;
  const r = await api('/api/activity/sessions', { m: 'POST', b: { app: 'user', platform: 'web', role: 'user', app_version: APP_VERSION } });
  if (!r.ok || !r.d) return;
  sid = r.d.session_id ?? r.d.id ?? null;
  if (!sid) return;
  clearInterval(hb);
  hb = setInterval(() => { if (!document.hidden) api(`/api/activity/sessions/${sid}/heartbeat`, { m: 'POST' }); }, 60000);
  flush();
}

export function trackScreen(screen, ref) {
  if (!S.token) return;
  queue.push({ screen: String(screen).slice(0, 64), ref_id: ref != null ? String(ref).slice(0, 64) : null, at: new Date().toISOString() });
  clearTimeout(flushT);
  flushT = setTimeout(flush, 4000);
}

function flush() {
  if (!sid || !queue.length) return;
  const events = queue.splice(0, 50);
  api(`/api/activity/sessions/${sid}/events`, { m: 'POST', b: { events } });
}

export function endActivity() {
  if (!sid) return;
  flush();
  api(`/api/activity/sessions/${sid}/end`, { m: 'POST' });
  clearInterval(hb); hb = null; sid = null; queue = [];
}

/* Sahifa yashirilganda yuborib qo'yamiz, qaytganda sessiya davom etadi */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
  else if (S.token && !sid) startActivity();
});
