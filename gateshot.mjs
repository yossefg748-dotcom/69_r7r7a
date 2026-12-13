import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 2400));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await new Promise(r => setTimeout(r, 2800));
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await new Promise(r => setTimeout(r, 600)); };
for (let i = 0; i < 70; i++) { await wheel(900); }
await new Promise(r => setTimeout(r, 2500));
await p.screenshot({ path: '/downloads/gate_before.png' });
await p.touchscreen.tap(195, 420);
for (const t of [700, 1500, 2600, 4000, 6000]) {
  await new Promise(r => setTimeout(r, t === 700 ? 700 : t - 0));
}
const st = await p.evaluate(() => ({ body: document.body.innerText.replace(/\s+/g,' ').slice(0,120), back: !!document.querySelector('button') }));
await p.screenshot({ path: '/downloads/gate_after.png' });
console.log(JSON.stringify(st));
await b.close();
