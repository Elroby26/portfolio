import puppeteer from 'puppeteer-core'
import fs from 'fs'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const url='https://elroby26.github.io/portfolio/'
async function grab(lang, w, h, tag){
  const p = await b.newPage()
  await p.setViewport({width:w,height:h})
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  await p.bringToFront()
  await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
  await new Promise(r=>setTimeout(r,6000))
  if (lang==='ar'){ await p.evaluate(()=>document.querySelector('.lang')?.click()); await new Promise(r=>setTimeout(r,2500)) }
  const shots=[]
  for (const [id,frac] of [['hero',0],['work',0.40]]){
    await p.evaluate((id,frac)=>{const el=document.getElementById(id); window.scrollTo(0, el.offsetTop + el.offsetHeight*frac)},id,frac)
    await new Promise(r=>setTimeout(r,2200))
    const file=`/downloads/shots/a-${tag}-${id}.png`
    await p.screenshot({path:file})
    const items = await p.evaluate(()=>{
      const out=[]
      document.querySelectorAll('body *').forEach(el=>{
        const cs=getComputedStyle(el)
        if(cs.display==='none'||cs.visibility==='hidden') return
        if(parseFloat(cs.opacity)<0.08) return
        const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim()
        if(!own) return
        const r=el.getBoundingClientRect()
        if(r.width<2||r.height<2||r.bottom<0||r.top>window.innerHeight) return
        out.push({t:own.slice(0,40),c:cs.color,fs:parseFloat(cs.fontSize),fw:cs.fontWeight,r:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],cls:String(el.className).slice(0,30)})
      })
      return out
    })
    shots.push({file, items, vw:w, vh:h})
  }
  await p.close()
  return shots
}
const all=[...(await grab('en',1440,900,'en-desk')),...(await grab('ar',1440,900,'ar-desk')),...(await grab('ar',390,844,'ar-mob'))]
fs.writeFileSync('/tmp/audit.json', JSON.stringify(all))
console.log('captured', all.length)
await b.close()
