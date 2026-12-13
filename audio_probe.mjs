import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
  defaultViewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
});
const page = await browser.newPage();
page.on('console', m => { const t = m.text(); if (/error/i.test(t)) console.log('PAGE:', t.slice(0,160)); });
await page.goto(process.env.URL || 'http://127.0.0.1:4173/', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 2600));
const shop = await page.$('.gl-shopnow'); console.log('shopbtn', !!shop); if (shop) { await shop.click(); }
await new Promise(r => setTimeout(r, 2600)); console.log('scene', !!(await page.$('.gl-scene')));
for (let i = 0; i < 22; i++) {
  await page.evaluate(() => { const el = document.querySelector('.gl-scene') || window; el.dispatchEvent(new WheelEvent('wheel', { deltaY: 130, bubbles: true })); });
  await new Promise(r => setTimeout(r, 170));
}
await new Promise(r => setTimeout(r, 9000));
const st = await page.evaluate(() => ({
  steps: window.__steps || 0, birds: window.__birds || 0, calls: window.__stepCalls || 0, heels: window.__heels || 0, run: window.__run,
}));
console.log(JSON.stringify(st));
await browser.close();
