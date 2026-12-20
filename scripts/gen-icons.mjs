// Generates PWA icons from an HTML template using a local Chrome via playwright-core.
// Usage: CHROME_PATH=/usr/bin/google-chrome node scripts/gen-icons.mjs
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public')
const html = (size, pad) => `<!doctype html><html><body style="margin:0">
<div style="width:${size}px;height:${size}px;background:#1f3b2f;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
  <div style="position:absolute;inset:${pad}px;border:${Math.max(2, size / 90)}px solid rgba(244,240,231,.28)"></div>
  <div style="font-family:Georgia,'Times New Roman',serif;color:#f4f0e7;font-size:${size * 0.34}px;letter-spacing:-0.02em;line-height:1">TAB<span style="font-style:italic;color:#d9845f">i</span></div>
  <div style="position:absolute;bottom:${pad + size * 0.07}px;font-family:'Noto Serif CJK JP','Noto Serif JP',serif;color:#f4f0e7;opacity:.75;font-size:${size * 0.1}px">旅</div>
</div></body></html>`

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' })
const page = await browser.newPage()
for (const [name, size, pad] of [
  ['pwa-512.png', 512, 28],
  ['pwa-192.png', 192, 11],
  ['apple-touch-icon.png', 180, 10],
  ['pwa-maskable-512.png', 512, 70],
]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(html(size, pad))
  await page.screenshot({ path: path.join(out, name), clip: { x: 0, y: 0, width: size, height: size } })
  console.log('wrote', name)
}
await browser.close()
