import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2600);
await p.evaluate(() => { const a = [...document.querySelectorAll('a,button')].find(e => /about/i.test(e.textContent || '')); if (a) a.click(); });
await sleep(2600);
const out = await p.evaluate(() => {
  const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    return { sel, rect: [Math.round(r.left), Math.round(r.right), Math.round(r.width)], pos: cs.position, left: cs.left, right: cs.right, width: cs.width, transform: cs.transform, margin: cs.margin, padding: cs.padding, boxSizing: cs.boxSizing, overflowX: cs.overflowX, minWidth: cs.minWidth }; };
  return [pick('.gl-app'), pick('.gl-screen'), pick('.gl-house'), pick('.gl-house-inner'), pick('.gl-about'), pick('html'), pick('body'), pick('.gl-corner')];
});
console.log(JSON.stringify(out, null, 1));
await b.close();
