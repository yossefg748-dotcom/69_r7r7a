import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  defaultViewport: { width: W, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto('https://69r7r7a.shop/?fresh=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(3000);
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); if(!m) return null; const b=m.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (r) await p.touchscreen.tap(r.x, r.y);
await sleep(3000);
await p.evaluate(() => { const c=[...document.querySelectorAll('button,a,[role="button"]')].find(e=>/^All$/i.test((e.textContent||'').trim())); if(c) c.click(); });
await sleep(2500);
// instrument
await p.evaluate(() => {
  window.__lt = []; window.__ls = []; window.__fr = []; window.__w = [];
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ entryTypes: ['longtask'] }); } catch {}
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls.push(+e.value.toFixed(4)); }).observe({ entryTypes: ['layout-shift'] }); } catch {}
  let last = performance.now();
  const tick = (t) => { window.__fr.push([t, t - last]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
});
const rects = () => p.evaluate(() => [...document.querySelectorAll('.gl-all-card')].map(c => { const r = c.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }));
const before = await rects();
await p.mouse.move(W/2, 500);
for (let burst = 0; burst < 3; burst++) {
  await p.evaluate(() => window.__w.push([performance.now(), null]));
  for (let i = 0; i < 10; i++) { await p.mouse.wheel({ deltaY: 210 }); await sleep(45); }
  await p.evaluate(() => { const w = window.__w; w[w.length-1][1] = performance.now(); });
  await sleep(300);
}
const after = await rects();
const data = await p.evaluate(() => {
  const w = window.__w;
  const fr = window.__fr.filter(([t]) => w.some(([a,b]) => t >= a && t <= b)).map(([,d]) => d).sort((a,b)=>a-b);
  const q = v => fr.length ? Math.round(fr[Math.min(fr.length-1, Math.floor(v*fr.length))]) : null;
  return { frames: fr.length, p50: q(.5), p95: q(.95), max: fr.length?Math.round(fr[fr.length-1]):null,
    over33: fr.filter(f=>f>33).length, over50: fr.filter(f=>f>50).length,
    longtasks: window.__lt, layoutShifts: window.__ls.slice(0,10), cls: window.__ls.reduce((a,b)=>a+b,0) };
});
const moved = before.map(([t,h],i) => ({ i, dt: after[i] ? after[i][0]-t : null, dh: after[i] ? after[i][1]-h : null })).filter(x => x.dt !== null && (Math.abs(x.dh) > 1));
console.log(JSON.stringify({ W, ...data, cardsMoved: moved.length, sample: moved.slice(0,5) }));
await b.close();
