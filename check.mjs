import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const d = await b.newPage(); await d.setViewport({width:1600,height:1000})
await d.goto('https://elroby26.github.io/portfolio/', {waitUntil:'domcontentloaded', timeout:60000})
await d.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
await new Promise(r=>setTimeout(r,5000))
await d.evaluate(()=>document.querySelector('.lang')?.click())
await new Promise(r=>setTimeout(r,3000))
const out = await d.evaluate(async ()=>{
  const res = []
  for (const id of ['stack','work','now','contact']) {
    const el = document.getElementById(id)
    window.scrollTo(0, el.offsetTop + el.offsetHeight*0.25)
    await new Promise(r=>setTimeout(r,900))
    const head = el.querySelector('h2')
    const rev = el.querySelector('.reveal')
    res.push({ id, top: Math.round(el.offsetTop), scrollY: Math.round(window.scrollY), h2y: head?Math.round(head.getBoundingClientRect().y):null, revOpacity: rev?getComputedStyle(rev).opacity:null, revIn: rev?rev.className:null })
  }
  return res
})
console.log(JSON.stringify(out, null, 1))
await d.screenshot({path:'/downloads/shots/live4-ar-work.png'})
await b.close()
