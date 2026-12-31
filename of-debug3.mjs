import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(UA);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2400);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();}); await w(2200);
await q.evaluate(()=>{const fs=[...document.querySelectorAll('.gl-frame')]; const f=fs[1]||fs[0]; f&&f.click();}); await w(2400);
const d=await q.evaluate(()=>({
  url: location.pathname,
  pv: !!document.querySelector('.gl-pv'),
  of: !!document.querySelector('.gl-of'),
  view: document.querySelector('.gl-pv')?.className,
  pvBtns: [...document.querySelectorAll('.gl-pv button, .gl-pv a')].map(b=>({c:b.className.slice(0,26), t:b.textContent.trim().replace(/\s+/g,' ').slice(0,44)})).filter(o=>o.t),
  btns: [...document.querySelectorAll('button')].map(b=>({c:b.className.slice(0,30), t:b.textContent.trim().replace(/\s+/g,' ').slice(0,40)})).filter(o=>o.t).slice(0,12)
}));
console.log(JSON.stringify(d,null,1));
await q.screenshot({path:'/tmp/of-pv.png'});
await b.close();
