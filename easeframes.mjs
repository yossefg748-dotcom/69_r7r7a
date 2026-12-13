import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2400);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(2800);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(340); };
for (let i = 0; i < 70; i++) await wheel(900);
await sleep(2500);
await p.touchscreen.tap(195, 420);
await sleep(4500);
const c = await p.evaluate(() => { const el = document.querySelector('.gl-gatetext'); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await p.touchscreen.tap(c.x, c.y);
await sleep(5200);
const xb = await p.evaluate(() => { const btn = document.querySelector('.gl-overlay-arch .gl-close'); if (!btn) return null; const r = btn.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await p.touchscreen.tap(xb.x, xb.y);
const t0 = Date.now();
const marks = [];
for (let i = 0; i < 50; i++) {
  await p.screenshot({ path: `/downloads/ease/f${String(i).padStart(3, '0')}.png` });
  marks.push(Date.now() - t0);
  await sleep(100);
}
console.log(JSON.stringify({ marks }));
await b.close();
