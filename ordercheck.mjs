import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2600);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
for (let i = 0; i < 7; i++) await wheel(900);
await sleep(2000);
const near = await p.$('.gl-frame[data-near="1"]');
if (near) await near.click();
await sleep(2600);
const order = await p.evaluate(() => {
  const a = document.querySelector('a[href*="wa.me"]') || document.querySelector('.gl-order-wrap a');
  return a ? { href: a.getAttribute('href'), target: a.getAttribute('target'), text: a.textContent.trim() } : null;
});
await p.screenshot({ path: '/downloads/order_piece.png' });
// All page count
const all = await p.evaluate(() => { const t = document.querySelector('.gl-all-title'); return t ? t.textContent.trim() : null; });
console.log(JSON.stringify({ order, all, errs }));
await b.close();
