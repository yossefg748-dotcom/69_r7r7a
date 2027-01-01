import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto('https://69r7r7a.shop/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(3000);
const ver = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map(s => s.src.split('/').pop()));
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3500);
let near = 0;
for (let i = 0; i < 16 && !near; i++) {
  await p.evaluate((dy)=>{const el=document.querySelector('.gl-scene')||window; el.dispatchEvent(new WheelEvent('wheel',{deltaY:dy,bubbles:true}));}, 900);
  await sleep(350);
  near = await p.evaluate(() => document.querySelectorAll('.gl-frame[data-near="1"]').length);
}
const hasPv = () => p.evaluate(() => !!document.querySelector('.gl-pv'));
let opened = false;
for (let a = 0; a < 3 && !opened; a++) {
  const box = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]') || document.querySelector('.gl-frame'); if (!f) return null; const r = f.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; });
  if (box) await p.mouse.click(box.x, box.y);
  await sleep(2500); opened = await hasPv();
  if (!opened) { await p.keyboard.press('Enter'); await sleep(2500); opened = await hasPv(); }
}
await sleep(1500);
const geo = await p.evaluate(() => {
  const h = document.querySelector('.gl-pv .gl-piece-names'); if (!h) return null;
  const en = h.querySelector('.gl-piece-name-en'), ar = h.querySelector('.gl-piece-name-ar');
  const r = (e) => { if(!e) return null; const b = e.getBoundingClientRect(); return {l:Math.round(b.left), t:Math.round(b.top), r:Math.round(b.right), b:Math.round(b.bottom)}; };
  return { en: r(en), ar: r(ar), enText: en && en.textContent, arText: ar && ar.textContent,
    sameRow: !!(en && ar && ar.top < en.bottom - 4), arRight: !!(en && ar && ar.left >= en.right - 1),
    sizeEn: en && getComputedStyle(en).fontSize, sizeAr: ar && getComputedStyle(ar).fontSize };
});
console.log(JSON.stringify({ ver, near, opened, geo, errs }));
await p.screenshot({ path: '/tmp/lg/live-names-390.png' });
const h3 = await p.$('.gl-pv .gl-piece-names'); if (h3) await h3.screenshot({ path: '/tmp/lg/live-names-crop.png' });
await b.close();
