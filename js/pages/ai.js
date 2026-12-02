/* AI YORDAMCHI — matn, ovozli xabar, rasm. Suhbatlar tarixi.
   Hamma so'rovlar backend orqali (POST /api/ai/chat) — kalit faqat serverda. */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api, API } from '../core/api.js';
import { enter, onLeave } from '../core/router.js';
import { toast, sheet, closeSheet, ask, pageHead } from '../core/ui.js';
import { SUPPORT_PHONE } from '../config.js';
import { need } from '../auth/authModal.js';

const AIH = [];            // {role:'user'|'bot', text, img, err}
let BUSY = false, IMG = null, REC = null, CID = null;

export const resetAI = () => { AIH.length = 0; CID = null; };

async function backend(messages, mode) {
  const body = { messages, source: 'web' };
  if (mode) body.mode = mode;
  else { if (S.uid) body.user_id = +S.uid; if (CID) body.conversation_id = CID; }
  let r;
  try { r = await fetch(API + '/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) }, body: JSON.stringify(body) }); }
  catch (e) { throw new Error("Server bilan aloqa yo'q"); }
  const d = await r.json().catch(() => null);
  if (r.status === 503) throw new Error('NOKEY');
  if (!r.ok || !d) throw new Error((d && typeof d.detail === 'string' && d.detail) || 'AI xatolik berdi');
  if (!mode && d.conversation_id) CID = d.conversation_id;
  return d.reply || 'Javob olinmadi.';
}

const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n').map(l =>
  /^\s*[-*•]\s+/.test(l) ? `<div class="li">${l.replace(/^\s*[-*•]\s+/, '')}</div>`
    : /^\s*\d+[.)]\s+/.test(l) ? `<div class="li n">${l.trim()}</div>`
      : l.trim() ? `<p>${l}</p>` : '').join('');

export const aiMsgHTML = m => m.role === 'user'
  ? `<div class="am me">${m.img ? `<img src="${m.img}" alt="">` : ''}${m.text ? `<span>${esc(m.text)}</span>` : ''}</div>`
  : `<div class="am ${m.err ? 'err' : ''}">${md(m.text)}</div>`;

function buildMessages() {
  const H = AIH.filter(m => !m.err);
  const imgIdx = H.map((m, i) => m.img ? i : -1).filter(i => i >= 0).slice(-2);
  return H.map((m, i) => {
    if (m.role === 'bot') return { role: 'assistant', content: m.text };
    const c = [];
    if (m.img && imgIdx.includes(i)) c.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: m.img.split(',')[1] } });
    c.push({ type: 'text', text: m.text || (m.img ? 'Rasmdagi muammoni tahlil qiling.' : '') });
    return { role: 'user', content: c };
  });
}
export const askAI = (msgs, mode) => backend(msgs || buildMessages(), mode);

function resize(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader(); fr.onerror = rej;
    fr.onload = () => {
      const im = new Image(); im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, 1280 / Math.max(im.width, im.height));
        const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .85));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const stopRec = () => { if (REC) { try { REC.stop(); } catch (e) { /* */ } REC = null; } };

const aiTime = v => { if (!v) return null; const d = new Date(/Z$|[+-]\d\d:\d\d$/.test(v) ? v : v + 'Z'); return isNaN(d) ? null : d; };
const aiFmt = d => { const p = n => String(n).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`; };
function aiGroup(d) {
  if (!d) return 'Oldinroq';
  const n = new Date(), a = new Date(n.getFullYear(), n.getMonth(), n.getDate()), b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const k = Math.round((a - b) / 864e5);
  return k <= 0 ? 'Bugun' : k === 1 ? 'Kecha' : k < 7 ? 'Oxirgi 7 kun' : k < 30 ? 'Oxirgi 30 kun' : 'Oldinroq';
}

export function aiPage() {
  if (!need(aiPage, "AI yordamchidan foydalanish uchun ro'yxatdan o'ting")) return;
  enter('ai', aiPage, 'ai');
  IMG = null; stopRec();
  onLeave(stopRec);
  const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
  render(`<div class="col full aiwrap">
    ${pageHead('AI yordamchi', { back: 'home', right: `<button class="iconbtn" id="aiHist" title="Suhbatlar tarixi" aria-label="Suhbatlar tarixi">${I('clock', 18)}</button><button class="iconbtn" id="aiClr" title="Yangi suhbat" aria-label="Yangi suhbat">${I('plus', 18)}</button>` })}
    <div class="card aichat">
      <div class="aimsgs" id="aiMsgs"></div>
      <div class="aiprev" id="aiPrev" hidden></div>
      <div class="aibar">
        <button class="aib" id="aiImgB" title="Rasm yuborish" aria-label="Rasm yuborish">${I('image', 20)}</button>
        <button class="aib" id="aiMic" title="Ovozli xabar" aria-label="Ovozli xabar">${I('mic', 20)}</button>
        <textarea id="aiTx" rows="1" placeholder="Muammoni yozing..." aria-label="Xabar"></textarea>
        <button class="send" id="aiGo" aria-label="Yuborish">${I('send', 17)}</button>
        <input type="file" id="aiFile" accept="image/*" hidden>
      </div>
    </div></div>`);
  const box = $('#aiMsgs'), tx = $('#aiTx');
  const draw = () => {
    box.innerHTML = `<div class="am">Salom! Men GoFix AI yordamchisiman. Mashinangizdagi muammoni yozing, ovozli xabar yuboring yoki rasmga olib yuboring — sabablarini va nima qilish kerakligini tushuntirib beraman.</div>`
      + (AIH.length ? '' : `<div class="aichips">${['Mashinam qizib ketdi', "Dvigatel g'alati ovoz chiqaryapti", 'Tormoz yaxshi ishlamayapti', "Akkumulyator o'tirib qoldi"].map(t => `<span class="chip" data-q="${esc(t)}">${esc(t)}</span>`).join('')}</div>`)
      + AIH.map(aiMsgHTML).join('') + (BUSY ? '<div class="am typing"><i></i><i></i><i></i></div>' : '');
    $$('#aiMsgs [data-q]').forEach(el => el.onclick = () => send(el.dataset.q));
    box.scrollTop = box.scrollHeight;
  };
  const prev = () => {
    const pv = $('#aiPrev'); pv.hidden = !IMG;
    pv.innerHTML = IMG ? `<div class="pvi"><img src="${IMG}" alt=""><button id="aiRmI" aria-label="O'chirish">${I('x', 13)}</button></div>` : '';
    const rm = $('#aiRmI'); rm && (rm.onclick = () => { IMG = null; prev(); });
  };
  async function send(text) {
    if (BUSY) return; stopRec();
    const t = (text ?? tx.value).trim(); if (!t && !IMG) return;
    AIH.push({ role: 'user', text: t, img: IMG }); IMG = null; tx.value = ''; tx.style.height = ''; prev();
    BUSY = true; $('#aiGo').disabled = true; draw();
    try { AIH.push({ role: 'bot', text: await askAI() }); }
    catch (e) { AIH.push({ role: 'bot', err: true, text: e.message === 'NOKEY' ? `AI yordamchi hali ulanmagan. Operatorga qo'ng'iroq qiling: ${SUPPORT_PHONE}` : `Javob olib bo'lmadi: ${e.message}` }); }
    BUSY = false;
    if ($('#aiGo')) { $('#aiGo').disabled = false; draw(); }
  }
  $('#aiGo').onclick = () => send();
  tx.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  tx.oninput = () => { tx.style.height = 'auto'; tx.style.height = Math.min(tx.scrollHeight, 120) + 'px'; };
  $('#aiImgB').onclick = () => $('#aiFile').click();
  $('#aiFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { IMG = await resize(f); prev(); } catch (err) { toast("Rasmni o'qib bo'lmadi", 'er'); }
  };
  const newChat = () => { if (BUSY) return; resetAI(); IMG = null; prev(); draw(); };
  $('#aiClr').onclick = newChat;
  const openConv = async id => {
    if (BUSY) return; closeSheet(); BUSY = true; draw();
    const r = await api(`/api/ai/conversations/${id}?user_id=${S.uid}`, { keep: true });
    BUSY = false; if (!$('#aiMsgs')) return;
    if (!r.ok || !r.d) { toast("Suhbatni yuklab bo'lmadi", 'er'); draw(); return; }
    AIH.length = 0;
    (r.d.messages || []).forEach(m => AIH.push({ role: m.role === 'assistant' ? 'bot' : 'user', text: m.has_image ? '📷 Rasm yuborilgan' + (m.text ? '\n' + m.text : '') : m.text }));
    CID = id; IMG = null; prev(); draw();
  };
  $('#aiHist').onclick = async () => {
    if (BUSY) return; stopRec();
    sheet(`<div class="aihh"><h3>Suhbatlar tarixi</h3><button class="btn sm" id="aiHN">${I('plus', 14)} Yangi</button></div><input class="aihq" id="aiHQ" placeholder="Suhbatlarni qidirish" aria-label="Qidirish"><div id="aiHL"><div class="aihe">Yuklanmoqda...</div></div>`);
    $('#aiHN').onclick = () => { closeSheet(); newChat(); };
    const r = await api(`/api/ai/conversations?user_id=${S.uid}`, { keep: true });
    if (!$('#aiHL')) return;
    if (!r.ok || !Array.isArray(r.d)) { $('#aiHL').innerHTML = `<div class="aihe">Yuklab bo'lmadi</div>`; return; }
    let items = r.d;
    const renderH = () => {
      const q = ($('#aiHQ').value || '').trim().toLowerCase(); let last = '', h = '';
      items.filter(c => !q || String(c.title).toLowerCase().includes(q)).forEach(c => {
        const t = aiTime(c.updated_at), g = aiGroup(t);
        if (g !== last) { last = g; h += `<div class="aihg">${g}</div>`; }
        h += `<div class="aihi${c.id === CID ? ' on' : ''}" data-id="${c.id}"><span class="aihic">${I('chat', 17)}</span><div class="aiht"><b>${esc(c.title)}</b><small>${esc([c.topic, t && aiFmt(t)].filter(Boolean).join(' • '))}</small></div><button class="iconbtn" data-del="${c.id}" aria-label="O'chirish">${I('trash', 16)}</button></div>`;
      });
      $('#aiHL').innerHTML = h || `<div class="aihe">${q ? 'Hech narsa topilmadi' : "Hali suhbatlar yo'q. AI yordamchiga savol bering — suhbatlar shu yerda saqlanadi."}</div>`;
      $$('#aiHL [data-id]').forEach(el => el.onclick = e => { if (!e.target.closest('[data-del]')) openConv(+el.dataset.id); });
      $$('#aiHL [data-del]').forEach(el => el.onclick = async e => {
        e.stopPropagation();
        if (!await ask("Suhbat o'chirilsinmi?", "Suhbat tarixdan butunlay o'chiriladi.", { ok: "O'chirish", danger: true })) return;
        const id = +el.dataset.del, d = await api(`/api/ai/conversations/${id}?user_id=${S.uid}`, { m: 'DELETE' });
        if (!d.ok) return toast("O'chirib bo'lmadi", 'er');
        items = items.filter(c => c.id !== id); if (id === CID) newChat(); if ($('#aiHL')) renderH();
      });
    };
    $('#aiHQ').oninput = renderH; renderH();
  };
  $('#aiMic').onclick = () => {
    if (REC) { stopRec(); return; }
    if (!SRc) return toast("Bu brauzer ovozni matnga aylantirishni qo'llamaydi (Chrome yoki Safari kerak)");
    const rec = new SRc(); rec.lang = 'uz-UZ'; rec.interimResults = true; rec.continuous = false;
    const base = tx.value ? tx.value.trim() + ' ' : '';
    rec.onresult = ev => { let tr = ''; for (const r of ev.results) tr += r[0].transcript; tx.value = base + tr; tx.oninput(); };
    rec.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') toast('Mikrofonga ruxsat bering'); else if (ev.error !== 'aborted' && ev.error !== 'no-speech') toast("Ovozni aniqlab bo'lmadi"); };
    rec.onend = () => { REC = null; const b = $('#aiMic'); if (b) { b.classList.remove('rec'); b.innerHTML = I('mic', 20); } };
    REC = rec; $('#aiMic').classList.add('rec'); $('#aiMic').innerHTML = I('stop', 18);
    try { rec.start(); } catch (e) { REC = null; }
  };
  draw();
}
