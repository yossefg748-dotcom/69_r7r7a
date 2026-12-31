import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const chunks=[]; q.on('request',r=>{const u=r.url(); if(/steps?-|stepSound/.test(u)) chunks.push(u.split('/').pop());});
await q.evaluateOnNewDocument(()=>{window.__s=0;const S=window.AudioBufferSourceNode.prototype.start;window.AudioBufferSourceNode.prototype.start=function(...a){window.__s++;return S.apply(this,a);};});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2000);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2000);
const t=q.touchscreen; await t.touchStart(195,760);
for(let y=760;y>240;y-=20){ await t.touchMove(195,y); await w(30); }
await t.touchEnd(); await w(1000);
console.log(process.argv[2]||'', 'chunks', JSON.stringify([...new Set(chunks)]), 'starts', await q.evaluate(()=>window.__s));
await b.close();
