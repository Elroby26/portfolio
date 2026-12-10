import puppeteer from 'puppeteer-core'
import fs from 'fs'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cprof-au2','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const grab = async (p, tag) => {
  const secs = await p.evaluate(()=>[...document.querySelectorAll('section')].map(s=>s.id||s.className))
  const out=[]
  for (let i=0;i<secs.length;i++){
    await p.evaluate((i)=>{const s=document.querySelectorAll('section')[i]; window.scrollTo(0, s.offsetTop + 60)}, i)
    await new Promise(r=>setTimeout(r,900))
    const file=`/tmp/audit/${tag}-${i}.png`
    await p.screenshot({path:file})
    const els = await p.evaluate(()=>{
      const res=[]
      for(const el of document.querySelectorAll('h1,h2,h3,h4,p,a,span,li,button,small,strong,label')){
        const t=(el.innerText||'').trim()
        if(!t||t.length>120) continue
        const r=el.getBoundingClientRect()
        if(r.width<4||r.height<4) continue
        if(r.bottom<0||r.top>window.innerHeight||r.right<0||r.left>window.innerWidth) continue
        let cs=getComputedStyle(el), op=1, n=el
        while(n&&n!==document.documentElement){ op*=parseFloat(getComputedStyle(n).opacity); n=n.parentElement }
        res.push({tag:el.tagName.toLowerCase(),cls:el.className&&el.className.toString?el.className.toString():'',text:t.slice(0,40),color:cs.color,op,fs:parseFloat(cs.fontSize),fw:parseInt(cs.fontWeight)||400,x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)})
      }
      return res
    })
    out.push({sec:i,file,els})
  }
  return out
}
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.goto('https://elroby26.github.io/portfolio/',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,3500))
const clicked = await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(y=>/عربي|EN/.test(y.innerText)); if(x){x.click(); return x.innerText} return null})
console.log('toggled via', clicked)
await new Promise(r=>setTimeout(r,1500))
console.log('dir', await p.evaluate(()=>document.documentElement.dir||document.body.dir||'ltr'))
const ar = await grab(p,'ar1440')
console.log('ar done', ar.reduce((a,s)=>a+s.els.length,0))
await p.setViewport({width:390,height:844})
await p.evaluate(()=>window.scrollTo(0,0))
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(y=>/عربي|EN/.test(y.innerText)); if(x)x.click()})
await new Promise(r=>setTimeout(r,1500))
const en = await grab(p,'en390')
console.log('en390 done', en.reduce((a,s)=>a+s.els.length,0))
fs.writeFileSync('/tmp/audit/raw2.json',JSON.stringify([...ar,...en]))
await b.close()
