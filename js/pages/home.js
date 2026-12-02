/* BOSH SAHIFA — mehmon ham ko'radi; har qanday bo'lim bosilsa ro'yxatdan o'tish oynasi ochiladi */
import { $, $$, render } from '../core/dom.js';
import { I, ROBOT } from '../core/icons.js';
import { S } from '../core/state.js';
import { api, paintImages } from '../core/api.js';
import { enter } from '../core/router.js';
import { money } from '../core/format.js';
import { getLocation } from '../core/geo.js';
import { loadCats, loadPricing, loadProfs, cntOf, profRank } from '../core/data.js';
import { empty } from '../core/ui.js';
import { NON_TYPE_CATS, PREMIUM_BANNER } from '../config.js';
import { heroHTML, mountHero } from '../components/hero.js';
import { ticker } from '../components/ticker.js';
import { masterRow, profCard, typeCard, linkRow } from '../components/rows.js';
import { reviewBoxHTML, renderReviews } from '../components/reviews.js';
import { paintHearts } from '../components/favorites.js';
import { nearbyMapPage } from './nearby.js';
import { mastersPage, masterBook, professionMastersPage } from './masters.js';
import { locationChoice } from './services.js';
import { callOutList } from './callout.js';
import { locationsPage } from './locations.js';
import { premiumPage } from './premium.js';
import { carsPage } from './cars.js';
import { autopartsPage } from './autoparts.js';
import { tuningPage } from './tuning.js';

export async function home() {
  enter('home', home, 'home');
  await Promise.all([loadCats(), loadPricing(), getLocation(), loadProfs()]);

  const evac = S.cats.find(c => c.id === 'evacuator');
  const first = S.name && !/^\+/.test(S.name) ? S.name.split(' ')[0] : '';

  render(`<div class="col">
    ${S.token ? `<div class="hello"><div><small>Xush kelibsiz${first ? ',' : ''}</small><b>${first || 'GoFix'} 👋</b></div></div>` : ''}
    ${heroHTML()}
    <div class="grid4">
      <div class="feat f1" id="w-near"><span class="fi">${I('nav', 24)}</span><b>Yaqin atrofdagi servislar</b><small>Xaritada eng yaqin servisni toping</small><span class="go">${I('arrow', 16)}</span></div>
      <div class="feat f3" id="w-masters"><span class="fi">${I('users', 24)}</span><b>Ustalar</b><small>Kasbi va reytingi bo'yicha tanlang</small><span class="go">${I('arrow', 16)}</span></div>
      <div class="feat f5" id="w-parts"><span class="fi">${I('box', 24)}</span><b>Avtozapchastlar</b><small>Ehtiyot qismlar va do'konlar</small><span class="go">${I('arrow', 16)}</span></div>
      <div class="feat f4" id="w-tuning"><span class="fi">${I('gauge', 24)}</span><b>Tuning</b><small>Kuchaytirish va chiroyli qilish</small><span class="go">${I('arrow', 16)}</span></div>
    </div>
    <section class="card" id="profCard"><h2 class="sec">Usta kategoriyasi<a data-p="profs">Barchasi ${I('chev', 13)}</a></h2>
      <div class="tick" id="profRow"><div class="tick-track"></div></div></section>
    <section class="card" id="svcCard"><h2 class="sec">Xizmat turlari<a data-p="types">Barchasi ${I('chev', 13)}</a></h2>
      <div class="tick" id="svcRow"><div class="tick-track"></div></div></section>
    <div class="premban" id="premBan"><img src="${PREMIUM_BANNER}" alt="Premium xizmat" onerror="this.parentElement.classList.add('nofile')"><span class="promo-fb">${I('crown', 16)} Premium xizmat</span><button type="button" class="promo-btn">Batafsil ${I('arrow', 16)}</button></div>
    <section class="card"><h2 class="sec">Qo'shimcha xizmatlar</h2><div class="list">
      ${evac ? `<div class="item" id="x-evac"><div class="ic c2 sq">${I('truck', 20)}</div><div class="item-b"><b>${evac.name}</b>${S.pricing?.evacuator_price ? `<small class="price">${money(S.pricing.evacuator_price)}</small>` : ''}</div><span class="chev">${I('chev', 18)}</span></div>` : ''}
      ${linkRow('wash', 'Avto yuvish manzillari', 'id="x-wash"', 'Xaritada')}
      ${linkRow('fuel', "Yoqilg'i quyish manzillari", 'id="x-gas"', 'Xaritada')}
      ${linkRow('car', 'Mening mashinalarim', 'id="x-cars"', "Mashina qo'shish va boshqarish", 'c4')}
    </div></section>
  </div>
  <div class="col">
    <div class="card aihero"><div class="aih-top">${ROBOT}<div><b>AI yordamchi</b><p>Muammoni yozing, ovoz yoki rasm yuboring — sababini va yechimini aytib beramiz.</p></div></div>
      <button class="aih-btn" data-p="ai">${I('spark', 17)}<span>AI yordamchiga yozish</span>${I('chev', 16)}</button></div>
    <div class="card"><h2 class="sec">Tezkor chaqiruv</h2>
      <div class="act">
        <button id="q-evac"><span class="ai a">${I('truck', 22)}</span>Evakuator</button>
        <button id="q-fuel"><span class="ai g">${I('fuel', 22)}</span>Benzin</button>
        <button id="q-electric"><span class="ai v">${I('zap', 22)}</span>Elektrik</button>
        <button id="q-carwash"><span class="ai o">${I('wash', 22)}</span>Avto yuvish</button>
      </div></div>
    <section class="card" id="nearCard"><h2 class="sec">Yaqin atrofdagi ustalar</h2><div class="skl"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div></section>
    <div class="card faqcard" data-p="faq"><span class="faqic">${I('help', 22)}</span><div><b>Ko'p beriladigan savollar</b><small>Javoblar va AI yordam</small></div><span class="chev">${I('chev', 18)}</span></div>
    <section class="card rvbox rvhome">${reviewBoxHTML()}</section>
  </div>`);
  renderReviews();
  mountHero();

  $('#w-near').onclick = () => nearbyMapPage();
  $('#w-masters').onclick = () => mastersPage();
  $('#w-parts').onclick = () => autopartsPage();
  $('#w-tuning').onclick = () => tuningPage();
  $('#premBan').onclick = () => premiumPage();
  $('#x-evac') && ($('#x-evac').onclick = () => locationChoice('evacuator', evac.name));
  $('#x-wash').onclick = () => locationsPage('carwash', 'Avto yuvish manzillari');
  $('#x-gas').onclick = () => locationsPage('gasstation', "Yoqilg'i quyish manzillari");
  $('#x-cars').onclick = () => carsPage();
  $('#q-evac').onclick = () => callOutList('evacuator');
  $('#q-fuel').onclick = () => locationChoice('fuel', 'Benzin chaqirish');
  $('#q-electric').onclick = () => locationChoice('electric', 'Elektr chaqirish');
  $('#q-carwash').onclick = () => locationChoice('carwash', 'Avto yuvishni chaqirish');

  drawProfs();
  drawTypes();
  drawNear();
}

function drawProfs() {
  const box = $('#profRow'); if (!box) return;
  const top = [...(S.profs || [])].sort((a, b) => (cntOf(b) - cntOf(a)) || profRank(a, b)).slice(0, 15);
  if (!top.length) { $('#profCard').hidden = true; return; }
  ticker(box, top, profCard, paintImages);
  box.onclick = e => {
    const c = e.target.closest('[data-prof]'); if (!c) return;
    const p = (S.profs || []).find(x => x.id === +c.dataset.prof);
    if (p) professionMastersPage(p);
  };
}

function drawTypes() {
  const box = $('#svcRow'); if (!box) return;
  const items = S.cats.filter(c => !NON_TYPE_CATS.includes(c.id));
  if (!items.length) { $('#svcCard').hidden = true; return; }
  const top = items.map((c, i) => [c, i]).sort((a, b) => (cntOf(b[0]) - cntOf(a[0])) || (a[1] - b[1])).map(x => x[0]).slice(0, 15);
  ticker(box, top, typeCard, paintImages);
  box.onclick = e => { const c = e.target.closest('[data-type]'); if (c) locationChoice(c.dataset.type, c.dataset.name); };
}

async function drawNear() {
  const r = await api(`/api/masters?lat=${S.lat}&lng=${S.lng}`);
  const list = [...(r.ok ? r.d : [])].sort((a, b) => ((a.distance ?? 1e9) - (b.distance ?? 1e9)) || ((b.rating || 0) - (a.rating || 0))).slice(0, 5);
  const card = $('#nearCard'); if (!card) return;
  card.innerHTML = `<h2 class="sec">Yaqin atrofdagi ustalar<a id="nearAll">Xaritada ${I('chev', 13)}</a></h2>` +
    (list.length ? `<div class="list" id="nearList">${list.map((m, i) => masterRow(m, i)).join('')}</div>` : empty('Yaqin atrofda usta topilmadi', 'users'));
  $('#nearAll').onclick = () => nearbyMapPage();
  $$('#nearList [data-master]').forEach(el => el.onclick = () => masterBook(list[+el.dataset.master]));
  paintHearts(card);
}
