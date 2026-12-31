import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'http://127.0.0.1:8099';
const paceArg=process.argv[2]; // optional override via localStorage draft
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{window.__sch=[];const S=window.AudioBufferSourceNode.prototype.start;window.AudioBufferSourceNode.prototype.start=function(t,...a){window.__sch.push({t:typeof t==='number'?t:0,ctx:this.context.currentTime});return S.call(this,t,...a);};});
await q.goto(base+'/settings/',{waitUntil:'load',timeout:60000}); await w(2500);
await q.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/الصوت/.test(b.textContent)&&/من بطيء/.test(b.textContent)); x&&x.click();});
await w(1200);
const pace=await q.evaluate(()=>{const r=document.querySelector('.st-range'); return r?r.value:'?';});
await q.evaluate(()=>{const btns=[...document.querySelectorAll('.st-sound-pick')]; if(btns[1]) btns[1].click();});
await w(400);
await q.evaluate(()=>{window.__sch=[]; const btns=[...document.querySelectorAll('.st-btn-line')]; const hear=btns.find(b=>/اسمعها/.test(b.textContent)); hear&&hear.click();});
await w(1200);
const res=await q.evaluate(()=>{const s=window.__sch.filter(x=>x.t>0); const ts=s.map(x=>x.t); return {n:s.length, span: ts.length?+(Math.max(...ts)-Math.min(...ts)).toFixed(2):0, first3: ts.slice(0,3).map(v=>+v.toFixed(2))};});
console.log(JSON.stringify({pace, ...res}));
await b.close();
