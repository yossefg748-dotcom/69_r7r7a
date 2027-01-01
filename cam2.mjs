import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.evaluate(()=>{window.__p=()=>{
  const f=document.querySelector('.gl-frame');
  const chain=[]; let n=f;
  while(n&&n!==document.body){const t=getComputedStyle(n).transform; if(t&&t.startsWith('matrix3d')){const v=t.match(/matrix3d\(([^)]+)\)/)[1].split(',').map(Number); chain.push([(n.className||'').toString().slice(0,18),Math.round(v[14])]);} n=n.parentElement;}
  const near=document.querySelector('.gl-frame[data-near="1"]');
  return {chain, near:near?near.dataset.i:null, nh:near?Math.round(near.getBoundingClientRect().height):null};
};});
await q.mouse.click(box.x,box.y);
const t0=Date.now();
for(let i=0;i<20;i++){ await w(i?600:0); console.log(Date.now()-t0, JSON.stringify(await q.evaluate(()=>window.__p()))); }
await b.close();
