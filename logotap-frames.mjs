import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto('https://69r7r7a.shop/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(3500);
const probe = () => p.evaluate(() => {
  const m = document.querySelector('.gl-hero-logo');
  if (!m) return {logo: null};
  const r = m.getBoundingClientRect();
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const stack = document.elementsFromPoint(cx, cy).slice(0, 6).map(e => {
    const cs = getComputedStyle(e);
    return { tag: e.tagName, cls: (e.className && e.className.toString ? e.className.toString() : '').slice(0,60),
      bg: cs.backgroundColor, bgImg: cs.backgroundImage.slice(0,60), boxShadow: cs.boxShadow.slice(0,60),
      opacity: cs.opacity, outline: cs.outlineStyle + ' ' + cs.outlineWidth };
  });
  // any ancestor of the mark that paints a background
  const anc = [];
  let el = m;
  while (el && el !== document.documentElement) {
    const cs = getComputedStyle(el);
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') anc.push({ cls: (el.className||'').toString().slice(0,60), bg: cs.backgroundColor, bgImg: cs.backgroundImage.slice(0,50), shadow: cs.boxShadow.slice(0,50) });
    el = el.parentElement;
  }
  return { rect: {x: Math.round(cx), y: Math.round(cy), w: Math.round(r.width), h: Math.round(r.height)}, stack, anc };
});
const before = await probe();
await p.screenshot({ path: '/tmp/lg/tapb-000.png' });
// a real touch tap on the mark
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); const b = m.getBoundingClientRect(); return { x: b.left + b.width/2, y: b.top + b.height/2 }; });
await p.touchscreen.tap(r.x, r.y);
const marks = [];
for (const [i, d] of [[1,0],[2,80],[3,160],[4,260],[5,400],[6,600],[7,900],[8,1300]]) {
  await sleep(i === 1 ? 0 : d - (i === 2 ? 0 : 0));
  await p.screenshot({ path: `/tmp/lg/tapb-${String(i).padStart(3,'0')}.png` });
  marks.push({ t: d, hasLogo: await p.evaluate(() => !!document.querySelector('.gl-hero-logo')) });
}
const after = await probe();
console.log(JSON.stringify({ before, after, marks, errs }));
await b.close();
