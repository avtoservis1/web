/* Sahifa tepasidagi "Mobil ilovani yuklab oling" lentasi (App Store / Google Play).
   Yopilsa 7 kun ko'rinmaydi. Telefonda ikkala do'kon ikonkasi ixcham ko'rinadi. */
import { $ } from '../core/dom.js';
import { I } from '../core/icons.js';
import { APP_STORE_URL, PLAY_STORE_URL } from '../config.js';

const KEY = 'appbar_closed';
const WEEK = 7 * 864e5;

/* App Store ikonkasi: ko'k kvadrat ichida oq "A" */
const APPSTORE = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="asg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1ec8ff"/><stop offset="1" stop-color="#1a6dff"/></linearGradient></defs><rect width="24" height="24" rx="5.5" fill="url(#asg)"/><g stroke="#fff" stroke-width="1.7" stroke-linecap="round" fill="none"><path d="M13.6 5.4 7.4 16.2"/><path d="M10.4 5.4l6.2 10.8"/><path d="M5.6 14h8.6"/><path d="M16.2 14h2.2"/><path d="M6.6 18.3l-.7 1.2"/></g></svg>';
const PLAY = '<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path fill="#34d399" d="M3.6 2.3 13.5 12l-9.9 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1z"/><path fill="#60a5fa" d="m16.8 8.7-3.3 3.3-9.9-9.7c.2-.1.5-.1.8 0z"/><path fill="#f87171" d="m16.8 15.3-12.4 7c-.3.1-.6.1-.8 0l9.9-9.7z"/><path fill="#fbbf24" d="m20.4 10.6-3.6-1.9-3.3 3.3 3.3 3.3 3.6-2c1-.5 1-1.9 0-2.7z"/></svg>';

const badge = (href, icon, small, big) =>
  `<a class="store" href="${href}" target="_blank" rel="noopener">${icon}<span><small>${small}</small><b>${big}</b></span></a>`;

export function initAppBar() {
  const bar = $('#appBar');
  if (!bar) return;
  const closed = +localStorage.getItem(KEY) || 0;
  if (Date.now() - closed < WEEK) return;

  const ua = navigator.userAgent;
  const android = /Android/i.test(ua);

  bar.innerHTML = `
    <div class="ab-ic">${I('phoneDev', 22)}</div>
    <div class="ab-t"><b><span class="ab-long">GoFix ilovasini yuklab oling</span><span class="ab-short">GoFix ilovasi</span></b><small><span class="ab-long">Buyurtmalar, chat va bildirishnomalar — telefoningizda</span><span class="ab-short">Tezroq va qulayroq</span></small></div>
    <div class="ab-stores">
      ${badge(APP_STORE_URL, APPSTORE, 'Yuklab oling', 'App Store')}
      ${badge(PLAY_STORE_URL, PLAY, 'Mavjud', 'Google Play')}
    </div>
    <button class="ab-x" aria-label="Yopish">${I('x', 16)}</button>`;
  /* telefonda qurilmaga mos do'kon birinchi turadi */
  if (android) bar.querySelector('.ab-stores').prepend(bar.querySelectorAll('.store')[1]);
  bar.hidden = false;
  bar.querySelector('.ab-x').onclick = () => { localStorage.setItem(KEY, String(Date.now())); bar.hidden = true; };
}
