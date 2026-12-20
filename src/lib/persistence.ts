import { openDB, type IDBPDatabase } from 'idb'
import { initialState, sanitizeState, type AppState } from './state'

/*
 * Speicherung – lokal, ohne Server.
 * Primär: IndexedDB. Zusätzlich eine synchrone Kopie in localStorage, damit auch ein
 * sofortiges Neuladen oder Schließen nach einer Aktion nichts verliert.
 * Beim Laden gewinnt der neuere Stand (Zeitstempel).
 */

const DB_NAME = 'tabi'
const STORE = 'kv'
const KEY = 'app-state'
const LS_KEY = 'tabi-app-state'

interface Envelope {
  savedAt: number
  state: AppState
}

let dbPromise: Promise<IDBPDatabase> | null = null

function db(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(d) {
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE)
      },
    })
  }
  return dbPromise
}

const hasIDB = () => typeof indexedDB !== 'undefined'

function unwrap(v: unknown): Envelope | null {
  if (!v || typeof v !== 'object') return null
  try {
    const o = v as Partial<Envelope> & { version?: number }
    if (o.state) return { savedAt: Number(o.savedAt) || 0, state: sanitizeState(o.state) }
    if (o.version === 1) return { savedAt: 0, state: sanitizeState(o) } // älteres Format
  } catch {
    /* ungültig */
  }
  return null
}

export async function loadState(): Promise<AppState> {
  let fromIdb: Envelope | null = null
  let fromLs: Envelope | null = null
  try {
    if (hasIDB()) fromIdb = unwrap(await (await db()).get(STORE, KEY))
  } catch (e) {
    console.warn('IndexedDB nicht verfügbar', e)
  }
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) fromLs = unwrap(JSON.parse(raw))
  } catch {
    /* ignore */
  }
  const best = [fromIdb, fromLs].filter(Boolean).sort((a, b) => b!.savedAt - a!.savedAt)[0]
  return best?.state ?? initialState()
}

/** Synchroner Teil – sofort beim Speichern ausgeführt */
export function saveStateSync(state: AppState, savedAt = Date.now()): boolean {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ savedAt, state }))
    return true
  } catch {
    return false
  }
}

export async function saveState(state: AppState): Promise<void> {
  const savedAt = Date.now()
  let ok = saveStateSync(state, savedAt)
  try {
    if (hasIDB()) {
      await (await db()).put(STORE, { savedAt, state }, KEY)
      ok = true
    }
  } catch (e) {
    console.warn('Speichern in IndexedDB fehlgeschlagen', e)
  }
  if (!ok) throw new Error('Fortschritt konnte nicht gespeichert werden')
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist()
  } catch {
    /* ignore */
  }
  return false
}
