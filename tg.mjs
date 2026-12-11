import puppeteer from 'puppeteer-core'
const base='http://localhost:4173/portfolio/'
async function run(name, args, rm){
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cp-'+name,'--disable-dev-shm-usage','--enable-unsafe-swiftshader','--hide-scrollbars',...args]})
  const p = await b.newPage()
  await p.setViewport({width:1440,height:900})
  if (rm) await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}])
  const errs=[]
  p.on('pageerror', e=>errs.push(String(e).slice(0,120)))
  await p.goto(base,{waitUntil:'domcontentloaded',timeout:45000})
  await new Promise(r=>setTimeout(r,4000))
  const info = await p.evaluate(()=>({
    rootLen: (document.getElementById('root')?.innerText||'').trim().length,
    canvas: !!document.querySelector('canvas'),
    h1: (document.querySelector('h1')?.innerText||'').trim(),
    h1cls: document.querySelector('h1')?.className,
    appCls: document.querySelector('.app')?.className,
    pre: document.querySelector('.preloader')?.className,
    email: (document.body.innerText.match(/[\w.+-]+@[\w.-]+/g)||[]).slice(0,2),
    trail: [...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/devpost/.test(h)),
  }))
  await p.screenshot({path:`/downloads/shots/${name}.png`})
  console.log(name, JSON.stringify(info), 'errors', JSON.stringify(errs.slice(0,2)))
  await b.close()
}
await run('t-nogl',['--disable-3d-apis','--disable-webgl','--disable-webgl2'],false)
await run('t-rm',[],true)
await run('t-ok',[],false)
