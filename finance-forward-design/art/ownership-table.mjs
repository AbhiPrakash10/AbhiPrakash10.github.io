// A round table seen from above. Each SAFE's slice is drawn to its true share of the company.
import { STROKE, label, pointer } from '../lib.mjs';

export default function draw(s, { w, h, fs, cover }) {
  const parts = ['safe1', 'safe2', 'safe3'].map(id => s.N[id].value / 100), cx = h / 2 + (cover ? 0 : 120), cy = h / 2, r = h / 2 - 34;
  const at = (a, d) => [cx + Math.cos(a) * d, cy + Math.sin(a) * d], P = (a, d) => at(a, d).map(v => v.toFixed(1)).join(' ');
  const total = parts.reduce((a, b) => a + b, 0), start = -Math.PI * total, TAU = Math.PI * 2;
  let a = start, slices = '', chairs = '', dots = [];
  const chair = (ang, fill, dash = '') => { const [x, y] = at(ang, r + 18), d = ang * 180 / Math.PI; return `<rect x="${-11}" y="${-24}" width="22" height="48" rx="9" fill="${fill}" ${dash} transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${d.toFixed(1)})"/>`; };
  for (const p of parts) {
    const b = a + p * TAU, m = (a + b) / 2;
    slices += `<path d="M${cx} ${cy}L${P(a, r)}A${r} ${r} 0 0 1 ${P(b, r)}Z" fill="var(--hot)" ${s.N.safe1.kind === "illustration" ? `stroke="var(--onhot)" stroke-dasharray="12 9"` : ""}/>`;
    chairs += chair(m, 'var(--hot)');
    dots.push(at(m, r * .74)); a = b;
  }
  const rest = [.34, .5, .66].map(t => Math.PI * 2 * t).map(x => chair(x, 'var(--body)')).join('');
  // A notebook and a mug on the founders' side, so the circle reads as a table.
  const things = `<circle cx="${cx - r * .1}" cy="${cy + r * .68}" r="17" fill="var(--body)"/><circle cx="${cx - r * .1}" cy="${cy + r * .68}" r="9" fill="var(--line)"/>
<g transform="rotate(-18 ${cx - r * .2} ${cy - r * .62})"><rect x="${cx - r * .36}" y="${cy - r * .78}" width="62" height="46" rx="3" fill="var(--body)"/><path d="M${cx - r * .36 + 14} ${cy - r * .78 + 16}h34m-34 14h34" fill="none" stroke-width="3"/></g>`;
  const lx = cx + r + (cover ? 72 : 88), rows = [cy - h * .345, cy, cy + h * .345], ids = ['1', '2', '3'];
  const right = ids.map((i, k) => { const y = rows[k]; return pointer(lx - 10, y, ...dots[k]) + label(lx, y + fs * (-.12), [`${s.N['safe' + i].shown}`, `${s.N['amt' + i].shown} at ${s.N['cap' + i].shown} cap`], fs, { mono: true }); }).join('');
  const left = label(cx - r * .44, cy - fs * .35, cover ? [s.N.left.shown, 'still open'] : [s.N.left.shown, 'left before', 'priced round'], fs, { anchor: 'middle', mono: true }).replaceAll('var(--label)', 'var(--line)');
  return `<g stroke="var(--line)" stroke-width="${STROKE}" stroke-linejoin="round" stroke-linecap="round">${rest}${chairs}<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--inside)"/>${things}${slices}</g>${left}${right}`;
}
