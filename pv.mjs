import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
p.on('pageerror', e=>console.log('ERR', String(e).slice(0,200)))
await p.goto('http://localhost:4203/portfolio/',{waitUntil:'domcontentloaded',timeout:60000})
await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
await new Promise(r=>setTimeout(r,7000))
await p.screenshot({path:'/downloads/shots/n-hero.png'})
for (const [id,frac,tag] of [['stack',0.35,'stack'],['work',0.42,'work']]){
  await p.evaluate((id,frac)=>{const el=document.getElementById(id); window.scrollTo(0, el.offsetTop + el.offsetHeight*frac)},id,frac)
  await new Promise(r=>setTimeout(r,2600))
  await p.screenshot({path:`/downloads/shots/n-${tag}.png`})
}
console.log('done')
await b.close()
