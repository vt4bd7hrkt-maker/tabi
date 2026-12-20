import type { Category, Phrase } from '../data/types'
import { CATEGORY_LABELS } from '../data/phrases'

/** Normalisiert lateinische Eingaben: Kleinbuchstaben, Makrons weg, Doppelvokale zusammenfassen. */
export function normLatin(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Makrons, Umlaut-Punkte
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/ou/g, 'o')
    .replace(/oo/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'e')
    .replace(/ii/g, 'i')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Japanisch: Katakana → Hiragana, Satzzeichen entfernen */
export function normJa(s: string): string {
  return s
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s、。？！?!・「」]/g, '')
}

const hasJa = (s: string) => /[\u3040-\u30ff\u4e00-\u9faf]/.test(s)

export interface SearchOptions {
  category?: Category | 'all'
  favoritesOnly?: boolean
  favorites?: string[]
  listenOnly?: boolean
}

export function searchPhrases(phrases: Phrase[], query: string, opts: SearchOptions = {}): Phrase[] {
  let list = phrases
  if (opts.category && opts.category !== 'all') list = list.filter((p) => p.cat === opts.category)
  if (opts.favoritesOnly) {
    const fav = new Set(opts.favorites ?? [])
    list = list.filter((p) => fav.has(p.id))
  }
  if (opts.listenOnly) list = list.filter((p) => p.listen)
  const q = query.trim()
  if (!q) return list

  if (hasJa(q)) {
    const nq = normJa(q)
    return list.filter((p) => normJa(p.ja).includes(nq) || (p.alt && normJa(p.alt.ja).includes(nq)))
  }

  const nq = normLatin(q)
  if (!nq) return list
  const scored: [Phrase, number][] = []
  for (const p of list) {
    const de = normLatin(p.de)
    const ro = normLatin(p.romaji).replace(/\s/g, '')
    const nqCompact = nq.replace(/\s/g, '')
    const cat = normLatin(CATEGORY_LABELS[p.cat])
    const sit = normLatin(p.situation)
    const alt = p.alt ? normLatin(p.alt.de) + ' ' + normLatin(p.alt.romaji) : ''
    let score = 0
    if (de.startsWith(nq)) score += 6
    else if (de.includes(nq)) score += 4
    if (ro.startsWith(nqCompact)) score += 6
    else if (ro.includes(nqCompact)) score += 4
    if (cat.includes(nq)) score += 3
    if (alt.includes(nq)) score += 2
    if (sit.includes(nq)) score += 1
    if (score > 0) scored.push([p, score])
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([p]) => p)
}
