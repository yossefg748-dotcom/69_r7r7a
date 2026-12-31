import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'http://127.0.0.1:8099';
const out=process.argv[2]||'/tmp/corridor.png';
const drag=+(process.argv[3]||520);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2000);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2500);
const t=q.touchscreen; await t.touchStart(195,760);
let y=760, moved=0;
while(moved<drag){ const step=Math.min(20,drag-moved); y-=step; moved+=step; await t.touchMove(195,y); await w(30); }
await t.touchEnd(); await w(1400);
const live=await q.evaluate(()=>{const f=document.querySelector('.gl-frame[data-live="1"]'); return f?{name:f.getAttribute('aria-label'),cast:!!f.querySelector('.gl-cast'),castDisp:f.querySelector('.gl-cast')?getComputedStyle(f.querySelector('.gl-cast')).display:''}:null;});
await q.screenshot({path:out});
console.log(JSON.stringify({live,out}));
await b.close();
