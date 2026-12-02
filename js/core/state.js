/* Ilovaning umumiy holati (bitta joyda) */
import { DEFAULT_LOC } from '../config.js';

const ls = k => localStorage.getItem(k);

export const S = {
  /* sessiya */
  token: ls('token'),
  uid: ls('user_id'),
  name: ls('user_name'),
  phone: ls('phone'),
  role: ls('role'),
  /* joylashuv */
  lat: DEFAULT_LOC.lat,
  lng: DEFAULT_LOC.lng,
  locOK: false,
  /* keshlangan ma'lumotnomalar */
  cats: [],
  profs: null,
  pricing: null,
  /* UI */
  page: 'home',
  unread: 0,
  carType: 'Sedan',
};

export const isAuthed = () => !!S.token;

const KEYS = ['token', 'user_id', 'role', 'user_name', 'phone'];

export function persistSession() {
  const v = { token: S.token, user_id: S.uid, role: S.role, user_name: S.name, phone: S.phone };
  KEYS.forEach(k => v[k] != null ? localStorage.setItem(k, v[k]) : localStorage.removeItem(k));
}

export function clearSession() {
  KEYS.forEach(k => localStorage.removeItem(k));
  Object.assign(S, { token: null, uid: null, name: null, role: null, phone: null, unread: 0 });
}
