// Crop protection jugs. The area of each jug matches its dollar amount, so size can be compared by eye.
import { ink, text } from '../lib.mjs';

// A jug drawn in a unit box one wide and 1.36 tall, then scaled.
const jug = (x, y, k, fill) => {
  const p = (a, b) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`;
  return `<path d="M${p(0, .5)}Q${p(0, .4)} ${p(.1, .36)}L${p(.34, .24)}V${(y + .16 * k).toFixed(1)}H${(x + .62 * k).toFixed(1)}V${(y + .24 * k).toFixed(1)}L${p(.9, .34)}Q${p(1, .38)} ${p(1, .5)}V${(y + 1.28 * k).toFixed(1)}Q${p(1, 1.36)} ${p(.92, 1.36)}H${(x + .08 * k).toFixed(1)}Q${p(0, 1.36)} ${p(0, 1.28)}Z" fill="${fill}"/>` +
    `<rect x="${x + .3 * k}" y="${y}" width="${.36 * k}" height="${.17 * k}" fill="var(--shade)"/><path d="M${p(.7, .42)}L${p(.88, .48)}V${(y + .66 * k).toFixed(1)}L${p(.7, .58)}Z" fill="var(--ground)"/>`;
};
export default function draw(s, { w, h, fs, cover }) {
  const items = s.art.items.map(i => ({ ...i, n: s.N[i.id] })), max = items[0].n.value, base = h - fs * 2.75;
  const roots = items.map(i => Math.sqrt(i.n.value / max)), minGap = fs * 1.6;
  const k0 = Math.min((base - 4) / 1.36, (w - minGap * 2 - fs * 2) / roots.reduce((a, b) => a + b));
  const ks = roots.map(r => r * k0), slack = (w - ks.reduce((a, b) => a + b)) / 3;
  let x = slack / 2;
  return items.map((it, i) => {
    const k = ks[i], y = base - 1.36 * k, cx = x + k / 2, big = k > fs * 5; x += k + slack;
    return ink(jug(cx - k / 2, y, k, it.hot ? 'var(--hot)' : 'var(--body)')) +
      (big ? text(cx, y + k * 1.02, it.n.shown, Math.min(k * .25, 72), { mono: true, fill: it.hot ? 'var(--onhot)' : 'var(--line)' }) : text(cx, y - fs * .55, it.n.shown, fs * 1.3, { mono: true })) +
      it.label.map((t, j) => text(cx, base + fs * (1.25 + j * 1.15), t, fs)).join('');
  }).join('');
}
