import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 2200));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await new Promise(r => setTimeout(r, 2500));
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); };
for (let i = 0; i < 70; i++) { await wheel(900); await new Promise(r => setTimeout(r, 120)); }
await new Promise(r => setTimeout(r, 2500));
await p.screenshot({ path: '/downloads/ship_door2.png' });
for (let i = 0; i < 25; i++) { await wheel(900); await new Promise(r => setTimeout(r, 120)); }
await new Promise(r => setTimeout(r, 2500));
await p.screenshot({ path: '/downloads/ship_door3.png' });
await b.close();
