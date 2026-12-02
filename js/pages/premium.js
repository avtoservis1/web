/* PREMIUM SERVIS — "eshikdan eshikkacha" xizmat */
import { render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { enter } from '../core/router.js';
import { pageHead } from '../core/ui.js';
import { prettyPhone } from '../core/format.js';
import { PREMIUM_PHONE } from '../config.js';
import { need } from '../auth/authModal.js';

export function premiumPage() {
  if (!need(premiumPage, "Premium servisdan foydalanish uchun ro'yxatdan o'ting")) return;
  enter('premium', premiumPage, 'home');
  const step = (n, ic, t, d) => `<li><span class="pstep-ic">${I(ic, 18)}</span><div><b>${n}. ${t}</b><p>${d}</p></div></li>`;
  render(`<div class="col full narrow">
    ${pageHead('Premium servis')}
    <div class="card prem-hero"><span class="big-ic grad">${I('crown', 34)}</span><h2>Premium servis nima?</h2><p>Mashinangizni olib ketamiz, ta'mirlatamiz va joyiga qaytaramiz — siz vaqtingizni tejaysiz.</p></div>
    <div class="card"><ol class="psteps">
      ${step(1, 'car', 'Mashinani olib ketamiz', "Ko'rsatgan manzilingizga borib, mashinangizni o'z vaqtida olib ketamiz.")}
      ${step(2, 'wrench', "Servisda ta'mirlatamiz", "Eng mos avtoservisda kerakli ishlarni bajartiramiz.")}
      ${step(3, 'home', 'Joyiga qaytaramiz', "Ta'mirdan so'ng mashinani yana siz ko'rsatgan manzilga olib kelamiz.")}
    </ol></div>
    <div class="card center-box">
      <h2 class="sec center">Premium operator</h2>
      <p class="muted sm">Buyurtma, olib ketish vaqti va servisni kelishish uchun qo'ng'iroq qiling</p>
      <div class="bigphone">${prettyPhone(PREMIUM_PHONE)}</div>
      <a class="btn w lg" href="tel:${PREMIUM_PHONE}">${I('phone', 16)} Qo'ng'iroq qilish</a>
    </div></div>`);
}

