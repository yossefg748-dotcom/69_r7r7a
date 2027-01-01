import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const uaMode=process.argv[2]||'ios';
const throttle=+(process.argv[3]||4);
const UA=uaMode==='instagram'
  ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 320.0.0.0.1 (iPhone14,5; iOS 17_5; en_US; en; scale=3.00; 1170x2532; 123456789)'
  : IOS;
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setUserAgent(UA);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession();
await cdp.send('Performance.enable');
await cdp.send('Emulation.setCPUThrottlingRate',{rate:throttle});
await q.evaluateOnNewDocument(()=>{
  window.__lt=[]; window.__phase='load';
  try{ new PerformanceObserver((l)=>{for(const e of l.getEntries()) window.__lt.push({d:+e.duration.toFixed(1),p:window.__phase,s:e.startTime|0});}).observe({entryTypes:['longtask']}); }catch{}
  window.__f=[]; window.__rafOn=false;
  window.__rafStart=()=>{window.__rafOn=true;let last=performance.now();const loop=(t)=>{window.__f.push(t-last);last=t;if(window.__rafOn)requestAnimationFrame(loop);};requestAnimationFrame(loop);};
  window.__rafStop=()=>{window.__rafOn=false;return window.__f;};
});
const t0=Date.now();
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await q.evaluate(()=>{window.__phase='intro';});
await w(2600);
const introLT=await q.evaluate(()=>window.__lt.slice());
const bytes=await q.evaluate(()=>{
  const r=performance.getEntriesByType('resource');
  const g={}; let total=0;
  for(const e of r){ const t=e.initiatorType||'other'; const sz=e.transferSize||e.encodedBodySize||0; g[t]=(g[t]||0)+sz; total+=sz; }
  const nav=performance.getEntriesByType('navigation')[0]||{};
  const doc=nav.transferSize||nav.encodedBodySize||0;
  const big=r.map(e=>({n:e.name.split('/').pop(),t:e.initiatorType,s:e.transferSize||e.encodedBodySize||0,d:Math.round(e.duration)})).sort((a,b)=>b.s-a.s).slice(0,8);
  return {byType:g, total:total+doc, doc, count:r.length, big};
});
// tap shop
const shopBox=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.evaluate(()=>{window.__phase='enter';window.__lt=[];});
await q.mouse.click(shopBox.x, shopBox.y);
await w(2500);
const enterLT=await q.evaluate(()=>window.__lt.slice());
const audioAfterTap=await q.evaluate(()=>({steps:window.__steps||0, birds:window.__birds||0}));
// continuous scroll
await q.evaluate(()=>{window.__phase='scroll';window.__lt=[];window.__f=[];window.__rafStart();});
const t=q.touchscreen; await t.touchStart(195,700);
const T=8000, t1=Date.now(); let y=700;
while(Date.now()-t1<T){ y-=2.2; if(y<120){y=700; await t.touchEnd(); await t.touchStart(195,700);} else { await t.touchMove(195,y);} await w(16); }
await t.touchEnd();
const frames=await q.evaluate(()=>window.__rafStop());
const scrollLT=await q.evaluate(()=>window.__lt.slice());
const s=[...frames].sort((a,b)=>a-b);
const pct=(p)=>s.length?+s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(1):0;
const scroll={frames:s.length,fps:+(1000/(frames.reduce((a,c)=>a+c,0)/Math.max(1,frames.length))).toFixed(1),p50:pct(.5),p90:pct(.9),p99:pct(.99),over33:s.filter(x=>x>33).length,over50:s.filter(x=>x>50).length};
// open a piece
await q.evaluate(()=>{window.__phase='piece';window.__lt=[];});
await q.evaluate(()=>{const fs=[...document.querySelectorAll('.gl-frame')]; const f=fs[1]||fs[0]; f&&f.click();});
await w(2600);
const pieceLT=await q.evaluate(()=>window.__lt.slice());
const sum=(arr)=>({n:arr.length, total:+(arr.reduce((a,e)=>a+e.d,0)).toFixed(0), worst:arr.length?Math.max(...arr.map(e=>e.d)):0, list:arr.map(e=>e.d).slice(0,12)});
// audio files
const audio=await q.evaluate(async()=>{
  const urls=performance.getEntriesByType('resource').map(e=>e.name).filter(n=>/step|\.mp3|\.m4a|\.wav/i.test(n));
  const checks=[];
  for(const u of urls.slice(0,8)){ try{ const r=await fetch(u,{method:'HEAD'}); checks.push({u:u.split('/').pop(),s:r.status}); }catch(e){ checks.push({u:u.split('/').pop(),s:'err'}); } }
  return checks;
});
console.log(JSON.stringify({
  ua:uaMode, throttle, ms:{intro:Date.now()-t0},
  longtasks:{intro:sum(introLT), enter:sum(enterLT), scroll:sum(scrollLT), piece:sum(pieceLT)},
  scroll, bytes, audioAfterTap, audio,
},null,1));
await b.close();
