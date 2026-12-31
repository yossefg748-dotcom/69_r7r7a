import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'http://127.0.0.1:8099';
const mode=process.argv[2]||'shadow';       // shadow | noshadow
const passes=+(process.argv[3]||2);
const OLD = 'html body .gl-scene .gl-frame[data-live="1"] .gl-mat img.gl-front,html body .gl-scene .gl-frame[data-near="1"] .gl-mat img.gl-front{filter:drop-shadow(0 2px 2px rgba(26,22,18,.32)) drop-shadow(0 5px 7px rgba(26,22,18,.13)) !important;}';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
const out=[];
for(let p=0;p<passes;p++){
  const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const cdp=await q.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(1800);
  await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
  await w(2600);
  if(mode==='noshadow'){ await q.addStyleTag({content:OLD}); await w(400); }
  await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,toplevel',transferMode:'ReturnAsStream'});
  const t=q.touchscreen; await t.touchStart(195,700);
  const T=6000; const t0=Date.now(); let y=700;
  while(Date.now()-t0<T){ y-=2.2; if(y<120){y=700; await t.touchEnd(); await t.touchStart(195,700);} else { await t.touchMove(195,y);} await w(16); }
  await t.touchEnd(); await w(200);
  const done=new Promise(res=>cdp.once('Tracing.tracingComplete',res));
  await cdp.send('Tracing.end'); const ev=await done;
  const chunks=[]; let s;
  do { const r=await cdp.send('IO.read',{handle:ev.stream,size:1<<22}); chunks.push(r.base64Encoded?Buffer.from(r.data,'base64').toString():r.data); s=!r.eof; } while(s);
  const tr=JSON.parse(chunks.join(''));
  const sum={}; const cnt={};
  for(const e of tr.traceEvents||[]){
    if(e.ph!=='X'||typeof e.dur!=='number') continue;
    const n=e.name;
    if(n==='RasterTask'||n==='Paint'||n==='CompositeLayers'||n==='Layerize'||n==='PaintImage'||n==='Decode Image'||n==='DrawFrame'){
      sum[n]=(sum[n]||0)+e.dur/1000; cnt[n]=(cnt[n]||0)+1;
    }
  }
  const r={pass:p,mode,rasterMs:+(sum['RasterTask']||0).toFixed(1),rasterN:cnt['RasterTask']||0,paintMs:+(sum['Paint']||0).toFixed(1),compositeMs:+(sum['CompositeLayers']||0).toFixed(1),frames:cnt['DrawFrame']||0};
  out.push(r); console.log(JSON.stringify(r));
  await q.close();
}
const avg=(k)=>+(out.reduce((a,o)=>a+(o[k]||0),0)/out.length).toFixed(1);
console.log('SUMMARY',mode,JSON.stringify({rasterMs:avg('rasterMs'),rasterN:Math.round(avg('rasterN')),paintMs:avg('paintMs'),compositeMs:avg('compositeMs'),frames:Math.round(avg('frames'))}));
await b.close();
