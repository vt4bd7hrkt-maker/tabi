import type { DialogueLine, Line, Phrase } from '../data/types'
import { getPhrase } from '../data/phrases'

export function resolveLine(l: DialogueLine): Line & { speaker: 'A' | 'B'; id?: string } {
  if (l.length === 2) {
    const p: Phrase = getPhrase(l[1])
    return { speaker: l[0], ja: p.ja, romaji: p.romaji, de: p.de, id: p.id }
  }
  return { speaker: l[0], ja: l[1], romaji: l[2], de: l[3] }
}
