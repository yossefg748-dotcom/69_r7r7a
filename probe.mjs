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
const out = await p.evaluate(()=>{
  const res=[];
  document.querySelectorAll('.gl-frame').forEach((f,i)=>{
    const r=f.getBoundingClientRect();
    if (r.width<10) return;
    const sh=f.querySelector('.gl-shade'); const ho=f.querySelector('.gl-halo'); const art=f.querySelector('.gl-art');
    const g=(e)=>{ if(!e) return null; const c=getComputedStyle(e); const rr=e.getBoundingClientRect(); return {cls:e.className, bg:c.backgroundImage.slice(0,60), bgc:c.backgroundColor, op:c.opacity, x:Math.round(rr.x),y:Math.round(rr.y),w:Math.round(rr.width),h:Math.round(rr.height), disp:c.display}; };
    res.push({i, frame:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}, shade:g(sh), halo:g(ho), art:g(art), ap:getComputedStyle(f).getPropertyValue('--ap')});
  });
  return res;
});
console.log(JSON.stringify(out,null,1));
await p.screenshot({path:'/downloads/probe.png'});
await b.close();
