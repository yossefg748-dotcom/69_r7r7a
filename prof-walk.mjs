import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(2500);
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.mouse.click(box.x,box.y); await w(2000);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{interval:200});
await cdp.send('Profiler.start');
await q.mouse.move(195,650); await q.mouse.down();
for(let y=650;y>=430;y-=5){ await q.mouse.move(195,y); await w(12); }
await q.mouse.up();
const {profile}=await cdp.send('Profiler.stop');
const byId=new Map(); for(const n of profile.nodes) byId.set(n.id,n);
const self=new Map(); let time=0;
for(let i=0;i<profile.samples.length;i++){ const dur=profile.timeDeltas[i]||0; time+=dur; const n=byId.get(profile.samples[i]); if(!n) continue;
  const cf=n.callFrame; const key=(cf.functionName||'(anon)')+' @ '+(cf.url||'').split('/').pop()+':'+cf.lineNumber;
  self.set(key,(self.get(key)||0)+dur/1000); }
const total=time/1000;
console.log('total_ms',Math.round(total));
console.log(JSON.stringify([...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>[k,Math.round(v)])));
await b.close();
