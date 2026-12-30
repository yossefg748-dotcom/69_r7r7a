import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const base='http://127.0.0.1:8099';
for (const [url,name] of [['/product/egyptian-car-banner-bag/','product'],['/products/bags/','category']]) {
  await q.goto(base+url,{waitUntil:'load',timeout:60000}); await w(600);
  const m=await q.evaluate(()=>{
    const crumb=document.querySelector('.crumb'), h1=document.querySelector('h1');
    const logos=[...document.querySelectorAll('img.logo')].map(i=>{const r=i.getBoundingClientRect();return {src:i.currentSrc.split('/').pop(),ok:i.complete&&i.naturalWidth>0,w:Math.round(r.width),h:Math.round(r.height),nw:i.naturalWidth,nh:i.naturalHeight};});
    return {crumbH:Math.round(crumb.getBoundingClientRect().height), h1Top:Math.round(h1.getBoundingClientRect().top+window.scrollY), logos, broken:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length};
  });
  console.log(name, JSON.stringify(m));
  await q.screenshot({path:`/tmp/local-${name}.png`, fullPage:true});
}
await b.close();
