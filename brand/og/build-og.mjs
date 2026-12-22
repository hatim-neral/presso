// Renders brand/og/og.html to public/og.png (the image WhatsApp, Instagram etc. show for a shared link).
// Needs Google Chrome installed. Usage: node brand/og/build-og.mjs
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const here = path.dirname(fileURLToPath(import.meta.url))
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--allow-file-access-from-files'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 630 })
await page.goto('file://' + path.join(here, 'og.html'), { waitUntil: 'networkidle0' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(here, '../../public/og.png') })
await browser.close()
console.log('wrote public/og.png')
