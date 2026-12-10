import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--user-data-dir=/tmp/cprof-tm','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']})
const p = await b.newPage()
await p.setViewport({width:1440,height:900})
await p.evaluateOnNewDocument(()=>{
  window.__s=[]
  const c=document.createElement('canvas'); c.width=160; c.height=90
  const ctx=c.getContext('2d',{willReadFrequently:true})
  const tick=()=>{
    const g=document.querySelector('canvas')
    if(g){ try{ ctx.drawImage(g,0,0,160,90); const d=ctx.getImageData(0,0,160,90).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]*0.2+d[i+1]*0.7+d[i+2]*0.1; window.__s.push([Math.round(performance.now()), Math.round(s)]) }catch(e){ window.__s.push([Math.round(performance.now()), -1]) } }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
})
const cdp = await p.createCDPSession()
await cdp.send('Network.enable')
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8})
await cdp.send('Emulation.setCPUThrottlingRate',{rate:6})
await p.goto('https://elroby26.github.io/portfolio/?v=5b13193',{waitUntil:'domcontentloaded',timeout:90000})
const t0=Date.now()
for (const ms of [400,800,1200,1800,2600]) {
  const w = ms-(Date.now()-t0); if (w>0) await new Promise(r=>setTimeout(r,w))
  await p.screenshot({path:`/downloads/shots/t-${ms}.png`, clip:{x:180,y:180,width:1080,height:420}})
}
const s = await p.evaluate(()=>window.__s)
const max = Math.max(...s.map(x=>x[1]).filter(v=>v>0))
const first = s.find(x=>x[1]>0)
const hit = s.find(x=>x[1] >= max*0.6)
console.log('frames',s.length,'firstFrameMs',first&&first[0],'max',max,'legible60pctMs',hit&&hit[0])
console.log('series', s.filter((_,i)=>i%4===0).slice(0,16).map(x=>x[0]+':'+Math.round(x[1]/max*100)+'%').join(' '))
await b.close()
