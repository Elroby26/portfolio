import puppeteer from 'puppeteer-core'
const URL='https://elroby26.github.io/portfolio/?v=b13cc32'
// A: arabic mobile direct
let b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cnva','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
let p = await b.newPage()
await p.setViewport({width:390,height:844})
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('ae-lang','ar')}catch(e){}})
await p.goto(URL,{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,10000))
await p.screenshot({path:'/downloads/shots/NV-m-ar-direct.png'})
await b.close()
// B: no webgl, nav present + jump
b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cnvb','--disable-dev-shm-usage','--disable-3d-apis','--disable-webgl','--disable-webgl2','--hide-scrollbars']})
p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.goto(URL,{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,2500))
const n = await p.evaluate(()=>document.querySelectorAll('.nav-link').length)
await p.evaluate(()=>{const t=[...document.querySelectorAll('.nav-link')].find(x=>/NOW/i.test(x.innerText)); t.click()})
await new Promise(r=>setTimeout(r,1800))
const pos = await p.evaluate(()=>({y:Math.round(window.scrollY), nowTop:document.getElementById('now').offsetTop}))
await p.screenshot({path:'/downloads/shots/NV-nogl.png'})
console.log('nogl links', n, JSON.stringify(pos))
await b.close()
