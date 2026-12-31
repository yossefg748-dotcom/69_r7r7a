import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const fails=[]; q.on('requestfailed',r=>fails.push(r.url().slice(-60)+' '+r.failure()?.errorText));
q.on('response',r=>{if(r.status()>=400) fails.push(r.status()+' '+r.url().slice(-60));});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2000);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2500);
const t=q.touchscreen; await t.touchStart(195,760);
for(let y=760;y>240;y-=20){ await t.touchMove(195,y); await w(30); }
await t.touchEnd(); await w(2500);
const info=await q.evaluate(()=>{
  const f=document.querySelector('.gl-frame[data-live="1"]');
  const im=f&&f.querySelector('img');
  return {frames:document.querySelectorAll('.gl-frame').length, imgs:[...document.querySelectorAll('.gl-frame img')].slice(0,4).map(i=>({src:i.currentSrc.slice(-50),nw:i.naturalWidth,q:i.dataset.q})), live:im?{src:im.currentSrc.slice(-50),nw:im.naturalWidth}:null};
});
console.log(JSON.stringify({info,fails:fails.slice(0,8)}));
await b.close();
