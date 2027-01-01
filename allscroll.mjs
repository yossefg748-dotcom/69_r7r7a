import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const tag=process.argv[2]||'a';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const errs=[]; q.on('pageerror',e=>errs.push('pageerror: '+e.message));
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(1500);
// enter the corridor through the mark
const logo=await q.$('.gl-hero-logo'); const lb=await logo.boundingBox();
await q.mouse.click(lb.x+lb.width/2, lb.y+lb.height/2);
await w(1800);
// open All
const allBtn=await q.$('.gl-all-btn, .gl-nav-all, button[aria-label="All"], .gl-top-all');
const clicked = await q.evaluate(()=>{
  const cands=[...document.querySelectorAll('button,a')].filter(e=>/^all$/i.test((e.textContent||'').trim()));
  if(!cands.length) return false; cands[0].click(); return true;
});
await w(1600);
const count=async()=>q.evaluate(()=>{
  const imgs=[...document.querySelectorAll('.gl-all-grid .gl-all-img img')];
  const withSrc=imgs.filter(i=>i.getAttribute('src')).length;
  const loaded=imgs.filter(i=>i.complete&&i.naturalWidth>0).length;
  const grid=document.querySelector('.gl-all');
  return {total:imgs.length, withSrc, loaded, scrollTop: grid?Math.round(grid.scrollTop):null, scrollH: grid?grid.scrollHeight:null};
});
const steps=[];
steps.push(await count());
for (let i=0;i<6;i++){
  await q.evaluate(()=>{const g=document.querySelector('.gl-all'); if(g) g.scrollTop += 700;});
  await w(450);
  steps.push(await count());
}
await q.screenshot({path:`/tmp/lg/all-${tag}-midscroll.png`});
console.log(JSON.stringify({clicked, steps, errs},null,1));
await b.close();
