import puppeteer from 'puppeteer-core';
const width = Number(process.env.W || 1440);
const height = Number(process.env.H || 900);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width, height, deviceScaleFactor: 1 } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(process.env.URL + '?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const shop = await p.$('.gl-shopnow'); if (shop) await shop.click();
await sleep(3500);
const near = () => p.evaluate(() => {
  const frames = [...document.querySelectorAll('.gl-frame')];
  const first = frames[0] ? frames[0].getBoundingClientRect() : null;
  const caps = [...document.querySelectorAll('.gl-cap')].map(c => c.textContent.trim().slice(0, 18)).filter(Boolean);
  return { firstTop: first ? Math.round(first.top) : null, firstH: first ? Math.round(first.height) : null, caps: caps.slice(0, 3) };
});
const before = await near();
// one quick tap
const btn = await p.$('.gl-controls .gl-btn:nth-child(2)');
await btn.click();
await sleep(2200);
const afterTap = await near();
// press and hold for 2s
const box = await btn.boundingBox();
await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await p.mouse.down();
await sleep(2000);
await p.mouse.up();
await sleep(2600);
const afterHold = await near();
const shots = await p.evaluate(() => ({ frames: document.querySelectorAll('.gl-frame').length }));
console.log(JSON.stringify({ vp: `${width}x${height}`, before, afterTap, afterHold, shots }));
await p.screenshot({ path: `/downloads/walk_${width}x${height}.png` });
await b.close();
