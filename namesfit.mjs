import puppeteer from 'puppeteer-core';
import fs from 'fs';
const names = JSON.parse(fs.readFileSync('/tmp/ver15/names.json','utf8'));
const W = Number(process.env.W || 390);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: W, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.BASE + '/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
for (let i = 0; i < 7; i++) { await p.evaluate((dy)=>{const el=document.querySelector('.gl-scene')||window; el.dispatchEvent(new WheelEvent('wheel',{deltaY:dy,bubbles:true}));}, 900); await sleep(300); }
await sleep(1200);
const hasPv = () => p.evaluate(() => !!document.querySelector('.gl-pv'));
let opened = false;
for (let attempt = 0; attempt < 4 && !opened; attempt++) {
  const box = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]') || document.querySelector('.gl-frame'); if (!f) return null; const r = f.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; });
  if (box) await p.mouse.click(box.x, box.y);
  await sleep(2200);
  opened = await hasPv();
  if (!opened) { await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]') || document.querySelector('.gl-frame'); if (f) f.click(); }); await sleep(2200); opened = await hasPv(); }
  if (!opened) { await p.keyboard.press('Enter'); await sleep(2200); opened = await hasPv(); }
}
console.error('opened', opened);
await sleep(1500);
const res = await p.evaluate((rows) => {
  const h = document.querySelector('.gl-pv .gl-piece-names');
  if (!h) return {err: 'no product view'};
  const en = h.querySelector('.gl-piece-name-en'), ar = h.querySelector('.gl-piece-name-ar');
  const origEn = en.textContent, origAr = ar.textContent;
  const out = [];
  for (const [name, sub] of rows) {
    en.textContent = name.replace(/-/g, '\u2011'); ar.textContent = sub;
    const rEn = en.getBoundingClientRect(), rAr = ar.getBoundingClientRect(), rH = h.getBoundingClientRect();
    out.push({ name, sub, wEn: Math.round(rEn.width), wAr: Math.round(rAr.width), rowW: Math.round(rH.width),
      oneLine: rAr.top < rEn.bottom - 4 && rAr.left >= rEn.left, over: Math.round(rEn.width + rAr.width + 10 - rH.width),
      arRight: rAr.left >= rEn.right - 1 });
  }
  en.textContent = origEn; ar.textContent = origAr;
  return { out, colW: Math.round(h.getBoundingClientRect().width) };
}, names);
const worst = res.out ? res.out.slice().sort((a,b)=>b.over-a.over).slice(0,4) : [];
const wrapped = res.out ? res.out.filter(r=>!r.oneLine).map(r=>r.name) : [];
console.log(JSON.stringify({ W, colW: res.colW, wrapped, worst, allOneLine: res.out ? res.out.every(r=>r.oneLine && r.arRight) : false, errs }));
const h3 = await p.$('.gl-pv .gl-piece-names');
if (h3) { await p.screenshot({ path: `/tmp/lg/names-${W}.png` }); await h3.screenshot({ path: `/tmp/lg/names-crop-${W}.png` }); }
await b.close();
