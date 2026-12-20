import { describe, expect, it } from 'vitest'
import { PHRASES, PHRASE_MAP, CATEGORY_LABELS, QUICK_ACCESS } from '../data/phrases'
import { LESSONS } from '../data/lessons'
import { SCENARIOS } from '../data/scenarios'
import { CULTURE, PATTERNS, PRONUNCIATION } from '../data/guides'
import type { Line } from '../data/types'
import { bestPath } from '../lib/scenario'

/** Romaji: Hepburn mit Makron – nur erlaubte Zeichen */
const ROMAJI_RE = /^[A-Za-zāīūēōĀĪŪĒŌ' ,.?!\-…“”]+$/
const JA_RE = /[\u3040-\u30ff\u4e00-\u9faf]/

function endPunct(s: string): string {
  const t = s.trim()
  const last = t[t.length - 1]
  if ('？?'.includes(last)) return '?'
  if ('！!'.includes(last)) return '!'
  if ('。.'.includes(last)) return '.'
  if ('…'.includes(last)) return '…'
  return ''
}

function checkLine(l: Line, where: string) {
  expect(l.ja.trim(), `${where}: ja`).not.toBe('')
  expect(l.romaji.trim(), `${where}: romaji`).not.toBe('')
  expect(l.de.trim(), `${where}: de`).not.toBe('')
  expect(JA_RE.test(l.ja), `${where}: ja has Japanese`).toBe(true)
  expect(ROMAJI_RE.test(l.romaji), `${where}: romaji charset "${l.romaji}"`).toBe(true)
  // Satzzeichen von Japanisch und Romaji stimmen überein (Frage bleibt Frage)
  expect(endPunct(l.romaji), `${where}: punctuation ${l.ja} / ${l.romaji}`).toBe(endPunct(l.ja))
  // Keine halbbreiten Fragezeichen im japanischen Text
  expect(l.ja.includes('?'), `${where}: ASCII ? in ja`).toBe(false)
  // Lange Vokale konsequent mit Makron, nicht als "ou"/"uu"
  expect(/ou|uu/.test(l.romaji.toLowerCase()), `${where}: long vowel spelled without macron: ${l.romaji}`).toBe(false)
  // Partikel は/を am Wortende: Romaji nutzt wa/o (Heuristik: "ha " / "wo " darf nicht vorkommen)
  expect(/\b(wo)\b/i.test(l.romaji), `${where}: particle を must be "o"`).toBe(false)
}

describe('Phrasenbuch', () => {
  it('hat eindeutige IDs', () => {
    expect(new Set(PHRASES.map((p) => p.id)).size).toBe(PHRASES.length)
  })

  it('hat ca. 150–230 Reisephrasen (ohne Zahlen-Grundwortschatz)', () => {
    const n = PHRASES.filter((p) => p.cat !== 'basics').length
    expect(n).toBeGreaterThanOrEqual(150)
    expect(n).toBeLessThanOrEqual(230)
  })

  it('deckt alle 13 Kategorien ab', () => {
    for (const c of Object.keys(CATEGORY_LABELS)) {
      expect(PHRASES.some((p) => p.cat === c), c).toBe(true)
    }
  })

  it('jede Phrase hat alle Pflichtfelder und konsistente Romaji', () => {
    for (const p of PHRASES) {
      checkLine(p, p.id)
      expect(p.situation.length, p.id).toBeGreaterThan(3)
      expect(p.note.length, p.id).toBeGreaterThan(3)
      expect(['casual', 'neutral', 'polite', 'honorific']).toContain(p.pol)
      expect(['reference', 'common', 'review']).toContain(p.ver)
      expect(p.source, p.id).toBeTruthy()
      if (p.alt) checkLine(p.alt, `${p.id}.alt`)
      if (p.response) checkLine(p.response, `${p.id}.response`)
    }
  })

  it('nichts ist fälschlich als extern verifiziert markiert', () => {
    // "reference" darf nur mit konkreter Quellenangabe verwendet werden
    for (const p of PHRASES.filter((x) => x.ver === 'reference')) {
      expect(p.source && /https?:\/\//.test(p.source), p.id).toBe(true)
    }
  })

  it('keine doppelten japanischen Ausdrücke', () => {
    const seen = new Map<string, string>()
    for (const p of PHRASES) {
      const k = p.ja.replace(/[。？！]/g, '')
      expect(seen.has(k), `${p.id} duplicates ${seen.get(k)}`).toBe(false)
      seen.set(k, p.id)
    }
  })

  it('Höflichkeitsformen: höfliche Sätze enden nicht in der Plain-Form', () => {
    for (const p of PHRASES.filter((x) => x.pol === 'polite' && x.cat !== 'basics')) {
      const core = p.ja.replace(/[。？！…]/g, '')
      const politeEnd = /(です|ます|ません|ました|ください|でした|ませんか|ですか|ますか|ましたか|お願いします|ありますか|いますか|ですね|か|で|ね)$/.test(core)
      expect(politeEnd, `${p.id}: ${p.ja}`).toBe(true)
    }
  })

  it('Schnellzugriff verweist auf existierende Phrasen', () => {
    for (const id of QUICK_ACCESS) expect(PHRASE_MAP[id], id).toBeTruthy()
  })
})

describe('42-Tage-Lehrplan', () => {
  it('hat genau 42 Lektionen, Tag 1–42, sechs Wochen', () => {
    expect(LESSONS.map((l) => l.day)).toEqual(Array.from({ length: 42 }, (_, i) => i + 1))
    for (const l of LESSONS) expect(l.week).toBe(Math.ceil(l.day / 7))
  })

  it('jede Lektion hat Ziele, 5–10 Ausdrücke, Erklärungen und einen Mini-Dialog', () => {
    for (const l of LESSONS) {
      expect(l.objectives.length, `Tag ${l.day}`).toBeGreaterThanOrEqual(2)
      expect(l.items.length, `Tag ${l.day}`).toBeGreaterThanOrEqual(5)
      expect(l.items.length, `Tag ${l.day}`).toBeLessThanOrEqual(10)
      expect(l.notes.length, `Tag ${l.day}`).toBeGreaterThanOrEqual(1)
      expect(l.dialogue.length, `Tag ${l.day}`).toBeGreaterThanOrEqual(3)
      expect(l.minutes).toBeGreaterThanOrEqual(15)
      expect(l.minutes).toBeLessThanOrEqual(20)
      for (const id of l.items) expect(PHRASE_MAP[id], `Tag ${l.day}: ${id}`).toBeTruthy()
      expect(new Set(l.items).size, `Tag ${l.day} duplicates`).toBe(l.items.length)
    }
  })

  it('Dialogzeilen sind gültig (Phrasen-Referenz oder vollständige Zeile)', () => {
    for (const l of LESSONS) {
      l.dialogue.forEach((d, i) => {
        if (d.length === 2) expect(PHRASE_MAP[d[1]], `Tag ${l.day} Zeile ${i}`).toBeTruthy()
        else checkLine({ ja: d[1], romaji: d[2], de: d[3] }, `Tag ${l.day} Zeile ${i}`)
      })
    }
  })

  it('Verweise auf Simulationen, Kultur und Muster existieren', () => {
    const sc = new Set(SCENARIOS.map((s) => s.id))
    const cu = new Set(CULTURE.map((c) => c.id))
    const pa = new Set(PATTERNS.map((p) => p.id))
    for (const l of LESSONS) {
      l.scenarios?.forEach((s) => expect(sc.has(s), `${l.day}:${s}`).toBe(true))
      l.culture?.forEach((s) => expect(cu.has(s), `${l.day}:${s}`).toBe(true))
      l.patterns?.forEach((s) => expect(pa.has(s), `${l.day}:${s}`).toBe(true))
    }
  })

  it('kein Schrift-Lernen: erklärende Texte ohne japanische Schriftzeichen', () => {
    // Ausnahme: die zwei Onsen-Zeichen 男/女, die man am Eingang erkennen sollte
    const allowed = /男|女/g
    const texts: [string, string][] = []
    for (const l of LESSONS) {
      texts.push([`Tag ${l.day} Titel`, l.title + ' ' + l.subtitle], [`Tag ${l.day} Ziele`, l.objectives.join(' ')])
      for (const n of l.notes) texts.push([`Tag ${l.day} Notiz`, n.title + ' ' + n.body])
      expect(l.notes.length, `Tag ${l.day}: höchstens 3 Notizen`).toBeLessThanOrEqual(3)
      expect(JSON.stringify(l).toLowerCase(), `Tag ${l.day}`).not.toMatch(/hiragana|katakana/)
    }
    for (const p of PHRASES) texts.push([p.id, p.situation + ' ' + p.note + ' ' + (p.alt?.note ?? '')])
    for (const c of CULTURE) texts.push([c.id, c.body.join(' ')])
    for (const p of PATTERNS) texts.push([p.id, p.pattern + p.meaning + p.explanation + p.structure])
    for (const t of PRONUNCIATION) texts.push([t.id, t.title + t.body])
    for (const s of SCENARIOS) {
      texts.push([s.id, s.title + s.setting + s.context.join(' ')])
      for (const n of Object.values(s.nodes)) if (n.who === 'you') texts.push([s.id, n.prompt + n.options.map((o) => o.fb).join(' ')])
    }
    for (const [where, t] of texts) expect(JA_RE.test(t.replace(allowed, '')), `${where}: ${t}`).toBe(false)
  })
  it('jede Reisephrase kommt in mindestens einer Lektion vor oder ist im Phrasenbuch nachschlagbar', () => {
    const inLessons = new Set(LESSONS.flatMap((l) => l.items))
    const coverage = PHRASES.filter((p) => inLessons.has(p.id)).length / PHRASES.length
    expect(coverage).toBeGreaterThan(0.85)
  })
})

describe('Dialog-Simulationen', () => {
  it('mindestens 15 vollständige Dialoge', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(15)
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length)
  })

  for (const s of SCENARIOS) {
    it(`"${s.title}" ist ein gültiger Graph mit erreichbarem Ende`, () => {
      expect(s.nodes[s.start]).toBeTruthy()
      for (const [id, n] of Object.entries(s.nodes)) {
        if (n.who === 'staff') {
          checkLine(n, `${s.id}.${id}`)
          if (n.next !== null) expect(s.nodes[n.next], `${s.id}.${id} → ${n.next}`).toBeTruthy()
        } else {
          expect(n.options.length, `${s.id}.${id}`).toBeGreaterThanOrEqual(1)
          expect(n.options.some((o) => o.q === 'best'), `${s.id}.${id} has best`).toBe(true)
          for (const o of n.options) {
            checkLine(o, `${s.id}.${id} option`)
            expect(o.fb.length).toBeGreaterThan(3)
            if (o.next) expect(s.nodes[o.next], `${s.id}.${id} → ${o.next}`).toBeTruthy()
            if (o.q !== 'wrong') expect(o.next !== undefined, `${s.id}.${id}: non-wrong option must advance`).toBe(true)
          }
        }
      }
      const path = bestPath(s)
      expect(path.length).toBeGreaterThanOrEqual(5)
      expect(path.some((l) => l.who === 'staff')).toBe(true)
      expect(path.filter((l) => l.who === 'you').length).toBeGreaterThanOrEqual(2)
    })
  }

  it('mindestens die Hälfte der Dialoge enthält eine echte Fehloption', () => {
    const withWrong = SCENARIOS.filter((s) => Object.values(s.nodes).some((n) => n.who === 'you' && n.options.some((o) => o.q === 'wrong')))
    expect(withWrong.length).toBeGreaterThanOrEqual(SCENARIOS.length / 2)
  })
})

describe('Leitfäden', () => {
  it('Muster-Beispiele existieren', () => {
    for (const p of PATTERNS) for (const id of p.examples) expect(PHRASE_MAP[id], `${p.id}:${id}`).toBeTruthy()
  })
  it('Aussprache-Beispiele sind vollständig', () => {
    for (const t of PRONUNCIATION) for (const e of t.examples) expect(e.ja && e.romaji && e.de).toBeTruthy()
  })
})
