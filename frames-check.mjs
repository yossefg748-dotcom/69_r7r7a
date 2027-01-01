import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const tag=process.argv[2]||'live';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const reqs=[]; q.on('request',r=>{const u=r.url(); if(/\.webp/.test(u)) reqs.push(u.split('/').pop());});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const pre=await q.evaluate(()=>({hall:!!document.querySelector('.gl-hall'), imgsLoaded:[...document.querySelectorAll('.gl-frame img')].filter(i=>i.complete&&i.naturalWidth>0).length, imgsTotal:document.querySelectorAll('.gl-frame img').length}));
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
const snap=async(label,ms)=>{
  await w(ms);
  const s=await q.evaluate(()=>{
    const cap=document.querySelector('.gl-cap');
    const near=document.querySelector('.gl-frame[data-near="1"]');
    const img=near?near.querySelector('img.gl-front'):null;
    return {capText:(cap?cap.textContent:'').trim().slice(0,40), capOpacity:cap?getComputedStyle(cap).opacity:null,
      nearName:near?near.getAttribute('aria-label'):null,
      imgSrc:img?(img.currentSrc||'').split('/').pop():null, imgComplete:img?img.complete:null, imgW:img?img.naturalWidth:null,
      nearVisible:near?getComputedStyle(near).visibility:null};
  });
  await q.screenshot({path:`/tmp/fr-${tag}-${label}.png`});
  console.log(label, JSON.stringify(s));
};
await q.mouse.click(box.x,box.y);
await snap('tap',0); await snap('100',100); await snap('300',200); await snap('600',300); await snap('1500',900);
console.log('prewarm', JSON.stringify(pre), 'webpRequestsBeforeTap', reqs.length);
await b.close();
