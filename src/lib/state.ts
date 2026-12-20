import type { CardState } from './srs'
import type { Category } from '../data/types'

export interface Settings {
  /** Japanische Schrift klein unter der Umschrift anzeigen */
  showJa: boolean
  voiceURI: string | null
  rate: number
  slowRate: number
  dailyMinutes: number
  fontScale: number
  autoplay: boolean
}

export interface ScenarioRun {
  runs: number
  bestScore: number
  lastScore: number
  last: string
}

export interface FinalResult {
  date: string
  score: number
  total: number
  byCat: Partial<Record<Category, { correct: number; total: number }>>
}

export interface AppState {
  version: 1
  startDate: string | null
  completed: Record<number, string>
  cards: Record<string, CardState>
  favorites: string[]
  scenarios: Record<string, ScenarioRun>
  kana: Record<string, { c: number; w: number }>
  timeLog: Record<string, number>
  final: FinalResult | null
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = {
  showJa: true,
  voiceURI: null,
  rate: 0.9,
  slowRate: 0.6,
  dailyMinutes: 20,
  fontScale: 1,
  autoplay: false,
}

export function initialState(): AppState {
  return {
    version: 1,
    startDate: null,
    completed: {},
    cards: {},
    favorites: [],
    scenarios: {},
    kana: {},
    timeLog: {},
    final: null,
    settings: { ...DEFAULT_SETTINGS },
  }
}

/** Validiert und vervollständigt importierte/gespeicherte Daten. */
export function sanitizeState(input: unknown): AppState {
  const base = initialState()
  if (!input || typeof input !== 'object') throw new Error('Ungültige Daten')
  const s = input as Partial<AppState>
  if (s.version !== 1) throw new Error('Unbekannte Datenversion')
  const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
  return {
    version: 1,
    startDate: typeof s.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.startDate) ? s.startDate : null,
    completed: obj(s.completed) as AppState['completed'],
    cards: obj(s.cards) as AppState['cards'],
    favorites: Array.isArray(s.favorites) ? s.favorites.filter((x) => typeof x === 'string') : [],
    scenarios: obj(s.scenarios) as AppState['scenarios'],
    kana: obj(s.kana) as AppState['kana'],
    timeLog: obj(s.timeLog) as AppState['timeLog'],
    final: s.final && typeof s.final === 'object' ? s.final : null,
    settings: { ...base.settings, ...(obj(s.settings) as Partial<Settings>) },
  }
}

export function isoDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Kalendertag des Kurses (1–42), oder >42 nach Kursende */
export function courseDay(startDate: string | null, now = new Date()): number {
  if (!startDate) return 1
  const start = parseIso(startDate)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((today.getTime() - start.getTime()) / 86_400_000)
  return Math.max(1, diff + 1)
}

export function nextLessonDay(completed: Record<number, string>): number | null {
  for (let d = 1; d <= 42; d++) if (!completed[d]) return d
  return null
}
