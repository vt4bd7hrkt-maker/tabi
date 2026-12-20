// Sammelt alle japanischen Zeilen, die die App vorlesen kann (für scripts/audio/make_audio.py).
// Ausgabe: JSON [{ text, romaji, kana }] auf stdout.
import { toHiragana } from 'wanakana'
import { PHRASES } from '../../src/data/phrases'
import { LESSONS } from '../../src/data/lessons'
import { SCENARIOS } from '../../src/data/scenarios'
import * as G from '../../src/data/guides'
import { ttsText } from '../../src/lib/speech'

const JA = /[\u3040-\u30ff\u4e00-\u9fff]/
const out = new Map<string, { text: string; romaji: string; kana: string }>()

function add(ja: string, romaji: string) {
  const text = ttsText(ja)
  if (out.has(text)) return
  const plain = romaji
    .toLowerCase()
    .replace(/tū/g, 'twuu') // タトゥー
    .replace(/tī/g, 'thii') // ティー
    .replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'ou')
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z' ,.?!-]/g, '')
  // Wort für Wort, damit „supūn o“ nicht zu „su-pu-no“ wird
  const kana = plain
    .split(/[ -]+/)
    .filter(Boolean)
    .map((w) => toHiragana(w))
    .join('')
  out.set(text, { text, romaji, kana })
}

function walk(x: unknown) {
  if (Array.isArray(x)) {
    if (x.length === 4 && typeof x[1] === 'string' && typeof x[2] === 'string' && JA.test(x[1])) add(x[1], x[2])
    x.forEach(walk)
  } else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>
    if (typeof o.ja === 'string' && typeof o.romaji === 'string' && JA.test(o.ja)) add(o.ja, o.romaji)
    Object.values(o).forEach(walk)
  }
}
walk(PHRASES)
walk(LESSONS)
walk(SCENARIOS)
walk(G)
add('ありがとうございます。', 'Arigatō gozaimasu.')
console.log(JSON.stringify([...out.values()], null, 0))
