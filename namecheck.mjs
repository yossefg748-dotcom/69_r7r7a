import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 360);
const height = Number(process.env.H || 800);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
// go to the All grid and open the longest name in the shop
let opened = false;
try {
  const all = await p.$('.gl-all-btn');
  if (all) { await all.click(); await sleep(2600); }
  opened = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('.gl-all-card')];
    const card = cards.find(c => /Mahroussa/i.test(c.textContent || ''));
    if (!card) return false;
    card.click();
    return true;
  });
  await sleep(4000);
} catch (e) { opened = false; }
const hasPv = await p.evaluate(() => !!document.querySelector('.gl-pv h3'));
if (!hasPv) {
  await p.keyboard.press('Escape');
  await sleep(1200);
  const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
  for (let i = 0; i < 7; i++) await wheel(900);
  await sleep(1800);
  const near = await p.$('.gl-frame[data-near="1"]'); if (near) await near.click();
  await sleep(4400);
}
const info = await p.evaluate(() => {
  const pv = document.querySelector('.gl-pv');
  if (!pv) return { found: false };
  const h3 = pv.querySelector('.gl-piece-main h3');
  const sub = pv.querySelector('.gl-piece-main .gl-piece-sub');
  const desc = pv.querySelector('.gl-piece-desc');
  const main = pv.querySelector('.gl-piece-main');
  if (!h3) return { found: false, why: 'no h3' };
  const cs = getComputedStyle(h3);
  const r = h3.getBoundingClientRect();
  const sr = sub ? sub.getBoundingClientRect() : null;
  const dr = desc ? desc.getBoundingClientRect() : null;
  const rects = [];
  const range = document.createRange();
  range.selectNodeContents(h3);
  for (const rr of range.getClientRects()) rects.push(Math.round(rr.top));
  const overlap = sr ? !(r.right <= sr.left + 1 || sr.right <= r.left + 1) : null;
  const mr = main ? main.getBoundingClientRect() : null;
  return {
    found: true,
    name: h3.textContent,
    sub: sub ? sub.textContent : null,
    h3: { fontSize: cs.fontSize, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
    lines: new Set(rects).size,
    subBox: sr ? { x: Math.round(sr.left), w: Math.round(sr.width), fontSize: getComputedStyle(sub).fontSize } : null,
    descFontSize: dr ? getComputedStyle(desc).fontSize : null,
    overlap,
    gap: sr ? Math.round(sr.left - r.right) : null,
    mainCols: main ? getComputedStyle(main).gridTemplateColumns : null,
    mainBox: mr ? { x: Math.round(mr.left), w: Math.round(mr.width) } : null,
    viewport: { w: window.innerWidth, h: window.innerHeight }
  };
});
await sleep(300);
console.log(JSON.stringify({ width, ...info }, null, 1));
if (info.found) {
  const y = Math.max(0, info.h3.y - 16);
  const h = Math.min(info.viewport.h - y, Math.max(info.h3.h, info.subBox ? 90 : info.h3.h) + 40);
  await p.screenshot({ path: `/downloads/name_${width}.png`, clip: { x: 0, y, width: info.viewport.w, height: h } });
}
await b.close();
