import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const tag=process.argv[2]||'i';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await q.evaluateOnNewDocument(()=>{window.__f=[];const l=(t)=>{window.__f.push(t);requestAnimationFrame(l);};requestAnimationFrame(l);});
const t0=Date.now();
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
for(const ms of [400,900,1400,1900,2400,2900]){ await w(Math.max(0,ms-(Date.now()-t0))); await q.screenshot({path:`/tmp/intro-${tag}-${ms}.png`}); }
const r=await q.evaluate(()=>{const f=window.__f;const g=[];for(let i=1;i<f.length;i++){const d=f[i]-f[i-1];if(d>25)g.push([Math.round(f[i]-f[0]),Math.round(d)]);}return {frames:f.length,span:Math.round(f[f.length-1]-f[0]),gaps:g};});
console.log(JSON.stringify(r));
await b.close();
