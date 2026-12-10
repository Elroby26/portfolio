import puppeteer from 'puppeteer-core'
import fs from 'fs'

const outDir = '/downloads/shots'
fs.mkdirSync(outDir, { recursive: true })
const W = Number(process.env.W || 1600)
const H = Number(process.env.H || 1000)
const tag = process.env.TAG || 'en'
const langMode = process.env.LANG_MODE || 'en'

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars']
})
const page = await browser.newPage()
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 })
page.on('pageerror', (e) => console.log('PAGE EXCEPTION:', String(e).slice(0, 300)))

await page.goto('http://localhost:4199/portfolio/', { waitUntil: 'domcontentloaded', timeout: 45000 })
if (langMode === 'ar') {
  await page.evaluate(() => document.querySelector('.lang')?.click())
}
await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto' })
await new Promise((r) => setTimeout(r, 6000))
await page.screenshot({ path: `${outDir}/${tag}-hero.png` })

async function go(id, frac = 0.12) {
  const y = await page.evaluate((id, frac) => {
    const el = document.getElementById(id)
    const target = el.offsetTop + el.offsetHeight * frac
    window.scrollTo(0, target)
    return target
  }, id, frac)
  await new Promise((r) => setTimeout(r, 2600))
  const actual = await page.evaluate(() => window.scrollY)
  console.log(id, 'target', Math.round(y), 'actual', Math.round(actual))
  await page.screenshot({ path: `${outDir}/${tag}-${id}.png` })
}

for (const id of ['stack', 'work', 'now', 'contact']) await go(id)
console.log('done')
await browser.close()
