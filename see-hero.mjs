import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2500);
console.log(JSON.stringify(await q.evaluate(()=>({text:document.body.innerText.slice(0,400),buttons:[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).slice(0,10),hero:!!document.querySelector('.gl-hero')}))));
await q.screenshot({path:'/tmp/hero-now.png'});
await b.close();
