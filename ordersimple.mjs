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
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); const b=m.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
await p.touchscreen.tap(r.x, r.y);
await sleep(3200);
let near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (!near) { for (let i=0;i<8 && !near;i++){ await p.evaluate(()=>{const el=document.querySelector('.gl-scene')||window; el.dispatchEvent(new WheelEvent('wheel',{deltaY:900,bubbles:true}));}); await sleep(300); near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; }); } }
await p.mouse.click(near.x, near.y);
await sleep(3800);
const info = await p.evaluate(() => {
  const a = [...document.querySelectorAll('a')].find(x => /Order now/i.test(x.textContent || ''));
  const href = a ? a.getAttribute('href') : null;
  let text = null;
  if (href && href.includes('text=')) text = decodeURIComponent(href.split('text=')[1]);
  return { href: href ? href.slice(0, 40) : null, text, formPresent: !!document.querySelector('.gl-of'), confirmButton: !!document.querySelector('.gl-of-send') };
});
await p.screenshot({ path: `/tmp/lg/order-simple-${W}.png` });
const mark = await p.$('.gl-pv .gl-piece-mark'); if (mark) await mark.screenshot({ path: `/tmp/lg/mark-${W}.png` });
console.log(JSON.stringify({ W, info, errs }));
await b.close();
