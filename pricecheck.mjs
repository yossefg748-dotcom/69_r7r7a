import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: 2, isMobile: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
// enter the caps room (the one holding the red cap) and read every item's name + price line
const entered = await p.evaluate(() => { const d = [...document.querySelectorAll('.gl-archdemo')].find(e => /bags|الشنط/i.test(e.getAttribute('aria-label') || '')); if (!d) return { ok: false, labels: [...document.querySelectorAll('.gl-archdemo')].map(e => e.getAttribute('aria-label')) }; d.click(); return { ok: true, label: d.getAttribute('aria-label') }; });
await sleep(3200);
const items = await p.evaluate(() => [...document.querySelectorAll('.rm-item')].map((el) => { const bEl = el.querySelector('b'); const em = el.querySelector('em'); return { name: (bEl ? bEl.textContent : '').trim(), price: em ? em.textContent.trim() : null, emPresent: !!em, emH: em ? Math.round(em.getBoundingClientRect().height) : 0 }; }));
await p.screenshot({ path: process.env.OUT || `/downloads/prices_${W}.png` });
// and a priced piece page still shows its price
const back = await p.evaluate(() => { const el = document.querySelector('.rm-back'); if (el) { el.click(); return true; } return false; });
await sleep(2500);
console.log(JSON.stringify({ entered, items, back, errs }));
await b.close();
