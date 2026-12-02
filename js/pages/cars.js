/* MENING MASHINALARIM */
import { $, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { S } from '../core/state.js';
import { api } from '../core/api.js';
import { enter } from '../core/router.js';
import { pageHead, empty } from '../core/ui.js';
import { need } from '../auth/authModal.js';
import { addCarSheet } from './booking.js';

export async function carsPage() {
  if (!need(carsPage, "Mashinalaringizni saqlash uchun ro'yxatdan o'ting")) return;
  enter('cars', carsPage, 'cars');
  const r = await api('/api/cars?user_id=' + S.uid);
  const list = r.ok ? r.d : [];
  render(`<div class="col full narrow">
    ${pageHead('Mashinalarim', { back: 'home', right: `<button class="btn sm" id="addC">${I('plus', 14)} Qo'shish</button>` })}
    ${list.length ? `<div class="cars">${list.map(c => `<div class="carcard">
        <div class="ic c2 sq lg">${I('car', 24)}</div>
        <div class="item-b"><b>${esc(c.model)}</b><small class="muted">${[c.year, c.color, c.fuel_type].filter(Boolean).map(esc).join(' · ')}</small></div>
        ${c.plate_number ? `<span class="plate">${esc(c.plate_number)}</span>` : ''}
        ${c.is_primary ? '<span class="tag n">Asosiy</span>' : ''}</div>`).join('')}</div>`
      : `<div class="card">${empty("Hozircha mashina qo'shilmagan", 'car')}<div class="center"><button class="btn" id="addC2">${I('plus', 14)} Mashina qo'shish</button></div></div>`}
  </div>`);
  const add = () => addCarSheet().then(ok => ok && carsPage());
  $('#addC').onclick = add;
  $('#addC2') && ($('#addC2').onclick = add);
}
