import puppeteer from 'puppeteer-core';
const B = process.env.BASE || 'http://127.0.0.1:8099';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
const p = await b.newPage();
await p.setCacheEnabled(false);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0,160)));
await p.goto(B + '/?v=' + Date.now(), { waitUntil: 'networkidle2', timeout: 60000 });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await sleep(3000);
const r = await p.evaluate(() => { const m = document.querySelector('.gl-hero-logo'); if(!m) return null; const b=m.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (r) await p.touchscreen.tap(r.x, r.y);
await sleep(3200);
const near = await p.evaluate(() => { const f = document.querySelector('.gl-frame[data-near="1"]'); if(!f) return null; const b=f.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
if (near) await p.mouse.click(near.x, near.y);
await sleep(4000);
const opened = await p.evaluate(() => !!document.querySelector('.gl-pv'));
// ORDER NOW
await p.evaluate(() => { const b=[...document.querySelectorAll('button,a')].find(e=>/ORDER NOW|أوردر/i.test(e.textContent||'')); if(b) b.click(); });
await sleep(1800);
const form1 = await p.evaluate(() => {
  const s = document.querySelector('.gl-of-send');
  const btns = [...document.querySelectorAll('.gl-of-choice, .gl-of-send')].map(b => (b.textContent||'').trim());
  return { hasSheet: !!document.querySelector('.gl-of'), sendLabel: s ? s.textContent.trim() : null, idle: s ? s.className.includes('is-idle') : null, buttons: btns };
});
await p.screenshot({ path: '/tmp/lg/order-form.png' });
// press confirm with nothing filled: must not open WhatsApp, must say what is missing
await p.evaluate(() => { const s = document.querySelector('.gl-of-send'); if (s) s.click(); });
await sleep(700);
const afterEmpty = await p.evaluate(() => ({ err: (document.querySelector('.gl-of-err')||{}).textContent || null, stillForm: !!document.querySelector('.gl-of-send'), ready: !!document.querySelector('.gl-of h3') ? document.querySelector('.gl-of h3').textContent : null }));
await p.screenshot({ path: '/tmp/lg/order-empty.png' });
// fill the required fields
await p.evaluate(() => {
  const ins = [...document.querySelectorAll('.gl-of-f input')];
  const set = (el, v) => { const d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value'); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  if (ins[0]) set(ins[0], 'يوسف');
  if (ins[1]) set(ins[1], '01012345678');
  if (ins[2]) set(ins[2], 'الجيزة، الدقي، 12 شارع التحرير');
});
await sleep(600);
const filled = await p.evaluate(() => { const s = document.querySelector('.gl-of-send'); return { idle: s ? s.className.includes('is-idle') : null, label: s ? s.textContent.trim() : null }; });
await p.screenshot({ path: '/tmp/lg/order-filled.png' });
console.log(JSON.stringify({ opened, form1, afterEmpty, filled, errs }));
await b.close();
