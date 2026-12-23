// In-article bar chart: finding as the title, bars from zero, solid for actual and hatched for expected, an optional dashed reference, data saved beside it.
import { B, C, esc } from './lib.mjs';

export default function barChart(s, f, col, { seal, wordmark }) {
  const x0 = 72, w = 1312, h = 560, top = 34, base = h - 100, max = Math.max(...f.bars.map(b => s.N[b.id].value)) * 1.18, y = v => base - v / max * (base - top);
  // With many bars, the reference label gets its own space on the right.
  const plot = f.ref && f.bars.length > 3 ? w - 226 : w, slot = plot / f.bars.length, bw = Math.min(200, slot * .84), ry = f.ref ? y(s.N[f.ref.id].value) : 0;
  const bars = f.bars.map((b, i) => {
    const n = s.N[b.id], cx = slot * i + bw / 2 + 8, t = y(n.value), tx = cx - bw / 2;
    return `<rect x="${cx - bw / 2}" y="${t}" width="${bw}" height="${base - t}" fill="${b.expected ? 'url(#expected)' : C[col.band]}" stroke="${C.ink}" stroke-width="3" ${b.expected ? 'stroke-dasharray="14 10"' : ''}/>
<text x="${tx}" y="${t - 18}" font-family="var(--mono)" font-weight="500" font-size="44" fill="${C.ink}">${n.shown}</text>${b.change ? `<text x="${tx + 208}" y="${t - 18}" font-family="var(--mono)" font-size="34" fill="${C.ink}">${esc(b.change)}</text>` : ''}
<text x="${cx - bw / 2}" y="${base + 42}" font-size="34" font-weight="600" fill="${C.ink}">${esc(b.label)}</text><text x="${cx - bw / 2}" y="${base + 80}" font-size="32" fill="${C.muted}">${esc(b.note)}</text>`;
  }).join('');
  const html = `<div class="page" style="width:${B.size.figure.w}px;height:${B.size.figure.h}px;background:${C.card};flex-direction:column;padding:56px ${x0}px 34px">
<h1 style="font-family:var(--serif);font-weight:600;font-size:56px;line-height:1.08;letter-spacing:-.02em;text-wrap:balance">${esc(f.title)}</h1>
<p style="font-size:32px;line-height:1.25;color:${C.muted};margin-top:14px">${esc(f.measure)}</p>
<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="margin-top:6px;overflow:visible" font-family="var(--sans)">${f.bars.some(b => b.expected) ? `<defs><pattern id="expected" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="${C.card}"/><rect width="8" height="16" fill="${C[col.band]}"/></pattern></defs>` : ''}${bars}
<path d="M0 ${base}H${w}" stroke="${C.ink}" stroke-width="2.5"/>
${!f.ref ? '' : f.bars.map((_, i) => `<path d="M${slot * i + 8} ${ry}H${slot * i + 8 + bw}" stroke="${C[col.on]}" stroke-width="3" stroke-dasharray="14 10"/><path d="M${slot * i + 8 + bw} ${ry}H${slot * (i + 1) + 8 - (i === f.bars.length - 1 && plot === w ? 8 : 0)}" stroke="${C.ink}" stroke-width="3" stroke-dasharray="14 10"/>`).join('')}
${(f.ref?.label ?? []).map((t, i) => `<text x="${w}" y="${ry + 44 + i * 39}" text-anchor="end" font-size="32" font-weight="600" fill="${C.ink}">${esc(t)}</text>`).join('')}
</svg>
<div style="margin-top:auto"><p style="font-size:24px;line-height:1.3;color:${C.muted}"><small style="font-size:24px">${esc(f.source)}</small></p>
<div class="foot" style="margin-top:14px">${seal(48, false)}${wordmark(32)}<small style="font-size:22px;color:${C.muted}">${B.disclaimer}</small></div></div></div>`;
  const q = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = ['label,value,kind,as_of,source,url', ...[...f.bars.map(b => [b.label, b.id]), ...(f.ref ? [[f.ref.label.join(' '), f.ref.id]] : [])].map(([l, id]) => { const n = s.N[id]; return [q(l), +n.value.toFixed(3), n.kind, n.asOf, q(n.source), n.url].join(','); })].join('\n') + '\n';
  return { html, csv };
}
