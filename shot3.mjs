import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const pg = await b.newPage(); await pg.setViewport({width:1600,height:1000})
pg.on('pageerror', e=>console.log('ERR', String(e).slice(0,200)))
await pg.goto('http://localhost:4199/portfolio/', {waitUntil:'domcontentloaded', timeout:45000})
await pg.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
await new Promise(r=>setTimeout(r,6500))
for (const [id,frac] of [['work',0.08],['now',0.06],['contact',0.0]]) {
  await pg.evaluate((id,frac)=>{const el=document.getElementById(id); window.scrollTo(0, el.offsetTop + el.offsetHeight*frac)}, id, frac)
  await new Promise(r=>setTimeout(r,2800))
  await pg.screenshot({path:`/downloads/shots/v4-${id}.png`})
}
console.log('done')
await b.close()
