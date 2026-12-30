import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const q=await b.newPage(); await q.setViewport({width:520,height:140,deviceScaleFactor:2});
await q.goto('http://localhost:4767/logos.html',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,600));
await q.screenshot({path:'/downloads/logo-candidates.png'});
await b.close();
