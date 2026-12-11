import puppeteer from 'puppeteer-core'
import fs from 'fs'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cnvc','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.goto('https://elroby26.github.io/portfolio/?v=b13cc32',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,7000))
const out=[]
for (const [tag, y] of [['hero',0],['work',null],['contact',null]]) {
  await p.evaluate((t)=>{
    document.documentElement.style.scrollBehavior='auto'
    if(t==='work') window.scrollTo(0, document.getElementById('work').offsetTop+120)
    if(t==='contact') window.scrollTo(0, document.getElementById('contact').offsetTop)
    if(t==='hero') window.scrollTo(0,0)
  }, tag)
  await new Promise(r=>setTimeout(r,2600))
  const file=`/tmp/nav-${tag}.png`
  await p.screenshot({path:file})
  const els = await p.evaluate(()=>[...document.querySelectorAll('.nav-link')].map(el=>{
    const r=el.getBoundingClientRect(); let cs=getComputedStyle(el), op=1, n=el
    while(n&&n!==document.documentElement){ op*=parseFloat(getComputedStyle(n).opacity); n=n.parentElement }
    return {t:el.innerText, color:cs.color, op, x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height), on:el.classList.contains('on')}
  }))
  out.push({tag, file, els})
}
fs.writeFileSync('/tmp/navraw.json', JSON.stringify(out))
await b.close()
