import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,140)));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2600);
const about = await p.evaluate(() => { const a = [...document.querySelectorAll('a,button')].find(e => /about/i.test(e.textContent || '')); if (a) { a.click(); return true; } return false; });
await sleep(2600);
const report = await p.evaluate((vw) => {
  const out = { vw, docScrollW: document.documentElement.scrollWidth, offenders: [], back: null };
  const els = [...document.querySelectorAll('*')];
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.left < -0.5 || r.right > vw + 0.5) {
      const t = (el.textContent || '').trim().slice(0, 40);
      out.offenders.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 40), l: Math.round(r.left * 10) / 10, r: Math.round(r.right * 10) / 10, t });
    }
  }
  const back = [...document.querySelectorAll('a,button')].find(e => /back|رجوع/i.test(e.textContent || ''));
  if (back) { const r = back.getBoundingClientRect(); out.back = { l: Math.round(r.left*10)/10, r: Math.round(r.right*10)/10, t: back.textContent.trim().slice(0,20) }; }
  return out;
}, width);
await p.screenshot({ path: `/downloads/about_${width}.png`, fullPage: false });
console.log(JSON.stringify({ about, report: { vw: report.vw, docScrollW: report.docScrollW, back: report.back, count: report.offenders.length, sample: report.offenders.slice(0, 12) }, errs }));
await b.close();
