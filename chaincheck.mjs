import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2600);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(330); };
for (let i = 0; i < 70; i++) await wheel(900);
await sleep(2500);
await p.screenshot({ path: '/downloads/c0.png' });
await p.touchscreen.tap(195, 420);
for (let i = 1; i <= 9; i++) { await sleep(110); await p.screenshot({ path: `/downloads/c${i}.png` }); }
await b.close();
console.log('done');
