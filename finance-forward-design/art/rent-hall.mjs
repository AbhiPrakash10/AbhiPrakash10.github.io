// A data center shell in section. The hall is as wide as the $5.0 billion price; each bay is as wide as one year's rent.
import { STROKE, box, label, pointer } from '../lib.mjs';

export default function draw(s, { w, h, fs, cover }) {
  const price = s.N.price.value * 1000, y1 = s.N.rent1.value, g = 1 + s.N.step.value / 100;
  const x0 = cover ? 92 : 98, after = cover ? 150 : 158, W = w - x0 - after - 4, top = fs * 2.75, H = h - top - fs * 1.75, base = top + H, k = W / price;
  let x = x0, bays = '', mid = [];
  for (let i = 0; i < s.N.term.value; i++) {
    const bw = y1 * g ** i * k;
    bays += box(x, top, bw, H, 'var(--hot)', 'stroke="var(--edge)" stroke-width="3"');
    const rx = x + bw * .2, rw = bw * .6;
    bays += `<g stroke="var(--onhot)" stroke-width="2.5" fill="none"><rect x="${rx}" y="${top + H * .36}" width="${rw}" height="${H * .52}"/>${[.46, .56, .66, .76].map(t => `<path d="M${rx + 5} ${top + H * t}H${rx + rw - 5}"/>`).join('')}</g><text x="${x + bw / 2}" y="${top + H * .27}" text-anchor="middle" font-family="var(--mono)" font-weight="500" font-size="${Math.min(fs, 27)}" fill="var(--onhot)" stroke="none" ${cover ? 'data-foot' : ''}>${i + 1}</text>`;
    mid.push(x + bw / 2); x += bw;
  }
  const coolers = [.08, .3, .52, .74].map(t => { const cx = x0 + W * t; return box(cx, top - 32, 74, 18, 'var(--body)') + `<path d="M${cx + 24} ${top - 32}V${top - 14}M${cx + 49} ${top - 32}V${top - 14}" fill="none" stroke-width="3"/>`; }).join('');
  // Power yard: a transformer with its bushings, wired to the hall.
  const ty = base - 78, yard = `<path d="M22 ${ty}V${ty - 30}M42 ${ty}V${ty - 30}M62 ${ty}V${ty - 30}" fill="none" stroke="var(--label)"/>${[22, 42, 62].map(v => `<circle cx="${v}" cy="${ty - 34}" r="6" fill="var(--body)"/>`).join('')}${box(10, ty, 64, 70, 'var(--glass)')}<path d="M24 ${ty + 14}V${ty + 56}M42 ${ty + 14}V${ty + 56}M60 ${ty + 14}V${ty + 56}" fill="none" stroke-width="3"/><path d="M74 ${ty + 35}H${x0}" fill="none" stroke="var(--label)"/>`;
  const ax = x0 + W, ext = `<path d="M${ax} ${top}H${w - 4}V${base}H${ax}" fill="none" stroke="var(--label)" stroke-dasharray="11 11"/>`;
  const hall = box(x0, top, W, H, 'var(--body)') + bays + box(x0 - 10, top - 14, W + 20, 14, 'var(--shade)') + `<path d="M${x0} ${top}V${base}M${ax} ${top}V${base}" fill="none"/>`;
  const ty1 = fs * .85, dim = base + fs * 1.4;
  return `<g stroke="var(--line)" stroke-width="${STROKE}" stroke-linejoin="round" stroke-linecap="round">${ext}${coolers}${hall}${yard}<path d="M0 ${base}H${w}" stroke="var(--label)" fill="none"/></g>` +
    label(x0, ty1, [`Year ${1}: ${s.N.rent1.shown} rent`], fs) + pointer(mid[0], ty1 + fs * .35, mid[0], top + H * .1) +
    label(ax - 6, ty1, [`Year ${s.N.term.value}: ${s.N.rent12.shown}`], fs, { anchor: 'end' }) + pointer(mid.at(-1), ty1 + fs * .35, mid.at(-1), top + H * .1) +
    label((ax + w) / 2, top + H * .36, [`Year ${s.N.term.value + 1}`, 'on: what', 'are they', 'worth?'], fs, { anchor: 'middle' }) +
    label(x0, dim, [cover ? `Rent fills ${s.N.rentAll.shown} of the ${s.N.price.shown} width` : `Rent, ${s.N.rentAll.shown}, fills almost all of the ${s.N.price.shown} width`], fs);
}
