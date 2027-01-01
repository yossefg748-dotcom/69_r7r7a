import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8099/?nowalls',{waitUntil:'load',timeout:60000}); await w(1200);
const el=await q.$('.gl-hero-logo'); const box=await el.boundingBox();
await q.screenshot({path:'/tmp/lg/dbg-nowalls.png',clip:{x:box.x-10,y:box.y-10,width:box.width+20,height:box.height+20}});
await b.close(); console.log('ok');
