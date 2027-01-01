import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const fails=[]; q.on('response',r=>{if(r.status()>=400&&/webp/.test(r.url())) fails.push(r.status()+' '+r.url().split('/').pop());});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(3000);
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.mouse.click(box.x,box.y); await w(1800);
const d=await q.evaluate(()=>{
  const f=document.querySelector('.gl-frame[data-near="1"]'); const im=f.querySelector('img.gl-front');
  return {html:im.outerHTML.slice(0,220), src:im.getAttribute('src'), cur:im.currentSrc, q:im.dataset.q, key:im.dataset.key, full:im.dataset.full, pending:im.dataset.pending, frameDataset:JSON.stringify(f.dataset).slice(0,200)};
});
console.log(JSON.stringify({d,fails:fails.slice(0,6)},null,1));
await b.close();
