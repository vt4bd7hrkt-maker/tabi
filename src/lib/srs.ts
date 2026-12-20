/*
 * TABi Wiederholungssystem – bewusst einfach und transparent (Leitner-Boxen).
 *
 * Jede Phrase liegt in einer Box 0–6. Die Box bestimmt, nach wie vielen Tagen
 * sie wieder fällig ist:
 *   Box:       0   1   2   3   4   5   6
 *   Abstand:   0   1   2   4   7  14  30  Tage
 *
 * Bewertung:
 *   „Wusste ich“      → eine Box höher
 *   „War unsicher“    → bleibt in der Box (mindestens Box 1), morgen wieder
 *   „Wusste ich nicht“ → zurück in Box 0, heute noch einmal
 *
 * Das ist kein wissenschaftlich validierter Algorithmus, sondern eine
 * nachvollziehbare Faustregel: Schwieriges kommt oft, Sicheres selten.
 */

export const INTERVALS = [0, 1, 2, 4, 7, 14, 30]
export const MAX_BOX = INTERVALS.length - 1

export type Grade = 'knew' | 'unsure' | 'didnt'

export interface CardState {
  box: number
  /** Fällig ab diesem Tag (Tagesindex, lokale Zeit) */
  due: number
  seen: number
  correct: number
  unsure: number
  wrong: number
  /** Zeitstempel (ms) der letzten Wiederholung */
  last: number | null
  added: number
}

export function dayIndex(date: Date = new Date()): number {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round(local.getTime() / 86_400_000)
}

export function newCard(today = dayIndex(), now = Date.now()): CardState {
  return { box: 0, due: today, seen: 0, correct: 0, unsure: 0, wrong: 0, last: null, added: now }
}

export function grade(card: CardState, g: Grade, today = dayIndex(), now = Date.now()): CardState {
  const next: CardState = { ...card, seen: card.seen + 1, last: now }
  if (g === 'knew') {
    next.box = Math.min(card.box + 1, MAX_BOX)
    next.correct = card.correct + 1
    next.due = today + INTERVALS[next.box]
  } else if (g === 'unsure') {
    next.box = Math.max(card.box, 1)
    next.unsure = card.unsure + 1
    next.due = today + 1
  } else {
    next.box = 0
    next.wrong = card.wrong + 1
    next.due = today
  }
  return next
}

export function isDue(card: CardState, today = dayIndex()): boolean {
  return card.due <= today
}

/** 0 (sehr unsicher) … 1 (sicher) – transparent aus Box und Fehlerquote */
export function confidence(card: CardState): number {
  const boxPart = card.box / MAX_BOX
  const attempts = card.correct + card.unsure + card.wrong
  const errPart = attempts === 0 ? 0 : (card.wrong + card.unsure * 0.5) / attempts
  return Math.max(0, Math.min(1, boxPart * 0.7 + (1 - errPart) * 0.3 * (attempts > 0 ? 1 : 0)))
}

export function isWeak(card: CardState): boolean {
  const attempts = card.correct + card.unsure + card.wrong
  if (attempts < 2) return card.wrong > 0
  return card.box <= 1 || (card.wrong + card.unsure * 0.5) / attempts >= 0.4
}

export function isMastered(card: CardState): boolean {
  return card.box >= 4
}

/**
 * Fällige Karten sortiert: am schwierigsten zuerst (niedrige Box, viele Fehler),
 * dann die am längsten überfälligen.
 */
export function dueQueue(cards: Record<string, CardState>, today = dayIndex(), limit = 30): string[] {
  return Object.entries(cards)
    .filter(([, c]) => isDue(c, today))
    .sort(([, a], [, b]) => {
      if (a.box !== b.box) return a.box - b.box
      if (a.wrong !== b.wrong) return b.wrong - a.wrong
      return a.due - b.due
    })
    .slice(0, limit)
    .map(([id]) => id)
}
