import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await q.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await q.evaluateOnNewDocument(()=>{
  window.__f=[]; window.__cam=[];
  const loop=(t)=>{ window.__f.push(t);
    const g=document.querySelector('.gl-pieces');
    if(g){ const m=getComputedStyle(g).transform.match(/matrix3d\(([^)]+)\)/); if(m) window.__cam.push([Math.round(t), Math.round(m[1].split(',').map(Number)[14])]); }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3000);
const intro=await q.evaluate(()=>{const f=window.__f; const out=[]; for(let i=1;i<f.length;i++){const d=f[i]-f[i-1]; if(d>20) out.push([Math.round(f[i]-f[0]), Math.round(d)]);} return {frames:f.length, span:Math.round(f[f.length-1]-f[0]), gaps:out};});
console.log('INTRO', JSON.stringify(intro));
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.mouse.click(box.x,box.y);
await w(2500);
await q.evaluate(()=>{window.__cam=[]; window.__f2=[]; const l=(t)=>{window.__f2.push(t); requestAnimationFrame(l);}; requestAnimationFrame(l);});
await q.mouse.move(195,600); await q.mouse.down();
for(let y=600;y>=420;y-=6){ await q.mouse.move(195,y); await w(14); }
await q.mouse.up();
await w(800);
const walk=await q.evaluate(()=>{
  const cam=window.__cam, f=window.__f2;
  const cams=cam.map(([t,z])=>[t-Math.round(f[0]),z]);
  const dz=[]; for(let i=1;i<cams.length;i++){const d=cams[i][1]-cams[i-1][1]; if(Math.abs(d)>0) dz.push([cams[i][0], d]);}
  const gaps=[]; for(let i=1;i<f.length;i++){const d=f[i]-f[i-1]; if(d>20) gaps.push([Math.round(f[i]-f[0]),Math.round(d)]);}
  return {frames:f.length, camFirst:cams[0], camLast:cams[cams.length-1], moves:dz.slice(0,60), gaps};
});
console.log('WALK', JSON.stringify(walk));
await b.close();
