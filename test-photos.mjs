import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{
  Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});
  Object.defineProperty(navigator,'share',{value:async(d)=>{window.__shared={text:d.text,files:(d.files||[]).map(f=>f.name)};},configurable:true});
});
await q.goto('http://127.0.0.1:8098/settings/?p=photos',{waitUntil:'load',timeout:60000}); await w(1500);
const input = await q.$('input[type=file]');
const state = async (tag) => {
  const s = await q.evaluate(()=>({
    filled:[...document.querySelectorAll('.st-slot')].map((el,i)=>el.querySelector('img')?i+1:0).filter(Boolean),
    note:(document.querySelector('.st-note')||{}).textContent||'',
    meta:(document.querySelector('.st-shot-px')||{}).textContent||'',
    btns:[...document.querySelectorAll('.st-btn,.st-save,button')].map(b=>b.textContent.trim()).filter(t=>t.length<20).slice(0,12)
  }));
  console.log(tag, JSON.stringify(s));
};
await state('fresh');
// one: tap the piece card
await q.click('.st-ph');
await input.uploadFile('/tmp/t1.jpg'); await w(900);
await state('after1');
// two: tap the second slot
await q.click('.st-slot:nth-child(2) .st-slot-b');
await input.uploadFile('/tmp/t2.jpg'); await w(900);
await state('after2');
// three
await q.click('.st-slot:nth-child(3) .st-slot-b');
await input.uploadFile('/tmp/t3.jpg'); await w(900);
await state('after3');
await q.screenshot({path:'/tmp/photos-filled.png'});
// save
const saveBtn = await q.evaluateHandle(()=>[...document.querySelectorAll('button,a')].find(b=>/حفظ/.test(b.textContent)&&b.className.includes('st-')));
await saveBtn.asElement().click(); await w(1200);
const shared = await q.evaluate(()=>window.__shared||null);
console.log('shared', JSON.stringify(shared));
const after = await q.evaluate(()=>({note:(document.querySelector('.st-note')||{}).textContent||'',filled:[...document.querySelectorAll('.st-slot')].map((el,i)=>el.querySelector('img')?i+1:0).filter(Boolean)}));
console.log('afterSave', JSON.stringify(after));
await b.close();
