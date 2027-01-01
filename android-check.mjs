import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const ANDROID='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Mobile Safari/537.36';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(ANDROID);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{window.__urls=[];window.__opened=[];
  const c=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.href)window.__urls.push(this.href);return c.call(this);};
  const o=window.open;window.open=function(u,...a){window.__opened.push(u);return o.call(window,u,...a);};});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2200);
const shopBox=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.mouse.click(shopBox.x,shopBox.y); await w(2400);
await q.evaluate(()=>{const fs=[...document.querySelectorAll('.gl-frame')]; const f=fs[1]||fs[0]; f&&f.click();}); await w(2800);
const on=await q.evaluate(()=>{const els=[...document.querySelectorAll('*')].filter(e=>/^order now$/i.test((e.textContent||'').replace(/\u00a0/g,' ').trim())); const b=els[els.length-1]; if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};});
if(on){ await q.mouse.click(on.x,on.y); await w(1400); }
const c2=await q.evaluate(()=>{const b=[...document.querySelectorAll('.gl-of-choice')].find(x=>/أكد هنا/.test(x.textContent)); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
if(c2){ await q.mouse.click(c2.x,c2.y); await w(1200); }
await q.evaluate(()=>{const ins=document.querySelectorAll('.gl-of-plain input'); const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'); ['منى','01000000000','المعادي'].forEach((v,i)=>{if(ins[i]){d.set.call(ins[i],v); ins[i].dispatchEvent(new Event('input',{bubbles:true}));}});});
await w(400);
const s3=await q.evaluate(()=>{const b=[...document.querySelectorAll('.gl-of-send')][0]; if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
if(s3){ await q.mouse.click(s3.x,s3.y); }
await w(1200);
await q.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true}); document.dispatchEvent(new Event('visibilitychange'));});
await w(3000);
console.log(JSON.stringify(await q.evaluate(()=>({h3:document.querySelector('.gl-of-card h3')?.textContent, lines:[...document.querySelectorAll('.gl-of-card p')].map(p=>p.textContent.trim()), btns:[...document.querySelectorAll('.gl-of-choice')].map(b=>b.textContent.trim()), urls:window.__urls.map(u=>u.slice(0,34)), opened:window.__opened.map(u=>u.slice(0,34))})),null,1));
await b.close();
