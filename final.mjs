import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const url='https://elroby26.github.io/portfolio/'
async function run(w,h,name,shots){
  const p = await b.newPage()
  await p.setViewport({width:w,height:h,deviceScaleFactor:2,isMobile:w<600,hasTouch:w<600})
  p.on('pageerror', e=>console.log('ERR', String(e).slice(0,160)))
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
  await new Promise(r=>setTimeout(r,8000))
  await p.screenshot({path:`/downloads/shots/f-${name}-hero.png`})
  for (const [id,frac] of shots){
    await p.evaluate((id,frac)=>{const el=document.getElementById(id); window.scrollTo(0, el.offsetTop + el.offsetHeight*frac)},id,frac)
    await new Promise(r=>setTimeout(r,2600))
    await p.screenshot({path:`/downloads/shots/f-${name}-${id}.png`})
  }
  await p.close()
}
await run(390,844,'m390',[['stack',0.36],['work',0.40]])
await run(820,1180,'t820',[['work',0.40]])
console.log('done')
await b.close()
