import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,120)));
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2600);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
for (let i = 0; i < Number(process.env.STEPS || 7); i++) await wheel(900);
await sleep(2600);
await p.screenshot({ path: process.env.OUT || '/downloads/h_mid.png' });
const info = await p.evaluate(() => [...document.querySelectorAll('.gl-frame')].map((f) => {
  const img = f.querySelector('img.gl-front'); const sh = f.querySelector('img.gl-shadow');
  const r = img ? img.getBoundingClientRect() : null;
  return { near: f.getAttribute('data-near'), rect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
    filter: img ? getComputedStyle(img).filter : null, shadowDisplay: sh ? getComputedStyle(sh).display : null };
}));
console.log(JSON.stringify({ info, errs }));
await b.close();
