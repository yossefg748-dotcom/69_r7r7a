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
const clicked = await p.evaluate(() => { const a = [...document.querySelectorAll('a,button')].find(e => /about/i.test(e.textContent || '')); if (a) { a.click(); return a.textContent.trim().slice(0,20); } return null; });
await sleep(3200);
const info = await p.evaluate(() => {
  const bdi = document.querySelector('bdi');
  if (!bdi) return { found: false, clicked: null };
  bdi.scrollIntoView({ block: 'center' });
  const para = bdi.closest('p') || bdi.parentElement;
  const node = bdi.firstChild;
  const rects = [];
  for (let i = 0; i < node.length; i++) {
    const r = document.createRange();
    r.setStart(node, i); r.setEnd(node, i + 1);
    const rc = r.getBoundingClientRect();
    rects.push({ ch: node.data[i], x: Math.round(rc.left * 10) / 10 });
  }
  const br = bdi.getBoundingClientRect();
  const pr = para.getBoundingClientRect();
  return { found: true, hasBdi: true, dir: getComputedStyle(bdi).direction, text: node.data, bdiBox: { l: Math.round(br.left), r: Math.round(br.right), w: Math.round(br.width) },
    chars: rects, paraText: para.textContent,
    clip: { x: Math.max(0, pr.left - 10), y: Math.max(0, pr.top - 10), w: Math.min(window.innerWidth - Math.max(0, pr.left - 10), pr.width + 20), h: pr.height + 20 } };
});
await sleep(500);
if (info.found) {
  await p.screenshot({ path: `/downloads/handle_${width}.png`, clip: { x: info.clip.x, y: info.clip.y, width: info.clip.w, height: info.clip.h }, captureBeyondViewport: false });
  const sorted = info.chars.slice().sort((a, b) => a.x - b.x).map(c => c.ch).join('');
  console.log(JSON.stringify({ width, clicked, hasBdi: info.hasBdi, dir: info.dir, logical: info.text, visual_left_to_right: sorted, atX: info.chars[0].x, lastX: info.chars[info.chars.length-1].x, bdiBox: info.bdiBox, para: info.paraText.slice(0, 90), clip: info.clip }));
} else {
  console.log(JSON.stringify({ width, clicked, found: false }));
}
await b.close();
