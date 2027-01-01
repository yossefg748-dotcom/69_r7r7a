import puppeteer from 'puppeteer-core';
const W = Number(process.env.W || 390);
const B = process.env.BASE || 'http://127.0.0.1:8099';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: W, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,160)));
await p.goto(B + '/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2800);
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); if(!m) return null; const b=m.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (r) await p.touchscreen.tap(r.x, r.y);
await sleep(3200);
let near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (!near) { for (let i=0;i<8 && !near;i++){ await p.evaluate(()=>{const el=document.querySelector('.gl-scene')||window; el.dispatchEvent(new WheelEvent('wheel',{deltaY:900,bubbles:true}));}); await sleep(300); near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; }); } }
if (near) await p.mouse.click(near.x, near.y);
await sleep(3800);
const probe = () => p.evaluate(() => {
  const pv = document.querySelector('.gl-pv');
  if (!pv) return { pv: null };
  const b = pv.getBoundingClientRect();
  const vh = window.innerHeight;
  const bottomEls = document.elementsFromPoint(window.innerWidth/2, vh - 4).map(e => (e.className||'').toString().slice(0,40)).slice(0,4);
  const frames = [...document.querySelectorAll('.gl-frame')].filter(f => { const r = f.getBoundingClientRect(); return r.top < vh && r.bottom > 0 && r.width > 0; }).length;
  const mark = document.querySelector('.gl-pv .gl-piece-mark');
  const mr = mark ? mark.getBoundingClientRect() : null;
  return { rect: { top: Math.round(b.top), h: Math.round(b.height), w: Math.round(b.width) }, vh, covers: b.top <= 0 && b.height >= vh - 1,
    bottomEls, framesOnScreen: frames, mark: mr ? { top: Math.round(mr.top), left: Math.round(mr.left), w: Math.round(mr.width), h: Math.round(mr.height), src: mark.getAttribute('src').split('/').pop() } : null };
});
const a = await probe();
await p.screenshot({ path: `/tmp/lg/pv-${W}-a.png` });
const markEl = await p.$('.gl-pv .gl-piece-mark'); if (markEl) await markEl.screenshot({ path: `/tmp/lg/pv-mark-${W}.png` });
await p.mouse.move(W/2, 600);
for (let i=0;i<6;i++){ await p.mouse.wheel({ deltaY: 200 }); await sleep(60); }
await sleep(500);
const c = await probe();
await p.screenshot({ path: `/tmp/lg/pv-${W}-b.png` });
console.log(JSON.stringify({ W, a, c, errs }));
await b.close();
