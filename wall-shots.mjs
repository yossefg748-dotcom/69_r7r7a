import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const tag=process.argv[2]||'live';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
const dump=()=>q.evaluate(()=>{
  const frames=[...document.querySelectorAll('.gl-frame')];
  const vis=frames.filter(f=>f.style.display!=='none'&&getComputedStyle(f).visibility!=='hidden').map(f=>{const r=f.getBoundingClientRect(); const im=f.querySelector('img.gl-front'); return {i:f.dataset.i,t:Math.round(r.top),h:Math.round(r.height),l:Math.round(r.left),w:Math.round(r.width),src:im?(im.currentSrc||'').split('/').pop():null,q:im?im.dataset.q:null};});
  const near=frames.find(f=>f.dataset.near==='1');
  const im=near?near.querySelector('img.gl-front'):null;
  return {visCount:vis.length,vis:vis.slice(0,6),near:near?{i:near.dataset.i,h:Math.round(near.getBoundingClientRect().height),t:Math.round(near.getBoundingClientRect().top)}:null,
    nearImg:im?{src:(im.currentSrc||'').split('/').pop(),q:im.dataset.q,complete:im.complete,w:im.naturalWidth}:null};
});
await q.mouse.click(box.x,box.y);
const t0=Date.now();
for(const ms of [1500,3000,6000,9000]){ await w(ms-(Date.now()-t0)); const d=await dump(); await q.screenshot({path:`/tmp/ws-${tag}-${ms}.png`}); console.log(ms, JSON.stringify(d)); }
await b.close();
