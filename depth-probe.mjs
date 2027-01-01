import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.evaluate(()=>{
  window.__p=()=>{
    const scene=document.querySelector('.gl-hall')||document.querySelector('.gl-scene');
    const persp=scene?parseFloat(getComputedStyle(scene).perspective)||0:0;
    const near=document.querySelector('.gl-frame[data-near="1"]');
    let depth=null,oh=null,rh=null,closer=null;
    if(near){ oh=near.offsetHeight; rh=near.getBoundingClientRect().height; depth = rh>0? persp*(oh/rh-1):null; closer=getComputedStyle(near).getPropertyValue('--closer').trim(); }
    return {persp:Math.round(persp), oh, rh:Math.round(rh), depth:depth==null?null:Math.round(depth), closer, cap:(document.querySelector('.gl-cap')||{}).textContent?.trim().slice(0,10)};
  };
});
await q.mouse.click(box.x,box.y);
const t0=Date.now();
for(let i=0;i<30;i++){ await w(i?150:0); console.log(Date.now()-t0, JSON.stringify(await q.evaluate(()=>window.__p()))); }
await b.close();
