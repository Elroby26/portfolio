import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const d = await b.newPage(); await d.setViewport({width:1600,height:1000})
await d.goto('https://elroby26.github.io/portfolio/', {waitUntil:'domcontentloaded', timeout:60000})
await d.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
await new Promise(r=>setTimeout(r,5000))
await d.evaluate(()=>document.querySelector('.lang')?.click())
await new Promise(r=>setTimeout(r,2500))
const out = await d.evaluate(async ()=>{
  const res = []
  for (const id of ['stack','work','now','contact']) {
    const el = document.getElementById(id)
    window.scrollTo(0, el.offsetTop + el.offsetHeight*0.28)
    await new Promise(r=>setTimeout(r,1800))
    const rev = el.querySelector('.reveal')
    res.push({ id, opacity: rev?getComputedStyle(rev).opacity:null, cls: rev?rev.className:null })
  }
  return res
})
console.log(JSON.stringify(out))
await d.evaluate(()=>{const el=document.getElementById('work'); window.scrollTo(0, el.offsetTop + el.offsetHeight*0.30)})
await new Promise(r=>setTimeout(r,2200))
await d.screenshot({path:'/downloads/shots/final-ar-work.png'})
await b.close()
