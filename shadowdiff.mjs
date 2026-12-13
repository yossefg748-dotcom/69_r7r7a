import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2600);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
const wheel = async (dy) => { await p.evaluate((dy) => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true })); }, dy); await sleep(300); };
for (let i = 0; i < 7; i++) await wheel(900);
await sleep(2600);
await p.screenshot({ path: '/downloads/sd_a.png' });
const found = await p.evaluate(() => {
  const out = { shadows: [], filters: [], gradients: [] };
  document.querySelectorAll('*').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.boxShadow && cs.boxShadow !== 'none') out.shadows.push((el.className||el.tagName)+' :: '+cs.boxShadow.slice(0,60));
    if (el.tagName === 'IMG' && cs.filter !== 'none') out.filters.push(el.className + ' :: ' + cs.filter.slice(0,80));
    if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) out.gradients.push(el.className || el.tagName);
  });
  return out;
});
await p.addStyleTag({ content: 'img{filter:none!important;box-shadow:none!important} *{box-shadow:none!important;text-shadow:none!important}' });
await sleep(1500);
await p.screenshot({ path: '/downloads/sd_b.png' });
console.log(JSON.stringify(found));
await b.close();
