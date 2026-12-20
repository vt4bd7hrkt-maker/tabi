import AUDIO from '../data/audio.json'

const CACHE = 'tabi-audio'

/**
 * Lädt alle Aufnahmen einmalig in den Offline-Cache (im Hintergrund, wenige
 * parallel). Bereits vorhandene Dateien werden übersprungen.
 */
export async function warmAudioCache(): Promise<number> {
  if (typeof caches === 'undefined' || !navigator.onLine) return 0
  const cache = await caches.open(CACHE)
  const base = `${import.meta.env.BASE_URL}audio/`
  const urls = [...new Set(Object.values(AUDIO as Record<string, string>))].map((id) => new URL(`${base}${id}.mp3`, location.href).href)
  const have = new Set((await cache.keys()).map((r) => r.url))
  const missing = urls.filter((u) => !have.has(u))
  let done = 0
  const worker = async () => {
    while (missing.length) {
      const url = missing.pop()!
      try {
        const res = await fetch(url)
        if (res.ok && res.status === 200) {
          await cache.put(url, res)
          done++
        }
      } catch {
        return // offline geworden – beim nächsten Start weiter
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  // veraltete Dateien entfernen
  const wanted = new Set(urls)
  for (const r of await cache.keys()) if (!wanted.has(r.url)) await cache.delete(r)
  return done
}
