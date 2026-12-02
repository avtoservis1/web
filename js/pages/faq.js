/* KO'P BERILADIGAN SAVOLLAR + AI javob (mehmon ham o'qiy oladi) */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { enter } from '../core/router.js';
import { pageHead } from '../core/ui.js';
import { SUPPORT_PHONE } from '../config.js';
import { askAI, aiMsgHTML } from './ai.js';

const FAQ = [
  { i: 'home', t: 'Saytdan foydalanish', q: [
    ['Gofix nima va u qanday ishlaydi?', "Gofix — online avtoservis. Siz kerakli xizmatni tanlaysiz, yaqin atrofdagi servis yoki ustani xaritada yoki ro'yxatda ko'rasiz, buyurtma berasiz va holatini (qabul qilindi, yo'lda, yetib keldi, yakunlandi) sayt ichida kuzatib borasiz."],
    ["Ro'yxatdan o'tish kerakmi?", "Bosh sahifani ko'rish uchun kerak emas. Xizmat tanlash, buyurtma berish, mashinalaringizni saqlash, xabarlar va baholash uchun telefon raqamingiz orqali ro'yxatdan o'tish (SMS kod bilan) talab qilinadi — bu bir daqiqa vaqt oladi."],
    ['Kerakli xizmatni qanday topaman?', "«Xizmatlar» bo'limida Sedan yoki Krossover uchun xizmat turi va narxlarni ko'ring, yoki yuqoridagi qidiruv maydoniga xizmat yoki usta nomini yozing."]] },
  { i: 'file', t: 'Buyurtmalar', q: [
    ['Buyurtmam holatini qayerdan ko\'raman?', "«Buyurtmalarim» bo'limida har bir buyurtma holati ko'rsatiladi. Buyurtma ichida usta bilan yozishish (chat) ham mumkin. Holat o'zgarsa «Xabarlar» bo'limiga bildirishnoma keladi."],
    ['Buyurtmani bekor qilsam bo\'ladimi?', "Ha — buyurtma hali qabul qilinmagan («Kutilmoqda») bo'lsa, buyurtma sahifasidagi «Bekor qilish» tugmasi orqali. Qabul qilingan bo'lsa, chat orqali usta bilan kelishing yoki operatorga qo'ng'iroq qiling."],
    ['Narxlar qanday aniqlanadi?', "Narx xizmat turiga va mashina turiga (Sedan yoki Krossover) bog'liq. Aniq narxlar «Xizmatlar» bo'limida ko'rsatilgan; qo'shimcha kelishuvlar usta bilan chatda hal qilinadi."]] },
  { i: 'box', t: 'Avtozapchastlar va tuning', q: [
    ['Ehtiyot qismni qanday topaman?', "«Avtozapchastlar» bo'limida nom bo'yicha qidiring yoki mashinangiz markasi va modelini tanlang. Mahsulotni bosib, do'konga qo'ng'iroq qilishingiz yoki do'kongacha yo'l olishingiz mumkin."],
    ['Tuning bo\'limida nima bor?', "Ikki yo'nalish: «Kuchaytirish» va «Chiroyli qilish». Har birida tuning xizmatlari (usta orqali) va tuning ehtiyot qismlari (do'konlardan) bor."]] },
  { i: 'truck', t: 'Maxsus xizmatlar', q: [
    ['Evakuator yoki benzinni qanday chaqiraman?', "Bosh sahifadagi «Tezkor chaqiruv» bo'limidan Evakuator, Benzin, Elektrik yoki Avto yuvishni tanlang va yaqin atrofdagi ijrochini tanlang."],
    ['Avto yuvish va yoqilg\'i quyish manzillari qayerda?', "Bosh sahifadagi «Qo'shimcha xizmatlar» bo'limida — xaritada ko'rsatiladi."]] },
  { i: 'crown', t: 'Premium va baholash', q: [
    ['Premium servis nima?', `Mashinangizni olib ketib, ta'mirlatib, joyiga qaytaradigan xizmat. Batafsil: «Premium servis» sahifasi yoki operator ${SUPPORT_PHONE}.`],
    ['Xizmatni qanday baholayman?', "Buyurtma «Yakunlandi» holatiga o'tgach, buyurtma sahifasida yoki «Mijozlar fikrlari» blokidagi «Fikr bildirish» tugmasi orqali 1–5 baho qo'yib, izoh qoldirasiz."]] },
];
const FAQH = [];
let BUSY = false;

export function faqPage() {
  enter('faq', faqPage, 'faq');
  render(`<div class="col full narrow">
    ${pageHead("Ko'p beriladigan savollar", { back: 'home' })}
    <label class="search inline wide">${I('search', 16)}<input id="fqS" placeholder="Savollar ichidan qidirish..." aria-label="Qidirish"></label>
    <div id="fqList" class="col">${FAQ.map(g => `<section class="card faqg"><h2 class="sec"><span class="sec-t"><span class="faqgi">${I(g.i, 17)}</span>${g.t}</span></h2>${g.q.map(x => `<div class="fq" data-t="${esc((x[0] + ' ' + x[1]).toLowerCase())}"><button type="button" class="fq-q" aria-expanded="false"><span>${esc(x[0])}</span>${I('chev', 18)}</button><div class="fq-a"><div><p>${esc(x[1])}</p></div></div></div>`).join('')}</section>`).join('')}
      <div class="card" id="fqNone" hidden><p class="muted center">Hech narsa topilmadi — pastda savolingizni yozing, AI javob beradi.</p></div></div>
    <div class="card faqask">
      <div class="aih-top"><span class="faqbot">${I('spark', 26)}</span><div><b>Savolingiz qoldimi?</b><p>Yozing — AI yordamchi javob beradi</p></div></div>
      <form class="aih-in" id="fqF"><input id="fqIn" placeholder="Savolingizni yozing..." maxlength="400" aria-label="Savol"><button class="aih-send" aria-label="Yuborish">${I('send', 17)}</button></form>
      <div class="faqchips">${['Buyurtmani qanday beraman?', 'Qanday baholayman?', "Operator bilan qanday bog'lanaman?"].map(t => `<span class="chip" data-q="${esc(t)}">${esc(t)}</span>`).join('')}</div>
      <div class="faqlog" id="fqLog" hidden></div>
    </div></div>`);
  $$('.fq-q').forEach(b => b.onclick = () => { const f = b.parentElement; f.classList.toggle('open'); b.setAttribute('aria-expanded', f.classList.contains('open')); });
  $('#fqS').oninput = e => {
    const q = e.target.value.trim().toLowerCase(); let n = 0;
    $$('.fq').forEach(f => { const ok = !q || f.dataset.t.includes(q); f.hidden = !ok; if (ok) n++; if (q && ok) f.classList.add('open'); });
    $$('.faqg').forEach(g => g.hidden = !g.querySelector('.fq:not([hidden])'));
    $('#fqNone').hidden = n > 0;
  };
  const log = $('#fqLog'), inp = $('#fqIn');
  const draw = () => { log.hidden = !FAQH.length; log.innerHTML = FAQH.map(aiMsgHTML).join('') + (BUSY ? '<div class="am typing"><i></i><i></i><i></i></div>' : ''); log.scrollTop = log.scrollHeight; };
  async function send(text) {
    const t = (text ?? inp.value).trim(); if (!t || BUSY) return;
    FAQH.push({ role: 'user', text: t }); inp.value = ''; BUSY = true; draw();
    log.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    try {
      const m = FAQH.filter(x => !x.err).slice(-10).map(x => ({ role: x.role === 'bot' ? 'assistant' : 'user', content: x.text }));
      FAQH.push({ role: 'bot', text: await askAI(m, 'faq') });
    } catch (e) {
      FAQH.push({ role: 'bot', err: true, text: e.message === 'NOKEY' ? `AI hozircha ulanmagan. Operatorga qo'ng'iroq qiling: ${SUPPORT_PHONE}` : `Javob olib bo'lmadi: ${e.message}` });
    }
    BUSY = false;
    if ($('#fqLog')) { draw(); log.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  }
  $('#fqF').onsubmit = e => { e.preventDefault(); send(); };
  $$('.faqchips [data-q]').forEach(c => c.onclick = () => send(c.dataset.q));
  draw();
}
