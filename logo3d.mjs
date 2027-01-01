import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const tag=process.argv[2]||'d';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(700);
const el=await q.$('.gl-hero-logo');
const box=await el.boundingBox();
for(const [name,t] of [['front',0],['a45',1.125],['edge',2.25],['a135',3.375],['back',4.5]]){
  await q.evaluate((t)=>{const e=document.querySelector('.gl-hero-logo'); e.style.animationPlayState='paused'; e.style.animationDelay=`-${t}s`;}, t);
  await w(160);
  await q.screenshot({path:`/tmp/logo3d-${tag}-${name}.png`, clip:{x:box.x-8,y:box.y-8,width:box.width+16,height:box.height+16}});
}
await q.evaluate(()=>{const e=document.querySelector('.gl-hero-logo'); e.style.animationPlayState='running'; e.style.animationDelay='';});
await q.screenshot({path:`/tmp/logo3d-${tag}-page.png`});
console.log('ok', JSON.stringify(box));
await b.close();
