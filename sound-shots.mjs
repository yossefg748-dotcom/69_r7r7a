import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.argv[2]||'http://127.0.0.1:8099/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage();
await q.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{window.__log={starts:0,ctxs:[]};
  const S=window.AudioBufferSourceNode.prototype.start;
  window.AudioBufferSourceNode.prototype.start=function(...a){window.__log.starts++;return S.apply(this,a);};
  const O=window.AudioContext; const W=function(...a){const c=new O(...a);window.__log.ctxs.push(c);return c;}; W.prototype=O.prototype; window.AudioContext=W; window.webkitAudioContext=W;});
await q.goto(base,{waitUntil:'load',timeout:60000}); await w(2500);
await q.screenshot({path:'/tmp/s-intro.png'});
// the shop now tap is the gesture: sound must be running right after it
console.log('tap', await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/shop now/i.test(x.textContent)); if(e){e.click();return true;} return false;}));
await w(1500);
console.log('audio', JSON.stringify(await q.evaluate(()=>({state:window.__log.ctxs[0]&&window.__log.ctxs[0].state,starts:window.__log.starts,toggle:(document.querySelector('.gl-sound')||{}).textContent||null,hints:[...document.querySelectorAll('*')].filter(e=>/تسمع|سويتش|سفاري/.test(e.textContent||'')&&e.children.length===0).length}))));
await q.screenshot({path:'/tmp/s-corridor.png'});
await b.close();
