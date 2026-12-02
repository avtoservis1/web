/* PROFIL: tahrirlash, parol, akkauntni o'chirish, chiqish */
import { $, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S, persistSession } from '../core/state.js';
import { api } from '../core/api.js';
import { enter, go } from '../core/router.js';
import { prettyPhone } from '../core/format.js';
import { toast, modal, closeModal, ask, pageHead } from '../core/ui.js';
import { SUPPORT_PHONE } from '../config.js';
import { need } from '../auth/authModal.js';
import { logout } from '../auth/session.js';
import { linkRow } from '../components/rows.js';

export async function profilePage() {
  if (!need(profilePage, 'Profilga kirish uchun tizimga kiring')) return;
  enter('profile', profilePage, 'profile');
  render(`<div class="col full narrow">
    ${pageHead('Profil', { back: 'home' })}
    <div class="card profile-hero">
      <div class="ava xl">${esc((S.name || '?')[0].toUpperCase())}</div>
      <div><h2>${esc(S.name || 'Foydalanuvchi')}</h2><p class="muted">${esc(prettyPhone(S.phone))}</p></div>
      <button class="iconbtn" id="pEdit2" aria-label="Tahrirlash">${I('settings', 18)}</button>
    </div>
    <div class="card"><div class="list">
      ${linkRow('file', 'Buyurtmalarim', 'data-p="orders"')}
      ${linkRow('heart', 'Sevimlilar', 'data-p="favorites"', '', 'c3')}
      ${linkRow('car', 'Mashinalarim', 'data-p="cars"', '', 'c4')}
      ${linkRow('bell', 'Bildirishnomalar', 'data-p="notifs"', '', 'c5')}
    </div></div>
    <div class="card"><div class="list">
      ${linkRow('user', 'Profilni tahrirlash', 'id="pEdit"')}
      ${linkRow('lock', "Parolni o'zgartirish", 'id="pPass"')}
      ${linkRow('help', "Ko'p beriladigan savollar", 'data-p="faq"')}
      <a class="item" href="tel:${SUPPORT_PHONE.replace(/\s/g, '')}"><div class="ic c2 sq">${I('headset', 20)}</div><div class="item-b"><b>Qo'llab-quvvatlash</b><small>${SUPPORT_PHONE} · 24/7</small></div><span class="chev">${I('chev', 18)}</span></a>
    </div></div>
    <button class="btn w o dng-o" id="lo">${I('logout', 16)} Chiqish</button>
    <p class="center"><a class="link muted sm" id="del">Akkauntni o'chirish</a></p>
  </div>`);
  $('#lo').onclick = async () => { if (await ask('Chiqasizmi?', 'Akkauntdan chiqasiz. Keyin istalgan vaqtda qayta kirishingiz mumkin.', { ok: 'Chiqish' })) { logout(); toast('Akkauntdan chiqdingiz'); go('home'); } };
  const edit = () => {
    modal(`<h3>Profilni tahrirlash</h3><div class="field"><label for="en">Ism va familiya</label><input id="en" value="${esc(S.name || '')}"></div><button class="btn w" id="es">Saqlash</button>`);
    $('#es').onclick = async () => {
      const nm = $('#en').value.trim(); if (!nm) return toast('Ismingizni kiriting');
      const r = await api(`/api/users/me?phone=${encodeURIComponent(S.phone)}&name=${encodeURIComponent(nm)}&user_id=${encodeURIComponent(S.uid || '')}`, { m: 'PUT' });
      if (!r.ok) return toast(r.msg || 'Saqlanmadi', 'er');
      S.name = nm; persistSession(); closeModal(); toast('Profil yangilandi', 'ok');
      window.dispatchEvent(new CustomEvent('gofix:profile')); profilePage();
    };
  };
  $('#pEdit').onclick = edit; $('#pEdit2').onclick = edit;
  $('#pPass').onclick = () => {
    modal(`<h3>Parolni o'zgartirish</h3>
      <div class="field"><label for="p1">Joriy parol</label><input id="p1" type="password" autocomplete="current-password"></div>
      <div class="field"><label for="p2">Yangi parol</label><input id="p2" type="password" autocomplete="new-password" placeholder="Kamida 6 ta belgi"></div>
      <div class="field"><label for="p3">Yangi parolni tasdiqlang</label><input id="p3" type="password" autocomplete="new-password"></div>
      <button class="btn w" id="ps">Saqlash</button>`);
    $('#ps').onclick = async () => {
      if ($('#p2').value.length < 6) return toast('Yangi parol kamida 6 ta belgi');
      if ($('#p2').value !== $('#p3').value) return toast('Parollar mos kelmadi');
      const r = await api('/api/change-password', { m: 'POST', b: { user_id: +S.uid, old_password: $('#p1').value, new_password: $('#p2').value } });
      if (!r.ok) return toast(r.msg || "Parol o'zgartirilmadi", 'er');
      closeModal(); toast("Parol o'zgartirildi", 'ok');
    };
  };
  $('#del').onclick = () => {
    modal(`<h3>Akkauntni o'chirish</h3><p class="note bad">Bu amalni ortga qaytarib bo'lmaydi. Profilingiz, mashinalaringiz, buyurtmalar, sharhlar va chat yozishmalaringiz butunlay o'chiriladi.</p>
      <div class="field mt"><label for="dp">Parolingizni tasdiqlang</label><input id="dp" type="password" autocomplete="current-password"></div><button class="btn w dng" id="ds">Akkauntni o'chirish</button>`);
    $('#ds').onclick = async () => {
      const pw = $('#dp').value; if (!pw) return toast('Parolni kiriting');
      if (!await ask('Ishonchingiz komilmi?', "Akkaunt butunlay o'chiriladi.", { ok: "O'chirish", danger: true })) return;
      const r = await api('/api/delete-account', { m: 'POST', b: { user_id: +S.uid, password: pw } });
      if (!r.ok) return toast(r.msg || "Akkaunt o'chirilmadi", 'er');
      logout(); toast("Akkauntingiz o'chirildi"); go('home');
    };
  };
}
