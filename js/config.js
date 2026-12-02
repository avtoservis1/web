/* Loyiha sozlamalari — barcha "sehrli" qiymatlar shu yerda */
export const API = 'https://1-production-9aab.up.railway.app';

export const SUPPORT_PHONE = '+998 77 090 73 94';
export const PREMIUM_PHONE = '+998770907394';

/* Toshkent markazi — GPS bo'lmasa shu nuqta ishlatiladi */
export const DEFAULT_LOC = { lat: 41.3111, lng: 69.2797 };

/* Mehmon ham ko'ra oladigan sahifalar. Qolganlari — ro'yxatdan o'tish oynasini ochadi */
export const PUBLIC_PAGES = new Set(['home', 'faq', 'search']);

/* Backenddan banner kelmasa — mahalliy bannerlar */
export const LOCAL_BANNERS = ['banner.png', 'banner3.png', 'banner4.png', 'banner5.png', 'banner6.png']
  .map(f => `assets/img/${f}`);
export const PREMIUM_BANNER = 'assets/img/banner2.png';

/* Test (App Store reviewer) akkaunti */
export const TEST_PHONE = '+998889791007';
export const TEST_PASS = 'asliddin';

/* Ijrochi mijoz oldiga o'zi boradigan (chaqiruv) turlar */
export const MOBILE_TYPES = ['evacuator', 'fuel', 'electric', 'carwash'];
export const NON_TYPE_CATS = [...MOBILE_TYPES, 'auto_service'];
export const CALLOUT_TITLE = {
  evacuator: 'Evakuator chaqirish',
  fuel: 'Benzin chaqirish',
  electric: 'Elektr chaqirish',
  carwash: 'Avto yuvishni chaqirish',
};

export const APP_VERSION = 'web-2.0';

/* Mobil ilovalar havolalari (GoFix uz — mijozlar ilovasi) */
export const APP_STORE_URL = 'https://apps.apple.com/us/app/gofix-uz/id6808155958';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=uz.avtoservis1.gofix.client';
