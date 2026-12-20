// Erzeugt die App-Symbole (Retro-Stil: Creme, Pastell-Wellen, Sonne, schwarze Konturen).
// Usage: CHROME_PATH=/usr/bin/google-chrome node scripts/gen-icons.mjs
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public')
const font = fs
  .readFileSync(path.join(root, 'node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2'))
  .toString('base64')

// 100×100-Zeichnung; `safe` verkleinert den Inhalt für maskierbare Symbole
const svg = (safe = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <rect width="100" height="100" fill="#f3ecdb"/>
  <path d="M-10 62 C 10 52, 25 52, 45 62 S 80 72, 110 60 L 110 110 L -10 110 Z" fill="#b8dcdb" stroke="#1d1c19" stroke-width="2.4"/>
  <path d="M-10 78 C 12 70, 28 70, 48 78 S 82 88, 110 76 L 110 110 L -10 110 Z" fill="#f2d27e" stroke="#1d1c19" stroke-width="2.4"/>
  <g transform="translate(50 50) scale(${safe}) translate(-50 -50)">
    <circle cx="77" cy="25" r="10.5" fill="#ec8a6d" stroke="#1d1c19" stroke-width="2.4"/>
    <text x="12" y="52" font-family="SG" font-weight="700" font-size="26" letter-spacing="-1" fill="#1d1c19">TABi</text>
  </g>
</svg>`

const html = (size, safe) => `<!doctype html><html><head><style>
@font-face{font-family:SG;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 700}
html,body{margin:0}</style></head><body>
<div style="width:${size}px;height:${size}px">${svg(safe)}</div></body></html>`

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' })
const page = await browser.newPage()
for (const [name, size, safe] of [
  ['pwa-512.png', 512, 1],
  ['pwa-192.png', 192, 1],
  ['apple-touch-icon.png', 180, 1],
  ['pwa-maskable-512.png', 512, 0.8],
]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(html(size, safe))
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: path.join(out, name), clip: { x: 0, y: 0, width: size, height: size } })
  console.log('wrote', name)
}
await browser.close()

// Favicon (kleiner, ohne Schrift)
fs.writeFileSync(
  path.join(out, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="14" fill="#f2d27e" stroke="#1d1c19" stroke-width="4"/><circle cx="42" cy="22" r="8" fill="#ec8a6d" stroke="#1d1c19" stroke-width="3.2"/><path d="M10 46c7-7 14-7 22 0s15 7 22 0" fill="none" stroke="#1d1c19" stroke-width="4" stroke-linecap="round"/></svg>\n`,
)
console.log('wrote favicon.svg')
