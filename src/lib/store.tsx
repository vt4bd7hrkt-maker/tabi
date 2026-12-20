import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { loadState, saveState, saveStateSync, requestPersistentStorage } from './persistence'
import { initialState, isoDate, sanitizeState, type AppState, type Settings } from './state'
import { dayIndex, grade as gradeCard, newCard, type Grade } from './srs'

interface Store {
  state: AppState
  ready: boolean
  saveError: string | null
  update: (fn: (s: AppState) => AppState) => void
  setSettings: (patch: Partial<Settings>) => void
  addCards: (ids: string[]) => void
  gradePhrase: (id: string, g: Grade) => void
  toggleFavorite: (id: string) => void
  completeLesson: (day: number, ids: string[]) => void
  addTime: (seconds: number) => void
  replaceState: (raw: unknown) => void
  reset: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState)
  const [ready, setReady] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const latest = useRef(state)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    let alive = true
    loadState().then((s) => {
      if (!alive) return
      latest.current = s
      setState(s)
      setReady(true)
      requestPersistentStorage()
    })
    return () => {
      alive = false
    }
  }, [])

  const flush = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = undefined
    saveState(latest.current)
      .then(() => setSaveError(null))
      .catch((e: Error) => setSaveError(e.message))
  }, [])

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', flush)
    }
  }, [flush])

  const update = useCallback(
    (fn: (s: AppState) => AppState) => {
      const next = fn(latest.current)
      if (next === latest.current) return
      latest.current = next
      setState(next)
      saveStateSync(next) // sofortige Sicherung, IndexedDB folgt gebündelt
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(flush, 250)
    },
    [flush],
  )

  const store = useMemo<Store>(
    () => ({
      state,
      ready,
      saveError,
      update,
      setSettings: (patch) => update((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
      addCards: (ids) =>
        update((s) => {
          const cards = { ...s.cards }
          let changed = false
          for (const id of ids) {
            if (!cards[id]) {
              cards[id] = newCard()
              changed = true
            }
          }
          return changed ? { ...s, cards } : s
        }),
      gradePhrase: (id, g) =>
        update((s) => {
          const card = s.cards[id] ?? newCard()
          return { ...s, cards: { ...s.cards, [id]: gradeCard(card, g, dayIndex()) } }
        }),
      toggleFavorite: (id) =>
        update((s) => ({
          ...s,
          favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
        })),
      completeLesson: (day, ids) =>
        update((s) => {
          const cards = { ...s.cards }
          for (const id of ids) if (!cards[id]) cards[id] = newCard()
          return { ...s, cards, completed: { ...s.completed, [day]: s.completed[day] ?? isoDate() } }
        }),
      addTime: (seconds) =>
        update((s) => {
          const k = isoDate()
          return { ...s, timeLog: { ...s.timeLog, [k]: (s.timeLog[k] ?? 0) + seconds } }
        }),
      replaceState: (raw) => {
        const clean = sanitizeState(raw)
        update(() => clean)
      },
      reset: () => update(() => initialState()),
    }),
    [state, ready, saveError, update],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}
