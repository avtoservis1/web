/* BILDIRISHNOMALAR */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter } from '../core/router.js';
import { fmtDT } from '../core/format.js';
import { toast, pageHead, empty } from '../core/ui.js';
import { need } from '../auth/authModal.js';
import { orderDetailPage } from './orders.js';

const listeners = [];
export const onUnread = fn => listeners.push(fn);

export async function refreshUnread() {
  if (!S.uid) { S.unread = 0; listeners.forEach(f => f()); return; }
  const r = await api('/api/notifications/unread-count?user_id=' + S.uid, { keep: true });
  S.unread = r.ok ? (r.d.unread_count ?? 0) : 0;
  listeners.forEach(f => f());
}

export async function notifsPage() {
  if (!need(notifsPage, "Xabarlarni ko'rish uchun tizimga kiring")) return;
  enter('notifs', notifsPage, 'notifs');
  const r = await api('/api/notifications?user_id=' + S.uid);
  let list = r.ok ? r.d : [];
  render(`<div class="col full narrow">
    ${pageHead('Bildirishnomalar', { back: 'home', right: list.some(n => !n.is_read) ? `<button class="btn sm o" id="rdAll">${I('check', 14)} <span class="hide-xs">Barchasini o'qish</span></button>` : '' })}
    <div class="card" id="nList"></div></div>`);
  const draw = () => {
    $('#nList').innerHTML = list.length ? `<div class="list">${list.map(n => `<div class="item notif ${n.is_read ? '' : 'unread'}" data-nid="${n.id}" data-rid="${n.related_id ?? ''}">
        <div class="ic c2 sq">${I('bell', 18)}</div>
        <div class="item-b"><b>${esc(n.title)}</b><small>${esc(n.message)}</small><small class="muted">${fmtDT(n.created_at)}</small></div>
        <button class="iconbtn" data-del="${n.id}" aria-label="O'chirish">${I('trash', 16)}</button></div>`).join('')}</div>`
      : empty("Hozircha bildirishnoma yo'q", 'bell');
    $$('#nList [data-nid]').forEach(el => el.onclick = async e => {
      if (e.target.closest('[data-del]')) return;
      api(`/api/notifications/${el.dataset.nid}/read`, { m: 'PUT' }).then(refreshUnread);
      if (el.dataset.rid) orderDetailPage(+el.dataset.rid);
      else { el.classList.remove('unread'); }
    });
    $$('#nList [data-del]').forEach(b => b.onclick = async e => {
      e.stopPropagation();
      const id = +b.dataset.del;
      const x = await api('/api/notifications/' + id, { m: 'DELETE' });
      if (!x.ok) return toast("O'chirib bo'lmadi", 'er');
      list = list.filter(n => n.id !== id); draw(); refreshUnread();
    });
  };
  draw();
  $('#rdAll') && ($('#rdAll').onclick = async () => {
    await api('/api/notifications/read-all?user_id=' + S.uid, { m: 'PUT' });
    list.forEach(n => n.is_read = true); $('#rdAll').remove(); draw(); refreshUnread();
  });
}
