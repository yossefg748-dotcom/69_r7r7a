import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const tag=process.argv[2]||'s';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const errs=[]; q.on('console',m=>{if(m.type()==='error')errs.push(m.text());}); q.on('pageerror',e=>errs.push('pageerror: '+e.message));
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(1200);
const el=await q.$('.gl-hero-logo'); const box=await el.boundingBox();
const clip={x:box.x-6,y:box.y-6,width:box.width+12,height:box.height+12};
for (let i=0;i<6;i++){ await q.screenshot({path:`/tmp/lg/sw-${tag}-${i}.png`,clip}); await w(900); }
console.log(JSON.stringify({errs}));
await b.close();
