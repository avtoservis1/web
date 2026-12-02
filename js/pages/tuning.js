/* TUNING: ikki yo'nalish (Kuchaytirish / Chiroyli qilish) — xizmat turlari + tuning ehtiyot qismlari
   Backend: /api/tuning, /api/tuning/parts-category, /api/autoparts/tuning */
import { $, $$, esc, render } from '../core/dom.js';
import { I } from '../core/icons.js';
import { api, paintImages } from '../core/api.js';
import { enter } from '../core/router.js';
import { pageHead, empty } from '../core/ui.js';
import { need } from '../auth/authModal.js';
import { typeRow, productCard } from '../components/rows.js';
import { paintHearts } from '../components/favorites.js';
import { locationChoice } from './services.js';
import { autopartsPage, productSheet } from './autoparts.js';

let group = null;

export async function tuningPage(initial) {
  if (!need(() => tuningPage(initial), "Tuning xizmatlarini ko'rish uchun ro'yxatdan o'ting")) return;
  if (typeof initial === 'string') group = initial;
  enter('tuning', tuningPage, 'tuning');
  const [t, pc, tp] = await Promise.all([api('/api/tuning'), api('/api/tuning/parts-category'), api('/api/autoparts/tuning?limit=8')]);
  const groups = t.ok && Array.isArray(t.d) ? t.d : [];
  const partsCat = pc.ok ? pc.d : null;
  const parts = tp.ok && Array.isArray(tp.d) ? tp.d : [];
  if (!group || !groups.find(g => g.id === group)) group = (groups[0] || {}).id || 'power';
  const GI = { power: 'gauge', beauty: 'brush' };

  render(`<div class="col full">
    ${pageHead('Tuning', { back: 'home' })}
    <div class="tune-tabs">${groups.map(g => `<button class="tune-tab ${g.id}" data-g="${esc(g.id)}"><span>${I(GI[g.id] || 'spark', 22)}</span><b>${esc(g.name)}</b><small>${(g.services || []).length} xizmat</small></button>`).join('')}</div>
    <section class="card"><h2 class="sec">Xizmatlar</h2><div class="list" id="tuList"></div></section>
    ${partsCat ? `<section class="card"><h2 class="sec">${esc(partsCat.name || 'Tuning ehtiyot qismlari')}<a id="tuAll">Barchasi ${I('chev', 13)}</a></h2><div id="tuParts"></div></section>` : ''}
  </div>`);
  const draw = () => {
    $$('.tune-tab').forEach(b => b.classList.toggle('on', b.dataset.g === group));
    const g = groups.find(x => x.id === group) || { services: [] };
    $('#tuList').innerHTML = g.services.length ? g.services.map(c => typeRow(c)).join('') : empty("Bu yo'nalishda hozircha xizmatlar yo'q", 'spark');
    $$('#tuList [data-type]').forEach(el => el.onclick = () => locationChoice(el.dataset.type, el.dataset.name));
    paintImages($('#tuList')); paintHearts($('#tuList'));
    const box = $('#tuParts');
    if (box) {
      const pg = parts.find(x => x.id === group);
      const items = pg ? pg.items || [] : [];
      box.innerHTML = items.length ? `<div class="prodgrid">${items.map(productCard).join('')}</div>` : empty("Bu yo'nalishda hozircha ehtiyot qismlar yo'q", 'box');
      $$('#tuParts [data-prod]').forEach(el => el.onclick = () => productSheet(+el.dataset.prod));
      paintImages(box);
    }
  };
  $$('.tune-tab').forEach(b => b.onclick = () => { group = b.dataset.g; draw(); });
  $('#tuAll') && ($('#tuAll').onclick = () => autopartsPage({ category: 'tuning', tuning_group: group, title: 'Tuning ehtiyot qismlari' }));
  draw();
}
