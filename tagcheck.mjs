import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const height = Number(process.env.H || 844);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
try { const all = await p.$('.gl-all-btn'); if (all) { await all.click(); await sleep(2600); await p.evaluate(() => { const c = [...document.querySelectorAll('.gl-all-card')].find(c => /Mahroussa/i.test(c.textContent||'')); if (c) c.click(); }); await sleep(4000); } } catch(e) {}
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
  const tag = pv.querySelector('.gl-piece-tag');
  const no = pv.querySelector('.gl-piece-no');
  const note = pv.querySelector('.gl-piece-note');
  const descAr = pv.querySelector('.gl-piece-desc-ar');
  const buy = pv.querySelector('.gl-piece-buy');
  const price = pv.querySelector('.gl-price');
  if (!tag) return { found: false, why: 'no tag' };
  tag.scrollIntoView({ block: 'center' });
  const cs = getComputedStyle(tag);
  const r = tag.getBoundingClientRect();
  const dr = descAr ? descAr.getBoundingClientRect() : null;
  const br = buy ? buy.getBoundingClientRect() : null;
  const pr = price ? price.getBoundingClientRect() : null;
  return {
    found: true,
    text: tag.textContent,
    display: cs.display,
    visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0',
    fontSize: cs.fontSize, letterSpacing: cs.letterSpacing, transform: cs.transform,
    borderBottom: cs.borderBottomWidth + ' ' + cs.borderBottomStyle,
    color: cs.color,
    rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
    descArBottom: dr ? Math.round(dr.bottom) : null,
    gapBelowDesc: dr ? Math.round(r.top - dr.bottom) : null,
    priceTop: pr ? Math.round(pr.top) : null,
    gapToPrice: pr ? Math.round(pr.top - r.bottom) : null,
    clearsPrice: pr ? r.bottom <= pr.top : null,
    pieceNoHidden: no ? getComputedStyle(no).display : 'absent',
    noteHidden: note ? getComputedStyle(note).display : 'absent',
    viewport: { w: window.innerWidth, h: window.innerHeight }
  };
});
await sleep(300);
console.log(JSON.stringify({ width, ...info }, null, 1));
if (info.found) {
  const y = Math.max(0, info.rect.y - 150);
  const h = Math.min(info.viewport.h - y, 360);
  await p.screenshot({ path: `/downloads/tag_${width}.png`, clip: { x: 0, y, width: info.viewport.w, height: h } });
}
await b.close();
