// End-to-end smoke & QA test against a running preview server.
// Usage: npm run build && npx vite preview --port 4173 &  then  npm run test:e2e
// Env: BASE_URL (default http://localhost:4173/), BROWSER (chromium|webkit|firefox),
//      CHROME_PATH (local Chrome for chromium), SHOTS (dir for screenshots)
import { chromium, webkit, firefox, devices } from 'playwright-core'
import fs from 'node:fs'

const BASE = process.env.BASE_URL || 'http://localhost:4173/'
const SHOTS = process.env.SHOTS || ''
const ENGINE = process.env.BROWSER || 'chromium'
const browser =
  ENGINE === 'webkit'
    ? await webkit.launch()
    : ENGINE === 'firefox'
      ? await firefox.launch()
      : await chromium.launch(
          process.env.CHROME_PATH === 'bundled'
            ? {}
            : { executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' },
        )
console.log(`Engine: ${ENGINE}`)
let failures = 0
const errors = []
const ok = (cond, msg) => {
  if (cond) console.log('  ✓', msg)
  else {
    failures++
    console.log('  ✗', msg)
  }
}
const shot = async (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false })

async function noOverflow(page, label) {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  ok(r.sw <= r.cw + 1, `${label}: keine horizontale Überbreite (${r.sw} ≤ ${r.cw})`)
}


async function answerQuiz(page, pick = 0) {
  let n = 0
  while (n++ < 30) {
    const auswerten = page.getByRole('button', { name: /^Auswerten/ })
    const choice = page.locator('button[data-choice]:not([disabled])').nth(pick)
    await choice.click()
    const last = await auswerten.count()
    if (last) {
      await auswerten.click()
      return n
    }
    await page.getByRole('button', { name: /^Weiter/ }).click()
  }
  return n
}

// Firefox has no mobile emulation (isMobile/hasTouch); use the iPhone viewport only.
const device = { ...devices['iPhone 13'] }
if (ENGINE === 'firefox') {
  delete device.isMobile
  delete device.hasTouch
  delete device.defaultBrowserType
}
const ctx = await browser.newContext({ ...device, acceptDownloads: true })
const page = await ctx.newPage()
// On any failure: report the URL and visible text, keep a screenshot, exit 1.
process.on('uncaughtException', async (err) => {
  console.error(err)
  try {
    console.error('URL:', page.url())
    console.error('Sichtbarer Text:', (await page.locator('body').innerText()).slice(0, 1500))
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/FAILED.png`, fullPage: true })
  } catch {
    /* page may be gone */
  }
  process.exit(1)
})
page.on('pageerror', (e) => errors.push(String(e)))
const audioFetched = []
page.on('response', (r) => r.url().includes('/audio/') && audioFetched.push(r.status()))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

console.log('Onboarding')
await page.goto(BASE)
await page.getByRole('button', { name: /Los geht/ }).waitFor()
ok((await page.getByText(/Punkte|Herzen/).count()) === 0, 'Onboarding ohne Fülltext')
await noOverflow(page, 'Onboarding')
await shot(page, '01-onboarding')
await page.getByRole('button', { name: /Los geht/ }).click()
await page.getByText('Erste Lektion starten').waitFor()
ok(await page.getByText('Erste Worte').isVisible(), 'Heute zeigt Lektion 1')
ok(await page.getByText('schnell gebraucht').isVisible(), 'Schnellzugriff sichtbar')
await noOverflow(page, 'Heute')
await shot(page, '02-today')

console.log('Navigation')
for (const [label, heading] of [
  ['Lernen', 'Lernen'],
  ['Üben', 'Üben'],
  ['Sätze', 'Sätze'],
  ['Stand', 'Stand'],
  ['Heute', 'Erste Lektion starten'],
]) {
  await page.getByRole('navigation').getByText(label, { exact: true }).click()
  await page.getByText(heading).first().waitFor()
  ok(true, `Tab ${label}`)
  await noOverflow(page, `Tab ${label}`)
}
await page.getByLabel('Einstellungen').click()
await page.getByRole('heading', { name: 'Einstellungen' }).waitFor()
ok(true, 'Einstellungen erreichbar')
await noOverflow(page, 'Einstellungen')

console.log('Lektion 1 komplett')
await page.goto(BASE + '#/lesson/1')
await page.getByRole('button', { name: /Los geht/ }).click()
// Phrases step: play audio (no Japanese voice in headless → message expected)
await page.getByRole('button', { name: 'Anhören' }).first().click()
await page.waitForTimeout(1800)
const audioMsg = await page.getByText(/keine Aufnahme|unterstützt keine Sprachausgabe|Wiedergabe ist fehlgeschlagen/).count()
const badAudio = audioFetched.filter((st) => st >= 400)
ok(audioFetched.length > 0 && badAudio.length === 0, `Aufnahme wird geladen (${audioFetched.length} Abrufe${badAudio.length ? ', Fehler: ' + badAudio.join(',') : ''})`)
// Firefox im CI-Container hat kein Audiogerät – dort nur das Laden prüfen
if (ENGINE === 'firefox') console.log('  ·', `Wiedergabe in Firefox (CI): ${audioMsg ? 'kein Audiogerät, übersprungen' : 'ok'}`)
else ok(audioMsg === 0, 'Aufnahme spielt ohne Fehlermeldung')
ok((await page.getByRole('button', { name: /Alle nacheinander|Merken|Überspringen/ }).count()) === 0, 'Lektion ohne überflüssige Knöpfe')
// Zurück im Kopf: einen Schritt zurück
await page.getByRole('button', { name: 'Zurück', exact: true }).click()
ok(await page.getByText(/Schritt 1 von 6/).isVisible(), 'Zurück-Knopf geht einen Schritt zurück')
await page.getByRole('button', { name: /Los geht/ }).click()
ok(await page.getByText(/Schritt 2 von 6/).isVisible(), 'Weiter zu Schritt 2')
await noOverflow(page, 'Lektion Ausdrücke')
await shot(page, '03-lesson-phrases')
await page.getByRole('button', { name: /^Weiter/ }).click()
await answerQuiz(page, 0)
await page.getByRole('button', { name: /^Weiter/ }).click()
// Recall
let guard = 0
while ((await page.getByRole('button', { name: 'Aufdecken' }).count()) && guard++ < 20) {
  await page.getByRole('button', { name: 'Aufdecken' }).click()
  await page.getByRole('button', { name: guard % 3 === 0 ? 'Nicht gewusst' : 'Wusste ich' }).click()
}
await shot(page, '04-recall-done')
await page.getByRole('button', { name: /^Weiter/ }).click()
ok(await page.getByText('Bitte schön. (reicht Ihnen Tee)').isVisible(), 'Gespräch zeigt Deutsch direkt')
await noOverflow(page, 'Dialog')
await shot(page, '05-dialogue')
await page.getByRole('button', { name: /^Weiter/ }).click()
await answerQuiz(page, 1)
await page.getByRole('button', { name: /^Weiter/ }).click()
await page.getByRole('button', { name: 'Lektion abschließen' }).click()
ok(await page.getByText('Gespeichert').isVisible(), 'Lektion abgeschlossen')

console.log('Persistenz')
await page.reload()
await page.goto(BASE + '#/progress')
await page.getByText('Lektionen', { exact: true }).waitFor()
const tile = await page.getByLabel('Tag 1, abgeschlossen').count()
ok(tile === 1, 'Abgeschlossene Lektion bleibt nach Reload erhalten')
await page.goto(BASE + '#/today')
await page.getByText('Weiterlernen').waitFor()
ok(await page.getByText('Bitte und Danke').isVisible(), 'Heute zeigt jetzt Lektion 2')
await shot(page, '06-progress')

console.log('Wiederholung (SRS)')
await page.goto(BASE + '#/practice/review')
const hasCards = await page.getByRole('button', { name: 'Aufdecken' }).count()
ok(hasCards > 0, 'Fällige Phrasen werden zur Wiederholung angeboten')

console.log('Phrasenbuch & Suche')
await page.goto(BASE + '#/phrases')
await page.getByLabel('Phrasen durchsuchen').fill('Rechnung')
await page.getByText('Die Rechnung, bitte.').first().click()
ok(await page.getByRole('dialog').isVisible(), 'Phrasendetail öffnet')
await page.getByRole('dialog').getByRole('button', { name: 'Merken' }).click()
await page.getByRole('dialog').getByRole('button', { name: 'Zeigen' }).click()
ok(await page.getByLabel('Zeigen-Modus').isVisible(), 'Zeigen-Modus öffnet')
await shot(page, '07-show-mode')
await page.getByLabel('Zeigen-Modus').getByLabel('Schließen').click()
await page.getByRole('dialog').getByLabel('Schließen').first().click()
await page.getByLabel('Phrasen durchsuchen').fill('arigatou')
ok((await page.getByText('Vielen Dank.').count()) > 0, 'Romaji-Suche ohne Makron')
await page.getByLabel('Phrasen durchsuchen').fill('トイレ')
ok((await page.getByText('Wo ist die Toilette?').count()) > 0, 'Japanische Suche')
await page.getByLabel('Phrasen durchsuchen').fill('')
await page.getByRole('button', { name: /^Onsen/ }).click()
const rows = await page.locator('main button.w-full.text-left').count()
ok(rows >= 5, `Kategoriefilter Onsen (${rows} Einträge)`)
await page.getByRole('button', { name: /^Onsen/ }).click()
await page.getByRole('button', { name: /Merkliste/ }).click()
const favRows = await page.locator('main button.w-full.text-left').count()
ok(favRows === 1, `Merkliste zeigt den Favoriten (${favRows})`)
await noOverflow(page, 'Phrasenbuch')
await shot(page, '08-phrasebook')

console.log('Simulation')
await page.goto(BASE + '#/practice/scenario/ramen')
await page.getByRole('button', { name: 'Simulation starten' }).click()
guard = 0
while (guard++ < 30) {
  if (await page.getByText('Gespräch beendet').count()) break
  const next = page.getByRole('button', { name: /^(Weiter|Nochmal versuchen)/ })
  if (await next.count()) {
    await next.first().click()
    continue
  }
  // first enabled option
  await page.locator('button[data-choice]:not([disabled])').first().click()
}
ok(await page.getByText('Gespräch beendet').isVisible(), 'Ramen-Simulation bis zum Ende spielbar')
await noOverflow(page, 'Simulation')
await shot(page, '09-scenario')
await page.getByRole('button', { name: /Mustergespräch lesen/ }).click()
ok((await page.getByText('Mustergespräch anhören').count()) === 1, 'Mustergespräch-Ansicht')

console.log('Alle Simulationen laden')
for (const id of ['restaurant-order', 'izakaya', 'pay-restaurant', 'konbini-food', 'konbini-checkout', 'shopping', 'train-ticket', 'directions', 'ryokan-checkin', 'onsen', 'coffee', 'lost-item', 'family-talk', 'misunderstanding', 'taxi', 'family-restaurant']) {
  await page.goto(BASE + `#/practice/scenario/${id}`)
  await page.getByRole('button', { name: 'Simulation starten' }).click()
  const hasOptions = (await page.locator('button[data-choice]').count()) > 0
  ok(hasOptions, `Simulation ${id} startet mit Antwortoptionen`)
}

console.log('Hören, Sprechen')
await page.goto(BASE + '#/practice/listening/2')
await page.locator('button[data-choice]').first().waitFor()
ok(true, 'Hörtraining Stufe 2 lädt')
await page.goto(BASE + '#/practice/speaking')
await page.getByText('Sagen Sie auf Japanisch:').waitFor()
await page.getByRole('button', { name: /aufdecken/ }).click()
await page.getByRole('button', { name: 'Konnte ich' }).click()
ok(await page.getByText(/^2 \/ \d+$/).isVisible(), 'Sprechen: Selbstbewertung führt weiter')

console.log('Alle 42 Lektionen öffnen')
for (let d = 1; d <= 42; d++) {
  await page.goto(BASE + `#/lesson/${d}`)
  await page.getByRole('button', { name: /Los geht/ }).waitFor({ timeout: 4000 })
}
ok(true, 'Alle 42 Lektionen rendern')

console.log('Leitfäden')
for (const t of ['patterns', 'pronunciation', 'culture']) {
  await page.goto(BASE + `#/guide/${t}`)
  await page.locator('h1').waitFor()
  await noOverflow(page, `Leitfaden ${t}`)
}
await page.goto(BASE + '#/guide/patterns#temoii')
await page.waitForTimeout(300)
ok(await page.locator('#temoii').isVisible(), 'Leitfaden-Anker')

console.log('Einstellungen')
await page.goto(BASE + '#/settings')
await page.goto(BASE + '#/phrases')
await page.getByText('Kore o onegaishimasu.').first().waitFor({ timeout: 5000 }).catch(() => {})
ok((await page.getByText('Kore o onegaishimasu.').count()) > 0, 'Umschrift sichtbar')
ok((await page.getByText('これをお願いします。').count()) > 0, 'Japanische Schrift zusätzlich sichtbar')
await page.goto(BASE + '#/settings')
await page.getByRole('switch', { name: 'Japanische Schrift zusätzlich zeigen' }).click()
await page.goto(BASE + '#/phrases')
await page.getByText('Kore o onegaishimasu.').first().waitFor({ timeout: 5000 }).catch(() => {})
ok((await page.getByText('これをお願いします。').count()) === 0, 'Japanische Schrift ausblendbar')
ok((await page.getByText('Kore o onegaishimasu.').count()) > 0, 'Umschrift bleibt')
await page.goto(BASE + '#/settings')
await page.getByRole('switch', { name: 'Japanische Schrift zusätzlich zeigen' }).click()
await page.getByRole('button', { name: /Ton testen/ }).click()
await page.waitForTimeout(800)
ok((await page.getByText(/Wiedergabe ist fehlgeschlagen|keine Aufnahme/).count()) === 0, 'Ton testen ohne Fehler')
await page.getByRole('button', { name: 'Sehr groß' }).click()
const fs1 = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)
ok(fs1 === '20px', `Schriftgröße änderbar (${fs1})`)
await noOverflow(page, 'Einstellungen groß')
await page.goto(BASE + '#/today')
await noOverflow(page, 'Heute groß')
await shot(page, '10-today-large')
await page.goto(BASE + '#/settings')
await page.getByRole('button', { name: 'Normal' }).click()
const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportieren' }).click()])
const exportPath = '/tmp/tabi-export.json'
await download.saveAs(exportPath)
const exported = JSON.parse(fs.readFileSync(exportPath, 'utf8'))
ok(exported.state?.completed?.['1'] && exported.state.favorites.length === 1, 'Export enthält Fortschritt und Favoriten')
// reset
await page.getByRole('button', { name: 'Zurücksetzen' }).click()
await page.getByRole('dialog').locator('input').fill('LÖSCHEN')
await page.getByRole('button', { name: 'Endgültig löschen' }).click()
await page.getByRole('button', { name: /Los geht/ }).waitFor()
ok(true, 'Zurücksetzen mit Bestätigung führt zum Start')
await page.getByRole('button', { name: /Los geht/ }).click()
await page.goto(BASE + '#/settings')
await page.locator('input[type=file]').setInputFiles(exportPath)
await page.getByText('Import erfolgreich').waitFor()
await page.goto(BASE + '#/progress')
ok((await page.getByLabel('Tag 1, abgeschlossen').count()) === 1, 'Import stellt Fortschritt wieder her')
// broken import
fs.writeFileSync('/tmp/broken.json', '{"nope": true}')
await page.goto(BASE + '#/settings')
await page.locator('input[type=file]').setInputFiles('/tmp/broken.json')
await page.getByText(/Import fehlgeschlagen/).waitFor({ timeout: 4000 }).catch(() => {})
ok(await page.getByText(/Import fehlgeschlagen/).isVisible(), 'Fehlerhafter Import wird abgelehnt')

console.log('Offline')
await page.goto(BASE + '#/today')
await page.evaluate(async () => {
  const reg = await navigator.serviceWorker.ready
  return !!reg.active
})
// warten, bis alle Aufnahmen im Offline-Cache liegen
const cachedBefore = await page.evaluate(async () => {
  for (let i = 0; i < 180; i++) {
    const n = (await (await caches.open('tabi-audio')).keys()).length
    if (n >= 569) return n
    await new Promise((r) => setTimeout(r, 500))
  }
  return (await (await caches.open('tabi-audio')).keys()).length
})
console.log('  ·', `Aufnahmen im Cache vor Offline: ${cachedBefore}`)
await ctx.setOffline(true)
await page.reload()
await page.getByText('Weiterlernen').waitFor({ timeout: 8000 })
ok(true, 'App lädt offline aus dem Service-Worker-Cache')
ok(await page.getByText('Offline', { exact: true }).isVisible(), 'Offline-Hinweis sichtbar')
await page.goto(BASE + '#/lesson/20')
await page.getByRole('button', { name: /Los geht/ }).waitFor()
ok(true, 'Lektion offline verfügbar')
await page.goto(BASE + '#/phrases')
await page.getByLabel('Phrasen durchsuchen').fill('Wasser')
ok((await page.getByText('Wasser, bitte.').count()) > 0, 'Phrasenbuch-Suche offline')
const fontsOk = await page.evaluate(async () => {
  const urls = []
  for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) urls.push(r.url)
  return ['space-grotesk-latin-ext-wght-normal', 'dm-mono-latin-400-normal', 'inter-latin-ext-wght-normal'].every((f) => urls.some((u) => u.includes(f)))
})
ok(fontsOk, 'Schriften (inkl. Latin-Ext für ō) im Offline-Cache')
const audioCached = await page.evaluate(async () => {
  let n = 0
  for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (r.url.includes('/audio/')) n++
  return n
})
ok(audioCached >= 569, `Alle Aufnahmen offline verfügbar (${audioCached})`)
await page.goto(BASE + '#/settings')
await page.getByRole('button', { name: /Ton testen/ }).click()
await page.waitForTimeout(1500)
const offlineAudioMsg = await page.getByText(/Wiedergabe ist fehlgeschlagen|keine Aufnahme/).count()
if (ENGINE === 'firefox') console.log('  ·', 'Offline-Wiedergabe in Firefox (CI) nicht geprüft')
else ok(offlineAudioMsg === 0, 'Aufnahme spielt offline')
await ctx.setOffline(false)

console.log('Responsive')
for (const [w, h, name] of [
  [320, 640, 'small'],
  [390, 844, 'iphone'],
  [768, 1024, 'tablet'],
  [1280, 800, 'desktop'],
]) {
  const c = await browser.newContext({ viewport: { width: w, height: h } })
  const p = await c.newPage()
  await p.goto(BASE)
  await p.getByRole('button', { name: /Los geht/ }).click()
  for (const route of ['#/today', '#/learn', '#/lesson/15', '#/practice', '#/practice/scenario/train-ticket', '#/phrases', '#/progress', '#/settings']) {
    await p.goto(BASE + route)
    await p.waitForTimeout(150)
    await noOverflow(p, `${name} ${route}`)
  }
  await p.goto(BASE + '#/today')
  await shot(p, `11-${name}-today`)
  await p.goto(BASE + '#/lesson/15')
  await p.getByRole('button', { name: /Los geht/ }).click()
  await p.getByText('Sätze', { exact: true }).first().click()
  await shot(p, `12-${name}-lesson`)
  // tap targets in nav
  const small = await p.evaluate(() => [...document.querySelectorAll('nav a')].filter((a) => a.getBoundingClientRect().height < 44).length)
  ok(small === 0, `${name}: Navigationsziele ≥ 44 px`)
  await c.close()
}

const relevant = errors.filter((e) => !/speech|voice|favicon|net::ERR_INTERNET_DISCONNECTED|Failed to load resource/i.test(e))
ok(relevant.length === 0, `Keine Laufzeitfehler in der Konsole${relevant.length ? ': ' + relevant.join(' | ') : ''}`)

await browser.close()
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen` : '\nAlle E2E-Prüfungen bestanden')
process.exit(failures ? 1 : 0)
