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
const dump=()=>q.evaluate(()=>{
  const near=document.querySelector('.gl-frame[data-near="1"]');
  const img=near?near.querySelector('img.gl-front'):null;
  const hall=document.querySelector('.gl-hall');
  const r=near?near.getBoundingClientRect():null;
  const chain=[];
  let el=hall;
  while(el&&el!==document.body){const cs=getComputedStyle(el); if(cs.transform!=='none'||cs.opacity!=='1'||cs.filter!=='none') chain.push({c:el.className&&el.className.slice?el.className.slice(0,40):'',t:cs.transform,o:cs.opacity,f:cs.filter}); el=el.parentElement;}
  const kids=[];
  if(hall){for(const k of hall.children){const cs=getComputedStyle(k); if(cs.transform!=='none') kids.push({c:(k.className||'').slice(0,40),t:cs.transform});}}
  return {nearRect:r?{t:Math.round(r.top),h:Math.round(r.height),l:Math.round(r.left),w:Math.round(r.width)}:null,
    nearData:near?Object.assign({},near.dataset):null,
    imgSrc:img?(img.currentSrc||'').split('/').pop():null, imgComplete:img?img.complete:null, imgW:img?img.naturalWidth:null,
    imgOpacity:img?getComputedStyle(img).opacity:null, imgDisplay:img?getComputedStyle(img).display:null,
    nearOpacity:near?getComputedStyle(near).opacity:null, nearZ:near?getComputedStyle(near).zIndex:null,
    capText:(document.querySelector('.gl-cap')||{}).textContent?document.querySelector('.gl-cap').textContent.trim().slice(0,30):null,
    chain, kids, scrollY:window.scrollY, vh:innerHeight};
});
await q.mouse.click(box.x,box.y);
const t0=Date.now();
for(let i=0;i<40;i++){ await w(150); const d=await dump(); console.log(Date.now()-t0, JSON.stringify(d)); }
await b.close();
