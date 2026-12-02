/* Formatlash yordamchilari */
export const money = n => (n == null || n === 0) ? '' :
  Number(n).toLocaleString('ru').replace(/,/g, ' ').replace(/ /g, ' ') + " so'm";

const p2 = n => String(n).padStart(2, '0');

export const fmtDT = d => {
  if (!d) return '';
  const x = new Date(d);
  if (isNaN(x)) return String(d);
  return `${p2(x.getDate())}.${p2(x.getMonth() + 1)}.${x.getFullYear()} ${p2(x.getHours())}:${p2(x.getMinutes())}`;
};

export const fmtDate = d => {
  const x = d ? new Date(d) : null;
  return x && !isNaN(x) ? `${p2(x.getDate())}.${p2(x.getMonth() + 1)}.${x.getFullYear()}` : '';
};

export const km = d => d == null ? '' : Number(d).toFixed(1) + ' km';

/* Telefon: "90 123 45 67" */
export const fmtPhoneIn = p => {
  const d = p.replace(/\D/g, '').slice(0, 9);
  let out = '';
  for (let i = 0; i < d.length; i++) { out += d[i]; if (i === 1 || i === 4 || i === 6) out += ' '; }
  return out.trim();
};
export const normPhone = p => '+998' + p.replace(/\D/g, '').replace(/^998/, '');
export const prettyPhone = p => {
  const d = String(p || '').replace(/\D/g, '').slice(-9);
  return d.length === 9 ? `+998 ${fmtPhoneIn(d)}` : (p || '');
};
