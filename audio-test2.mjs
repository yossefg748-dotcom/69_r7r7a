import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage();
await q.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{
  window.__log={starts:0,ctxs:[]};
  const S=window.AudioBufferSourceNode.prototype.start;
  window.AudioBufferSourceNode.prototype.start=function(...a){window.__log.starts++;return S.apply(this,a);};
  const Orig=window.AudioContext;
  const Wrap=function(...a){const c=new Orig(...a);window.__log.ctxs.push(c);return c;};
  Wrap.prototype=Orig.prototype;
  window.AudioContext=Wrap;
  window.webkitAudioContext=Wrap;
});
await q.goto('http://127.0.0.1:8099/',{waitUntil:'load',timeout:60000}); await w(2500);
await q.touchscreen.tap(195,600); await w(800);
const s1=await q.evaluate(()=>({n:window.__log.ctxs.length,state:window.__log.ctxs[0]&&window.__log.ctxs[0].state,starts:window.__log.starts}));
console.log('after tap', JSON.stringify(s1));
// park it, the way iOS does when a drag begins
await q.evaluate(async()=>{ await window.__log.ctxs[0].suspend(); });
console.log('parked', JSON.stringify(await q.evaluate(()=>({state:window.__log.ctxs[0].state}))));
// a drag: touchstart then moves, no new tap
const t=q.touchscreen; await t.touchStart(195,700);
for(let y=700;y>200;y-=40){ await t.touchMove(195,y); await w(30); }
await t.touchEnd(); await w(1200);
console.log('after drag', JSON.stringify(await q.evaluate(()=>({state:window.__log.ctxs[0].state,starts:window.__log.starts,cam:window.__camZ}))));
await b.close();
