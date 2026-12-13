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
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
for (let i = 0; i < 7; i++) await wheel(900);
await sleep(2000);
const near = await p.$('.gl-frame[data-near="1"]'); if (near) await near.click();
await sleep(4600);
const info = await p.evaluate(() => {
  const pv = document.querySelector('.gl-pv');
  if (!pv) return { found: false };
  const a = pv.querySelector('.gl-order-wrap a, .gl-order');
  const price = pv.querySelector('.gl-price');
  const buy = pv.querySelector('.gl-buy');
  if (!a) return { found: false, why: 'no order button' };
  const cs = getComputedStyle(a);
  const r = a.getBoundingClientRect();
  const rects = [];
  for (const node of a.childNodes) {
    if (node.nodeType !== 3) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rr of range.getClientRects()) rects.push(Math.round(rr.top));
  }
  const lines = new Set(rects).size;
  const pr = price ? price.getBoundingClientRect() : null;
  const br = buy ? buy.getBoundingClientRect() : null;
  const name = pv.querySelector('h3');
  return {
    found: true,
    piece: name ? name.textContent.slice(0, 40) : null,
    label: a.textContent.trim(),
    btn: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
    lines,
    padding: cs.padding,
    fontSize: cs.fontSize,
    whiteSpace: cs.whiteSpace,
    price: pr ? { x: Math.round(pr.left), y: Math.round(pr.top), w: Math.round(pr.width) } : null,
    sameRow: pr ? Math.abs(pr.top - r.top) < 40 : null,
    buy: br ? { x: Math.round(br.left), y: Math.round(br.top), w: Math.round(br.width), h: Math.round(br.height) } : null,
    viewport: { w: window.innerWidth, h: window.innerHeight }
  };
});
await sleep(300);
console.log(JSON.stringify({ width, ...info }, null, 1));
if (info.found) {
  const pad = 12;
  const x = Math.max(0, (info.buy ? info.buy.x : info.btn.x) - pad);
  const y = Math.max(0, (info.buy ? info.buy.y : info.btn.y) - pad);
  const w = Math.min(info.viewport.w - x, (info.buy ? info.buy.w : info.btn.w) + pad * 2);
  const h = Math.min(info.viewport.h - y, (info.buy ? info.buy.h : info.btn.h) + pad * 2);
  await p.screenshot({ path: `/downloads/order_${width}.png`, clip: { x, y, width: w, height: h } });
}
await b.close();
