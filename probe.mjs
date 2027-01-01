import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(600);
const info=await q.evaluate(()=>{
  const e=document.querySelector('.gl-hero-logo');
  if(!e) return {none:true};
  const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
  return {w:r.width,h:r.height,x:r.x,y:r.y,anim:cs.animationName,animDur:cs.animationDuration,
          transform:cs.transform, preserve:cs.transformStyle,
          anims:e.getAnimations().map(a=>({state:a.playState,name:a.animationName,time:Math.round(a.currentTime||0)}))};
});
await w(700);
const t2=await q.evaluate(()=>{const e=document.querySelector('.gl-hero-logo');const cs=getComputedStyle(e);return {transform:cs.transform, anims:e.getAnimations().map(a=>({state:a.playState,time:Math.round(a.currentTime||0)}))};});
console.log(JSON.stringify({info,t2},null,1));
const el=await q.$('.gl-hero-logo'); const box=await el.boundingBox();
await q.screenshot({path:`/tmp/lg/hero-now.png`, clip:{x:box.x-20,y:box.y-20,width:box.width+40,height:box.height+40}});
await b.close();
