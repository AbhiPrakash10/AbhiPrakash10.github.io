// node classic.mjs carousel <piece.json> <outdir>     writes 1.png, 2.png, 3.png
// node classic.mjs article  <spec.json>  <outdir>     writes <prefix>-cover.png and <prefix>-<chart>.png
// Takes the two older input files and draws them with this system. A story with the same headline supplies the drawn first slide.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { B, columnOn, here, loadStory } from './lib.mjs';
import { camera, card, listSlide, numbersSlide, plainCard, plainCover, rowsFigure, viewSlide } from './page.mjs';

const [mode, file, dir] = process.argv.slice(2);
if (!['carousel', 'article'].includes(mode) || !file || !dir) { console.error('usage: node classic.mjs carousel|article <input.json> <outdir>'); process.exit(2); }
const d = JSON.parse(readFileSync(file)), problems = [];
const columnId = name => { const id = Object.keys(B.columns).find(k => B.columns[k].name.toLowerCase() === String(name).trim().toLowerCase()); if (!id) throw new Error(`unknown column "${name}"`); return id; };
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const sentence = t => t === t.toUpperCase() ? t[0] + t.slice(1).toLowerCase() : t;
const plain = t => t.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
const { w, h } = B.size.card, cam = await camera(resolve(dir));

const check = v => { if (typeof v === 'string' && /\u2014/.test(v)) problems.push(`em dash in "${v}"`); else if (v && typeof v === 'object') Object.values(v).forEach(check); };
check(d);
if (mode === 'carousel') {
  const title = plain(d.t.join(' '));
  // Stories live beside this file, and in the project's shared folder when it is mounted. A working title never matches.
  const homes = [here, '/mnt/project-files/design-system'].map(p => join(p, 'stories')).filter(existsSync);
  const found = homes.flatMap(p => readdirSync(p).filter(f => f.endsWith('.json')).map(f => join(p, f))).find(f => { const t = plain(JSON.parse(readFileSync(f)).article ?? ''); return t && (t.startsWith(title) || title.startsWith(t)); });
  const story = found && loadStory(found), column = columnId(d.k), col = columnOn(story?.column ?? column, story?.date ?? d.date ?? today);
  const s = { column, lines: d.t, dek: d.d, ...story, slides: story?.slides ?? { numbers: d.n?.map(([big, text]) => ({ big, text })), list: d.l, listTitle: d.lk && sentence(d.lk), source: d.src ?? 'Sources and dates are in the full article.' } };
  s.slides.view ??= d.v; s.slides.viewLabel ??= d.vk && sentence(d.vk); s.slides.close = 'Full piece at the link in bio. Follow @financeforward_1 for more.';
  if (story) await cam.shoot('1', card(s, col, (await import(join(dirname(found), '..', 'art', `${s.art.draw}.mjs`))).default), w, h);
  else await cam.shoot('1', plainCard(s, col), w, h);
  await cam.shoot('2', s.slides.list ? listSlide(s, col) : numbersSlide(s, col), w, h);
  await cam.shoot('3', viewSlide(s, col), w, h);
  console.log(story ? `drawn card from ${story.slug}` : 'no story file with this headline, so slide 1 is the headline card');
} else {
  const date = d.date ?? resolve(file).match(/\d{4}-\d\d-\d\d/)?.[0] ?? today, col = columnOn(columnId(d.kicker), date);
  const s = { lines: d.title, dek: d.dek.join(' '), stats: d.stats.map(([big, ...text]) => ({ big, text: text.reduce((a, b) => a + (/^[A-Z]/.test(b) && !/[.,:]$/.test(a) ? ', ' : ' ') + b) })), sources: `Sources: ${d.sources}` };
  await cam.shoot(`${d.prefix}-cover`, plainCover(s, col), B.size.cover.w, B.size.cover.h);
  const c = d.chart, hot = c && Math.max(0, c.rows.findIndex(r => r[3] === 'gold'));
  if (c) await cam.shoot(`${d.prefix}-${c.name}`, rowsFigure({ title: c.title, measure: c.subtitle, note: `${c.note} Sources: ${d.sources}`, rows: c.rows.map(([label, value, shown], i) => ({ label, value, shown, hot: i === hot })) }, col), B.size.figure.w, B.size.figure.h);
}
await cam.close();
problems.push(...cam.failures);
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
