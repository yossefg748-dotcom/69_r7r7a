import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const UA_IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const UA_ANDROID='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Mobile Safari/537.36';
const base=process.argv[2]||'http://127.0.0.1:8099/';
const ua=process.argv[3]==='android'?UA_ANDROID:UA_IPHONE;
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(ua);
q.on('request',r=>{const u=r.url(); if(/wa\.me|^sms:/.test(u)) console.log('NAV', u.slice(0,60), '...len', u.length);});
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{
  window.__urls=[]; window.__hidden=false;
  const c=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){ if(this.href&&/^(sms:|https:\/\/wa\.me\/201144263092\?text)/.test(this.href)) window.__urls.push(this.href); return c.call(this); };
  Object.defineProperty(document,'visibilityState',{get:()=>window.__hidden?'hidden':'visible',configurable:true});
  window.__hide=()=>{window.__hidden=true;document.dispatchEvent(new Event('visibilitychange'));};
});
await q.goto(base,{waitUntil:'load',timeout:60000}); await w(2500);
// into the corridor
const tapText=async(t)=>await q.evaluate((t)=>{const e=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim().toLowerCase().includes(t)); if(e){e.click();return true;} return false;},t);
console.log('shop now', await tapText('shop now')); await w(1500);

console.log('piece', await q.evaluate(()=>{const c=[...document.querySelectorAll('button')].find(b=>/^01 ·/.test(b.textContent.trim())); if(c){c.click();return true;} return false;})); await w(1800);
console.log('order now', await tapText('order now')); await w(900);
const choice=await q.evaluate(()=>[...document.querySelectorAll('.gl-of-choice')].map(b=>b.textContent.trim()));
console.log('choice', JSON.stringify(choice));
await q.screenshot({path:'/tmp/order-choice.png'});
// confirm here
console.log('here', await q.evaluate(()=>{const e=[...document.querySelectorAll('.gl-of-choice')].find(b=>/أكد هنا/.test(b.textContent)); if(e){e.click();return true;} return false;})); await w(700);
await q.screenshot({path:'/tmp/order-form.png'});
// fill

const inputs=await q.$$('.gl-of-plain input');
if(inputs[0]) await inputs[0].type('يوسف جمال');
if(inputs[1]) await inputs[1].type('01001234567');
if(inputs[2]) await inputs[2].type('٤ شارع ٩، المعادي');
await w(600);
const sum=await q.evaluate(()=>{const p=document.querySelector('.gl-of-lead b');return document.querySelector('.gl-of-card').innerText.slice(-260);});
console.log('summary', JSON.stringify(sum));
console.log('send', await q.evaluate(()=>{const e=[...document.querySelectorAll('.gl-of-send')].find(b=>/ابعت الأوردر/.test(b.textContent)); if(e){e.click();return true;} return false;})); await w(500);
const urls=await q.evaluate(()=>window.__urls);
console.log('URLS', JSON.stringify(urls.map(u=>u.slice(0,26))));
if(urls.length){ const raw=decodeURIComponent(urls[0].replace(/^sms:[^?]*\?&?/,'').replace(/^https:\/\/wa\.me\/[0-9]+\?text=/,'')); console.log('URL0:', urls[0].slice(0,40)); console.log('BODY:\n'+raw); }
const wurls=await q.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/wa\.me/.test(h)));
// simulate the phone leaving for the message app (or not, for the failure case)
if (process.argv[4] !== 'fail') await q.evaluate(()=>window.__hide());
await w(3000);
const after=await q.evaluate(()=>document.querySelector('.gl-of-card')?document.querySelector('.gl-of-card').innerText.slice(0,220):'closed');
console.log('after', JSON.stringify(after));
await q.screenshot({path:'/tmp/order-sent.png'});
await b.close();
