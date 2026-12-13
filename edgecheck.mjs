import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2600);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const before = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, vw: innerWidth, scrollX: window.scrollX, sound: (document.querySelector('.gl-sound') || {}).textContent || null, soundRect: (() => { const el = document.querySelector('.gl-sound'); if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.width)]; })() }));
// try to drag the page sideways the way a finger would
await p.evaluate(() => window.scrollTo(400, 0));
await sleep(400);
const afterScroll = await p.evaluate(() => ({ scrollX: window.scrollX }));
await p.screenshot({ path: process.env.OUT || `/downloads/edge_${W}.png` });
// the header line: sound word + about us + All, all inside the screen?
const header = await p.evaluate(() => ['.gl-sound', '.gl-all-btn', '.gl-corner'].map((sel) => { const els = [...document.querySelectorAll(sel)]; return els.map((el) => { const r = el.getBoundingClientRect(); return { sel, text: (el.textContent || '').trim().slice(0, 18), l: Math.round(r.left), r: Math.round(r.right), inside: r.left >= -0.5 && r.right <= innerWidth + 0.5 }; }); }).flat());
console.log(JSON.stringify({ vw: W, before, afterScroll, header, errs }));
await b.close();
