import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto(process.env.BASE + '/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); const b=m.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
await p.touchscreen.tap(r.x, r.y);
await sleep(3000);
let near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (!near) { for (let i=0;i<8 && !near;i++){ await p.evaluate(()=>{const el=document.querySelector('.gl-scene')||window; el.dispatchEvent(new WheelEvent('wheel',{deltaY:900,bubbles:true}));}); await sleep(300); near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; }); } }
await p.mouse.click(near.x, near.y);
await sleep(3500);
const d = await p.evaluate(() => {
  const pv = document.querySelector('.gl-pv');
  const cs = getComputedStyle(pv);
  const root = document.documentElement;
  return { innerH: window.innerHeight, dvh: (() => { const t = document.createElement('div'); t.style.height = '100dvh'; t.style.position='fixed'; document.body.appendChild(t); const h = t.getBoundingClientRect().height; t.remove(); return h; })(),
    cssHeight: cs.height, cssTop: cs.top, csBottom: cs.bottom, paddingTop: cs.paddingTop, box: cs.boxSizing,
    vhVar: getComputedStyle(root).getPropertyValue('--vh'), vtVar: getComputedStyle(root).getPropertyValue('--vt'),
    offsetH: pv.offsetHeight, clientH: pv.clientHeight, position: cs.position, rectH: Math.round(pv.getBoundingClientRect().height) };
});
console.log(JSON.stringify(d));
await b.close();
