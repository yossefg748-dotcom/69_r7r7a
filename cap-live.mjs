import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const tag=process.argv[2]||'v2';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const st=()=>q.evaluate(()=>{const n=document.querySelector('.gl-frame[data-near="1"]'); const im=n?n.querySelector('img.gl-front'):null; const r=n?n.getBoundingClientRect():null; const cap=document.querySelector('.gl-cap');
  return {near:n?n.dataset.i:null, h:r?Math.round(r.height):null, t:r?Math.round(r.top):null, l:r?Math.round(r.left):null, src:im?(im.currentSrc||'').split('/').pop():null, cap:cap?cap.textContent.trim().slice(0,24):null, capOn:cap?cap.dataset.on:null, capOp:cap?getComputedStyle(cap).opacity:null};});
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.mouse.click(box.x,box.y);
const t0=Date.now();
const shot=async(ms)=>{ await w(Math.max(0,ms-(Date.now()-t0))); const s=await st(); await q.screenshot({path:`/tmp/cap-${tag}-${ms}.png`}); console.log(ms, JSON.stringify(s)); };
await shot(1500); await shot(3000); await shot(6000);
// short walk in, then back
await q.mouse.move(195,600); await q.mouse.down();
for(let y=600;y>=460;y-=10){ await q.mouse.move(195,y); await w(16); }
await q.mouse.up(); await w(1300);
let s=await st(); await q.screenshot({path:`/tmp/cap-${tag}-in.png`}); console.log('in', JSON.stringify(s));
await q.mouse.move(195,460); await q.mouse.down();
for(let y=460;y<=620;y+=10){ await q.mouse.move(195,y); await w(16); }
await q.mouse.up(); await w(1300);
s=await st(); await q.screenshot({path:`/tmp/cap-${tag}-back.png`}); console.log('back', JSON.stringify(s));
await b.close();
