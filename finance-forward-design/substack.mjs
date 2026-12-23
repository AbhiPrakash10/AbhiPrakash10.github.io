// Draws the Substack icon, header wordmark and email banner, and the LinkedIn Page banner. Usage: node substack.mjs [outdir]
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import { join } from 'path';
import { C, here } from './lib.mjs';
import { faces, seal, wordmark } from './page.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || join(here, 'out', 'substack');
mkdirSync(out, { recursive: true });
const TAGLINE = 'Two lenses on every deal.';
const items = [
  ['icon', 800, 800, `<div style="width:100%;height:100%;display:grid;place-items:center;background:${C.ink};color:${C.paper}">${seal(660, true)}</div>`],
  ['wordmark', 2688, 512, `<div style="width:100%;height:100%;display:grid;place-items:center">${wordmark(330)}</div>`],
  ['email-banner', 1100, 220, `<div style="width:100%;height:100%;background:${C.paper};display:flex;flex-direction:column"><div style="flex:1;display:flex;align-items:center;gap:26px;padding:0 36px">${seal(132, false)}<div>${wordmark(76)}<div style="font:500 29px var(--sans);margin-top:16px">${TAGLINE}</div></div></div><div style="height:8px;background:${C.ink}"></div></div>`],
  // LinkedIn's Page logo covers the left quarter, so the words start to the right of it.
  ['linkedin-banner', 2256, 382, `<div style="width:100%;height:100%;background:${C.paper};display:flex;flex-direction:column"><div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding-left:640px">${wordmark(150)}<div style="font:500 56px var(--sans);margin-top:26px">${TAGLINE}</div></div><div style="height:14px;background:${C.ink}"></div></div>`],
];
const browser = await chromium.launch();
for (const [name, w, h, body] of items) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const html = join(here, `.substack-${name}.html`);
  writeFileSync(html, `<style>${faces(pathToFileURL(join(here, 'fonts')).href)}:root{--serif:'Newsreader',serif;--sans:'Source Sans 3',sans-serif}*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;color:${C.ink}}</style>${body}`);
  await page.goto(pathToFileURL(html).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, `${name}.png`), omitBackground: name === 'wordmark' });
  rmSync(html);
}
await browser.close();
