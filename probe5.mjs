import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2 } });
const p = await b.newPage();
await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1200));
const s = await p.$('.gl-shopnow'); if (s) await s.click();
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{ const el=document.querySelector('.gl-scene'); el.dispatchEvent(new WheelEvent('wheel',{deltaY:1500,bubbles:true})); });
await new Promise(r=>setTimeout(r,2500));
const variants = {
  A: '.gl-frame .gl-shade{width:118%!important;height:112%!important;border-radius:50%!important;background:rgba(0,0,0,.16)!important;filter:blur(26px)!important}',
  B: '.gl-frame .gl-shade{width:118%!important;height:112%!important;border-radius:50%!important;background:radial-gradient(circle at 50% 50%, rgba(0,0,0,.18) 0%, rgba(0,0,0,0) 68%)!important;filter:blur(10px)!important}',
  C: '.gl-frame .gl-shade{width:100%!important;height:100%!important;border-radius:50%!important;background:rgba(0,0,0,.18)!important;filter:blur(22px)!important}',
};
for (const [k,css] of Object.entries(variants)) {
  await p.evaluate((css)=>{ document.querySelectorAll('style[data-t]').forEach(e=>e.remove()); const st=document.createElement('style'); st.dataset.t='1'; st.textContent=css; document.head.appendChild(st); }, css);
  await new Promise(r=>setTimeout(r,500));
  await p.screenshot({path:`/downloads/p5_${k}.png`});
}
await b.close();
