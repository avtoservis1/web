/* Joylashuv (GPS) va ish vaqti tekshiruvi */
import { S } from './state.js';
import { navSignal, NEVER } from './api.js';
import { ask } from './ui.js';

/* Joylashuv bir marta aniqlangach eslab qolinadi: sahifalar uni kutmaydi, 2 daqiqadan
   eskirsa fonda yangilanadi. Bir vaqtdagi so'rovlar bitta GPS so'roviga birlashadi va
   ruxsat oynasi javobsiz qolsa ham 8 soniyadan keyin albatta tugaydi. */
let LOC_P = null, LOC_T = 0, LOC_TRIED = false;
function locNow() {
  if (LOC_P) return LOC_P;
  LOC_P = new Promise(res => {
    if (!navigator.geolocation) return res(null);
    let done = false;
    const fin = v => { if (done) return; done = true; LOC_P = null; LOC_TRIED = true; res(v); };
    setTimeout(() => fin(null), 8000);
    navigator.geolocation.getCurrentPosition(p => {
      S.lat = p.coords.latitude; S.lng = p.coords.longitude; S.locOK = true; LOC_T = Date.now();
      fin({ lat: S.lat, lng: S.lng });
    }, () => fin(null), { timeout: 8000, maximumAge: 60000 });
  });
  return LOC_P;
}

function getLocation0(fresh) {
  if (S.locOK && !fresh) {
    if (Date.now() - LOC_T > 120000) locNow();
    return Promise.resolve({ lat: S.lat, lng: S.lng });
  }
  /* GPS bir marta ishlamagan bo'lsa — sahifa kutmaydi (Toshkent markazi), fonda qayta uriniladi */
  if (!fresh && LOC_TRIED) { locNow(); return Promise.resolve({ lat: S.lat, lng: S.lng }); }
  /* Birinchi marta ko'pi bilan 2.5 soniya kutiladi, GPS esa fonda davom etadi */
  const p = fresh ? locNow() : Promise.race([locNow(), new Promise(r => setTimeout(() => { LOC_TRIED = true; r(null); }, 2500))]);
  return p.then(v => v || (S.locOK || !fresh ? { lat: S.lat, lng: S.lng } : null));
}

export function getLocation(fresh) {
  const sig = navSignal();
  return getLocation0(fresh).then(v => sig.aborted ? NEVER() : v);
}

export async function requireLocation() {
  let loc = await getLocation0(true);
  if (loc) return loc;
  const ok = await ask('Joylashuv kerak', "Chaqiruv yoki buyurtma uchun joylashuvingiz (GPS) kerak. Brauzerda joylashuvga ruxsat bering va qayta urinib ko'ring.", { ok: 'Qayta urinish' });
  if (!ok) return null;
  return getLocation0(true);
}

/* ---------- ish vaqti ---------- */
const WD = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
export function isOpenNow(s) {
  const pt = s.provider_type || 'auto_service';
  if (pt !== 'auto_service') return true;
  const now = new Date();
  const off = s.day_off;
  if (off && off !== "Dam olish kuni yo'q" && WD[now.getDay() === 0 ? 6 : now.getDay() - 1] === off) return false;
  const wh = s.working_hours;
  if (!wh || !wh.includes('-')) return true;
  const p = wh.split('-');
  if (p.length !== 2) return true;
  const pa = p[0].trim().split(':'), pb = p[1].trim().split(':');
  if (pa.length !== 2 || pb.length !== 2) return true;
  const f = [+pa[0], +pa[1]], t = [+pb[0], +pb[1]];
  if (isNaN(f[0]) || isNaN(t[0])) return true;
  const nm = now.getHours() * 60 + now.getMinutes(), fm = f[0] * 60 + f[1], tm = t[0] * 60 + t[1];
  return fm <= tm ? (nm >= fm && nm < tm) : (nm >= fm || nm < tm);
}

/* Servis yopiq: hozir borib bo'lmaydi, lekin ish vaqtiga bron qilish mumkin. true = bron qilishni tanladi */
export const closedWarn = name => ask(
  'Servis hozir yopiq',
  `${name || 'Bu servis'} hozir ishlamayapti — ish vaqti tugagan yoki bugun dam olish kuni.<br><br>Ish vaqtiga bron qilishingiz mumkin.`,
  { ok: 'Bron qilish' });
