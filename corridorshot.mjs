import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const height = Number(process.env.H || 844);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 2, isMobile: width < 700, hasTouch: width < 700 } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3500);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(400); };
for (let i = 0; i < Number(process.env.STEPS || 3); i++) await wheel(900);
await sleep(2500);
const info = await p.evaluate(() => {
  const walls = [...document.querySelectorAll('.gl-wallfill')];
  const joints = [...document.querySelectorAll('.gl-walljoint')];
  const cs = walls.length ? getComputedStyle(walls[0]) : null;
  return { walls: walls.length, joints: joints.length, fill: cs ? cs.fill : null,
    wallBox: walls.map(w => { const r = w.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }),
    jointsVisible: joints.filter(j => { const r = j.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length };
});
console.log(JSON.stringify({ vp: `${width}x${height}`, ...info }));
await p.screenshot({ path: `/downloads/corridor_${width}x${height}.png` });
await b.close();
