import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8098/settings/?p=photos',{waitUntil:'load',timeout:60000}); await w(1500);
const r = await q.evaluate(()=>{
  const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return {top:Math.round(b.top+scrollY),h:Math.round(b.height),bottom:Math.round(b.bottom+scrollY)};};
  return {vh:innerHeight, scrollY, shot:g('.st-shot'), slots:g('.st-slots'), grid:g('.st-photos'), top:g('.st-top'), doc:document.body.scrollHeight};
});
console.log(JSON.stringify(r));
await q.screenshot({path:'/tmp/p-first.png'});
await q.evaluate(()=>document.querySelector('.st-slots').scrollIntoView({block:'center'})); await w(400);
await q.screenshot({path:'/tmp/p-slots.png'});
await b.close();
