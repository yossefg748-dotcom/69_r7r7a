import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2600);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
for (let i = 0; i < 7; i++) await wheel(900);
await sleep(2600);
await p.screenshot({ path: '/downloads/sh_a.png' });
const info = await p.evaluate(() => [...document.querySelectorAll('.gl-frame')].map((f) => {
  const sh = f.querySelector('.gl-shade'); const im = f.querySelector('img.gl-front');
  const r = sh ? sh.getBoundingClientRect() : null;
  const rr = im ? im.getBoundingClientRect() : null;
  return { near: f.getAttribute('data-near'), shade: sh ? { bg: getComputedStyle(sh).backgroundImage.slice(0,120), rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } } : null,
    img: rr ? { x: Math.round(rr.x), y: Math.round(rr.y), w: Math.round(rr.width), h: Math.round(rr.height) } : null };
}));
await p.addStyleTag({ content: '.gl-shade{display:none!important}' });
await sleep(1200);
await p.screenshot({ path: '/downloads/sh_b.png' });
console.log(JSON.stringify(info.slice(0,6)));
await b.close();
