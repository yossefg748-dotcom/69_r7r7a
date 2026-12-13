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
  if (!d) return { ok: false, labels: [...document.querySelectorAll('.gl-archdemo')].map(e => e.getAttribute('aria-label')) };
  d.click(); return { ok: true, label: d.getAttribute('aria-label') };
}, roomName);
await sleep(3200);
const info = await p.evaluate(() => {
  const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    const cx = Math.round(r.left + r.width/2), cy = Math.round(r.top + r.height/2); const top = document.elementFromPoint(cx, cy);
    return { sel, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], bg: cs.backgroundImage.slice(0, 60), border: cs.borderStyle, color: cs.color, topmost: top === el || el.contains(top), inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; };
  const title = (document.querySelector('.rm-title') || {}).textContent || '';
  return { title: title.trim().slice(0, 20), items: [...document.querySelectorAll('.rm-item')].length, chrome: [pick('.rm-turn.rm-l'), pick('.rm-turn.rm-r'), pick('.rm-walk button')] };
});
await p.screenshot({ path: process.env.OUT || `/downloads/roomarrows_${roomName}_${W}.png` });
console.log(JSON.stringify({ vw: W, entered, info, errs }));
await b.close();
