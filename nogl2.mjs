import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cn2','--disable-dev-shm-usage','--disable-3d-apis','--disable-webgl','--disable-webgl2','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.goto('https://elroby26.github.io/portfolio/?v=5fbf90a',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,3000))
await p.evaluate(()=>{const el=document.getElementById('stack'); window.scrollTo(0, el.offsetTop+40)})
await new Promise(r=>setTimeout(r,800))
await p.screenshot({path:'/downloads/shots/L-nogl-stack.png'})
await p.evaluate(()=>{const el=document.getElementById('work'); window.scrollTo(0, el.offsetTop+40)})
await new Promise(r=>setTimeout(r,800))
await p.screenshot({path:'/downloads/shots/L-nogl-work.png'})
const clicked = await p.evaluate(()=>{
  const cands=[...document.querySelectorAll('.work-list *')].filter(e=>/^Trailmark$/i.test((e.innerText||'').trim()))
  const el=cands[cands.length-1]
  if(el){el.click(); return el.className||el.tagName}
  return null
})
await new Promise(r=>setTimeout(r,900))
const links = await p.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/devpost|github|muyassir/i.test(h)))
console.log('clicked', clicked, 'links', JSON.stringify(links))
await p.screenshot({path:'/downloads/shots/L-nogl-work-trailmark.png'})
await b.close()
