import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const d = await b.newPage(); await d.setViewport({width:1600,height:1000})
await d.goto('https://elroby26.github.io/portfolio/', {waitUntil:'domcontentloaded', timeout:60000})
await d.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
await new Promise(r=>setTimeout(r,5000))
await d.evaluate(()=>document.querySelector('.lang')?.click())
await new Promise(r=>setTimeout(r,3500))
for (const [id,frac] of [['stack',0.06],['work',0.05],['contact',0.0]]) {
  await d.evaluate((id,frac)=>{const el=document.getElementById(id); window.scrollTo(0, el.offsetTop + el.offsetHeight*frac)}, id, frac)
  await new Promise(r=>setTimeout(r,2600))
  await d.screenshot({path:`/downloads/shots/live3-ar-${id}.png`})
}
console.log('done')
await b.close()
