import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync } from 'node:fs';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage();
await q.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{window.__steps=0;
  const S=window.AudioBufferSourceNode.prototype.start;
  window.AudioBufferSourceNode.prototype.start=function(...a){try{const d=this.buffer?this.buffer.duration/(this.playbackRate.value||1):9; if(d<0.4) window.__steps++;}catch{} return S.apply(this,a);};});
await q.goto((process.env.BASE||'http://127.0.0.1:8099')+'/',{waitUntil:'load',timeout:60000}); await w(2200);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2500);
const t=q.touchscreen;
await t.touchStart(195,760);
for(let y=760;y>240;y-=20){ await t.touchMove(195,y); await w(30); }
await t.touchEnd(); await w(800);
console.log(process.argv[2]||'', 'steps:', await q.evaluate(()=>window.__steps));
await b.close();
