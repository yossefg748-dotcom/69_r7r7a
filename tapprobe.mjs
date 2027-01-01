import puppeteer from 'puppeteer-core';
const url = process.env.BASE || 'https://69r7r7a.shop';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto(url + '/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 3000));
const out = await p.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const g = (el) => { if (!el) return null; const cs = getComputedStyle(el); return { hl: cs.getPropertyValue('-webkit-tap-highlight-color'), outline: cs.outlineStyle + ' ' + cs.outlineColor, bg: cs.backgroundColor, sel: cs.getPropertyValue('-webkit-user-select'), callout: cs.getPropertyValue('-webkit-touch-callout') }; };
  return { mark: g(q('.gl-hero-logo')), canvas: g(q('.gl-logo-solid')), wrap: g(q('.gl-logo-solid-wrap')), shop: g(q('.gl-shopnow')), about: g(q('.gl-aboutlink')), ver: [...document.querySelectorAll('script[src]')].map(s=>s.src.split('/').pop()) };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
