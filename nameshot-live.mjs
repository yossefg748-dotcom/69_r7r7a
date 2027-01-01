import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.BASE + '/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
for (let i = 0; i < 7; i++) { await p.evaluate((dy)=>{const el=document.querySelector('.gl-scene')||window; el.dispatchEvent(new WheelEvent('wheel',{deltaY:dy,bubbles:true}));}, 900); await sleep(300); }
await sleep(1500);
const dbg = [];
const frames = await p.evaluate(() => [...document.querySelectorAll('.gl-frame')].map(f => ({near: f.getAttribute('data-near'), cls: f.className.slice(0,40)})));
dbg.push({frames: frames.length, near: frames.filter(f=>f.near==='1').length});
// click the near frame through the real pointer, at its centre
const nearBox = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if (!f) return null; const r = f.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2, w: r.width, h: r.height}; });
dbg.push({nearBox});
if (nearBox) { await p.mouse.click(nearBox.x, nearBox.y); }
else { const wi = await p.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(e => /Walk in/i.test(e.textContent||'')); if (b) { b.click(); return true; } return false; }); dbg.push({walkIn: wi}); }
await sleep(4000);
let pv = await p.evaluate(() => !!document.querySelector('.gl-pv'));
if (!pv) { await p.keyboard.press('Enter'); await sleep(3500); pv = await p.evaluate(() => !!document.querySelector('.gl-pv')); dbg.push({enterFallback: pv}); }
const geo = await p.evaluate(() => {
  const h = document.querySelector('.gl-pv .gl-piece-names');
  if (!h) return null;
  const en = h.querySelector('.gl-piece-name-en'), ar = h.querySelector('.gl-piece-name-ar');
  const r = (e) => { if(!e) return null; const b = e.getBoundingClientRect(); return {l:Math.round(b.left), t:Math.round(b.top), r:Math.round(b.right), b:Math.round(b.bottom), w:Math.round(b.width)}; };
  const cs = en ? getComputedStyle(en) : null;
  return { h: r(h), en: r(en), ar: r(ar), enText: en && en.textContent, arText: ar && ar.textContent,
    sizeEn: cs && cs.fontSize, sizeAr: ar && getComputedStyle(ar).fontSize,
    sameRow: !!(en && ar && Math.abs(en.getBoundingClientRect().top - ar.getBoundingClientRect().top) < 6),
    arRightOfEn: !!(en && ar && ar.getBoundingClientRect().left >= en.getBoundingClientRect().right - 1),
    colourAr: ar && getComputedStyle(ar).color, colourEn: en && getComputedStyle(en).color };
});
console.log(JSON.stringify({ pv, dbg, geo, errs }));
await p.screenshot({ path: process.env.OUT || '/tmp/lg/live-names-after.png' });
const h3 = await p.$('.gl-pv .gl-piece-names');
if (h3) await h3.screenshot({ path: '/tmp/lg/live-names-crop.png' });
await b.close();
