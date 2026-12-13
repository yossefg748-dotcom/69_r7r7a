import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2400);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(2800);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(380); };
for (let i = 0; i < 70; i++) await wheel(900);
await sleep(2500);
await p.touchscreen.tap(195, 420);
await sleep(4500);

const inv = await p.evaluate(() => {
  const el = document.querySelector('.gl-gatetext');
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const bEl = el.querySelector('b'); const iEl = el.querySelector('i');
  const glyph = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return { x: +q.x.toFixed(1), y: +q.y.toFixed(1), w: +q.width.toFixed(1), h: +q.height.toFixed(1) }; };
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const probe = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.className || e.tagName) + (e.closest('.gl-gatetext') ? ' >>gatetext' : '') : null; };
  return { rect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) },
    arabic: glyph(bEl), english: glyph(iEl),
    c: { x: +cx.toFixed(1), y: +cy.toFixed(1) },
    probes: { centre: probe(cx, cy), up25: probe(cx, cy - 25), up28: probe(cx, cy - 28), down25: probe(cx, cy + 25), left90: probe(cx - 90, cy), right90: probe(cx + 90, cy) } };
});
await p.screenshot({ path: '/downloads/h1_invite.png' });

// a thumb that lands 22px above the words: before the fix this missed
await p.touchscreen.tap(inv.c.x, inv.c.y - 22);
await sleep(5200);
const afterOff = await p.evaluate(() => ({ archOpen: !!document.querySelector('.gl-overlay-arch'), cls: document.querySelector('.gl-scene')?.className, text: document.body.innerText.replace(/\s+/g,' ').slice(0, 60) }));
await p.screenshot({ path: '/downloads/h2_archive_offtap.png' });

const xinfo = await p.evaluate(() => {
  const btn = document.querySelector('.gl-overlay-arch .gl-close');
  if (!btn) return null;
  const r = btn.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const probe = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.className || e.tagName) + (e.closest('.gl-close') ? ' >>close' : '') : null; };
  return { rect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) },
    c: { x: +cx.toFixed(1), y: +cy.toFixed(1) },
    probes: { centre: probe(cx, cy), up10: probe(cx, cy - 10), up18: probe(cx, cy - 18), left10: probe(cx - 10, cy), down10: probe(cx, cy + 10) } };
});

// close with a thumb 12px above the x, then watch the camera come back
const zAt = () => p.evaluate(() => { const ew = document.querySelector('.gl-endwall'); if (!ew) return null; const m = /translate3d\(0px, 0px, (-?[\d.]+)px\)/.exec(ew.style.transform || ''); return m ? +(+m[1]).toFixed(1) : null; });
if (xinfo) await p.touchscreen.tap(xinfo.c.x, xinfo.c.y - 12);
const samples = [];
const t0 = Date.now();
for (let i = 0; i < 60; i++) { const z = await zAt(); samples.push({ t: Date.now() - t0, z }); await sleep(200); }
const closedState = await p.evaluate(() => ({ archOpen: !!document.querySelector('.gl-overlay-arch'), cls: document.querySelector('.gl-scene')?.className, text: document.body.innerText.replace(/\s+/g,' ').slice(0, 60) }));
await p.screenshot({ path: '/downloads/h3_back.png' });
console.log(JSON.stringify({ inv, afterOff, xinfo, closedState, samples }, null, 1));
await b.close();
