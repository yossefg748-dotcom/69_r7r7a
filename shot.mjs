import puppeteer from 'puppeteer-core';

const URL_BASE = (process.env.URL || 'http://127.0.0.1:4173/') + (process.env.QS || '');
const OUT = process.env.OUT || '/downloads/shots';
const W = +(process.env.W || 390);
const H = +(process.env.H || 844);

const steps = JSON.parse(process.env.STEPS || '[]'); // [{name, wheel}]

import { mkdirSync } from 'node:fs';
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-device-scale-factor=2', '--font-render-hinting=none'],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
});
const page = await browser.newPage();
page.on('console', (m) => { const t = m.text(); if (/error|Error/.test(t)) console.log('PAGE:', t.slice(0, 200)); });
await page.goto(URL_BASE, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1200));

// enter the corridor
const shop = await page.$('.gl-shopnow');
if (shop) { await shop.click(); }
await new Promise((r) => setTimeout(r, 1600));

async function wheel(dy) {
  await page.evaluate((dy) => {
    const el = document.querySelector('.gl-scene') || window;
    el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true }));
  }, dy);
  await new Promise((r) => setTimeout(r, 1800));
}

const report = [];
for (const s of steps) {
  if (s.wheel) await wheel(s.wheel);
  await new Promise((r) => setTimeout(r, s.wait || 400));
  const info = await page.evaluate(() => {
    const out = { prints: [], cam: null, shade: [] };
    const svg = document.querySelector('svg.gl-bend');
    if (svg) {
      const m = svg.querySelector('.gl-steps');
      if (m) {
        const cs = getComputedStyle(m);
        out.stepsOpacity = cs.opacity;
      }
      out.svgOpacity = getComputedStyle(svg).opacity;
      out.svgMask = getComputedStyle(svg).maskImage ? getComputedStyle(svg).maskImage.slice(0, 80) : '';
    }
    document.querySelectorAll('g.gl-print').forEach((g) => {
      const sole = g.querySelector('path.gl-print-sole');
      const r = g.getBoundingClientRect();
      out.prints.push({ op: sole ? sole.getAttribute('opacity') : null, fill: sole ? getComputedStyle(sole).fill : null, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
    });
    return out;
  });
  report.push({ step: s.name, info });
  await page.screenshot({ path: `${OUT}/${s.name}.png` });
}
console.log(JSON.stringify(report, null, 1));
await browser.close();
