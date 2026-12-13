import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2 } });
const p = await b.newPage();
await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1200));
const s = await p.$('.gl-shopnow'); if (s) await s.click();
await new Promise(r=>setTimeout(r,1500));
const out = await p.evaluate(()=>{
  const sh = document.querySelector('.gl-shade');
  const c = getComputedStyle(sh);
  const r = sh.getBoundingClientRect();
  return { radius: c.borderRadius, w: c.width, h: c.height, pos: c.position, clip: c.clipPath, mask: (c.maskImage||'').slice(0,40), overflow: c.overflow, rect:{x:r.x,y:r.y,w:r.width,h:r.height}, parentOverflow: getComputedStyle(sh.parentElement).overflow, parentClip: getComputedStyle(sh.parentElement).clipPath, parentTransform: getComputedStyle(sh.parentElement).transform.slice(0,40) };
});
console.log(JSON.stringify(out,null,1));
await b.close();
