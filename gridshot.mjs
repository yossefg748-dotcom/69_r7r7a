import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 390);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height: 900, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3000);
await p.evaluate(() => { const a = document.querySelector('.gl-all-btn'); if (a) a.click(); });
await sleep(2600);
const marks = await p.evaluate(() => {
  const cards = [...document.querySelectorAll('.gl-all-card')];
  const idx = {};
  cards.forEach((c, i) => { const n = (c.querySelector('.gl-all-name') || {}).textContent || ''; if (/lighter|White Guard|Glitch|Red Pop|Red Gragh|Mr\. Tshirt|Belt/i.test(n)) idx[n.trim()] = i; });
  return idx;
});
const shots = JSON.parse(process.env.SHOTS || '[]');
for (const s of shots) {
  const y = await p.evaluate((i) => { const c = document.querySelectorAll('.gl-all-card')[i]; const g = document.querySelector('.gl-all'); if (!c) return null; const top = c.getBoundingClientRect().top + g.scrollTop - 40; g.scrollTo(0, top); return top; }, s.i);
  await sleep(1200);
  await p.screenshot({ path: `/downloads/${s.name}.png` });
  console.error('shot', s.name, 'at', y);
}
console.log(JSON.stringify({ vw: width, marks }));
await b.close();
