import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'http://127.0.0.1:8099';
const out=process.argv[2]||'/tmp/corridor.png';
const drag=+(process.argv[3]||240);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2000);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2500);
const t=q.touchscreen; await t.touchStart(195,760);
let y=760, moved=0;
while(moved<drag){ const step=6; y-=step; moved+=step; await t.touchMove(195,y); await w(110); }
await t.touchEnd(); await w(1200);
// headless aborts the lazy swaps; pin the full files so the pieces are visible for the check
await q.evaluate(()=>{document.querySelectorAll('.gl-frame img').forEach(i=>{ if(!i.currentSrc){ const f=i.dataset.full; if(f) i.src=f; } });});
await w(2500);
const info=await q.evaluate(()=>{const f=document.querySelector('.gl-frame[data-live="1"]'); const im=f&&f.querySelector('img'); const c=f&&f.querySelector('.gl-cast');
 return {name:f&&f.getAttribute('aria-label'), img:im?{nw:im.naturalWidth,src:im.currentSrc.slice(-24)}:null, cast:c?{disp:getComputedStyle(c).display,op:getComputedStyle(c).opacity}:null, near:!!document.querySelector('.gl-frame[data-near="1"]')};});
await q.screenshot({path:out});
console.log(JSON.stringify({info,out}));
await b.close();
