import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage();
await q.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(process.argv[2]||'http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2000);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(12000);  // stand still: any sound now is the birds
console.log('idle', JSON.stringify(await q.evaluate(()=>({birds:window.__birds||0,toggle:(document.querySelector('.gl-sound')||{}).textContent||null}))));
// now walk
const t=q.touchscreen; await t.touchStart(195,700);
for(let y=700;y>200;y-=30){ await t.touchMove(195,y); await w(35); }
await t.touchEnd(); await w(1500);
console.log('after walk', JSON.stringify(await q.evaluate(()=>({birds:window.__birds||0}))));
await q.screenshot({path:'/tmp/s-final-corridor.png'});
await b.close();
