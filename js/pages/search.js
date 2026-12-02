/* QIDIRUV: yozilgan matn o'chmaydi, natijalar jonli yangilanadi.
   Mehmon ham natijalarni ko'radi; bosilganda ro'yxatdan o'tish oynasi ochiladi. */
import { $, $$, esc, render } from '../core/dom.js';
import { S } from '../core/state.js';
import { api, paintImages } from '../core/api.js';
import { enter, go } from '../core/router.js';
import { getLocation } from '../core/geo.js';
import { loadCats } from '../core/data.js';
import { empty, pageHead } from '../core/ui.js';
import { NON_TYPE_CATS } from '../config.js';
import { typeRow, svcRow, masterRow } from '../components/rows.js';
import { paintHearts } from '../components/favorites.js';
import { serviceDetail, locationChoice } from './services.js';
import { masterBook } from './masters.js';

const SR = { p: null, t: 0, seq: 0, q: '' };
const hay = o => Object.entries(o || {}).filter(([k, v]) => v != null && typeof v !== 'object' && !/logo|image|photo|avatar/i.test(k) && !String(v).startsWith('data:')).map(([, v]) => v).join(' ').toLowerCase();

async function searchPage(q) {
  const seq = ++SR.seq;
  SR.q = q;
  if (S.view !== 'search' || !$('#sRes')) {
    enter('search', () => { $('#q').value = SR.q; searchPage(SR.q); }, 'search');
    render(`<div class="col full">${pageHead('Qidiruv natijalari', { back: 'home' })}<div class="card" id="sRes"></div></div>`);
  }
  $('#sRes').innerHTML = `<div class="skl"><div class="skeleton"></div><div class="skeleton"></div></div>`;
  if (!SR.p || Date.now() - SR.t > 60000) {
    SR.t = Date.now();
    SR.p = (async () => {
      await Promise.all([getLocation(), loadCats()]);
      const [a, b] = await Promise.all([api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=50`, { keep: true }), api(`/api/masters?lat=${S.lat}&lng=${S.lng}`, { keep: true })]);
      return { svc: a.ok ? a.d : [], mst: b.ok ? b.d : [] };
    })();
  }
  const { svc, mst } = await SR.p;
  if (seq !== SR.seq || !$('#sRes')) return;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = o => { const h = hay(o); return words.every(w => h.includes(w)); };
  const sv = svc.filter(match);
  const tp = S.cats.filter(c => !NON_TYPE_CATS.includes(c.id) && match(c));
  const ms = mst.filter(match).sort((a, b) => ((a.distance ?? 1e9) - (b.distance ?? 1e9)) || ((b.rating || 0) - (a.rating || 0)));
  const sec = (t, n) => `<h2 class="sec">${t}<small class="muted">${n}</small></h2>`;
  $('#sRes').innerHTML = (tp.length || sv.length || ms.length)
    ? (tp.length ? `${sec('Xizmat turlari', tp.length)}<div class="list mb">${tp.map(c => typeRow(c)).join('')}</div>` : '')
      + (sv.length ? `${sec('Servislar', sv.length)}<div class="list mb">${sv.map(s => svcRow(s)).join('')}</div>` : '')
      + (ms.length ? `${sec('Ustalar', ms.length)}<div class="list">${ms.map((m, i) => masterRow(m, i)).join('')}</div>` : '')
    : empty(`«${esc(q)}» bo'yicha hech narsa topilmadi`);
  $$('#sRes [data-type]').forEach(el => el.onclick = () => locationChoice(el.dataset.type, el.dataset.name));
  $$('#sRes [data-svc]').forEach(el => el.onclick = () => serviceDetail(+el.dataset.svc));
  $$('#sRes [data-master]').forEach(el => el.onclick = () => masterBook(ms[+el.dataset.master]));
  paintImages($('#sRes')); paintHearts($('#sRes'));
}

export function initSearch() {
  let t;
  const inp = $('#q');
  inp.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const v = inp.value.trim();
      if (v) searchPage(v);
      else if (S.view === 'search') { SR.seq++; go('home'); }
    }, 300);
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { inp.value = ''; inp.blur(); if (S.view === 'search') go('home'); } });
}
