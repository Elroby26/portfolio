import puppeteer from 'puppeteer-core'
const base='https://elroby26.github.io/portfolio/?v=5fbf90a'
async function run(name, args, rm, vp){
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cl-'+name,'--disable-dev-shm-usage','--enable-unsafe-swiftshader','--hide-scrollbars',...args]})
  const p = await b.newPage()
  await p.setViewport(vp||{width:1440,height:900})
  if (rm) await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}])
  const errs=[]
  p.on('pageerror', e=>errs.push(String(e).slice(0,100)))
  await p.goto(base,{waitUntil:'domcontentloaded',timeout:60000})
  await new Promise(r=>setTimeout(r,4500))
  const info = await p.evaluate(()=>({
    textLen:(document.getElementById('root')?.innerText||'').trim().length,
    canvas:!!document.querySelector('canvas'),
    h1:(document.querySelector('h1')?.innerText||'').trim(),
    h1cls:document.querySelector('h1')?.className,
    sections:document.querySelectorAll('section').length,
    email:(document.body.innerText.match(/[\w.+-]+@[\w.-]+/g)||[])[0],
  }))
  await p.screenshot({path:`/downloads/shots/${name}.png`})
  // click Trailmark row and read links
  let links=[]
  try{
    await p.evaluate(()=>{const el=[...document.querySelectorAll('.work-list button, .work-list li, .work-list a')].find(x=>/Trailmark/i.test(x.innerText)); if(el) el.click()})
    await new Promise(r=>setTimeout(r,1200))
    links = await p.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/devpost/.test(h)))
  }catch(e){}
  console.log(name, JSON.stringify(info), 'trail', JSON.stringify(links), 'err', errs.length)
  await b.close()
}
await run('L-nogl',['--disable-3d-apis','--disable-webgl','--disable-webgl2'],false)
await run('L-nogl-m',['--disable-3d-apis','--disable-webgl','--disable-webgl2'],false,{width:390,height:844})
await run('L-ok',[],false)
