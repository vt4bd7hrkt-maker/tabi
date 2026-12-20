import type { Category, Line, Phrase } from '../data/types'
import { PHRASES, getPhrase } from '../data/phrases'
import { KANA_MAP } from '../data/kana'

export type QuestionKind = 'listen-meaning' | 'listen-response' | 'choose-japanese' | 'kana'

export interface Choice {
  label: string
  sub?: string
  correct: boolean
}

export interface Question {
  id: string
  kind: QuestionKind
  /** Phrase, auf die sich die Frage bezieht (für SRS/Statistik) */
  phraseId?: string
  cat?: Category
  prompt: string
  /** Was abgespielt wird */
  audio?: Line
  /** Angezeigter Text (z. B. Kana-Zeichen oder Deutsch) */
  display?: string
  choices: Choice[]
  explain?: string
}

export function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function uniqueBy<T>(arr: T[], key: (t: T) => string): T[] {
  const seen = new Set<string>()
  return arr.filter((x) => {
    const k = key(x)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/** Ablenker: zuerst aus dem gegebenen Pool, dann aus derselben Kategorie, dann beliebig */
function distractors(target: Phrase, pool: Phrase[], n: number, key: (p: Phrase) => string): Phrase[] {
  const tk = key(target)
  const ordered = [
    ...shuffle(pool),
    ...shuffle(PHRASES.filter((p) => p.cat === target.cat)),
    ...shuffle(PHRASES.filter((p) => p.cat !== 'basics' || target.cat === 'basics')),
  ]
  return uniqueBy(
    ordered.filter((p) => p.id !== target.id && key(p) !== tk),
    key,
  ).slice(0, n)
}

export function listenMeaning(target: Phrase, pool: Phrase[] = []): Question {
  const ds = distractors(target, pool, 3, (p) => p.de)
  return {
    id: `lm-${target.id}`,
    kind: 'listen-meaning',
    phraseId: target.id,
    cat: target.cat,
    prompt: 'Hören Sie zu. Was bedeutet das?',
    audio: target,
    choices: shuffle([{ label: target.de, correct: true }, ...ds.map((d) => ({ label: d.de, correct: false }))]),
    explain: `${target.ja} – ${target.romaji}`,
  }
}

export function chooseJapanese(target: Phrase, pool: Phrase[] = []): Question {
  const ds = distractors(target, pool, 3, (p) => p.ja)
  return {
    id: `cj-${target.id}`,
    kind: 'choose-japanese',
    phraseId: target.id,
    cat: target.cat,
    prompt: target.listen ? `Was hören Sie, wenn jemand meint: „${target.de}“?` : `Was sagen Sie? ${target.situation}`,
    display: target.de,
    choices: shuffle([
      { label: target.ja, sub: target.romaji, correct: true },
      ...ds.map((d) => ({ label: d.ja, sub: d.romaji, correct: false })),
    ]),
    explain: target.note,
  }
}

/** Personal spricht – passende Antwort wählen. Nur für Phrasen mit `response`. */
export function listenResponse(target: Phrase, pool: Phrase[] = []): Question | null {
  if (!target.response) return null
  const resp = target.response
  const others = uniqueBy(
    [...shuffle(pool), ...shuffle(PHRASES)]
      .filter((p) => p.id !== target.id && p.response && p.response.ja !== resp.ja && p.cat !== 'basics')
      .map((p) => p.response as Line),
    (l) => l.ja,
  ).slice(0, 2)
  return {
    id: `lr-${target.id}`,
    kind: 'listen-response',
    phraseId: target.id,
    cat: target.cat,
    prompt: 'Hören Sie zu. Welche Antwort passt?',
    audio: target,
    choices: shuffle([
      { label: resp.ja, sub: resp.romaji, correct: true },
      ...others.map((o) => ({ label: o.ja, sub: o.romaji, correct: false })),
    ]),
    explain: `${target.ja} = ${target.de}  →  ${resp.ja} = ${resp.de}`,
  }
}

export function kanaQuestion(char: string, pool: string[]): Question {
  const romaji = KANA_MAP[char]
  const all = Object.entries(KANA_MAP)
  const poolR = uniqueBy(
    [...shuffle(pool.map((c) => [c, KANA_MAP[c]] as [string, string])), ...shuffle(all)].filter(([, r]) => r && r !== romaji),
    ([, r]) => r,
  ).slice(0, 3)
  return {
    id: `k-${char}`,
    kind: 'kana',
    prompt: 'Wie liest man dieses Zeichen?',
    display: char,
    audio: { ja: char, romaji, de: '' },
    choices: shuffle([{ label: romaji, correct: true }, ...poolR.map(([, r]) => ({ label: r, correct: false }))]),
  }
}

/** Hörübung einer Lektion: bevorzugt Hör-Sätze, sonst Bedeutung */
export function lessonListening(ids: string[], count = 4): Question[] {
  const ps = ids.map(getPhrase)
  const qs: Question[] = []
  for (const p of shuffle(ps)) {
    const lr = p.listen && p.cat !== 'basics' ? listenResponse(p, ps) : null
    qs.push(lr ?? listenMeaning(p, ps))
    if (qs.length >= count) break
  }
  return qs
}

export function lessonReview(ids: string[], count = 5): Question[] {
  const ps = ids.map(getPhrase)
  return shuffle(ps)
    .slice(0, count)
    .map((p) => chooseJapanese(p, ps))
}

/** Hörtraining in drei Stufen */
export function listeningSet(level: 1 | 2 | 3, ids: string[], count = 8): Question[] {
  const ps = (ids.length >= 4 ? ids.map(getPhrase) : PHRASES).filter((p) => p.cat !== 'basics' || level === 1)
  const out: Question[] = []
  for (const p of shuffle(ps)) {
    if (level === 1) out.push(listenMeaning(p, ps))
    else if (level === 2) {
      const q = p.response ? listenResponse(p, ps) : null
      if (q) out.push(q)
    } else {
      // Stufe 3: nur Personal-Sätze (Keigo), passende Antwort wählen
      if (p.listen) {
        const q = listenResponse(p, ps) ?? listenMeaning(p, ps)
        out.push(q)
      }
    }
    if (out.length >= count) break
  }
  return out
}

/** Abschlusstest: 20 Fragen gemischt über alle Kategorien */
export function finalTest(count = 20): Question[] {
  const cats: Category[] = ['greetings', 'konbini', 'shopping', 'restaurant', 'izakaya', 'cafe', 'transport', 'directions', 'hotel', 'onsen', 'family', 'emergency', 'conversation']
  const out: Question[] = []
  const used = new Set<string>()
  let round = 0
  while (out.length < count && round < 5) {
    for (const c of shuffle(cats)) {
      const candidates = shuffle(PHRASES.filter((p) => p.cat === c && !used.has(p.id)))
      const p = candidates[0]
      if (!p) continue
      used.add(p.id)
      const kindRoll = (out.length + round) % 3
      let q: Question | null = null
      if (kindRoll === 0) q = p.response ? listenResponse(p) : null
      if (!q && kindRoll === 1) q = listenMeaning(p)
      if (!q) q = chooseJapanese(p)
      out.push(q)
      if (out.length >= count) break
    }
    round++
  }
  return out
}
