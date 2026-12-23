// Shared pieces: the brand, story files, number lookups and the checks that run before anything is drawn.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = dirname(fileURLToPath(import.meta.url));
export const B = JSON.parse(readFileSync(join(here, 'brand.json')));
export const C = B.color;
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec';
const ADVICE = /\b(buy now|sell now|price target|undervalued|overvalued|no-brainer|guaranteed returns?|strong buy|must own)\b/i;

// The column with the color it wears in the week of this date.
export function columnOn(id, date) {
  const R = B.rotation, n = R.colors.length, day = Object.keys(B.columns).indexOf(id);
  const week = Math.floor((Date.parse(date) - Date.parse(R.start)) / (7 * 864e5));
  if (day < 0 || Number.isNaN(week)) throw new Error(`no color for column "${id}" on date "${date}"`);
  return { ...B.columns[id], ...Object.fromEntries(Object.entries(R.colors[(((day + week * R.step) % n) + n) % n]).map(([k, v]) => [k === 'name' ? 'colorName' : k, v])) };
}

// WCAG contrast between two hex colors.
export const contrast = (a, b) => {
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + .05) / (y + .05);
};

// Every text and ground pairing the layouts use.
export function contrastReport() {
  const pairs = [['ink', 'paper'], ['ink', 'card'], ['muted', 'paper'], ['paper', 'disagree'], ['investor', 'investorWash'], ['advisor', 'advisorWash'], ['ink', 'investorWash'], ['ink', 'advisorWash']];
  for (const c of B.rotation.colors) pairs.push([c.on, c.band], [c.pop === 'ink' ? 'paper' : 'ink', c.pop]);
  return [...new Set(pairs.map(p => p.join(' on ')))].map(k => { const [t, g] = k.split(' on '); return { pair: k, ratio: +contrast(C[t], C[g]).toFixed(2) }; });
}

const fmt = (v, f) => f.replace(/#(?:,)?(\.0+)?/, m => { const d = (m.match(/0/g) ?? []).length; return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); });

// Works out derived numbers from sourced ones, then fills every {{id}} in the story text.
export function loadStory(file) {
  const s = JSON.parse(readFileSync(file)), N = {}, bad = [];
  for (const n of s.numbers) {
    if (n.calc) {
      if (!/^[\w\s+\-*/().]+$/.test(n.calc)) throw new Error(`calc for ${n.id} has a character that is not allowed`);
      const ids = [...new Set(n.calc.match(/[a-z]\w*/gi) ?? [])];
      n.value = Function(...ids, `"use strict";return (${n.calc})`)(...ids.map(i => { if (!N[i]) throw new Error(`calc for ${n.id} uses ${i} before it is defined`); return N[i].value; }));
    }
    n.shown = fmt(n.value, n.format);
    N[n.id] = n;
    if (!n.source || !n.asOf || !['sourced', 'derived', 'illustration', 'estimate'].includes(n.kind)) bad.push(`number ${n.id} needs a source, a date and a kind`);
    if (n.kind !== 'illustration' && !/^https:/.test(n.url ?? '')) bad.push(`number ${n.id} has no source link`);
  }
  s.N = N;
  const walk = (v, path) => {
    if (typeof v === 'string') {
      const plain = v.replace(/\{\{\w+\}\}/g, '').replace(new RegExp(`(?:${MONTHS})( \\d{1,2}(?!\\d))?(, \\d{4}| \\d{4})?`, 'g'), '').replace(/Form (?:8-K|10-[QK])|S&P 500|Pulse 2\.0|https?:\S+/g, '').replace(/(?<![$£\d.,])\b20[2-3]\d\b(?![\d%]|[.,]\d)/g, '');
      if (/\d/.test(plain) && !/\.(id|from)$/.test(path)) bad.push(`${path}: "${v}" has a number typed by hand; use {{id}}`);
      if (/\u2014/.test(v)) bad.push(`${path}: em dash`);
      if (ADVICE.test(v)) bad.push(`${path}: advice or hype wording`);
      if (/\.id$/.test(path)) return v;
      return v.replace(/\{\{(\w+)\}\}/g, (_, i) => { if (!N[i]) { bad.push(`${path}: unknown number ${i}`); return '?'; } return N[i].shown; });
    }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${path}.${i}`));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, `${path}.${k}`)]));
    return v;
  };
  for (const k of ['headline', 'idea', 'split', 'art', 'alt', 'figures', 'slides']) if (s[k]) s[k] = walk(s[k], k);
  if (s.idea.big.length > 12) bad.push('idea.big is longer than 12 characters');
  if (s.idea.line.trim().split(/\s+/).length > 14) bad.push('idea.line is longer than 14 words');
  if (!/^\d{4}-\d\d-\d\d$/.test(s.date ?? '')) bad.push('the story needs a publication date, which sets its color');
  if (!B.columns[s.column]) bad.push(`unknown column ${s.column}`);
  if (!s.alt?.card || !s.alt?.cover) bad.push('alt text is missing');
  if (!s.art?.sources?.length || !s.art?.simplified) bad.push('the drawing needs sources and a note on what was simplified');
  if (s.split && !s.split.from) bad.push('split.from must say where the article states the disagreement');
  for (const r of contrastReport()) if (r.ratio < 4.5) bad.push(`contrast ${r.pair} is ${r.ratio}`);
  if (bad.length) throw new Error(`${file} not rendered:\n- ${bad.join('\n- ')}`);
  return s;
}

// Drawing helpers. Colors are CSS variables set by the layout, so a drawing never names a color.
export const STROKE = 4.5;
export const box = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
export const label = (x, y, lines, fs, { anchor = 'start', mono = false } = {}) => [].concat(lines).map((t, i) =>
  `<text x="${x}" y="${y + i * fs * 1.18}" text-anchor="${anchor}" font-size="${fs}" fill="var(--label)" font-family="${mono && i === 0 ? 'var(--mono)' : 'var(--sans)'}" font-weight="${mono && i === 0 ? 500 : 600}">${esc(t)}</text>`).join('');
// A pointer line with a halo so it reads over light and dark parts; it ends in a dot on the part it names.
export const pointer = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--halo)" stroke-width="8" fill="none"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--label)" stroke-width="3" fill="none"/><circle cx="${x2}" cy="${y2}" r="8" fill="var(--label)" stroke="var(--halo)" stroke-width="3"/>`;

// One line of text inside a drawing.
export const text = (x, y, t, fs, { anchor = 'middle', fill = 'var(--label)', mono = false, weight = mono ? 500 : 600, extra = '' } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="var(--${mono ? 'mono' : 'sans'})" font-weight="${weight}" font-size="${fs}" fill="${fill}" stroke="none" ${extra}>${esc(t)}</text>`;
export const ink = body => `<g stroke="var(--line)" stroke-width="${STROKE}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
