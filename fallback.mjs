import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-webgl','--disable-webgl2']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(1000);
const st=await q.evaluate(()=>({fallback: getComputedStyle(document.querySelector('.gl-logo-fallback')).display}));
const el=await q.$('.gl-hero-logo'); const box=await el.boundingBox();
await q.screenshot({path:'/tmp/lg/fallback.png',clip:{x:box.x-10,y:box.y-10,width:box.width+20,height:box.height+20}});
console.log(JSON.stringify(st)); await b.close();
