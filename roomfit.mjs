import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const roomName = process.env.ROOM || 'bags';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: W < 900 ? 2 : 1, isMobile: W < 900 } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const entered = await p.evaluate((name) => {
  const d = [...document.querySelectorAll('.gl-archdemo')].find(e => new RegExp(name, 'i').test(e.getAttribute('aria-label') || ''));
  if (!d) return { ok: false };
  d.click(); return { ok: true, label: d.getAttribute('aria-label') };
}, roomName);
await sleep(3200);
const info = await p.evaluate(() => {
  const items = [...document.querySelectorAll('.rm-item')].map((el) => {
    const img = el.querySelector('img'); const bEl = el.querySelector('b');
    const r = el.getBoundingClientRect(); const ir = img ? img.getBoundingClientRect() : null; const br = bEl ? bEl.getBoundingClientRect() : null;
    return { name: (bEl ? bEl.textContent : '').trim(), item: [Math.round(r.left), Math.round(r.right)], img: ir ? [Math.round(ir.left), Math.round(ir.right), Math.round(ir.width)] : null, label: br ? [Math.round(br.left), Math.round(br.right), Math.round(br.height)] : null };
  });
  return { vw: window.innerWidth, items, sceneTf: getComputedStyle(document.querySelector('.rm-scene')).transform };
});
await p.screenshot({ path: process.env.OUT || `/downloads/roomfit_${roomName}_${W}.png` });
console.log(JSON.stringify({ entered, info, errs }));
await b.close();
