import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const height = Number(process.env.H || 844);
const re = new RegExp(process.env.PIECE || 'Glitch', 'i');
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
try {
  const all = await p.$('.gl-all-btn'); if (all) { await all.click(); await sleep(2800); }
  const clicked = await p.evaluate((src) => {
    const rx = new RegExp(src, 'i');
    const card = [...document.querySelectorAll('.gl-all-card')].find(c => rx.test(c.textContent || ''));
    if (!card) return null;
    card.click();
    return card.textContent.trim().slice(0, 40);
  }, process.env.PIECE || 'Glitch');
  if (!clicked) console.error('CARD NOT FOUND');
  await sleep(4200);
} catch (e) { console.error('grid failed', String(e).slice(0, 80)); }
const info = await p.evaluate(() => {
  const pv = document.querySelector('.gl-pv');
  if (!pv) return { found: false };
  const wrap = pv.querySelector('.gl-order-wrap');
  const a = wrap ? wrap.querySelector('a,button') : null;
  const sold = wrap ? wrap.querySelector('.gl-sold-out') : null;
  const price = pv.querySelector('.gl-price');
  const tag = pv.querySelector('.gl-piece-tag');
  const h3 = pv.querySelector('h3');
  const orderLink = pv.querySelector('a[href*="wa.me"], a[href*="instagram"]');
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  if (sold) sold.scrollIntoView({ block: 'center' });
  return {
    found: true,
    piece: h3 ? h3.textContent : null,
    hasOrderButton: !!a,
    orderHref: a ? a.getAttribute('href') : null,
    soldText: sold ? sold.textContent : null,
    soldStyle: sold ? { color: getComputedStyle(sold).color, bg: getComputedStyle(sold).backgroundColor, border: getComputedStyle(sold).borderTopWidth, padding: getComputedStyle(sold).padding, fontSize: getComputedStyle(sold).fontSize, letterSpacing: getComputedStyle(sold).letterSpacing } : null,
    soldBox: box(sold),
    orderBox: box(a),
    price: price ? price.textContent : null,
    priceBox: box(price),
    tagText: tag ? tag.textContent : null,
    tagBox: box(tag),
    anyOrderLink: !!orderLink,
    viewport: { w: window.innerWidth, h: window.innerHeight }
  };
});
await sleep(300);
console.log(JSON.stringify({ width, pieceQ: process.env.PIECE || 'Glitch', ...info }, null, 1));
if (info.found) {
  const target = info.soldBox || info.orderBox;
  const y = Math.max(0, target.y - 120); const h = Math.min(info.viewport.h - y, 300);
  await p.screenshot({ path: `/downloads/sold_${width}_${(process.env.PIECE||'Glitch').slice(0,6)}.png`, clip: { x: 0, y, width: info.viewport.w, height: h } });
}
await b.close();
