import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 2400));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await new Promise(r => setTimeout(r, 2800));
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await new Promise(r => setTimeout(r, 400)); };
await p.screenshot({ path: '/downloads/e1_corridor.png' });
for (let i = 0; i < 70; i++) await wheel(900);
await new Promise(r => setTimeout(r, 2500));
await p.touchscreen.tap(195, 420);
await new Promise(r => setTimeout(r, 4500));
await p.screenshot({ path: '/downloads/e2_gate.png' });
const inv = await p.evaluateHandle(() => [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /ادخل برجلك/.test(e.textContent || '')));
const bx = await inv.asElement().boundingBox();
if (bx) await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2);
await new Promise(r => setTimeout(r, 5000));
const arch = await p.evaluate(() => ({ cls: document.querySelector('.gl-scene')?.className, text: document.body.innerText.replace(/\s+/g,' ').slice(0,80) }));
await p.screenshot({ path: '/downloads/e3_archive.png' });
// close the archive
const closeBtn = await p.evaluateHandle(() => [...document.querySelectorAll('button, a, div')].find(e => (e.textContent || '').trim() === '×'));
let closed = false;
try { const cb = await closeBtn.asElement().boundingBox(); if (cb) { await p.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2); closed = true; } } catch {}
await new Promise(r => setTimeout(r, 4000));
const back = await p.evaluate(() => ({ cls: document.querySelector('.gl-scene')?.className, text: document.body.innerText.replace(/\s+/g,' ').slice(0,80) }));
await p.screenshot({ path: '/downloads/e4_back.png' });
console.log(JSON.stringify({ arch, closed, back }));
await b.close();
