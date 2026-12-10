import puppeteer from 'puppeteer-core'
import fs from 'fs'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 800 })
await page.goto('http://localhost:4199/portfolio/', { waitUntil: 'networkidle0' })
await new Promise(r=>setTimeout(r,3000))
const res = await page.evaluate(async () => {
  await document.fonts.ready
  const text = 'AHMED ELROBY'
  const width = 1800, height = 400
  const c = document.createElement('canvas'); c.width = width; c.height = height
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'; ctx.textAlign='center'; ctx.textBaseline='middle'
  let size = Math.min(height*0.8, 300)
  for (let i=0;i<60;i++){ ctx.font = `700 ${size}px "Space Grotesk", sans-serif`; if (ctx.measureText(text).width <= width*0.9) break; size *= 0.94 }
  for (let i=0;i<40;i++){ ctx.font = `700 ${size}px "Space Grotesk", sans-serif`; if (ctx.measureText(text).width >= width*0.66 || size >= height*0.86) break; size *= 1.05 }
  ctx.font = `700 ${size}px "Space Grotesk", sans-serif`
  ctx.fillText(text, width/2, height/2)
  const data = ctx.getImageData(0,0,width,height).data
  let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,count=0
  for (let y=0;y<height;y+=2) for (let x=0;x<width;x+=2){ if (data[(y*width+x)*4+3] > 110){ count++; if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y } }
  const url = c.toDataURL('image/png')
  return { size, measured: ctx.measureText(text).width, count, bbox:[minX,minY,maxX,maxY], url, fontUsed: ctx.font, loaded: document.fonts.check('700 100px "Space Grotesk"') }
})
console.log(JSON.stringify({ size: res.size, measured: res.measured, count: res.count, bbox: res.bbox, fontUsed: res.fontUsed, loaded: res.loaded }))
const b64 = res.url.split(',')[1]
fs.writeFileSync('/downloads/shots/sample.png', Buffer.from(b64, 'base64'))
await browser.close()
