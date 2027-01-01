import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390);
const tag = process.env.TAG || String(W);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disk-cache-size=1'],
  userDataDir: `/tmp/prof-${tag}-${Date.now()}`,
  defaultViewport: { width: W, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto('https://69r7r7a.shop/?fresh=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(3000);
const ver = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map(s=>s.src.split('/').pop()));
// tap the mark to enter the corridor
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); if(!m) return null; const b = m.getBoundingClientRect(); return { x: b.left+b.width/2, y: b.top+b.height/2 }; });
if (r) await p.touchscreen.tap(r.x, r.y);
await sleep(3000);
// open All
await p.evaluate(() => { const c = [...document.querySelectorAll('button, a, [role="button"]')].find(e => /^All$/i.test((e.textContent||'').trim())); if (c) c.click(); });
await sleep(2500);
const counts = () => p.evaluate(() => {
  const imgs = [...document.querySelectorAll('.gl-all-img img')];
  const mats = [...document.querySelectorAll('.gl-mat img')];
  return { total: imgs.length, withSrc: imgs.filter(i=>i.getAttribute('src')).length, loaded: imgs.filter(i=>i.complete && i.naturalWidth>0).length,
    matTotal: mats.length, matWithSrc: mats.filter(i=>i.getAttribute('src')).length };
});
// frame instrumentation
await p.evaluate(() => { window.__f = []; window.__w = []; let last = performance.now(); const tick = (t) => { window.__f.push([t, t - last]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
const shots = [];
const grid = '.gl-all';
// real input: put the pointer over the grid so the wheel scrolls it like a thumb would
await p.mouse.move(W/2, 500);
let scrollTop = await p.evaluate((g) => { const e = document.querySelector(g); return e ? e.scrollTop : null; }, grid);
for (let pos = 1; pos <= 3; pos++) {
  // thumb-like scroll: small wheel steps with gaps
  await p.evaluate(() => { window.__w.push([performance.now(), null]); });
  for (let i = 0; i < 10; i++) { await p.mouse.wheel({ deltaY: 210 }); await sleep(45); }
  await p.evaluate(() => { const w = window.__w; w[w.length-1][1] = performance.now(); });
  await sleep(250);
  const c = await counts();
  const path = `/tmp/lg/live-all-${tag}-p${pos}.png`;
  await p.screenshot({ path });
  const st = await p.evaluate((g) => { const e = document.querySelector(g); return e ? { scrollTop: Math.round(e.scrollTop), scrollHeight: Math.round(e.scrollHeight), clientHeight: Math.round(e.clientHeight) } : null; }, grid);
  shots.push({ pos, ...c, ...st, path });
}
const inside = await p.evaluate(() => {
  const w = window.__w;
  const f = window.__f.filter(([t]) => w.some(([a,b]) => t >= a && t <= b)).map(([,d]) => d);
  return f;
});
const frames = inside;
const reqs = await p.evaluate(() => performance.getEntriesByType('resource').filter(r => /\.(webp|jpg|jpeg|png)/i.test(r.name)).length);
const sorted = [...frames].sort((a,b)=>a-b);
const q = (v) => sorted.length ? Math.round(sorted[Math.min(sorted.length-1, Math.floor(v*sorted.length))]) : null;
const stats = { n: frames.length, mean: frames.length ? +(frames.reduce((a,b)=>a+b,0)/frames.length).toFixed(1) : null,
  p50: q(0.5), p95: q(0.95), max: sorted.length ? Math.round(sorted[sorted.length-1]) : null,
  over33: frames.filter(f=>f>33).length, over50: frames.filter(f=>f>50).length, over100: frames.filter(f=>f>100).length };
console.log(JSON.stringify({ W, ver, shots, stats, imgRequests: reqs, errs }));
await b.close();
