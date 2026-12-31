import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{window.__s=0;const S=window.AudioBufferSourceNode.prototype.start;window.AudioBufferSourceNode.prototype.start=function(...a){window.__s++;return S.apply(this,a);};});
await q.goto('http://127.0.0.1:8099/settings/?p=pace',{waitUntil:'load',timeout:60000}); await w(1800);
console.log(JSON.stringify(await q.evaluate(()=>({h:document.querySelector('h1').textContent,options:[...document.querySelectorAll('.st-sound-pick b')].map(b=>b.textContent),selected:(document.querySelector('.st-sound.on .st-sound-pick b')||{}).textContent}))));
await q.screenshot({path:'/tmp/sound-list.png'});
// preview the parquet one
console.log('hear parquet', await q.evaluate(()=>{const rows=[...document.querySelectorAll('.st-sound')]; const r=rows.find(x=>/باركيه/.test(x.textContent)); const btn=[...r.querySelectorAll('button')].find(b=>/اسمعها/.test(b.textContent)); btn.click(); return true;}));
await w(2000);
console.log('starts', await q.evaluate(()=>window.__s));
// select it
console.log('select', await q.evaluate(()=>{const rows=[...document.querySelectorAll('.st-sound')]; const r=rows.find(x=>/باركيه/.test(x.textContent)); r.querySelector('.st-sound-pick').click(); return true;}));
await w(400);
console.log('selected now', await q.evaluate(()=>(document.querySelector('.st-sound.on .st-sound-pick b')||{}).textContent));
await q.screenshot({path:'/tmp/sound-selected.png'});
await b.close();
