import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage();
await q.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{
  window.__log={states:[],starts:0,ctxs:0,resumes:0};
  const S = window.AudioBufferSourceNode.prototype.start;
  window.AudioBufferSourceNode.prototype.start = function(...a){ window.__log.starts++; return S.apply(this,a); };
});
await q.goto('https://69r7r7a.shop/',{waitUntil:'load',timeout:60000}); await w(3000);
console.log('before touch', JSON.stringify(await q.evaluate(()=>({log:window.__log,audio:window.__glAudio?window.__glAudio():'n/a'}))));
// a real tap (entrance)
await q.touchscreen.tap(195,600); await w(1200);
console.log('after tap', JSON.stringify(await q.evaluate(()=>({log:window.__log,audio:window.__glAudio?window.__glAudio():'n/a'}))));
// walk: touch drag upward
const t = q.touchscreen;
await t.touchStart(195,700);
for(let y=700;y>150;y-=25){ await t.touchMove(195,y); await w(16); }
await t.touchEnd(); await w(800);
console.log('after drag', JSON.stringify(await q.evaluate(()=>({log:window.__log,audio:window.__glAudio?window.__glAudio():'n/a',cam:window.__camZ}))));
await q.mouse.move(195,700); for(let i=0;i<25;i++){ await q.mouse.wheel({deltaY:120}); await w(30);} await w(1000);
console.log('after wheel', JSON.stringify(await q.evaluate(()=>({log:window.__log,audio:window.__glAudio?window.__glAudio():'n/a',cam:window.__camZ}))));
console.log('later', JSON.stringify(await q.evaluate(()=>({log:window.__log,audio:window.__glAudio?window.__glAudio():'n/a',cam:window.__camZ}))));
await q.screenshot({path:'/tmp/audio-state.png'});
await b.close();
