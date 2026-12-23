// Stacks of corporate cards. One card in a stack is one times yearly revenue, so stack height is the price multiple.
import { STROKE, ink, text } from '../lib.mjs';

export default function draw(s, { w, h, fs }) {
  const stacks = s.art.stacks.map(k => ({ ...k, n: s.N[k.id] })), max = Math.max(...stacks.map(k => k.n.value));
  const skew = 34, topH = 46, base = h - fs * 2.75, unit = (base - topH - fs * 1.7 - 4) / max, gap = w * .06, W = (w - gap * (stacks.length - 1)) / stacks.length;
  return stacks.map((k, i) => {
    const x = i * (W + gap) + 3, cw = W - skew - 6, H = k.n.value * unit, y = base - H, fill = k.hot ? 'var(--hot)' : 'var(--body)';
    const lines = Array.from({ length: Math.ceil(k.n.value) - 1 }, (_, j) => `M${x} ${base - (j + 1) * unit}h${cw}`).join('');
    const side = Array.from({ length: Math.ceil(k.n.value) - 1 }, (_, j) => `M${x + cw} ${base - (j + 1) * unit}l${skew} ${-topH * .55}`).join('');
    const chip = `<path d="M${x + skew + 26} ${y - topH + 11}h34l-9 15h-34Z" fill="var(--inside)" stroke-width="2.5"/><path d="M${x + cw * .56} ${y - 13}h${cw * .3}" stroke-width="3" fill="none"/>`;
    return ink(`<path d="M${x + cw} ${base}V${y}l${skew} ${-topH * .55}V${base - topH * .55}Z" fill="var(--shade)"/><path d="${side}" stroke-width="1.5" fill="none"/>` +
      `<rect x="${x}" y="${y}" width="${cw}" height="${H}" fill="${fill}"/><path d="${lines}" stroke="${k.hot ? 'var(--onhot)' : 'var(--line)'}" stroke-width="1.5" fill="none"/><rect x="${x}" y="${y}" width="${cw}" height="${H}" fill="none"/>` +
      `<path d="M${x} ${y}L${x + skew} ${y - topH * .55 - 12}H${x + cw + skew}L${x + cw} ${y}Z" fill="${fill}" stroke-width="${STROKE}"/>`) +
      text(x + cw / 2 + skew / 2, y - topH - fs * .25, k.n.shown, fs * 1.35, { mono: true }) +
      text(x + cw / 2, base + fs * 1.25, k.price, fs, {}) + text(x + cw / 2, base + fs * 2.4, k.when, fs, {});
  }).join('');
}
