import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height: 900, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const opened = await p.evaluate(() => { const a = document.querySelector('.gl-all-btn'); if (a) { a.click(); return true; } return false; });
console.error('opened', opened);
await sleep(2600);
const cells = await p.evaluate(() => {
  const out = [];
  document.querySelectorAll('.gl-all-img').forEach((box, i) => {
    const img = box.querySelector('img'); const em = box.querySelector('em');
    const br = box.getBoundingClientRect(); const ir = img.getBoundingClientRect();
    out.push({ i, box: [Math.round(br.width), Math.round(br.height)], img: [Math.round(ir.left - br.left), Math.round(ir.top - br.top), Math.round(ir.width), Math.round(ir.height)], fit: getComputedStyle(img).objectFit, pos: getComputedStyle(img).objectPosition, pad: getComputedStyle(img).padding, badge: em ? { l: Math.round(em.getBoundingClientRect().left - br.left), t: Math.round(em.getBoundingClientRect().top - br.top), w: Math.round(em.getBoundingClientRect().width) } : null });
  });
  return out;
});
await p.screenshot({ path: `/downloads/grid_${width}.png` });
console.log(JSON.stringify({ vw: width, n: cells.length, first: cells.slice(0, 4), withBadge: cells.filter(c => c.badge).slice(0, 3) }));
await b.close();
