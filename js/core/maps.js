/* Leaflet xarita yordamchilari */
import { P } from './icons.js';

let maps = [];
export function killMaps() { maps.forEach(m => { try { m.remove(); } catch (e) { /* */ } }); maps = []; }

export function makeMap(el, center, zoom = 13) {
  const m = L.map(el, { center, zoom, zoomControl: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(m);
  maps.push(m);
  setTimeout(() => m.invalidateSize(), 200);
  return m;
}

export async function roadRoute(a, b) {
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`).then(x => x.json());
    if (r.routes && r.routes.length) return r.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
  } catch (e) { /* */ }
  return [[a.lat, a.lng], [b.lat, b.lng]];
}

const div = (html, size, anchor) => L.divIcon({ className: '', html, iconSize: size, iconAnchor: anchor });

export const icons = {
  get user() { return div('<div class="mk-user"></div>', [18, 18], [9, 9]); },
  get svc() { return div('<div class="mk-svc"></div>', [30, 30], [15, 28]); },
  get shop() { return div(`<div class="mk-shop"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P.store}</svg></div>`, [34, 34], [17, 17]); },
  get driver() { return div(`<div class="mk-drv"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P.truck}</svg></div>`, [34, 34], [17, 17]); },
};

/* Google / Yandex navigatsiya tugmalari */
export const navLinks = (lat, lng) => lat == null || lng == null ? '' : `<div class="navlinks">
  <a class="btn o" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving">Google Maps</a>
  <a class="btn o" target="_blank" rel="noopener" href="https://yandex.uz/maps/?rtext=~${lat},${lng}&rtt=auto">Yandex</a></div>`;
