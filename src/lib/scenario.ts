import type { Line, Scenario, ScenarioNode, ScenarioOption } from '../data/types'

/** Mustergespräch: immer die beste Option */
export function bestPath(s: Scenario): (Line & { who: 'staff' | 'you' })[] {
  const out: (Line & { who: 'staff' | 'you' })[] = []
  let id: string | null | undefined = s.start
  let guard = 0
  while (id && guard++ < 60) {
    const n: ScenarioNode | undefined = s.nodes[id]
    if (!n) break
    if (n.who === 'staff') {
      out.push({ who: 'staff', ja: n.ja, romaji: n.romaji, de: n.de })
      id = n.next
    } else {
      const best: ScenarioOption = n.options.find((o) => o.q === 'best') ?? n.options[0]
      out.push({ who: 'you', ja: best.ja, romaji: best.romaji, de: best.de })
      id = best.next
    }
  }
  return out
}
