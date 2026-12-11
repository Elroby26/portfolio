import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cprof-z5','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:390,height:844})
await p.goto('https://elroby26.github.io/portfolio/?v=f60455a',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,6000))
await p.screenshot({path:'/downloads/shots/z5-m390-hero.png'})
console.log('ok')
await b.close()
