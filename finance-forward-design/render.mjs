// node render.mjs [story ...]   Renders every size for each story into out/. No image is assembled by hand.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { B, columnOn, here, loadStory, contrastReport } from './lib.mjs';
import { camera, card, cover, numbersSlide, seal, viewSlide, wordmark } from './page.mjs';
import barChart from './chart.mjs';

const only = process.argv.slice(2), out = join(here, 'out'), cam = await camera(out);
const files = readdirSync(join(here, 'stories')).filter(f => f.endsWith('.json') && (!only.length || only.includes(f.replace('.json', ''))));
for (const n of only) if (!files.includes(n + '.json')) cam.failures.push(`no story file called ${n}`);
for (const f of files) {
  const s = loadStory(join(here, 'stories', f)), col = columnOn(s.column, s.date), draw = (await import(`./art/${s.art.draw}.mjs`)).default;
  const { card: k, cover: v, link: l, figure: g } = B.size, alt = [`Card: ${s.alt.card}`, `Cover: ${s.alt.cover}`];
  await cam.shoot(`${s.slug}-card`, card(s, col, draw), k.w, k.h);
  await cam.shoot(`${s.slug}-cover`, cover(s, col, draw, 800, (v.h - 800) / 2), v.w, v.h);
  await cam.shoot(`${s.slug}-link`, cover(s, col, draw, 765), l.w, l.h, l.w / v.w);
  if (s.slides) { await cam.shoot(`${s.slug}-slide2`, numbersSlide(s, col), k.w, k.h); alt.push('Slide 2: ' + s.slides.numbers.map(n => `${n.big}: ${n.text}`).join('. ') + '.'); }
  if (s.slides?.view) { await cam.shoot(`${s.slug}-slide3`, viewSlide(s, col), k.w, k.h); alt.push(`Slide 3: ${s.slides.view}`); }
  for (const fig of s.figures ?? []) {
    const { html, csv } = barChart(s, fig, col, { seal, wordmark });
    await cam.shoot(`${s.slug}-${fig.id}`, html, g.w, g.h); writeFileSync(join(out, `${s.slug}-${fig.id}.csv`), csv); alt.push(`${fig.id}: ${fig.alt}`);
  }
  writeFileSync(join(out, `${s.slug}-alt.txt`), alt.join('\n\n') + '\n');
}
await cam.close();
console.log(`rendered ${cam.pages.length} images; lowest contrast ${Math.min(...contrastReport().map(r => r.ratio))}`);
if (cam.failures.length) { console.error(cam.failures.join('\n')); process.exitCode = 1; }
