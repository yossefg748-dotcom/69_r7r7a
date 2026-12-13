import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 1280), H = Number(process.env.H || 800);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1 } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
await p.evaluate(() => { const a = document.querySelector('.gl-all-btn'); if (a) a.click(); });
await sleep(2500);
await p.evaluate((i) => { const c = document.querySelectorAll('.gl-all-card')[i]; if (c) c.click(); }, Number(process.env.CARD || 5));
await sleep(2800);
const snap = () => p.evaluate(() => {
  const track = document.querySelector('.gl-track');
  const imgs = [...(track ? track.children : [])].map((c, i) => { const r = c.getBoundingClientRect(); const cs = getComputedStyle(c); return { i, op: Number(cs.opacity), vis: cs.visibility, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; });
  const visible = imgs.filter(x => x.vis !== 'hidden' && x.op > 0.01);
  const count = (document.querySelector('.gl-count span') || {}).textContent || null;
  const text = document.querySelector('.gl-piece-text');
  const last = text ? text.lastElementChild : null;
  const lr = last ? last.getBoundingClientRect() : null;
  const order = document.querySelector('.gl-order-wrap a') || document.querySelector('.gl-order');
  let o = null;
  if (order) {
    const r = order.getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(order);
    const lines = range.getClientRects().length;
    o = { w: Math.round(r.width), h: Math.round(r.height), l: Math.round(r.left), b: Math.round(r.bottom), lines, text: order.textContent.trim(), whiteSpace: getComputedStyle(order).whiteSpace };
  }
  return { count, visible: visible.map(v => ({ i: v.i, l: v.l, r: v.r, t: v.t, b: v.b })), visibleCount: visible.length, total: imgs.length,
           lastBottom: lr ? Math.round(lr.bottom) : null, winH: window.innerHeight, winW: window.innerWidth, order: o };
});
const slides = [];
for (let s = 0; s < 3; s++) {
  slides.push(await snap());
  if (s < 2) { await p.evaluate(() => { const bs = [...document.querySelectorAll('.gl-count button')]; const n = bs[bs.length - 1]; if (n) n.click(); }); await sleep(1000); }
}
await p.screenshot({ path: `/downloads/pv_${W}x${H}.png` });
console.log(JSON.stringify({ vw: W, vh: H, slides, errs }));
await b.close();
