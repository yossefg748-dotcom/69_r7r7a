import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; q.on('pageerror',e=>errs.push(String(e)));
await q.goto('https://69r7r7a.shop/settings/?p=photos',{waitUntil:'load',timeout:60000}); await w(2500);
const m=await q.evaluate(()=>({
  url:location.href,
  h: (document.querySelector('.st-h, h1, h2')||{}).textContent,
  slots: document.querySelectorAll('.st-slot').length,
  cards: document.querySelectorAll('.st-ph').length,
  fileInputs: document.querySelectorAll('input[type=file]').length,
  multiple: [...document.querySelectorAll('input[type=file]')].map(i=>i.multiple),
  text: document.body.innerText.slice(0,600)
}));
console.log(JSON.stringify(m,null,1));
console.log('errors', errs.slice(0,3));
await q.screenshot({path:'/tmp/live-photos.png', fullPage:false});
await b.close();
