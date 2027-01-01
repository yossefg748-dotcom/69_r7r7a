import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const mode=process.argv[2]||'anim';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
if(mode==='still') await q.evaluateOnNewDocument(()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.gl-hero-logo.gl-hero-spin{background-image:url("/img/logo-69-lg.webp") !important;background-size:contain !important;}';document.head.appendChild(s);});});
await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,blink.image_decoding',transferMode:'ReturnAsStream'});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));
await cdp.send('Tracing.end');
const {stream}=await done;
let out=''; 
for(;;){ const r=await cdp.send('IO.read',{handle:stream,size:1<<20}); out+=r.base64; if(r.eof) break; }
const buf=Buffer.from(out,'base64'); const txt=buf.toString('utf8');
const lines=txt.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l.replace(/,$/,''))}catch{return null}}).filter(Boolean);
const evs=lines.filter(e=>e.ph==='X'&&e.dur).map(e=>({n:e.name,d:e.dur/1000}));
const agg=new Map();
for(const e of evs){ agg.set(e.n,(agg.get(e.n)||0)+e.d); }
const top=[...agg.entries()].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>[k,Math.round(v)]);
console.log(mode, JSON.stringify(top));
await b.close();
