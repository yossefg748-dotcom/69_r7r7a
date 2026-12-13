import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const height = Number(process.env.H || 844);
const mobile = width < 700;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2600);
await p.evaluate(() => { const a = document.querySelector('.gl-shopnow'); if (a) a.click(); });
await sleep(3000);
let opened = false;
for (let i = 0; i < 8 && !opened; i++) {
  await p.evaluate(() => { const g = document.querySelector('.gl-gatetext'); if (g) g.click(); });
  await sleep(1400);
  opened = await p.evaluate(() => { const f = document.querySelector('.gl-archive .gl-arch-foot'); return !!f && f.getBoundingClientRect().height > 0; });
}
for (let i = 0; i < 10 && !opened; i++) { await sleep(800); opened = await p.evaluate(() => { const f = document.querySelector('.gl-archive .gl-arch-foot'); return !!f && f.getBoundingClientRect().height > 0; }); }
await sleep(6000);
const info = await p.evaluate(() => {
  const foot = document.querySelector('.gl-archive .gl-arch-foot');
  if (!foot) return { found: false, body: (document.body.innerText || '').slice(0, 120) };
  const a = foot.querySelector('a');
  a.scrollIntoView({ block: 'center' });
  const cs = getComputedStyle(a);
  const para = document.querySelector('.gl-archive .gl-arch-cell p');
  const pcs = para ? getComputedStyle(para) : null;
  const r = a.getBoundingClientRect();
  return {
    found: true,
    text: a.textContent,
    href: a.getAttribute('href'),
    target: a.getAttribute('target'),
    rel: a.getAttribute('rel'),
    border: cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor,
    background: cs.backgroundColor,
    backgroundImage: cs.backgroundImage,
    boxShadow: cs.boxShadow,
    padding: cs.padding,
    fontFamily: cs.fontFamily.slice(0, 40),
    fontSize: cs.fontSize,
    paraFontSize: pcs ? pcs.fontSize : null,
    paraFontFamily: pcs ? pcs.fontFamily.slice(0, 40) : null,
    textDecoration: cs.textDecorationLine,
    textTransform: cs.textTransform,
    letterSpacing: cs.letterSpacing,
    color: cs.color,
    display: cs.display,
    minHeight: cs.minHeight,
    rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
    viewport: { w: window.innerWidth, h: window.innerHeight }
  };
});
console.log(JSON.stringify({ width, ...info }, null, 1));

await p.screenshot({ path: `/downloads/archfoot_${width}.png` });
await b.close();
