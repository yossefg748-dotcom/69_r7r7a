import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 1440), H = Number(process.env.H || 900);
const roomName = process.env.ROOM || 'bags';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: W < 900 ? 2 : 1, isMobile: W < 900 } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,160)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
await p.evaluate((name) => { const d = [...document.querySelectorAll('.gl-archdemo')].find(e => new RegExp(name, 'i').test(e.getAttribute('aria-label') || '')); if (d) d.click(); }, roomName);
await sleep(3200);
const snap = () => p.evaluate(() => [...document.querySelectorAll('.rm-item')].map((el) => {
  const img = el.querySelector('img'); const bEl = el.querySelector('b'); const em = el.querySelector('em');
  const ir = img.getBoundingClientRect(); const br = bEl.getBoundingClientRect();
  const csB = getComputedStyle(bEl); const csE = em ? getComputedStyle(em) : null;
  return { name: bEl.textContent.trim().slice(0, 24), cut: el.dataset.cut || null,
           imgIn: ir.left >= -1 && ir.right <= innerWidth + 1 && ir.top >= -1 && ir.bottom <= innerHeight + 1,
           imgEdge: [Math.round(ir.left), Math.round(ir.right)],
           labelVis: csB.opacity !== '0' && csB.visibility !== 'hidden', labelOp: csB.opacity,
           labelEdge: [Math.round(br.left), Math.round(br.right)],
           labelSliced: (csB.opacity !== '0') && (br.left < 0 || br.right > innerWidth) };
}));
const before = await snap();
await p.screenshot({ path: process.env.OUT1 || `/downloads/cut_${roomName}_${W}_before.png` });
await p.evaluate(() => { const t = document.querySelector('.rm-turn.rm-r'); if (t) t.click(); });
await sleep(1400);
const after = await snap();
await p.screenshot({ path: process.env.OUT2 || `/downloads/cut_${roomName}_${W}_after.png` });
console.log(JSON.stringify({ vw: W, before, after, errs }));
await b.close();
