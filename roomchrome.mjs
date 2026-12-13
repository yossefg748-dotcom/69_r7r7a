import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: 2, isMobile: W < 900 } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const entered = await p.evaluate(() => {
  const d = [...document.querySelectorAll('.gl-archdemo')].find(e => /bags|الشنط/i.test(e.getAttribute('aria-label') || ''));
  if (!d) return { ok: false, labels: [...document.querySelectorAll('.gl-archdemo')].map(e => e.getAttribute('aria-label')) };
  d.click(); return { ok: true, label: d.getAttribute('aria-label') };
});
await sleep(3000);
const chrome = await p.evaluate(() => {
  const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return { sel, text: (el.textContent || '').trim().slice(0, 30), color: cs.color, shadow: cs.textShadow.slice(0, 30), vis: cs.visibility, op: cs.opacity }; };
  return [pick('.rm-title'), pick('.rm-title i'), pick('.rm-turn.rm-l'), pick('.rm-turn.rm-r'), pick('.rm-walk button'), pick('.rm-back'), pick('.rm-hint'), pick('.rm-door span')];
});
await p.screenshot({ path: process.env.OUT || `/downloads/room_${W}.png` });
console.log(JSON.stringify({ entered, chrome, errs }));
await b.close();
