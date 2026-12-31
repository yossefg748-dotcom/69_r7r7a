import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2000);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim().toLowerCase().includes('shop now')); e&&e.click();}); await w(2000);
console.log(JSON.stringify(await q.evaluate(()=>({
  text:document.body.innerText.slice(0,300),
  buttons:[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean).slice(0,15),
  cards:document.querySelectorAll('.gl-all-card').length,
  all:!!document.querySelector('.gl-all'),
  pieces:document.querySelectorAll('.gl-piece').length
})),null,1));
await b.close();
