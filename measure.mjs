import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 2200));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await new Promise(r => setTimeout(r, 2500));
const read = () => p.evaluate(() => {
  const out = [];
  document.querySelectorAll('.gl-frame').forEach((f, i) => {
    const r = f.getBoundingClientRect();
    const img = f.querySelector('img');
    out.push({ i, w: Math.round(r.width), h: Math.round(r.height), vis: getComputedStyle(f).visibility, src: img ? img.currentSrc.split('/').pop() : null, nw: img ? img.naturalWidth : 0 });
  });
  return out;
});
const rest = await read();
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await new Promise(r => setTimeout(r, 700)); };
for (let i = 0; i < 5; i++) await wheel(200);
const mid = await read();
console.log(JSON.stringify({ rest: rest.slice(0, 8), mid: mid.slice(0, 8), maxRest: Math.max(...rest.map(r => r.w)), maxMid: Math.max(...mid.map(r => r.w)) }));
await b.close();
