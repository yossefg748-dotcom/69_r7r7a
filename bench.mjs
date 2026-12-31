import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.argv[2]||'http://127.0.0.1:8099';
const label=process.argv[3]||'run';
const passes=+(process.argv[4]||3);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=user-gesture-required','--force-device-scale-factor=2']});
const out=[];
for(let pass=0;pass<passes;pass++){
  const q=await b.newPage();
  await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const cdp=await q.createCDPSession();
  await cdp.send('Performance.enable');
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(1800);
  await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
  await w(2600);
  await q.evaluate(()=>{window.__f=[];let last=performance.now();const loop=(t)=>{window.__f.push(t-last);last=t;requestAnimationFrame(loop);};requestAnimationFrame(loop);});
  const m0=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  // steady walk: continuous drag up for 8 s
  const t=q.touchscreen; await t.touchStart(195,700);
  const T=8000, step=16, px=2.2; let y=700;
  const t0=Date.now();
  while(Date.now()-t0<T){ y-=px; if(y<120){y=700; await t.touchEnd(); await t.touchStart(195,700);} else { await t.touchMove(195,y);} await w(step); }
  await t.touchEnd(); await w(300);
  const m1=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  const f=await q.evaluate(()=>window.__f.slice(2));
  const s=[...f].sort((a,b)=>a-b);
  const pct=(p)=>s.length?+s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(2):0;
  const r={
    pass, frames:f.length,
    fps:+(1000/(f.reduce((a,c)=>a+c,0)/Math.max(1,f.length))).toFixed(1),
    p50:pct(.5), p90:pct(.9), p99:pct(.99), max:s.length?+s[s.length-1].toFixed(1):0,
    over20:f.filter(x=>x>20).length, over33:f.filter(x=>x>33).length,
    task:+(m1.TaskDuration-m0.TaskDuration).toFixed(3),
    script:+(m1.ScriptDuration-m0.ScriptDuration).toFixed(3),
    style:+(m1.RecalcStyleDuration-m0.RecalcStyleDuration).toFixed(3),
    layout:+(m1.LayoutDuration-m0.LayoutDuration).toFixed(3),
    layouts:m1.LayoutCount-m0.LayoutCount,
    taskPerFrame:+(((m1.TaskDuration-m0.TaskDuration)*1000)/Math.max(1,f.length)).toFixed(2),
  };
  out.push(r); console.log(JSON.stringify(r));
  await q.close();
}
const agg=(k)=>{const v=out.map(o=>o[k]).sort((a,b)=>a-b); return +(v.reduce((a,c)=>a+c,0)/v.length).toFixed(2);};
console.log('SUMMARY', label, JSON.stringify({fps:agg('fps'),p50:agg('p50'),p90:agg('p90'),p99:agg('p99'),taskPerFrame:agg('taskPerFrame'),over20:agg('over20'),over33:agg('over33'),task:agg('task'),script:agg('script'),style:agg('style'),layout:agg('layout'),layouts:agg('layouts')}));
await b.close();
