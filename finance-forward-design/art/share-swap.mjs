// One share certificate against 1.135 of another. The extra strip is 13.5% of a certificate's width.
import { STROKE, box, label } from '../lib.mjs';

const cert = (x, y, w, h) => {
  const cx = x + w / 2, cy = y + h * .46, r = w * .15, teeth = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(y + h * .7 + Math.sin(a) * r).toFixed(1)}" r="${(r * .28).toFixed(1)}" fill="var(--shade)" stroke="none"/>`; }).join('');
  return box(x, y, w, h, 'var(--body)') + box(x + 13, y + 13, w - 26, h - 26, 'none', 'stroke-width="2.5"') +
    `<path d="M${cx - w * .27} ${y + h * .3}H${cx + w * .27}M${cx - w * .2} ${y + h * .385}H${cx + w * .2}M${cx - w * .27} ${cy}H${cx + w * .27}" fill="none" stroke-width="3"/>` +
    `<rect x="${cx - w * .2}" y="${y + h * .13}" width="${w * .4}" height="${h * .09}" fill="var(--inside)" stroke-width="3"/>${teeth}<circle cx="${cx}" cy="${y + h * .7}" r="${r * .8}" fill="var(--inside)" stroke-width="3"/>`;
};

export default function draw(s, { w, h, fs, cover }) {
  const extra = s.N.ratio.value - 1, top = 4, tw = cover ? 208 : 214, gap = cover ? 68 : 92, side = cover ? 46 : 84;
  const W = (w - tw - side - gap - 8) / (2 + extra), H = Math.min(h - fs * 2.75, W * 1.5);
  const x1 = 4, x2 = x1 + W + gap, strip = W * extra, xs = x2 + W;
  const eqx = x1 + W + gap / 2, ey = top + H / 2;
  const eq = `<text x="${eqx}" y="${ey + 10}" text-anchor="middle" font-family="var(--serif)" font-style="italic" font-weight="500" font-size="${cover ? 44 : 50}" fill="var(--label)" stroke="none">for</text>`;
  const mx = xs + strip / 2 + 9, my = top + H / 2, stripArt = box(xs, top, strip, H, 'var(--hot)') + `<text x="${mx}" y="${my}" transform="rotate(-90 ${mx} ${my})" text-anchor="middle" font-family="var(--mono)" font-weight="500" font-size="${cover ? 26 : 27}" ${cover ? 'data-foot' : ''} fill="var(--onhot)" stroke="none">${s.N.extra.shown}</text>`;
  const lb = top + H + fs * 1.2;
  // Price tags, one per closing date, hanging from one string.
  const th = (H - 24) / 3, tx = w - tw - 3, tags = ['1', '2', '3'].map((i, k) => {
    const y = top + 6 + k * (th + 9), n = s.N['v' + i], hole = tx + 27, my = y + th / 2;
    return `<path d="M${tx} ${my}L${tx + 24} ${y}H${tx + tw}V${y + th}H${tx + 24}Z" fill="var(--body)"/><circle cx="${hole}" cy="${my}" r="6" fill="var(--line)" stroke="none"/>` +
      `<text x="${tx + 46}" y="${my - fs * .2}" font-family="var(--sans)" font-weight="600" font-size="${fs}" fill="var(--line)" stroke="none">${n.tag}</text><text x="${tx + 46}" y="${my + fs * .95}" font-family="var(--mono)" font-weight="500" font-size="${fs}" fill="var(--line)" stroke="none">${n.shown}</text>`;
  }).join('');
  const sx = xs - 26, sy = top + H * .1, kx = tx - side / 3, string = [0, 1, 2].map(k => `M${sx} ${sy}C${sx + strip + 70} ${sy} ${kx} ${top + 6 + k * (th + 9) + th / 2} ${tx + 27} ${top + 6 + k * (th + 9) + th / 2}`).join('');
  return `<g stroke="var(--line)" stroke-width="${STROKE}" stroke-linejoin="round" stroke-linecap="round">${cert(x1, top, W, H)}${cert(x2, top, W, H)}${stripArt}<path d="${string}" fill="none" stroke="var(--halo)" stroke-width="7"/><path d="${string}" fill="none" stroke="var(--label)" stroke-width="3"/><circle cx="${sx}" cy="${sy}" r="9" fill="var(--line)" stroke="var(--body)" stroke-width="3"/>${tags}${eq}</g>` +
    label(x1 + W / 2, lb, [`1 Zscaler`, 'share'], fs, { anchor: 'middle' }) + label(x2 + (W + strip) / 2, lb, [`${s.N.ratio.shown} CrowdStrike`, 'shares'], fs, { anchor: 'middle' }) + label(tx + tw / 2 + 10, lb, ['Worth at', 'each close'], fs, { anchor: 'middle' });
}
