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
  let done = 0
  // bis zu drei Durchgänge, falls einzelne Abrufe scheitern
  for (let pass = 0; pass < 3; pass++) {
    const have = new Set((await cache.keys()).map((r) => r.url))
    const missing = urls.filter((u) => !have.has(u))
    if (!missing.length) break
    if (!(await fill(cache, missing))) break
    done += missing.length
  }
  // veraltete Dateien entfernen
  const wanted = new Set(urls)
  for (const r of await cache.keys()) if (!wanted.has(r.url)) await cache.delete(r)
  return done
}

/** Lädt die Liste mit 6 parallelen Abrufen; false, wenn das Netz weg ist. */
async function fill(cache: Cache, missing: string[]): Promise<boolean> {
  let online = true
  const worker = async () => {
    while (missing.length) {
      const url = missing.pop()!
      try {
        const res = await fetch(url, { cache: 'no-cache' })
        if (res.status === 200 && !(await cache.match(url))) await cache.put(url, res)
      } catch {
        if (!navigator.onLine) {
          online = false
          return
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  return online
}
