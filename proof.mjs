import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
const b64 = (p) => 'data:image/webp;base64,' + readFileSync(p).toString('base64');
const orig = b64('src/photos/p-banner.webp');
const v256 = b64('public/img/p-banner-256.webp');
const v128 = b64('public/img/p-banner-128.webp');
const W = 258; // the nearest piece at rest: 129 CSS px at DPR 2
const html = `<html><body style="margin:0;background:#fff">
<div id="a" style="position:absolute;left:0;top:0"><img src="${orig}" style="width:${W}px;height:auto;display:block"></div>
<div id="b" style="position:absolute;left:0;top:400px"><img src="${v256}" style="width:${W}px;height:auto;display:block"></div>
<div id="c" style="position:absolute;left:0;top:800px"><img src="${v128}" style="width:${W}px;height:auto;display:block"></div>
</body></html>`;
const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 400, height: 1300, deviceScaleFactor: 1 } });
const p = await br.newPage();
await p.setContent(html, { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 400));
const box = await p.evaluate(() => { const r = document.querySelector('#a img').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
await p.screenshot({ path: '/downloads/variant_proof.png', clip: { x: 0, y: 0, width: box.w, height: 1300 } });
console.log(JSON.stringify(box));
await br.close();
