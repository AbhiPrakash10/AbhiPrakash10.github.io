// Page layouts and the camera: card, cover, carousel slides, and the check that runs on every image.
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { B, C, esc, here } from './lib.mjs';


const svg = f => readFileSync(join(here, 'artwork', f), 'utf8');
export const faces = (base = 'fonts') => [['Newsreader', 'normal', '400 700', /newsreader.*normal|newsreader(?!.*italic)/i], ['Newsreader', 'italic', '400 700', /newsreader.*italic/i], ['Source Sans 3', 'normal', '400 700', /source.*sans/i], ['IBM Plex Mono', 'normal', '400', /plex.*400/i], ['IBM Plex Mono', 'normal', '500', /plex.*500/i]]
  .map(([n, st, w, re]) => { const f = readdirSync(join(here, 'fonts')).find(x => x.endsWith('.woff2') && re.test(x)); if (!f) throw new Error(`font file missing: ${n} ${st}`); return `@font-face{font-family:'${n}';font-style:${st};font-weight:${w};src:url(${base}/${encodeURIComponent(f)})}`; }).join('');

// On the page, the highlighted part wears the column's color. On a panel of that color, it wears the column's pop color.
const ground = (bg, col, panel) => {
  const hot = panel ? col.pop : col.band, v = { ground: bg, line: C.ink, label: panel ? C[col.on] : C.ink, halo: bg, body: C.card, inside: panel ? C.paper : C.tan, shade: panel ? C.tan : C.rule, glass: C.glass, hot: C[hot], edge: panel && hot === 'ink' ? C.paper : C.ink, onhot: panel ? (hot === 'ink' ? C.paper : C.ink) : C[col.on] };
  return Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(';');
};
export const badge = (col, px) => `<svg width="${px}" height="${px}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${col.badge}</svg>`;
export const wordmark = px => `<span style="font-family:var(--serif);font-weight:600;font-size:${px}px;letter-spacing:-0.02em;line-height:1;white-space:nowrap">${B.name[0]} <span style="font-style:italic;font-weight:500">${B.name[1]}</span></span>`;
export const seal = (px, dark) => svg(dark ? 'seal-simplified-reversed.svg' : 'seal-simplified.svg').replace(/width="\d+" height="\d+"/, `width="${px}" height="${px}"`);
const kicker = (s, col, fs, chip) => `<div class="kick" style="font-size:${fs}px">${chip ? `<span class="chip" style="background:${C[col.band]};color:${C[col.on]}">${badge(col, fs * 1.5)}</span>` : badge(col, fs * 1.7)}<b>${esc(col.name)}</b></div>`;
const tag = (s, fs) => s.tag ? `<span class="tag" style="font-size:${fs}px">${esc(s.tag)}</span>` : '';
const split = (s, fs, stacked) => !s.split ? '' : `<div class="split${stacked ? ' stacked' : ''}" style="font-size:${fs}px"><div class="inv"><i>Investor</i><p data-fit>${esc(s.split.investor)}</p></div><div class="adv"><i>Advisor</i><p data-fit>${esc(s.split.advisor)}</p></div><span class="point">${esc(s.split.on)}</span></div>`;

const css = () => `${faces(pathToFileURL(join(here, 'fonts')).href)}
:root{--serif:'Newsreader',serif;--sans:'Source Sans 3',sans-serif;--mono:'IBM Plex Mono',monospace}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:var(--sans);color:${C.ink};font-variant-numeric:lining-nums}
.page{position:relative;overflow:hidden;display:flex}
.kick{display:flex;align-items:center;gap:14px}.chip{display:grid;padding:7px}.kick b{font-weight:600}.kick svg{flex:none}
.tag{border:2.5px dashed currentColor;padding:.18em .7em;font-weight:600}
.big{font-family:var(--serif);font-weight:600;letter-spacing:-.035em;line-height:.9;white-space:nowrap}
.line{font-family:var(--serif);font-weight:500;line-height:1.1;letter-spacing:-.01em;text-wrap:balance}
.split{position:relative;display:grid;grid-template-columns:1fr 1fr;color:${C.ink}}
.split i{font-style:normal;font-weight:700;font-size:.74em;display:block}.split p{font-family:var(--serif);font-weight:600;line-height:1.1;white-space:nowrap}
.inv{background:${C.investorWash};border-left:10px solid ${C.investor}}.inv i{color:${C.investor}}
.adv{background:${C.advisorWash};border-right:10px solid ${C.advisor};text-align:right}.adv i{color:${C.advisor}}
.split>div{padding:.55em .7em .6em}.point{position:absolute;left:50%;transform:translateX(-50%);top:-.62em;background:${C.disagree};color:${C.paper};font-family:var(--serif);font-style:italic;font-weight:600;font-size:.86em;line-height:1;padding:.3em .8em .38em;white-space:nowrap}
.stacked{grid-template-columns:1fr}.stacked .adv{text-align:left;border-right:0;border-left:10px solid ${C.advisor}}.stacked>div{padding:.42em .7em .5em}.stacked .adv{padding-top:.85em}.stacked .inv{padding-bottom:.85em}
.stacked .point{top:50%;left:auto;right:22px;transform:translateY(-50%)}
.foot{display:flex;align-items:center;gap:14px}.foot small{margin-left:auto}
.num{font-family:var(--mono);font-variant-numeric:tabular-nums}`;

// A currency sign next to a four collides at display size, so it gets a hair of space.
const big = t => esc(t).replace(/^([£€])/, '$1\u200a');
export const card = (s, col, draw) => {
  const body = C.paper, M = B.margin, band = 462, ah = s.split ? 452 : 604;
  return `<div class="page" style="width:1080px;height:1350px;background:${body};flex-direction:column">
<div style="height:${band}px;flex:none;background:${C[col.band]};color:${C[col.on]};padding:42px ${M}px 28px;display:flex;flex-direction:column;${ground(C[col.band], col, true)}">
<div style="display:flex;align-items:center;justify-content:space-between">${kicker(s, col, 32)}${tag(s, 28) || `<span style="font-size:28px">${esc(s.subject)}</span>`}</div>
<div class="big" data-fit style="font-size:178px;margin-top:auto">${big(s.idea.big)}</div>
<div class="line" style="font-size:47px;margin-top:26px" data-fit>${esc(s.idea.line)}</div></div>
<div style="flex:1;min-height:0;padding:28px ${M}px 0;display:flex;flex-direction:column;${ground(body, col, false)}">
<svg width="936" height="${ah}" viewBox="0 0 936 ${ah}" style="overflow:visible">${draw(s, { w: 936, h: ah, fs: 27 })}</svg>
<p style="font-size:24px;line-height:1.28;margin-top:14px;color:${C.muted}">${esc(s.art.proof)}${/[.”]$/.test(s.art.proof) ? '' : '.'} ${esc(s.art.simplified)}</p>
<div style="margin-top:auto">${split(s, 42)}</div>
<div class="foot" style="margin:24px 0 30px">${seal(58, false)}${wordmark(36)}<small style="font-size:22px;color:${C.muted}">${B.disclaimer}</small></div></div></div>`;
};

// Cover: words on a bright page, drawing on a panel in the column's color. The left side stays light. The tag, if any, sits top right, level with the column label.
export const cover = (s, col, draw, H = 800, pad = 0) => {
  const bg = C.paper, P = 866, aw = P - 88, ah = H - 386;
  return `<div class="page" style="width:1456px;height:${H + 2 * pad}px;background:${bg}">
<div style="width:${1456 - P}px;padding:${pad + 44}px 40px ${pad + 32}px 52px;display:flex;flex-direction:column;${ground(bg, col, false)}">
${kicker(s, col, 32, true)}
<h1 data-fit style="font-family:var(--serif);font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.025em;margin-top:26px;height:${s.split ? Math.min(H - 520, 204) : H - 330}px;text-wrap:balance">${esc(s.headline)}</h1>
<div style="margin-top:auto">${split(s, 44, true)}</div>
<div class="foot" style="margin-top:26px">${seal(56, false)}${wordmark(36)}</div></div>
<div style="position:relative;width:${P}px;background:${C[col.band]};color:${C[col.on]};padding:${pad + 40}px 44px ${pad + 28}px;display:flex;flex-direction:column;${ground(C[col.band], col, true)}">
<div style="display:flex;align-items:flex-end;gap:28px;height:150px"><div class="big" data-fit style="font-size:150px;flex:none;max-width:560px">${big(s.idea.big)}</div></div>
${s.tag ? `<div style="position:absolute;top:${pad + 44}px;right:44px;display:flex">${tag(s, 32)}</div>` : ''}
<div class="line" data-fit style="font-size:38px;margin-top:12px;height:84px">${esc(s.idea.line)}</div>
<svg width="${aw}" height="${ah}" viewBox="0 0 ${aw} ${ah}" style="overflow:visible;margin-top:14px">${draw(s, { w: aw, h: ah, fs: 32, cover: true })}</svg>
<small style="font-size:22px;line-height:1.25;margin-top:auto">${esc(s.art.credit)}<br>${B.disclaimer}</small></div></div>`;
};

const wrap = html => `<!doctype html><meta charset="utf-8"><style>${css()}</style>${html}`;

// Runs in the page: shrink text to fit, then report anything cut off, overlapping, or too small.
const inspect = ({ min }) => {
  const bad = [];
  for (const el of document.querySelectorAll('[data-fit]')) {
    const start = parseFloat(getComputedStyle(el).fontSize); let f = start;
    const over = () => el.scrollWidth > el.clientWidth + 1 || (el.style.height && el.scrollHeight > el.clientHeight + 1) || el.getBoundingClientRect().right > el.parentElement.getBoundingClientRect().right - parseFloat(getComputedStyle(el.parentElement).paddingRight) + 1;
    while (over() && f > start * .5) el.style.fontSize = (f -= 1) + 'px';
    if (over()) bad.push(`does not fit: ${el.textContent}`);
  }
  const page = document.querySelector('.page').getBoundingClientRect(), boxes = [];
  const walk = document.createTreeWalker(document.querySelector('.page'), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const t = walk.currentNode; if (!t.textContent.trim()) continue;
    const r = document.createRange(); r.selectNodeContents(t); const p = t.parentElement, fs = parseFloat(getComputedStyle(p).fontSize);
    const foot = p.closest('.foot,small,[data-foot]') || p.closest('svg[aria-label*="seal"]');
    if (!foot && fs < min - .01) bad.push(`text ${fs}px is under ${min}px: ${t.textContent.trim()}`);
    for (const q of r.getClientRects()) { const pad = q.height * .2; boxes.push({ s: t.textContent.trim(), n: t, l: q.left, r: q.right, t: q.top + pad, b: q.bottom - pad }); }
  }
  for (const b of boxes) if (b.l < page.left + 12 || b.r > page.right - 12 || b.t < page.top + 8 || b.b > page.bottom - 8) bad.push(`touches the edge: ${b.s}`);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.n !== b.n && a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1) bad.push(`overlap: "${a.s}" and "${b.s}"`); }
  return bad;
};

// Carousel slide 2: up to three numbers, the first on the column's color.
export const numbersSlide = (s, col, page = '2') => {
  const rows = s.slides.numbers.map((r, i) => `<div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:20px ${B.margin}px 0;${i ? `border-top:3px solid ${C.rule}` : `background:${C[col.band]};color:${C[col.on]}`}"><div class="big" data-fit style="font-size:${i ? 132 : 168}px;letter-spacing:-.03em">${big(r.big)}</div><p style="font-size:40px;line-height:1.2;margin-top:18px;font-weight:600;text-wrap:balance">${esc(r.text)}</p></div>`).join('');
  return `<div class="page" style="width:1080px;height:1350px;background:${C.paper};flex-direction:column"><div style="padding:42px ${B.margin}px 30px;display:flex;justify-content:space-between;align-items:center">${kicker(s, col, 32, true)}<span class="num" style="font-size:28px">${page}</span></div>${rows}
<div style="padding:22px ${B.margin}px 30px;border-top:3px solid ${C.rule}"><p style="font-size:24px;line-height:1.3;color:${C.muted}">${esc(s.slides.source)}</p>${footer(20)}</div></div>`;
};
// Carousel slide 3: the article's own view, full color.
export const viewSlide = (s, col) => `<div class="page" style="width:1080px;height:1350px;background:${C[col.band]};color:${C[col.on]};flex-direction:column;padding:42px ${B.margin}px 30px">
<div style="display:flex;justify-content:space-between;align-items:center">${kicker(s, col, 32)}<span style="font-size:28px">${esc(s.slides.viewLabel ?? 'My view')}</span></div>
<p data-fit style="font-family:var(--serif);font-weight:500;font-size:76px;line-height:1.1;letter-spacing:-.015em;margin:auto 0;height:800px;display:flex;align-items:safe center"><span>${esc(s.slides.view)}</span></p>
<p style="font-size:34px;font-weight:600">Abhi Prakash, Finance Forward</p>
<p style="font-size:30px;margin-top:10px">${esc(s.slides.close ?? 'Read the full piece in the newsletter.')}</p>
<div style="background:${C.paper};color:${C.ink};margin:34px -${B.margin}px -30px;padding:4px ${B.margin}px 30px">${footer(20)}</div></div>`;
// First slide for a piece that has no drawing yet: the headline carries it.
export const plainCard = (s, col) => `<div class="page" style="width:1080px;height:1350px;background:${C.paper};flex-direction:column">
<div style="height:850px;flex:none;background:${C[col.band]};color:${C[col.on]};padding:42px ${B.margin}px 44px;display:flex;flex-direction:column">${kicker(s, col, 32)}<h1 data-fit style="font-family:var(--serif);font-weight:600;font-size:136px;line-height:.98;letter-spacing:-.03em;text-wrap:balance;margin-top:auto;height:640px;display:flex;align-items:safe end"><span>${esc(s.lines.join(' '))}</span></h1></div>
<div style="flex:1;padding:44px ${B.margin}px 30px;display:flex;flex-direction:column"><p class="line" style="font-size:44px;line-height:1.2">${esc(s.dek)}</p><div style="margin-top:auto">${footer(20)}</div></div></div>`;
const footer = top => `<div class="foot" style="margin-top:${top}px">${seal(58, false)}${wordmark(36)}<small style="font-size:22px;color:${C.muted}">${B.disclaimer}</small></div>`;

// Carousel slide 2 for a framework piece: three to seven short items.
export const listSlide = (s, col, page = '2') => `<div class="page" style="width:1080px;height:1350px;background:${C.paper};flex-direction:column"><div style="padding:42px ${B.margin}px 30px;display:flex;justify-content:space-between;align-items:center">${kicker(s, col, 32, true)}<span class="num" style="font-size:28px">${page}</span></div>
<div class="line" data-fit style="font-size:62px;background:${C[col.band]};color:${C[col.on]};padding:34px ${B.margin}px 40px">${esc(s.slides.listTitle)}</div>
${s.slides.list.map((t, i) => `<div style="flex:1;display:flex;align-items:center;gap:34px;padding:0 ${B.margin}px;${i ? `border-top:3px solid ${C.rule}` : ''}"><span class="big" style="font-size:84px;width:62px">${i + 1}</span><p style="font-size:${s.slides.list.length > 5 ? 38 : 44}px;line-height:1.15;font-weight:600">${esc(t)}</p></div>`).join('')}
<div style="padding:12px ${B.margin}px 30px;border-top:3px solid ${C.rule}">${footer(20)}</div></div>`;
// Substack cover for a piece that has no drawing yet: the headline and four figures carry it.
export const plainCover = (s, col) => `<div class="page" style="width:1456px;height:970px;background:${C.paper}">
<div style="width:760px;padding:44px 52px 34px;display:flex;flex-direction:column">${kicker(s, col, 34, true)}<h1 data-fit style="font-family:var(--serif);font-weight:600;font-size:92px;line-height:1;letter-spacing:-.025em;text-wrap:balance;margin-top:30px;height:390px"><span>${esc(s.lines.join(' '))}</span></h1><p style="font-size:33px;line-height:1.25">${esc(s.dek)}</p><div class="foot" style="margin-top:auto">${seal(54, false)}${wordmark(40)}</div></div>
<div style="width:696px;background:${C[col.band]};color:${C[col.on]};padding:44px 48px 30px;display:flex;flex-direction:column"><div class="big" data-fit style="font-size:170px;margin-top:14px">${big(s.stats[0].big)}</div><p style="font-size:36px;line-height:1.2;font-weight:600;margin-top:18px">${esc(s.stats[0].text)}</p>
${s.stats.slice(1).map(n => `<div style="display:flex;align-items:center;gap:28px;border-top:3px solid currentColor;margin-top:22px;padding-top:16px"><span class="num" style="font-size:44px;font-weight:500;width:210px;flex:none">${esc(n.big)}</span><span style="font-size:32px;line-height:1.15">${esc(n.text)}</span></div>`).join('')}
<small style="font-size:22px;line-height:1.3;margin-top:auto;padding-top:14px">${esc(s.sources)}<br>${B.disclaimer}</small></div></div>`;
// In-article figure with horizontal bars from zero, for long labels. One bar is highlighted.
export const rowsFigure = (f, col) => { const max = Math.max(...f.rows.map(r => r.value)); return `<div class="page" style="width:${B.size.figure.w}px;height:${B.size.figure.h}px;background:${C.card};flex-direction:column;padding:56px 72px 34px">
<h1 style="font-family:var(--serif);font-weight:600;font-size:56px;line-height:1.08;letter-spacing:-.02em;text-wrap:balance">${esc(f.title)}</h1><p style="font-size:32px;line-height:1.25;color:${C.muted};margin-top:14px">${esc(f.measure)}</p>
<div style="flex:1;display:flex;flex-direction:column;justify-content:space-evenly;padding:14px 0">${f.rows.map(r => `<div><p style="font-size:32px;font-weight:600;line-height:1.2">${esc(r.label)}</p><div style="display:flex;align-items:center;gap:20px;margin-top:6px"><div style="height:44px;width:${(r.value / max * 1010).toFixed(1)}px;background:${r.hot ? C[col.band] : C.rule};border:3px solid ${C.ink}"></div><span class="num" style="font-size:36px;font-weight:500;white-space:nowrap">${esc(r.shown)}</span></div></div>`).join('')}</div>
<small style="font-size:24px;line-height:1.3;color:${C.muted}">${esc(f.note)}</small>${footer(14)}</div>`; };

// Opens a browser and returns shoot(name, html, w, h, scale). Problems found in the page collect in failures.
export async function camera(out) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), pages = [], failures = [], tmp = mkdtempSync(join(tmpdir(), 'ff-'));
  const shoot = async (name, html, w, h, scale = 1) => {
    const p = await browser.newPage({ viewport: { width: Math.round(w / scale), height: Math.round(h / scale) }, deviceScaleFactor: scale });
    const file = join(tmp, 'page.html'); writeFileSync(file, wrap(html));
    await p.goto('file://' + file); await p.evaluate(() => document.fonts.ready);
    const missing = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'error').map(f => f.family));
    const bad = [...missing.map(f => `font did not load: ${f}`), ...await p.evaluate(inspect, { min: Math.round(w / scale * B.minTextShare) })];
    await p.screenshot({ path: join(out, name + '.png') }); await p.close();
    pages.push(name); for (const b of bad) failures.push(`${name}: ${b}`);
  };
  return { shoot, pages, failures, close: async () => { await browser.close(); rmSync(tmp, { recursive: true }); } };
}
