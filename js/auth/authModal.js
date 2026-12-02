/* =====================================================================
   KIRISH / RO'YXATDAN O'TISH OYNASI
   Mehmon biror xizmat yoki bo'limni bosganda shu oyna ochiladi.
   Oqimlar: ro'yxatdan o'tish (telefon → SMS kod → ma'lumotlar),
            kirish (telefon + parol → kerak bo'lsa SMS kod),
            parolni tiklash (telefon → SMS kod → yangi parol).
   ===================================================================== */
import { $, $$, esc } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { toast, syncLock } from '../core/ui.js';
import { fmtPhoneIn, normPhone } from '../core/format.js';
import { TEST_PHONE, TEST_PASS } from '../config.js';
import { saveAuth, NOT_CLIENT_MSG } from './session.js';

const isTestPhone = p => p.replace(/\D/g, '') === TEST_PHONE.replace(/\D/g, '');

const A = { mode: 'register', step: 0, phone: '', code: '', then: null, reason: '', timer: null, left: 0 };

/** Tizimga kirganmi? Kirmagan bo'lsa — oyna ochiladi va kirgandan keyin `then` bajariladi */
export function need(then, reason) {
  if (S.token) return true;
  openAuth({ mode: 'register', then, reason });
  return false;
}

export function openAuth({ mode = 'register', then = null, reason = '' } = {}) {
  Object.assign(A, { mode, step: 0, code: '', then, reason });
  $('#authWrap').hidden = false;
  syncLock();
  draw();
}

export function closeAuth() {
  $('#authWrap').hidden = true;
  clearInterval(A.timer);
  syncLock();
}

/* ---------------- yordamchi HTML bo'laklari ---------------- */
const phoneField = (id, val = '') => `
  <div class="field"><label for="${id}">Telefon raqam</label>
    <div class="phone-in"><span>+998</span><input id="${id}" inputmode="numeric" autocomplete="tel-national" placeholder="90 123 45 67" value="${esc(fmtPhoneIn(val))}"></div>
    <small class="ferr" data-err="${id}"></small></div>`;

const passField = (id, label, ph = 'Kamida 6 ta belgi', ac = 'current-password') => `
  <div class="field"><label for="${id}">${label}</label>
    <div class="pass-in"><input id="${id}" type="password" autocomplete="${ac}" placeholder="${ph}"><button type="button" class="eye" data-eye="${id}" aria-label="Parolni ko'rsatish">${I('eye', 18)}</button></div>
    <small class="ferr" data-err="${id}"></small></div>`;

const textField = (id, label, ph, ac = '') => `
  <div class="field"><label for="${id}">${label}</label><input id="${id}" placeholder="${ph}" ${ac ? `autocomplete="${ac}"` : ''}>
    <small class="ferr" data-err="${id}"></small></div>`;

const otpBoxes = () => `<div class="otp" id="otp">${[0, 1, 2, 3].map(i => `<input inputmode="numeric" maxlength="1" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="Kod ${i + 1}-raqami">`).join('')}</div><small class="ferr center" data-err="otp"></small>`;

const submitBtn = (label, icon) => `<button class="btn w lg" id="aGo">${icon ? I(icon, 18) : ''}<span>${label}</span></button>`;

const stepper = () => {
  const L = ['Telefon', 'Tasdiqlash', "Ma'lumotlar"];
  return `<ol class="stepper">${L.map((t, i) => `<li class="${i < A.step ? 'done' : i === A.step ? 'on' : ''}"><span>${i < A.step ? I('check', 12) : i + 1}</span>${t}</li>`).join('')}</ol>`;
};

const TITLES = {
  register: ["Ro'yxatdan o'tish", 'Bir daqiqada akkaunt oching — xizmatlarga buyurtma bering va holatini kuzating.'],
  login: ['Xush kelibsiz!', 'Telefon raqamingiz va parolingiz bilan kiring.'],
  loginOtp: ['Kirishni tasdiqlash', ''],
  forgot: ['Parolni tiklash', ''],
};

/* ---------------- asosiy chizish ---------------- */
function draw() {
  clearInterval(A.timer);
  const [title, sub] = TITLES[A.mode];
  const tabs = (A.mode === 'register' || A.mode === 'login') && A.step === 0;
  $('#auth').innerHTML = `
   <aside class="auth-brand">
     <div class="logo light">Gofi<i>x</i><small>Online avtoservis</small></div>
     <h2>Avtomobilingiz uchun barcha xizmatlar — bir joyda</h2>
     <ul>
       <li>${I('pin', 18)}<span>Yaqin atrofdagi servis va ustalar xaritada</span></li>
       <li>${I('clock', 18)}<span>Buyurtma holatini real vaqtda kuzatish</span></li>
       <li>${I('truck', 18)}<span>Evakuator, benzin va elektr chaqiruvi</span></li>
       <li>${I('shield', 18)}<span>Tekshirilgan ustalar va ochiq narxlar</span></li>
     </ul>
     <p class="auth-help">${I('headset', 16)} Yordam: <b>+998 77 090 73 94</b></p>
   </aside>
   <section class="auth-main">
     <button class="xbtn" id="aClose" aria-label="Yopish">${I('x', 18)}</button>
     ${A.reason && A.step === 0 ? `<div class="auth-reason">${I('lock', 15)}<span>${esc(A.reason)}</span></div>` : ''}
     ${tabs ? `<div class="seg auth-tabs"><button data-mode="register" class="${A.mode === 'register' ? 'on' : ''}">Ro'yxatdan o'tish</button><button data-mode="login" class="${A.mode === 'login' ? 'on' : ''}">Kirish</button></div>` : ''}
     <div class="auth-head">
       ${!tabs ? `<button class="backlink" id="aBack">${I('back', 16)} Orqaga</button>` : ''}
       <h3>${title}</h3><p id="aSub">${sub}</p>
     </div>
     ${A.mode === 'register' ? stepper() : ''}
     <form id="aForm" novalidate>${body()}</form>
   </section>`;
  $('#aClose').onclick = closeAuth;
  $$('#auth [data-mode]').forEach(b => b.onclick = () => { A.mode = b.dataset.mode; A.step = 0; draw(); });
  const back = $('#aBack');
  if (back) back.onclick = () => {
    if (A.mode === 'loginOtp') { A.mode = 'login'; A.step = 0; }
    else if (A.step > 0) A.step--;
    else A.mode = 'login';
    draw();
  };
  bindCommon();
  bind();
}

function body() {
  const m = A.mode, s = A.step;
  if (m === 'login') return `${phoneField('aPhone', A.phone)}${passField('aPass', 'Parol', 'Parolingizni kiriting')}
     <div class="auth-row"><a class="link" id="aForgot">Parolni unutdingizmi?</a></div>
     ${submitBtn('Kirish', 'login')}
     <p class="auth-alt">Akkauntingiz yo'qmi? <a class="link" data-mode="register">Ro'yxatdan o'ting</a></p>`;
  if (m === 'loginOtp') return otpView();
  if (m === 'register') {
    if (s === 0) return `${phoneField('aPhone', A.phone)}
      <p class="hint">${I('sms', 15)} Raqamingizga 4 xonali tasdiqlash kodi yuboriladi</p>
      ${submitBtn('Kod olish', 'sms')}
      <p class="auth-alt">Akkauntingiz bormi? <a class="link" data-mode="login">Kirish</a></p>`;
    if (s === 1) return otpView();
    return `<div class="grid2">${textField('aName', 'Ism', 'Masalan: Asliddin', 'given-name')}${textField('aLast', 'Familiya (ixtiyoriy)', 'Masalan: Xurramov', 'family-name')}</div>
      ${passField('aPass', 'Parol', 'Kamida 6 ta belgi', 'new-password')}
      ${passField('aPass2', 'Parolni tasdiqlang', 'Parolni qayta kiriting', 'new-password')}
      <label class="check"><input type="checkbox" id="aAgree" checked><span>Foydalanish shartlari va maxfiylik siyosatiga roziman</span></label>
      <small class="ferr" data-err="aAgree"></small>
      ${submitBtn("Ro'yxatdan o'tish", 'user')}`;
  }
  /* forgot */
  if (s === 0) return `${phoneField('aPhone', A.phone)}<p class="hint">${I('sms', 15)} Akkauntingizga ulangan raqamga SMS kod yuboramiz</p>${submitBtn('Kod yuborish', 'sms')}`;
  if (s === 1) return otpView();
  return `${passField('aPass', 'Yangi parol', 'Kamida 6 ta belgi', 'new-password')}${passField('aPass2', 'Yangi parolni takrorlang', 'Parolni qayta kiriting', 'new-password')}${submitBtn('Saqlash va kirish', 'login')}`;
}

function otpView() {
  return `<div class="otp-to">${I('sms', 18)}<span><b>${esc(A.phone)}</b> raqamiga yuborilgan kodni kiriting</span></div>
    ${otpBoxes()}
    ${submitBtn('Tasdiqlash', 'check')}
    <p class="auth-alt"><span id="aTimer"></span> <a class="link" id="aResend" hidden>Kodni qayta yuborish</a></p>`;
}

/* ---------------- xatolar va yuklanish ---------------- */
function err(id, msg) {
  const el = $(`#auth [data-err="${id}"]`);
  if (el) { el.textContent = msg || ''; el.closest('.field')?.classList.toggle('bad', !!msg); }
  else if (msg) toast(msg, 'er');
  return false;
}
function clearErrs() { $$('#auth .ferr').forEach(e => e.textContent = ''); $$('#auth .field.bad').forEach(f => f.classList.remove('bad')); }
async function busy(fn) {
  const b = $('#aGo');
  if (!b || b.disabled) return;
  const t = b.innerHTML;
  b.disabled = true; b.innerHTML = '<span class="spin"></span>';
  try { await fn(); } finally { if (document.body.contains(b)) { b.disabled = false; b.innerHTML = t; } }
}

/* ---------------- umumiy ishlovchilar ---------------- */
function bindCommon() {
  const ph = $('#aPhone');
  if (ph) { ph.oninput = () => { ph.value = fmtPhoneIn(ph.value); err('aPhone', ''); }; setTimeout(() => ph.focus(), 60); }
  $$('#auth [data-eye]').forEach(b => b.onclick = () => {
    const i = $('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password';
    b.classList.toggle('on', i.type === 'text');
  });
  $$('#auth input').forEach(i => i.addEventListener('input', () => { if (i.id) err(i.id, ''); }));
  const f = $('#aForgot');
  if (f) f.onclick = () => { A.phone = readPhone(true) || A.phone; A.mode = 'forgot'; A.step = 0; draw(); };
  $('#aForm').onsubmit = e => { e.preventDefault(); $('#aGo') && $('#aGo').click(); };
  if ($('#otp')) bindOtp();
}

function readPhone(silent) {
  const d = ($('#aPhone')?.value || '').replace(/\D/g, '');
  if (d.length !== 9) { if (!silent) err('aPhone', "To'liq raqam kiriting: 9 ta raqam"); return null; }
  return normPhone(d);
}

/* 4 xonali kod: avtomatik o'tish, o'chirish, nusxa qo'yish */
function bindOtp() {
  const els = $$('#otp input');
  const code = () => els.map(e => e.value).join('');
  els.forEach((el, i) => {
    el.oninput = () => {
      const v = el.value.replace(/\D/g, '');
      if (v.length > 1) { v.slice(0, 4).split('').forEach((c, k) => { if (els[k]) els[k].value = c; }); }
      else el.value = v;
      err('otp', '');
      const c = code();
      if (c.length === 4) { A.code = c; $('#aGo').click(); }
      else if (el.value && i < 3) els[i + 1].focus();
    };
    el.onkeydown = e => { if (e.key === 'Backspace' && !el.value && i > 0) els[i - 1].focus(); };
    el.onpaste = e => {
      const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 4);
      if (!t) return; e.preventDefault();
      t.split('').forEach((c, k) => els[k].value = c);
      if (t.length === 4) { A.code = t; $('#aGo').click(); } else els[t.length].focus();
    };
  });
  setTimeout(() => els[0].focus(), 60);
  startTimer();
  $('#aResend').onclick = resend;
}
const resetOtp = msg => { $$('#otp input').forEach(e => e.value = ''); $$('#otp input')[0]?.focus(); err('otp', msg); };
const otpCode = () => $$('#otp input').map(e => e.value).join('');

function startTimer(sec = 60) {
  A.left = sec;
  const tick = () => {
    const t = $('#aTimer'), r = $('#aResend');
    if (!t) return clearInterval(A.timer);
    if (A.left <= 0) { t.textContent = 'Kod kelmadimi?'; r.hidden = false; clearInterval(A.timer); return; }
    t.textContent = `Qayta yuborish: 0:${String(A.left).padStart(2, '0')}`; r.hidden = true; A.left--;
  };
  clearInterval(A.timer); tick(); A.timer = setInterval(tick, 1000);
}
async function resend() {
  const url = A.mode === 'forgot' ? '/api/forgot-password/send-otp' : '/api/send-otp';
  const r = await api(url, { m: 'POST', b: { phone: A.phone } });
  if (r.ok) { toast('Kod qayta yuborildi'); startTimer(); } else err('otp', r.msg || 'SMS yuborilmadi');
}

/* ---------------- muvaffaqiyatli kirish ---------------- */
function done(d) {
  if (!saveAuth(d, A.phone)) {
    A.mode = 'login'; A.step = 0; draw();
    $('#aSub').innerHTML = `<span class="ferr block">${NOT_CLIENT_MSG}</span>`;
    return;
  }
  const then = A.then;
  closeAuth();
  toast(`Xush kelibsiz${S.name && !/^\+/.test(S.name) ? ', ' + S.name.split(' ')[0] : ''}!`, 'ok');
  A.then = null;
  if (then) then(); else window.dispatchEvent(new CustomEvent('gofix:authed'));
}

async function testLogin() {
  A.phone = TEST_PHONE;
  const r = await api('/api/login', { m: 'POST', b: { phone: TEST_PHONE, password: TEST_PASS } });
  if (r.ok) done(r.d); else err('aPhone', r.msg || 'Xatolik');
}

/* ---------------- har bir qadamning tugmasi ---------------- */
function bind() {
  const go = $('#aGo');
  if (!go) return;
  const m = A.mode, s = A.step;
  go.onclick = e => { e.preventDefault(); clearErrs(); busy(handlers[m === 'loginOtp' ? 'loginOtp' : `${m}${s}`]); };
}

const handlers = {
  async login0() {
    const phone = readPhone(); if (!phone) return;
    A.phone = phone;
    if (isTestPhone(phone)) return testLogin();
    const pw = $('#aPass').value;
    if (!pw) return err('aPass', 'Parolni kiriting');
    const r = await api('/api/login', { m: 'POST', b: { phone, password: pw, app: 'user' } });
    if (!r.ok) return err(r.status === 401 || r.status === 400 ? 'aPass' : 'aPhone', r.msg || "Kirib bo'lmadi");
    if (r.d.requires_otp) { A.mode = 'loginOtp'; return draw(); }
    done(r.d);
  },
  async loginOtp() {
    const c = otpCode(); if (c.length !== 4) return err('otp', "4 xonali kodni kiriting");
    const r = await api('/api/login/verify-otp', { m: 'POST', b: { phone: A.phone, code: c } });
    if (!r.ok) return resetOtp(r.msg || "Kod noto'g'ri");
    done(r.d);
  },
  async register0() {
    const phone = readPhone(); if (!phone) return;
    A.phone = phone;
    if (isTestPhone(phone)) return testLogin();
    const r = await api('/api/send-otp', { m: 'POST', b: { phone } });
    if (!r.ok) {
      const exists = /mavjud|ro.yxatdan o.tgan|already|exists/i.test(r.msg || '');
      err('aPhone', r.msg || 'SMS yuborilmadi');
      if (exists) {
        $('#aSub').innerHTML = `Bu raqam allaqachon ro'yxatdan o'tgan. <a class="link" id="toLogin">Kirish</a>`;
        $('#toLogin').onclick = () => { A.mode = 'login'; draw(); };
      }
      return;
    }
    A.step = 1; draw();
  },
  async register1() {
    const c = otpCode(); if (c.length !== 4) return err('otp', '4 xonali kodni kiriting');
    const r = await api('/api/verify-otp', { m: 'POST', b: { phone: A.phone, code: c } });
    if (!r.ok) return resetOtp(r.msg || "Kod noto'g'ri");
    A.code = c; A.step = 2; draw();
  },
  async register2() {
    const name = $('#aName').value.trim(), last = $('#aLast').value.trim(), p1 = $('#aPass').value, p2 = $('#aPass2').value;
    let ok = true;
    if (name.length < 2) ok = err('aName', 'Ismingizni kiriting');
    if (p1.length < 6) ok = err('aPass', 'Parol kamida 6 ta belgidan iborat bo\'lsin');
    else if (p1 !== p2) ok = err('aPass2', 'Parollar mos kelmadi');
    if (!$('#aAgree').checked) ok = err('aAgree', 'Davom etish uchun shartlarga rozilik bering');
    if (!ok) return;
    const r = await api('/api/register', { m: 'POST', b: { phone: A.phone, name: last ? `${name} ${last}` : name, password: p1, city: 'Toshkent' } });
    if (!r.ok) return err('aName', r.msg || "Ro'yxatdan o'tib bo'lmadi");
    done(r.d);
  },
  async forgot0() {
    const phone = readPhone(); if (!phone) return;
    A.phone = phone;
    const r = await api('/api/forgot-password/send-otp', { m: 'POST', b: { phone } });
    if (!r.ok) return err('aPhone', r.msg || 'SMS yuborilmadi');
    A.step = 1; draw();
  },
  async forgot1() {
    const c = otpCode(); if (c.length !== 4) return err('otp', '4 xonali kodni kiriting');
    const r = await api('/api/forgot-password/verify-otp', { m: 'POST', b: { phone: A.phone, code: c } });
    if (!r.ok) return resetOtp(r.msg || "Kod noto'g'ri");
    A.code = c; A.step = 2; draw();
  },
  async forgot2() {
    const p1 = $('#aPass').value, p2 = $('#aPass2').value;
    if (p1.length < 6) return err('aPass', 'Parol kamida 6 ta belgidan iborat bo\'lsin');
    if (p1 !== p2) return err('aPass2', 'Parollar mos kelmadi');
    const r = await api('/api/forgot-password/reset', { m: 'POST', b: { phone: A.phone, code: A.code, new_password: p1 } });
    if (!r.ok) return err('aPass', r.msg || 'Parol yangilanmadi');
    done(r.d);
  },
};

/* Fon bosilsa yoki Esc — yopiladi */
export function initAuthModal() {
  $('#authWrap').addEventListener('mousedown', e => { if (e.target.id === 'authWrap') closeAuth(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#authWrap').hidden) closeAuth(); });
}
