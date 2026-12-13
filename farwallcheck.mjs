import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,120)));
const url = process.env.URL + '?v=' + Date.now();
await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2600);
const bundle = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src')).join(','));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
const steps = Number(process.env.STEPS || 7);
for (let i = 0; i < steps; i++) await wheel(900);
await sleep(2600);
await p.screenshot({ path: process.env.OUT || '/downloads/fw_mid.png' });
const state = await p.evaluate(() => {
  const fw = document.querySelector('path.gl-farwall');
  const corners = document.querySelectorAll('path.gl-corner');
  const tl = document.querySelector('.gl-tlines');
  return { fw: fw ? { d: fw.getAttribute('d'), op: fw.style.opacity, stroke: getComputedStyle(fw).stroke } : null,
           cornerCount: corners.length, cornerOps: [...corners].map(c => c.style.opacity), tlinesOp: tl ? tl.style.opacity : null };
});
console.log(JSON.stringify({ bundle, state, errs }));
await b.close();
