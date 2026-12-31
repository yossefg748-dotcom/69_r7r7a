import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(UA);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2400);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();}); await w(2200);
await q.evaluate(()=>{const fs=[...document.querySelectorAll('.gl-frame')]; const f=fs[1]||fs[0]; f&&f.click();}); await w(2400);
const info=await q.evaluate(()=>{const b=[...document.querySelectorAll('.gl-pv button')].find(x=>/order now/i.test(x.textContent)); if(!b) return null; const r=b.getBoundingClientRect(); const cs=getComputedStyle(b); return {tag:b.tagName,cls:b.className,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),pe:cs.pointerEvents,disp:cs.display,vis:cs.visibility,disabled:b.disabled};});
console.log('btn', JSON.stringify(info));
if(info){ await q.mouse.click(info.x+info.w/2, info.y+info.h/2); await w(1200); }
console.log('after mouse click .gl-of?', await q.evaluate(()=>!!document.querySelector('.gl-of')));
if(!(await q.evaluate(()=>!!document.querySelector('.gl-of')))){
  await q.evaluate(()=>{const b=[...document.querySelectorAll('.gl-pv button')].find(x=>/order now/i.test(x.textContent)); if(b){b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})); b.click();}});
  await w(1200);
  console.log('after pointer+click .gl-of?', await q.evaluate(()=>!!document.querySelector('.gl-of')));
}
console.log('choice text', await q.evaluate(()=>[...document.querySelectorAll('.gl-of-choice')].map(b=>b.textContent.trim())));
await q.screenshot({path:'/tmp/of-choice-local.png'});
await b.close();
