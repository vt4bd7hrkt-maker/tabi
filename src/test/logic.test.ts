import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { dueQueue, grade, INTERVALS, isWeak, newCard, confidence } from '../lib/srs'
import { courseDay, initialState, nextLessonDay, sanitizeState } from '../lib/state'
import { normLatin, searchPhrases } from '../lib/search'
import { PHRASES } from '../data/phrases'
import { chooseJapanese, finalTest, lessonListening, lessonReview, listenMeaning, listenResponse, listeningSet } from '../lib/exercises'
import { LESSONS } from '../data/lessons'
import { loadState, saveState } from '../lib/persistence'
import { normalizeJa, similarity } from '../lib/recognition'
import { ttsText } from '../lib/speech'

describe('Wiederholungssystem', () => {
  const T = 1000
  it('„Wusste ich“ steigt eine Box und plant nach Intervall', () => {
    let c = newCard(T)
    c = grade(c, 'knew', T)
    expect(c.box).toBe(1)
    expect(c.due).toBe(T + INTERVALS[1])
    c = grade(c, 'knew', T + 1)
    expect(c.box).toBe(2)
    expect(c.due).toBe(T + 1 + INTERVALS[2])
  })
  it('„Nicht gewusst“ setzt auf Box 0 und heute fällig', () => {
    let c = { ...newCard(T), box: 4 }
    c = grade(c, 'didnt', T)
    expect(c.box).toBe(0)
    expect(c.due).toBe(T)
    expect(c.wrong).toBe(1)
  })
  it('„Unsicher“ bleibt (mind. Box 1), morgen fällig', () => {
    let c = { ...newCard(T), box: 3 }
    c = grade(c, 'unsure', T)
    expect(c.box).toBe(3)
    expect(c.due).toBe(T + 1)
    c = grade(newCard(T), 'unsure', T)
    expect(c.box).toBe(1)
  })
  it('Box bleibt beim Maximum', () => {
    let c = newCard(T)
    for (let i = 0; i < 20; i++) c = grade(c, 'knew', T)
    expect(c.box).toBe(INTERVALS.length - 1)
  })
  it('fällige Karten: schwierige zuerst, nicht fällige nicht', () => {
    const cards = {
      a: { ...newCard(T), box: 3, due: T },
      b: { ...newCard(T), box: 0, due: T, wrong: 2 },
      c: { ...newCard(T), box: 1, due: T + 5 },
      d: { ...newCard(T), box: 0, due: T - 1 },
    }
    expect(dueQueue(cards, T)).toEqual(['b', 'd', 'a'])
  })
  it('Schwäche und Sicherheit sind plausibel', () => {
    const weak = { ...newCard(T), box: 0, wrong: 3, correct: 1, seen: 4 }
    const strong = { ...newCard(T), box: 5, correct: 6, seen: 6 }
    expect(isWeak(weak)).toBe(true)
    expect(isWeak(strong)).toBe(false)
    expect(confidence(strong)).toBeGreaterThan(confidence(weak))
  })
})

describe('Zustand', () => {
  it('Kurstag aus Startdatum', () => {
    expect(courseDay('2026-01-01', new Date(2026, 0, 1))).toBe(1)
    expect(courseDay('2026-01-01', new Date(2026, 0, 10))).toBe(10)
    expect(courseDay('2026-01-01', new Date(2026, 1, 11))).toBe(42)
    expect(courseDay(null)).toBe(1)
  })
  it('nächste Lektion', () => {
    expect(nextLessonDay({})).toBe(1)
    expect(nextLessonDay({ 1: 'x', 2: 'x', 4: 'x' })).toBe(3)
    const all = Object.fromEntries(Array.from({ length: 42 }, (_, i) => [i + 1, 'x']))
    expect(nextLessonDay(all)).toBeNull()
  })
  it('Import validiert und ergänzt fehlende Felder', () => {
    const s = sanitizeState({ version: 1, startDate: '2026-03-01', favorites: ['g01', 5], settings: { showJa: false } })
    expect(s.startDate).toBe('2026-03-01')
    expect(s.favorites).toEqual(['g01'])
    expect(s.settings.showJa).toBe(false)
    expect(s.settings.rate).toBe(initialState().settings.rate)
    expect(() => sanitizeState({ version: 99 })).toThrow()
    expect(() => sanitizeState('kaputt')).toThrow()
  })
  it('Persistenz: speichern und wieder laden (IndexedDB)', async () => {
    const s = initialState()
    s.startDate = '2026-05-01'
    s.favorites = ['r14']
    s.completed = { 1: '2026-05-01' }
    await saveState(s)
    const loaded = await loadState()
    expect(loaded.startDate).toBe('2026-05-01')
    expect(loaded.favorites).toEqual(['r14'])
    expect(loaded.completed[1]).toBe('2026-05-01')
  })
})

describe('Suche', () => {
  it('normalisiert Makrons und Doppelvokale', () => {
    expect(normLatin('Arigatō')).toBe(normLatin('arigatou'))
    expect(normLatin('Tōkyō')).toBe('tokyo')
  })
  it('findet Deutsch, Romaji (mit/ohne Makron), Japanisch, Katakana und Kategorien', () => {
    expect(searchPhrases(PHRASES, 'Rechnung')[0].id).toBe('r14')
    expect(searchPhrases(PHRASES, 'arigato').some((p) => p.id === 'g04')).toBe(true)
    expect(searchPhrases(PHRASES, 'arigatou').some((p) => p.id === 'g04')).toBe(true)
    expect(searchPhrases(PHRASES, 'お会計').some((p) => p.id === 'r14')).toBe(true)
    expect(searchPhrases(PHRASES, 'といれ').some((p) => p.id === 'd01')).toBe(true)
    expect(searchPhrases(PHRASES, 'onsen').every((p) => p.cat === 'onsen' || /onsen/i.test(p.romaji + p.situation + p.de + (p.alt?.de ?? '')))).toBe(true)
    expect(searchPhrases(PHRASES, 'Kinderstuhl').some((p) => p.id === 'y01')).toBe(true)
  })
  it('filtert nach Kategorie, Favoriten und Hör-Sätzen', () => {
    expect(searchPhrases(PHRASES, '', { category: 'onsen' }).every((p) => p.cat === 'onsen')).toBe(true)
    expect(searchPhrases(PHRASES, '', { favoritesOnly: true, favorites: ['g01', 'r14'] }).map((p) => p.id).sort()).toEqual(['g01', 'r14'])
    expect(searchPhrases(PHRASES, '', { listenOnly: true }).every((p) => p.listen)).toBe(true)
  })
})

describe('Übungen', () => {
  it('Fragen haben genau eine richtige Antwort und keine doppelten Optionen', () => {
    for (const p of PHRASES) {
      for (const q of [listenMeaning(p), chooseJapanese(p), listenResponse(p)].filter(Boolean)) {
        expect(q!.choices.filter((c) => c.correct).length, `${q!.id}`).toBe(1)
        expect(new Set(q!.choices.map((c) => c.label)).size, `${q!.id}`).toBe(q!.choices.length)
        expect(q!.choices.length).toBeGreaterThanOrEqual(3)
      }
    }
  })
  it('jede Lektion erzeugt Hör- und Wiederholungsfragen', () => {
    for (const l of LESSONS) {
      expect(lessonListening(l.items, 4).length).toBe(4)
      expect(lessonReview(l.items, 5).length).toBe(5)
    }
  })
  it('Hörtraining in drei Stufen und Abschlusstest', () => {
    for (const lv of [1, 2, 3] as const) expect(listeningSet(lv, [], 8).length).toBe(8)
    const ft = finalTest(20)
    expect(ft.length).toBe(20)
    expect(new Set(ft.map((q) => q.phraseId)).size).toBe(20)
  })
  it('Auswahlfragen zeigen Umschrift als Haupttext, Japanisch nur zusätzlich', () => {
    const q = chooseJapanese(PHRASES[30])
    for (const c of q.choices) {
      expect(/[\u3040-\u30ff\u4e00-\u9faf]/.test(c.label)).toBe(false)
      expect(c.ja).toBeTruthy()
    }
  })
})

describe('Audio & Spracherkennung (Hilfsfunktionen)', () => {
  it('TTS-Text wird gesäubert', () => {
    expect(ttsText('「はし」です。')).toBe('はしです。')
  })
  it('Erkennungsvergleich normalisiert Katakana/Satzzeichen', () => {
    expect(normalizeJa('トイレはどこですか？')).toBe('といれはどこですか')
    expect(similarity('トイレはどこですか', 'トイレはどこですか？')).toBe(1)
    expect(similarity('', 'abc')).toBe(0)
  })
})
