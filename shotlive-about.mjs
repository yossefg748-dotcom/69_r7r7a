import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('https://69r7r7a.shop/about/',{waitUntil:'load',timeout:60000}); await w(900);
const m=await q.evaluate(()=>({title:document.title,h1:document.querySelector('h1').textContent,words:document.body.innerText.split(/\s+/).filter(Boolean).length,ar:(document.body.innerText.match(/[\u0600-\u06FF]/g)||[]).length,links:document.querySelectorAll('a').length,press:document.querySelectorAll('a.press').length,broken:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length,overflow:document.documentElement.scrollWidth>window.innerWidth}));
console.log('about', JSON.stringify(m));
await q.screenshot({path:'/downloads/about-top.png'});
await q.screenshot({path:'/downloads/about-full.png', fullPage:true});
// the links from the other pages
for (const u of ['/product/egyptian-car-banner-bag/','/products/bags/','/']) {
  await q.goto('https://69r7r7a.shop'+u,{waitUntil:'load',timeout:60000}); await w(400);
  const ok=await q.evaluate(()=>!!document.querySelector('a[href="/about/"]'));
  console.log('about-link', u, ok);
}
await b.close();
