import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{interval:200});
await cdp.send('Profiler.start');
await w(3000);
const {profile}=await cdp.send('Profiler.stop');
const t0=profile.startTime/1000;
const self=new Map(); const byId=new Map();
for(const n of profile.nodes) byId.set(n.id,n);
const dt=profile.timeDeltas; const samples=profile.samples;
let time=0;
for(let i=0;i<samples.length;i++){
  const dur=dt[i]||0; const start=time; time+=dur;
  if(start<1200000||start>2800000) continue;
  const n=byId.get(samples[i]); if(!n) continue;
  const cf=n.callFrame; const key=(cf.functionName||'(anon)')+' @ '+(cf.url||'').split('/').pop()+':'+cf.lineNumber;
  self.set(key,(self.get(key)||0)+dur/1000);
}
const top=[...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,v])=>[k,Math.round(v)]);
console.log(JSON.stringify(top));
await b.close();
