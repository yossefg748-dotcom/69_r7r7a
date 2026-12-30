import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8098/about/',{waitUntil:'load',timeout:60000}); await w(500);
const m=await q.evaluate(()=>({
  h1:document.querySelector('h1').textContent, title:document.title,
  textLen:document.body.innerText.length, links:document.querySelectorAll('a').length,
  broken:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length,
  overflowX: document.documentElement.scrollWidth>window.innerWidth ? document.documentElement.scrollWidth : 0,
  height: document.body.scrollHeight,
  words: document.body.innerText.split(/\s+/).filter(Boolean).length,
  ar: (document.body.innerText.match(/[\u0600-\u06FF]/g)||[]).length
}));
console.log(JSON.stringify(m));
await q.screenshot({path:'/tmp/about-full.png',fullPage:true});
await b.close();
