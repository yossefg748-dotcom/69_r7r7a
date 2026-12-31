import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'https://69r7r7a.shop';
const out=process.argv[2]||'/tmp/intro-live.png';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2600);
const dom=await q.evaluate(()=>{
  const pick=(el)=>{const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return {tag:el.tagName.toLowerCase(),cls:(el.className&&el.className.toString().slice(0,80))||'',txt:(el.textContent||'').trim().slice(0,60),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),anim:cs.animationName+' '+cs.animationDuration,tr:cs.transform.slice(0,40),op:cs.opacity};};
  const root=document.querySelector('.gl-intro, .gl-gate, .gl-enter, #root > div');
  const all=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0&&r.top>=0&&r.top<844;}).slice(0,40).map(pick);
  return {root: root?pick(root):null, all};
});
await q.screenshot({path:out});
console.log(JSON.stringify(dom,null,1).slice(0,4000));
await b.close();
