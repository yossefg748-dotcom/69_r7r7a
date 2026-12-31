import puppeteer from 'puppeteer-core';
const w=(t)=>new Promise(r=>setTimeout(r,t));
const base=process.env.BASE||'https://69r7r7a.shop';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(base+'/',{waitUntil:'load',timeout:60000}); await w(2500);
const intro=await q.evaluate(()=>{const v=document.querySelector('video.gl-hero-logo'); return v?{paused:v.paused,t:+v.currentTime.toFixed(2),loop:v.loop,muted:v.muted,src:(v.currentSrc||v.src).split('/').pop(),poster:!!v.poster}:null;});
await q.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^shop$/i.test(x.textContent.trim())); e&&e.click();});
await w(2600);
const dom=await q.evaluate(()=>{
  const vis=[...document.querySelectorAll('.gl-scene *, .gl-hud *, header *, .gl-corner, .gl-top *, body > div > *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width>2&&r.height>2&&r.top>=-10&&r.top<200;});
  const pick=(el)=>{const r=el.getBoundingClientRect(); return {tag:el.tagName.toLowerCase(),cls:(el.className&&el.className.toString().slice(0,70))||'',txt:(el.textContent||'').trim().slice(0,40),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),src:el.tagName==='IMG'?(el.currentSrc||'').split('/').pop():undefined};};
  const logos=[...document.querySelectorAll('img,video')].filter(i=>/logo|mark|tag/i.test((i.currentSrc||i.src||'')+i.className)).map(pick);
  return {top:vis.slice(0,25).map(pick), logos};
});
console.log(JSON.stringify({intro,dom},null,1).slice(0,4500));
await b.close();
