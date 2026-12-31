import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const tag=process.argv[2]||'local';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(UA);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{window.__urls=[];const c=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.href&&/^sms:/.test(this.href))window.__urls.push(this.href);return c.call(this);};Object.defineProperty(document,'visibilityState',{get:()=>window.__h?'hidden':'visible',configurable:true});window.__hide=()=>{window.__h=true;document.dispatchEvent(new Event('visibilitychange'));};});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2200);
// tap the shop word with a real mouse click at its box
const shop=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();}); await w(2400);
const fr=await q.evaluate(()=>{const f=document.querySelector('.gl-frame[data-live="1"]')||document.querySelector('.gl-frame'); const r=f.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2), name:f.textContent.slice(0,20)};});
console.log('frame', JSON.stringify(fr));
await q.evaluate(()=>{const fs=[...document.querySelectorAll('.gl-frame')]; const f=fs[1]||fs[0]; f&&f.click();}); await w(2800);
console.log('pv', await q.evaluate(()=>!!document.querySelector('.gl-pv')));
const on=await q.evaluate(()=>{const els=[...document.querySelectorAll('*')].filter(e=>{const t=(e.textContent||'').replace(/\u00a0/g,' ').trim(); return /^order now$/i.test(t);}); const b=els[els.length-1]; if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),tag:b.tagName,cls:b.className.slice(0,20)};});
console.log('ordernow box', JSON.stringify(on));
if(on){ await q.mouse.click(on.x,on.y); await w(1400); }
console.log('of', await q.evaluate(()=>!!document.querySelector('.gl-of')));
await q.screenshot({path:`/tmp/of-choice-${tag}.png`});
console.log('choice', await q.evaluate(()=>[...document.querySelectorAll('.gl-of-choice')].map(b=>b.textContent.trim())));
await b.close();
