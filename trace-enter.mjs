import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2600);
const shopBox=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing,toplevel',transferMode:'ReturnAsStream'});
await q.mouse.click(shopBox.x, shopBox.y);
await w(3000);
const done=new Promise(res=>cdp.once('Tracing.tracingComplete',res));
await cdp.send('Tracing.end'); const ev=await done;
const chunks=[]; let s;
do { const r=await cdp.send('IO.read',{handle:ev.stream,size:1<<22}); chunks.push(r.base64Encoded?Buffer.from(r.data,'base64').toString():r.data); s=!r.eof; } while(s);
const tr=JSON.parse(chunks.join(''));
const by={}; 
for(const e of tr.traceEvents||[]){
  if(e.ph!=='X'||typeof e.dur!=='number') continue;
  const n=e.name;
  if(!/^(FunctionCall|EvaluateScript|Layout|UpdateLayoutTree|Paint|PrePaint|Layerize|RasterTask|Decode Image|ImageDecodeTask|ParseHTML|TimerFire|FireAnimationFrame|EventDispatch|RunMicrotasks|GC|MinorGC|MajorGC|UpdateLayerTree|Commit|HitTest|RecalcStyle)$/.test(n)) continue;
  by[n]=by[n]||{ms:0,n:0,max:0}; by[n].ms+=e.dur/1000; by[n].n++; by[n].max=Math.max(by[n].max,e.dur/1000);
}
const rows=Object.entries(by).map(([k,v])=>({k,ms:+v.ms.toFixed(1),n:v.n,max:+v.max.toFixed(1)})).sort((a,b)=>b.ms-a.ms).slice(0,14);
console.log(JSON.stringify(rows,null,1));
await b.close();
