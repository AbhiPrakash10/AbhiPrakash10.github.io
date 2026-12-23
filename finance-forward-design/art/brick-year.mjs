// A foundation wall of twelve equal bricks, one per month. The filled length is the months needed to earn a price drop back.
import { ink, label, text } from '../lib.mjs';

export default function draw(s, { w, h, fs, cover }) {
  const filled = s.N.months.value, bw = (w - 8) / 6.5, bh = Math.min(bw * .95, (h - fs * 5.2) / 2.45), base = h - fs * .5, top = base - bh * 2;
  const bricks = Array.from({ length: 12 }, (_, i) => {
    const row = Math.floor(i / 6), x = 4 + (i % 6) * bw + (row ? bw / 2 : 0), y = base - bh * (row + 1), f = Math.max(0, Math.min(1, filled - i));
    return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="var(--body)"/>` + (f ? `<rect x="${x}" y="${y}" width="${bw * f}" height="${bh}" fill="var(--hot)" ${f < 1 ? 'stroke-width="3"' : ''}/>` : '');
  }).join('');
  const ends = `<rect x="4" y="${top}" width="${bw / 2}" height="${bh}" fill="var(--shade)"/><rect x="${4 + bw * 6}" y="${top + bh}" width="${bw / 2}" height="${bh}" fill="var(--shade)"/>`;
  const names = Array.from({ length: 12 }, (_, i) => { const row = Math.floor(i / 6), f = filled - i; return text(4 + (i % 6 + .5) * bw + (row ? bw / 2 : 0), base - bh * (row + .5) + fs * .4, i + 1, fs * 1.15, { mono: true, fill: f >= 1 ? 'var(--onhot)' : 'var(--line)' }); }).join('');
  const slab = top - fs * .75, y = slab - fs * 2.5, px = 4 + bw * filled * .5;
  return ink(bricks + ends + `<rect x="2" y="${slab}" width="${w - 6}" height="${fs * .75}" fill="var(--shade)"/>`) + names +
    label(4, y, [`${s.N.drop.shown} price drop,`, `earned back in ${s.N.months.shown} months`], fs * 1.12) +
    text(w - 4, y + fs * 1.3, 'One brick = one month', fs, { anchor: 'end' });
}
