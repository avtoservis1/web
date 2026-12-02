/* Sessiya: saqlash, chiqish, server bilan tekshirish */
import { S, persistSession, clearSession } from '../core/state.js';
import { api } from '../core/api.js';
import { startActivity, endActivity } from '../core/activity.js';

/* Sayt — mijozlar uchun: usta yoki admin raqami bilan kirib bo'lmaydi */
export const NOT_CLIENT_MSG = "Bu raqam usta akkauntiga tegishli. Usta bo'lsangiz — GoFix ustalar ilovasidan foydalaning. Mijoz sifatida buyurtma berish uchun boshqa raqam bilan ro'yxatdan o'ting.";

const listeners = [];
export const onAuthChange = fn => listeners.push(fn);
const emit = () => listeners.forEach(f => f(!!S.token));

/** true — saqlandi; false — mijoz akkaunti emas */
export function saveAuth(d, phone) {
  if ((d.role || 'user') !== 'user') return false;
  S.token = d.token;
  S.uid = String(d.user_id);
  S.role = d.role || 'user';
  S.name = d.name || phone;
  S.phone = phone;
  persistSession();
  startActivity();
  emit();
  return true;
}

export function logout() {
  endActivity();
  clearSession();
  emit();
}

/* Avval usta/admin raqami bilan kirib qolgan bo'lsa — chiqariladi */
export function sanitizeStoredSession() {
  if (S.token && S.role && S.role !== 'user') clearSession();
}

/* Saqlangan sessiya serverdagi akkauntga mosmi (user_id, telefon, rol) */
export async function checkSession() {
  if (!S.token || !S.uid) return true;
  const d = s => String(s || '').replace(/\D/g, '').slice(-9);
  const r = await api(`/api/users/${encodeURIComponent(S.uid)}/session`, { keep: true });
  if (r.status !== 200 && r.status !== 404) return true;   // tarmoq xatosi — tegmaymiz
  const u = r.status === 200 ? r.d : null;
  if (!u || u.role !== 'user' || u.is_active === false || (S.phone && d(u.phone) !== d(S.phone))) {
    logout();
    return false;
  }
  if (u.name && u.name !== S.name) { S.name = u.name; persistSession(); emit(); }
  return true;
}
