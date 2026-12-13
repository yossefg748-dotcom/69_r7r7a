import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: 2, isMobile: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
await p.evaluate(() => { const d = [...document.querySelectorAll('.gl-archdemo')].find(e => /bags/i.test(e.getAttribute('aria-label') || '')); if (d) d.click(); });
await sleep(3000);
const info = await p.evaluate(() => {
  const out = {};
  for (const sel of ['.rm-turn.rm-l', '.rm-turn.rm-r', '.rm-walk button', '.rm-back', '.rm-title']) {
    const el = document.querySelector(sel); if (!el) { out[sel] = null; continue; }
    const r = el.getBoundingClientRect();
    const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
    const top = document.elementFromPoint(cx, cy);
    out[sel] = { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, topEl: top ? (top.className || top.tagName).toString().slice(0, 40) : null, covers: top === el || (el.contains(top)) };
  }
  return out;
});
console.log(JSON.stringify(info));
await b.close();
