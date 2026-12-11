import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cn3','--disable-dev-shm-usage','--disable-3d-apis','--disable-webgl','--disable-webgl2','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.goto('https://elroby26.github.io/portfolio/?v=5fbf90a',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,3000))
const href = await p.evaluate(()=>{
  const t=[...document.querySelectorAll('button.tab')].find(x=>/Trailmark/i.test(x.innerText))
  if(!t) return 'no-tab'
  t.click()
  return 'clicked'
})
await new Promise(r=>setTimeout(r,900))
const links = await p.evaluate(()=>({all:[...document.querySelectorAll('.links a')].map(a=>a.href), detail:document.querySelector('.detail-name')?.innerText}))
console.log(href, JSON.stringify(links))
await p.evaluate(()=>{const el=document.getElementById('work'); window.scrollTo(0, el.offsetTop+el.offsetHeight*0.42)})
await new Promise(r=>setTimeout(r,900))
await p.screenshot({path:'/downloads/shots/L-nogl-trailmark.png'})
await b.close()
