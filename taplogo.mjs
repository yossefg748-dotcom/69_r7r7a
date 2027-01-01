import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const errs=[]; q.on('pageerror',e=>errs.push('pageerror: '+e.message));
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(1500);
const before=await q.evaluate(()=>({hero: !!document.querySelector('.gl-veil'), hall: !!document.querySelector('.gl-hall'), hash: location.hash}));
const box=await (await q.$('.gl-hero-logo')).boundingBox();
const hit=await q.evaluate((b)=>{
  const el=document.elementFromPoint(b.x+b.width/2, b.y+b.height/2);
  const logo=document.querySelector('.gl-hero-logo');
  const cs=logo?getComputedStyle(logo):null;
  return {tag: el? el.tagName+'.'+(el.className||'') : null, pointerEvents: cs?cs.pointerEvents:null, zIndex: cs?cs.zIndex:null,
          frameNear: logo? (logo.closest('.gl-frame')?.getAttribute('data-near')) : null};
},{x:box.x,y:box.y,width:box.width,height:box.height});
await q.mouse.click(box.x+box.width/2, box.y+box.height/2);
await w(1200);
const after=await q.evaluate(()=>({hero: !!document.querySelector('.gl-veil'), hall: !!document.querySelector('.gl-hall'), hash: location.hash}));
await q.screenshot({path:'/tmp/lg/tap-after.png'});
console.log(JSON.stringify({before,hit,after,errs},null,1));
await b.close();
