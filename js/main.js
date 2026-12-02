/* =====================================================================
   GoFix VEB — kirish nuqtasi
   Ilova qobig'i (menyu, yuqori panel, pastki tablar), sahifalarni ro'yxatga
   olish va ishga tushirish.
   ===================================================================== */
import { $, esc } from './core/dom.js';
import { I } from './core/icons.js';
import { S } from './core/state.js';
import { initOverlays, syncLock } from './core/ui.js';
import { registerPages, initRouter, onNavigate, go, refresh, startPage } from './core/router.js';
import { getLocation } from './core/geo.js';
import { startActivity, trackScreen } from './core/activity.js';
import { SUPPORT_PHONE, PUBLIC_PAGES } from './config.js';

import { initAuthModal, openAuth } from './auth/authModal.js';
import { onAuthChange, sanitizeStoredSession, checkSession } from './auth/session.js';
import { initFavorites, resetFavs } from './components/favorites.js';
import { initReviews } from './components/reviews.js';
import { setBannerLinkHandler } from './components/hero.js';
import { initAppBar } from './components/appbar.js';

import { home } from './pages/home.js';
import { typesPage } from './pages/services.js';
import { mastersPage, professionsPage } from './pages/masters.js';
import { ordersPage } from './pages/orders.js';
import { carsPage } from './pages/cars.js';
import { notifsPage, refreshUnread, onUnread } from './pages/notifications.js';
import { profilePage } from './pages/profile.js';
import { favoritesPage } from './pages/favorites.js';
import { autopartsPage, productSheet, partsMapPage } from './pages/autoparts.js';
import { tuningPage } from './pages/tuning.js';
import { premiumPage } from './pages/premium.js';
import { faqPage } from './pages/faq.js';
import { aiPage, resetAI } from './pages/ai.js';
import { initSearch } from './pages/search.js';

/* ---------- bo'limlar ---------- */
registerPages({
  home, types: typesPage, masters: () => mastersPage(), profs: professionsPage,
  orders: ordersPage, history: () => ordersPage('history'), cars: carsPage, notifs: notifsPage,
  profile: profilePage, favorites: favoritesPage, parts: () => autopartsPage(), tuning: () => tuningPage(),
  premium: premiumPage, faq: faqPage, ai: aiPage,
});

const NAV = [
  ['Asosiy', [['home', 'home', 'Bosh sahifa'], ['types', 'grid', 'Xizmatlar'], ['masters', 'users', 'Ustalar'], ['parts', 'box', 'Avtozapchastlar'], ['tuning', 'gauge', 'Tuning']]],
  ['Shaxsiy', [['orders', 'file', 'Buyurtmalarim'], ['favorites', 'heart', 'Sevimlilar'], ['cars', 'car', 'Mashinalarim'], ['notifs', 'bell', 'Xabarlar']]],
  ['Yordam', [['ai', 'spark', 'AI yordamchi'], ['faq', 'help', 'Savol-javoblar']]],
];
const TABS = [['home', 'home', 'Asosiy'], ['types', 'grid', 'Xizmatlar'], ['orders', 'file', 'Buyurtmalar'], ['favorites', 'heart', 'Sevimlilar'], ['profile', 'user', 'Profil']];

function drawShell() {
  const guest = !S.token;
  const lock = p => guest && !PUBLIC_PAGES.has(p) ? `<span class="lock">${I('lock', 13)}</span>` : '';
  $('#nav').innerHTML = NAV.map(([t, items]) => `<div class="navgrp"><small>${t}</small>${items.map(([p, ic, l]) =>
    `<a data-p="${p}" class="${S.page === p ? 'on' : ''}" href="#${p}">${I(ic, 19)}<span>${l}</span>${p === 'notifs' && S.unread ? `<span class="bdg">${S.unread}</span>` : lock(p)}</a>`).join('')}</div>`).join('');
  $('#tabbar').innerHTML = TABS.map(([p, ic, l]) => `<a data-p="${p}" class="${S.page === p ? 'on' : ''}" href="#${p}">${I(ic, 22)}<span>${l}</span></a>`).join('');
  $('#bellN').hidden = !S.unread; $('#bellN').textContent = S.unread > 99 ? '99+' : S.unread;
  $('#bell').hidden = guest;
  $('#userBox').innerHTML = guest
    ? `<button class="btn sm o" id="tLogin">${I('login', 16)}<span>Kirish</span></button><button class="btn sm hide-sm" id="tReg">${I('plus', 16)}<span>Ro'yxatdan o'tish</span></button>`
    : `<button class="user" data-p="profile" aria-label="Profil"><span class="ava">${esc((S.name || '?')[0].toUpperCase())}</span><span class="uname">${esc((S.name || '').split(' ')[0])}</span></button>`;
  if (guest) {
    $('#tLogin').onclick = () => openAuth({ mode: 'login' });
    $('#tReg').onclick = () => openAuth({ mode: 'register' });
  }
  $('#guestCta').hidden = !guest;
}

function initShell() {
  $('#city').innerHTML = `${I('pin', 17)}<span>Toshkent</span>`;
  $('#sIc').innerHTML = I('search', 17);
  $('#bell').innerHTML = `${I('bell', 20)}<i id="bellN" hidden></i>`;
  $('#burger').innerHTML = I('menu', 22);
  $('#sideClose').innerHTML = I('x', 20);
  $('#sidefoot').innerHTML = `<a class="sup" href="tel:${SUPPORT_PHONE.replace(/\s/g, '')}"><span class="sup-ic">${I('headset', 22)}</span><div><small>Qo'llab-quvvatlash 24/7</small><b>${SUPPORT_PHONE}</b></div></a>`;
  $('#sidePrem').innerHTML = `<span class="prem-ic">${I('crown', 20)}</span><b>Premium servis</b><p>Mashinangizni olib ketamiz, ta'mirlatamiz va qaytaramiz.</p><button type="button" id="premGo">Batafsil</button>`;
  $('#premGo').onclick = () => premiumPage();
  $('#guestCta').innerHTML = `<span class="gc-ic">${I('user', 18)}</span><span class="gc-t"><b>Ro'yxatdan o'ting</b><small>Barcha xizmatlar va buyurtmalar ochiladi</small></span><button class="btn sm" id="gcGo">Boshlash</button>`;
  $('#gcGo').onclick = () => openAuth({ mode: 'register' });

  /* menyu (telefonda) */
  const closeMenu = () => { document.body.classList.remove('menu'); syncLock(); };
  $('#burger').onclick = e => { e.stopPropagation(); document.body.classList.add('menu'); syncLock(); };
  $('#sideClose').onclick = closeMenu;
  $('#scrim').onclick = closeMenu;
  $('#bell').onclick = () => go('notifs');
  $('.logo-m').onclick = () => go('home');
  $('#side .logo').onclick = () => go('home');
}

/* Banner bosilganda — admin belgilagan havola bo'yicha */
setBannerLinkHandler(b => {
  const v = b.link_value;
  switch (b.link_type) {
    case 'product': return v && productSheet(+v);
    case 'seller': return v && autopartsPage({ seller_id: +v });
    case 'tuning': return tuningPage();
    case 'autoparts': return autopartsPage();
    case 'autoparts_map': return partsMapPage();
    case 'autoparts_tuning': return autopartsPage({ category: 'tuning', title: 'Tuning ehtiyot qismlari' });
    case 'autoparts_by_car': return autopartsPage({ category: 'parts' });
    case 'brand': return v && autopartsPage({ brand_id: +v });
    case 'screen': return v && go(String(v).replace(/^\//, ''));
    case 'url': if (v && /^https?:\/\//i.test(v)) window.open(v, '_blank', 'noopener'); return;
    default: return;
  }
});

/* ---------- hodisalar ---------- */
onNavigate(key => {
  drawShell();
  if (!key.startsWith('search') && $('#q')) $('#q').value = '';
  trackScreen(key.split(':')[0], key.split(':')[1]);
});
onUnread(drawShell);
onAuthChange(authed => {
  resetFavs();
  if (!authed) resetAI();
  drawShell();
  refreshUnread();
});
window.addEventListener('gofix:authed', () => refresh());
window.addEventListener('gofix:profile', drawShell);

/* ---------- ishga tushirish ---------- */
sanitizeStoredSession();
initShell();
initAppBar();
initOverlays();
initAuthModal();
initFavorites();
initRouter();
initSearch();
initReviews();
drawShell();
getLocation();
if (S.token) {
  checkSession().then(ok => {
    if (ok) { startActivity(); refreshUnread(); }
    else go('home');
  });
}
setInterval(() => { if (S.token && !document.hidden) refreshUnread(); }, 60000);

/* Mehmon yopiq bo'limga havola bilan kirsa — bosh sahifa ochiladi */
const first = startPage();
go(S.token || PUBLIC_PAGES.has(first) ? first : 'home');
