import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 2400));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await new Promise(r => setTimeout(r, 2800));
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await new Promise(r => setTimeout(r, 400)); };
for (let i = 0; i < 70; i++) await wheel(900);
await new Promise(r => setTimeout(r, 2500));
await p.touchscreen.tap(195, 420);
await new Promise(r => setTimeout(r, 4500));
const probe = await p.evaluate(() => {
  const els = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /ادخل برجلك/.test(e.textContent || ''));
  return els.map(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { tag: e.tagName, cls: e.className, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), pe: cs.pointerEvents, op: cs.opacity, vis: cs.visibility }; });
});
// click the invitation by element
const el = await p.evaluateHandle(() => [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /ادخل برجلك/.test(e.textContent || '')));
let clicked = false;
try { const box = await el.asElement().boundingBox(); if (box) { await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); clicked = true; } } catch (e) {}
await new Promise(r => setTimeout(r, 5000));
const after = await p.evaluate(() => ({ cls: document.querySelector('.gl-scene')?.className, text: document.body.innerText.replace(/\s+/g,' ').slice(0,110) }));
await p.screenshot({ path: '/downloads/wt2_after_invite.png' });
console.log(JSON.stringify({ probe, clicked, after }));
await b.close();
