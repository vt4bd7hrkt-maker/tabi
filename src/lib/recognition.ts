/*
 * Spracherkennung (optional)
 * Nutzt die Web Speech Recognition API mit lang="ja-JP", wenn der Browser sie anbietet.
 * Wichtig: Die Erkennung ist ungenau und bewertet KEINE Aussprache. In Chrome läuft sie
 * zudem über einen Online-Dienst. Ergebnisse dienen nur als grober Hinweis –
 * die Bewertung trifft immer der Lernende selbst.
 */

interface RecognitionAlternative { transcript: string; confidence: number }
interface RecognitionResultEvent { results: ArrayLike<ArrayLike<RecognitionAlternative> & { isFinal: boolean }> }
interface RecognitionErrorEvent { error: string }
interface Recognition {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: RecognitionResultEvent) => void) | null
  onerror: ((e: RecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition

function ctor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function recognitionSupported(): boolean {
  return typeof window !== 'undefined' && ctor() !== null
}

export type RecognitionOutcome =
  | { ok: true; transcripts: string[] }
  | { ok: false; reason: 'unsupported' | 'not-allowed' | 'no-speech' | 'language' | 'network' | 'aborted' | 'error'; detail?: string }

let active: Recognition | null = null

export function stopRecognition() {
  active?.stop()
}

export function listenJapanese(timeoutMs = 8000): Promise<RecognitionOutcome> {
  const C = ctor()
  if (!C) return Promise.resolve({ ok: false, reason: 'unsupported' })
  return new Promise((resolve) => {
    const r = new C()
    active = r
    r.lang = 'ja-JP'
    r.interimResults = false
    r.maxAlternatives = 3
    r.continuous = false
    let done = false
    const finish = (o: RecognitionOutcome) => {
      if (done) return
      done = true
      active = null
      resolve(o)
    }
    r.onresult = (e) => {
      const list: string[] = []
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        for (let j = 0; j < res.length; j++) list.push(res[j].transcript)
      }
      finish({ ok: true, transcripts: list })
    }
    r.onerror = (e) => {
      const map: Record<string, RecognitionOutcome & { ok: false }> = {
        'not-allowed': { ok: false, reason: 'not-allowed' },
        'service-not-allowed': { ok: false, reason: 'not-allowed' },
        'no-speech': { ok: false, reason: 'no-speech' },
        'language-not-supported': { ok: false, reason: 'language' },
        network: { ok: false, reason: 'network' },
        aborted: { ok: false, reason: 'aborted' },
      }
      finish(map[e.error] ?? { ok: false, reason: 'error', detail: e.error })
    }
    r.onend = () => finish({ ok: false, reason: 'no-speech' })
    try {
      r.start()
    } catch (err) {
      finish({ ok: false, reason: 'error', detail: String(err) })
    }
    window.setTimeout(() => {
      if (!done) r.stop()
    }, timeoutMs)
  })
}

/** Katakana → Hiragana, Satzzeichen und Leerzeichen entfernen */
export function normalizeJa(s: string): string {
  return s
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s、。？！?!,.・「」『』〜~ー…]/g, '')
}

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (!m) return n
  if (!n) return m
  let prev = Array.from({ length: n + 1 }, (_, i) => i)
  for (let i = 1; i <= m; i++) {
    const cur = [i]
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[n]
}

/** Grobe Ähnlichkeit 0–1 zwischen erkanntem Text und Zielsatz (Schriftvarianten bleiben ein Problem). */
export function similarity(transcript: string, target: string): number {
  const a = normalizeJa(transcript)
  const b = normalizeJa(target)
  if (!a || !b) return 0
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length)
}
