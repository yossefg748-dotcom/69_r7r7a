import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2200);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(3000);
const d=await q.evaluate(()=>{
  const R=e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
  const imgs=[...document.querySelectorAll('img,video,svg')].map(e=>({tag:e.tagName.toLowerCase(),cls:(e.className&&e.className.toString().slice(0,50))||'',src:(e.currentSrc||e.src||'').split('/').pop().slice(0,40),...R(e),op:getComputedStyle(e).opacity,disp:getComputedStyle(e).display})).filter(o=>o.w>4&&o.h>4&&o.disp!=='none'&&+o.op>0.05&&o.y>-40&&o.y<300);
  const txt=[...document.querySelectorAll('button,span,a,div,p')].filter(e=>{const t=(e.textContent||'').trim(); return t&&t.length<40&&e.children.length===0;}).map(e=>({tag:e.tagName.toLowerCase(),cls:(e.className&&e.className.toString().slice(0,40))||'',txt:(e.textContent||'').trim(),...R(e),op:getComputedStyle(e).opacity})).filter(o=>o.w>4&&o.h>4&&o.y>-40&&o.y<300&&+o.op>0.05);
  return {imgs,txt};
});
console.log(JSON.stringify(d,null,1).slice(0,3500));
await b.close();
