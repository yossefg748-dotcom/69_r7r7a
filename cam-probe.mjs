import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setUserAgent(IOS);
await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000});
await w(3200);
const box=await q.evaluate(()=>{const e=document.querySelector('.gl-shopnow'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
await q.evaluate(()=>{
  window.__probe=()=>{
    const near=document.querySelector('.gl-frame[data-near="1"]');
    const el=near||document.querySelector('.gl-frame');
    let cam=null, node=el;
    while(node&&node!==document.body){ const t=getComputedStyle(node).transform; if(t&&t.startsWith('matrix3d')){ const m=t.match(/matrix3d\(([^)]+)\)/); if(m){ const v=m[1].split(',').map(Number); if(v[14]!==0&&node!==el){ cam=-v[14]; break; } } } node=node.parentElement; }
    let pz=null,rel=null,h=null;
    if(near){ const t=getComputedStyle(near).transform; const m=t.match(/matrix3d\(([^)]+)\)/); if(m){ const v=m[1].split(',').map(Number); pz=-(v[14]); } h=Math.round(near.getBoundingClientRect().height); }
    return {cam:cam==null?null:Math.round(cam), nearZ:near?+(near.dataset.z||0):null, pz:pz==null?null:Math.round(pz), h, cap:(document.querySelector('.gl-cap')||{}).textContent?.trim().slice(0,14)};
  };
});
await q.mouse.click(box.x,box.y);
const t0=Date.now();
for(let i=0;i<24;i++){ await w(i?100:0); console.log(Date.now()-t0, JSON.stringify(await q.evaluate(()=>window.__probe()))); }
await b.close();
