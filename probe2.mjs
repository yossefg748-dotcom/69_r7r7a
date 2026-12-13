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
await p.screenshot({path:'/downloads/probe_on.png'});
await p.evaluate(()=>{ const st=document.createElement('style'); st.textContent='.gl-frame .gl-shade{display:none!important}'; document.head.appendChild(st); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/probe_noshade.png'});
await p.evaluate(()=>{ const st=document.createElement('style'); st.textContent='.gl-frame .gl-shade{display:block!important} .gl-frame img.gl-front{visibility:hidden!important}'; document.head.appendChild(st); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/probe_noimg.png'});
await b.close();
