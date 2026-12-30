import puppeteer from 'puppeteer-core';
const port = process.argv[2];
const w = (t) => new Promise(r => setTimeout(r, t));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const q = await b.newPage();
await q.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await q.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
await w(2400);
await q.evaluate(() => document.querySelector('.gl-shopnow').click());
await w(2400);
for (let i = 0; i < 2; i++) {
  await q.evaluate(() => { const x = [...document.querySelectorAll('.gl-btn')].find(y => /Walk in/.test(y.textContent)); if (x) x.click(); });
  await w(1600);
}
const info = await q.evaluate(() => {
  const openings = [...document.querySelectorAll('.gl-archdemo')].map((e) => {
    const r = e.getBoundingClientRect();
    const cs = getComputedStyle(e.querySelector('.gl-archrecess'));
    return { x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), bg: cs.backgroundImage.slice(0, 48), size: cs.backgroundSize };
  });
  const t = document.querySelector('.gl-archentry');
  const tr = t.getBoundingClientRect();
  const top = document.elementFromPoint(tr.x + tr.width / 2, tr.y + tr.height / 2);
  const nm = document.querySelector('.gl-archname');
  return {
    openings,
    tab: { x: Math.round(tr.x), y: Math.round(tr.y), w: Math.round(tr.width), h: Math.round(tr.height) },
    top: top ? String(top.className || top.tagName) : '',
    name: (nm ? nm.textContent : '').trim(),
    nameO: nm ? Number(getComputedStyle(nm).opacity) : -1,
  };
});
console.log(JSON.stringify(info, null, 1));
await q.screenshot({ path: '/downloads/live-gate.png' });
await q.mouse.click(info.tab.x + info.tab.w / 2, info.tab.y + info.tab.h / 2);
await w(1800);
const room = await q.evaluate(() => ({ rooms: document.querySelectorAll('.rm').length, title: (document.querySelector('.rm-title') ? document.querySelector('.rm-title').innerText.replace(/\n/g, ' ') : '') }));
console.log('after tap:', JSON.stringify(room));
await b.close();
