import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2400);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(2800);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(360); };
for (let i = 0; i < 70; i++) await wheel(900);
await sleep(2500);
await p.touchscreen.tap(195, 420);
await sleep(4500);
const c = await p.evaluate(() => { const el = document.querySelector('.gl-gatetext'); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await p.touchscreen.tap(c.x, c.y);
await sleep(5200);
const openState = await p.evaluate(() => ({ arch: !!document.querySelector('.gl-overlay-arch') }));
const xb = await p.evaluate(() => { const btn = document.querySelector('.gl-overlay-arch .gl-close'); if (!btn) return null; const r = btn.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
if (xb) await p.touchscreen.tap(xb.x, xb.y);
// camera depth read straight off the computed transform of the end wall
const readZ = () => p.evaluate(() => {
  const ew = document.querySelector('.gl-endwall');
  if (!ew) return null;
  const t = getComputedStyle(ew).transform || '';
  const m = /matrix3d\(([^)]+)\)/.exec(t);
  if (m) { const v = m[1].split(',').map(Number); return +v[14].toFixed(1); }
  const m2 = /matrix\(([^)]+)\)/.exec(t);
  if (m2) { const v = m2[1].split(',').map(Number); return 0; }
  return null;
});
const samples = [];
const t0 = Date.now();
for (let i = 0; i < 120; i++) { const z = await readZ(); samples.push([Date.now() - t0, z]); await sleep(100); }
const endState = await p.evaluate(() => ({ arch: !!document.querySelector('.gl-overlay-arch'), cls: document.querySelector('.gl-scene')?.className }));
await p.screenshot({ path: '/downloads/h4_return.png' });
// summarise: biggest single-step change between consecutive non-null samples
let maxStep = 0, prev = null, firstMove = null, lastMove = null;
for (const [t, z] of samples) { if (z == null) continue; if (prev != null) { const d = Math.abs(z - prev[1]); if (d > maxStep) maxStep = d; if (d > 0.5 && firstMove == null) firstMove = t; if (d > 0.5) lastMove = t; } prev = [t, z]; }
const vals = samples.filter(s => s[1] != null).map(s => s[1]);
console.log(JSON.stringify({ openState, endState, count: vals.length, from: vals[0], to: vals[vals.length - 1], maxStepPer100ms: +maxStep.toFixed(1), movedFrom: firstMove, movedTo: lastMove, series: samples.filter((_, i) => i % 3 === 0) }));
await b.close();
