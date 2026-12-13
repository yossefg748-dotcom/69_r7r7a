import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 375);
const height = Number(process.env.H || 667);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
try { const all = await p.$('.gl-all-btn'); if (all) { await all.click(); await sleep(2800); await p.evaluate(() => { const c = [...document.querySelectorAll('.gl-all-card')].find(c => /Mahroussa/i.test(c.textContent||'')); if (c) c.click(); }); await sleep(4200); } } catch(e) {}
if (!await p.evaluate(() => !!document.querySelector('.gl-pv h3'))) {
  await p.keyboard.press('Escape'); await sleep(1200);
  const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
  for (let i = 0; i < 7; i++) await wheel(900);
  await sleep(1800);
  const near = await p.$('.gl-frame[data-near="1"]'); if (near) await near.click();
  await sleep(4400);
}
const info = await p.evaluate(() => {
  const pv = document.querySelector('.gl-pv');
  if (!pv) return { found: false };
  const q = (s) => pv.querySelector(s);
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { y: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) }; };
  const price = q('.gl-price'), order = q('.gl-order-wrap a, .gl-order-wrap .gl-sold-out'), stage = q('.gl-stage'), img = q('.gl-piece-img'), h3 = q('h3');
  const pvb = box(pv);
  return {
    found: true,
    piece: h3 ? h3.textContent : null,
    overlay: pvb,
    price: box(price),
    order: box(order),
    orderLabel: order ? order.textContent.trim() : null,
    stage: box(stage),
    imgArea: box(img),
    vh: window.innerHeight,
    vw: window.innerWidth,
    priceOnScreen: price ? price.getBoundingClientRect().bottom <= window.innerHeight + 0.5 : null,
    orderOnScreen: order ? order.getBoundingClientRect().bottom <= window.innerHeight + 0.5 : null,
    stageVisible: stage ? stage.getBoundingClientRect().height > 40 : null,
    docScroll: document.documentElement.scrollHeight,
    bodyOverflow: getComputedStyle(pv).overflow
  };
});
await sleep(300);
console.log(JSON.stringify({ vp: `${width}x${height}`, ...info }));
if (info.found) await p.screenshot({ path: `/downloads/fit_${width}x${height}.png` });
await b.close();
