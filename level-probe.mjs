import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'http://127.0.0.1:8099';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.evaluateOnNewDocument(()=>{
  window.__pk={step:0,bird:0,all:0}; window.__birds=0;
  const AC=window.AudioContext;
  const C=window.AudioNode.prototype;
  const conn=C.connect; window.__dbg={patched:0,an:0,state:''};
  C.connect=function(dest,...a){
    try{
      try{ const nm=(dest&&dest.constructor&&dest.constructor.name)||'?'; window.__dbg[nm]=(window.__dbg[nm]||0)+1; }catch{}
      if(dest && dest.context && dest===this.context.destination){
        const ctx=this.context;
        if(!ctx.__an){ window.__dbg.patched++; ctx.__an=ctx.createAnalyser(); ctx.__an.fftSize=2048; ctx.__an.connect(ctx.destination);
          const buf=new Float32Array(2048);
          setInterval(()=>{ ctx.__an.getFloatTimeDomainData(buf); let m=0; for(let i=0;i<buf.length;i++){const v=Math.abs(buf[i]); if(v>m)m=v;} if(m>window.__pk.all) window.__pk.all=m; }, 8); }
        conn.call(this, ctx.__an);
      }
    }catch{}
    return conn.call(this,dest,...a);
  };
});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2200);
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2500);
const t=q.touchscreen; await t.touchStart(195,700);
const t0=Date.now(); let y=700;
while(Date.now()-t0<7000){ y-=2.2; if(y<120){y=700; await t.touchEnd(); await t.touchStart(195,700);} else { await t.touchMove(195,y);} await w(16); }
await t.touchEnd(); await w(800);
const r=await q.evaluate(()=>({peak:+window.__pk.all.toFixed(3), steps:window.__steps||0, birds:window.__birds||0, dbg:window.__dbg}));
console.log(JSON.stringify(r));
await b.close();
