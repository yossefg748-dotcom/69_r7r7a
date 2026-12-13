import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--disable-dev-shm-usage'], defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2 } });
const p = await b.newPage();
await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1200));
const s = await p.$('.gl-shopnow'); if (s) await s.click();
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{ const el=document.querySelector('.gl-scene'); el.dispatchEvent(new WheelEvent('wheel',{deltaY:1500,bubbles:true})); });
await new Promise(r=>setTimeout(r,2500));
const shot = async (css, name) => {
  await p.evaluate((css)=>{ document.querySelectorAll('style[data-t]').forEach(e=>e.remove()); const st=document.createElement('style'); st.dataset.t='1'; st.textContent=css; document.head.appendChild(st); }, css);
  await new Promise(r=>setTimeout(r,500));
  await p.screenshot({path:`/downloads/${name}.png`});
};
await shot('.gl-frame .gl-shade{background:red!important}', 'p3_red');
await shot('.gl-frame .gl-shade{background:radial-gradient(circle at 50% 50%, rgba(0,0,0,.2) 0%, rgba(0,0,0,0) 60%)!important}', 'p3_circle');
await shot('.gl-frame .gl-shade{background:rgba(0,0,0,.2)!important;filter:blur(24px)!important;border-radius:50%!important}', 'p3_blur');
await b.close();
