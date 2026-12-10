import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 1000 })
await page.goto('http://localhost:4173/portfolio/', { waitUntil: 'networkidle0' })
await new Promise(r=>setTimeout(r,4000))
await page.evaluate(()=>{ const el=document.getElementById('stack'); window.scrollTo(0, el.offsetTop + el.offsetHeight*0.18) })
await new Promise(r=>setTimeout(r,2500))
const info = await page.evaluate(()=>{
  const sec = document.getElementById('stack')
  const out = { secTop: sec.offsetTop, secH: sec.offsetHeight, scrollY: window.scrollY, children: [] }
  sec.querySelectorAll(':scope > *').forEach(el=>{
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect()
    out.children.push({ cls: String(el.className).slice(0,40), rect: [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], op: cs.opacity, disp: cs.display, z: cs.zIndex })
  })
  const h2 = sec.querySelector('h2')
  if (h2) { const r = h2.getBoundingClientRect(); const cs = getComputedStyle(h2); out.h2 = {rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], op: cs.opacity, color: cs.color, font: cs.fontSize} }
  const rev = sec.querySelector('.reveal')
  if (rev) out.revClass = rev.className
  return out
})
console.log(JSON.stringify(info, null, 1))
await browser.close()
