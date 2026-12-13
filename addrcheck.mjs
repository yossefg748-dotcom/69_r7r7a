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
await p.evaluate(() => { const a = [...document.querySelectorAll('a,button')].find(e => /about/i.test(e.textContent || '')); if (a) a.click(); });
await sleep(3200);
const info = await p.evaluate(() => {
  const para = [...document.querySelectorAll('p')].find(e => (e.textContent || '').includes('69 For Immortality'));
  if (!para) return { found: false };
  para.scrollIntoView({ block: 'center' });
  const addr = para.querySelector('.gl-about-addr');
  const words = [];
  const walk = (node) => {
    if (node.nodeType === 3) {
      const data = node.data;
      const re = /\S+/g; let m;
      while ((m = re.exec(data))) {
        const r = document.createRange();
        r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
        const rc = r.getBoundingClientRect();
        words.push({ w: m[0], x: Math.round(rc.left), top: Math.round(rc.top), bottom: Math.round(rc.bottom) });
      }
      return;
    }
    for (const c of node.childNodes) walk(c);
  };
  walk(addr);
  const buckets = {};
  for (const w of words) { const k = Math.round(w.top / 8) * 8; (buckets[k] = buckets[k] || []).push(w); }
  const lines = Object.keys(buckets).map(Number).sort((a, b) => a - b).map((k) => {
    const ws = buckets[k].sort((a, b) => a.x - b.x);
    return { top: k, words: ws.map(w => w.w), text: ws.map(w => w.w).join(' ') };
  });
  const bdi = addr.querySelector('bdi');
  const pr = para.getBoundingClientRect();
  const ar = bdi.getClientRects();
  return {
    found: true,
    addrDir: getComputedStyle(addr).direction,
    paraAlign: getComputedStyle(para).textAlign,
    logical: addr.textContent,
    lines,
    arabicLogical: bdi.textContent,
    arabicLineBoxes: ar.length,
    arabicBox: ar.length ? { x: Math.round(ar[0].left), right: Math.round(ar[0].right), top: Math.round(ar[0].top) } : null,
    addrBoxes: addr.getClientRects().length,
    clip: { x: Math.max(0, pr.left - 12), y: Math.max(0, pr.top - 12), w: Math.min(window.innerWidth - Math.max(0, pr.left - 12), pr.width + 24), h: pr.height + 24 }
  };
});
await sleep(400);
if (info.found) {
  await p.screenshot({ path: `/downloads/addr_${width}.png`, clip: { x: info.clip.x, y: info.clip.y, width: info.clip.w, height: info.clip.h }, captureBeyondViewport: false });
  delete info.clip;
  console.log(JSON.stringify({ width, ...info }, null, 1));
} else {
  console.log(JSON.stringify({ width, found: false }));
}
await b.close();
