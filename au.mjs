import puppeteer from 'puppeteer-core'
import fs from 'fs'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cprof-au','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.goto('https://elroby26.github.io/portfolio/',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,4000))
const secs = await p.evaluate(()=>[...document.querySelectorAll('section')].map(s=>s.id||s.className))
console.log('sections', JSON.stringify(secs))
const out=[]
for (let i=0;i<secs.length;i++){
  await p.evaluate((i)=>{const s=document.querySelectorAll('section')[i]; window.scrollTo(0, s.offsetTop + 60)}, i)
  await new Promise(r=>setTimeout(r,1200))
  const file=`/tmp/audit/s-${i}.png`
  await p.screenshot({path:file})
  const els = await p.evaluate(()=>{
    const res=[]
    const walk=document.querySelectorAll('h1,h2,h3,h4,p,a,span,li,button,small,strong,label')
    for(const el of walk){
      const t=(el.innerText||'').trim()
      if(!t||t.length>120) continue
      const r=el.getBoundingClientRect()
      if(r.width<4||r.height<4) continue
      if(r.bottom<0||r.top>window.innerHeight||r.right<0||r.left>window.innerWidth) continue
      // skip if a child element also carries this text (avoid double count)
      let cs=getComputedStyle(el)
      let op=1, n=el
      while(n && n!==document.documentElement){ op*=parseFloat(getComputedStyle(n).opacity); n=n.parentElement }
      res.push({tag:el.tagName.toLowerCase(),cls:el.className&&el.className.toString?el.className.toString():'',text:t.slice(0,40),color:cs.color,op:op,fs:parseFloat(cs.fontSize),fw:parseInt(cs.fontWeight)||400,x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)})
    }
    return res
  })
  out.push({sec:i,file,els})
  console.log('sec',i,'els',els.length)
}
fs.writeFileSync('/tmp/audit/raw.json',JSON.stringify(out))
await b.close()
