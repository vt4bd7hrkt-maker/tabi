/*
 * Audio-System
 * ------------
 * 1. Gibt es für eine Zeile eine echte Aufnahme (`recording`), wird sie abgespielt.
 *    (Aktuell enthält TABi noch keine Aufnahmen – die Struktur ist vorbereitet.)
 * 2. Sonst: Web Speech API (synthetische Stimme) – NUR mit einer japanischen Stimme.
 *    Es wird nie stillschweigend eine deutsche oder englische Stimme verwendet.
 *
 * Hinweis: Ob die Sprachausgabe offline funktioniert, hängt vom Gerät ab.
 * Auf iOS ist das nicht garantiert.
 */

export type SpeakResult = 'ok' | 'no-voice' | 'unsupported' | 'cancelled' | 'error'

export interface Playable {
  ja: string
  recording?: string
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

function isJapanese(v: SpeechSynthesisVoice): boolean {
  return v.lang.replace('_', '-').toLowerCase().startsWith('ja')
}

export function japaneseVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return []
  return window.speechSynthesis.getVoices().filter(isJapanese)
}

/** Stimmen laden asynchron (Chrome, Safari). Wartet bis zu `timeout` ms. */
export function loadVoices(timeout = 2500): Promise<SpeechSynthesisVoice[]> {
  if (!speechSupported()) return Promise.resolve([])
  return new Promise((resolve) => {
    const synth = window.speechSynthesis
    const done = () => {
      synth.removeEventListener?.('voiceschanged', onChange)
      resolve(synth.getVoices().filter(isJapanese))
    }
    const onChange = () => {
      if (synth.getVoices().length) done()
    }
    if (synth.getVoices().length) return done()
    synth.addEventListener?.('voiceschanged', onChange)
    window.setTimeout(done, timeout)
  })
}

export function pickVoice(voiceURI: string | null): SpeechSynthesisVoice | null {
  const voices = japaneseVoices()
  if (!voices.length) return null
  return voices.find((v) => v.voiceURI === voiceURI) ?? voices.find((v) => v.localService) ?? voices[0]
}

/** Text für die Sprachausgabe säubern (Anführungszeichen, Auslassungspunkte). */
export function ttsText(ja: string): string {
  return ja.replace(/[「」『』“”]/g, '').replace(/…/g, '、')
}

let currentAudio: HTMLAudioElement | null = null
let generation = 0

export function stopSpeaking(): void {
  generation++
  if (speechSupported()) window.speechSynthesis.cancel()
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
}

function playRecording(src: string, rate: number): Promise<SpeakResult> {
  return new Promise((resolve) => {
    const a = new Audio(src)
    a.playbackRate = rate
    currentAudio = a
    a.onended = () => resolve('ok')
    a.onerror = () => resolve('error')
    a.play().catch(() => resolve('error'))
  })
}

export async function speak(item: Playable, opts: { rate: number; voiceURI: string | null }): Promise<SpeakResult> {
  stopSpeaking()
  const gen = generation
  if (item.recording) return playRecording(item.recording, opts.rate)
  if (!speechSupported()) return 'unsupported'
  let voice = pickVoice(opts.voiceURI)
  if (!voice) {
    await loadVoices(1500)
    voice = pickVoice(opts.voiceURI)
  }
  if (!voice) return 'no-voice'
  if (gen !== generation) return 'cancelled'
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(ttsText(item.ja))
    u.voice = voice
    u.lang = voice.lang
    u.rate = opts.rate
    u.pitch = 1
    let settled = false
    const finish = (r: SpeakResult) => {
      if (settled) return
      settled = true
      resolve(gen !== generation && r === 'ok' ? 'cancelled' : r)
    }
    u.onend = () => finish('ok')
    u.onerror = (e) => finish(e.error === 'canceled' || e.error === 'interrupted' ? 'cancelled' : 'error')
    window.speechSynthesis.speak(u)
    // Safari pausiert manchmal stumm – Sicherheitsnetz
    window.setTimeout(() => finish('ok'), Math.max(4000, item.ja.length * 600))
  })
}

/** Mehrere Zeilen nacheinander, abbrechbar über stopSpeaking(). */
export async function speakSequence(
  items: Playable[],
  opts: { rate: number; voiceURI: string | null; gapMs?: number; onLine?: (i: number) => void },
): Promise<SpeakResult> {
  stopSpeaking()
  const gen = generation
  for (let i = 0; i < items.length; i++) {
    if (gen !== generation) return 'cancelled'
    opts.onLine?.(i)
    const r = await speakInSequence(items[i], opts, gen)
    if (r !== 'ok') return r
    await new Promise((res) => window.setTimeout(res, opts.gapMs ?? 500))
  }
  return gen === generation ? 'ok' : 'cancelled'
}

async function speakInSequence(item: Playable, opts: { rate: number; voiceURI: string | null }, gen: number): Promise<SpeakResult> {
  if (gen !== generation) return 'cancelled'
  if (item.recording) return playRecording(item.recording, opts.rate)
  if (!speechSupported()) return 'unsupported'
  const voice = pickVoice(opts.voiceURI)
  if (!voice) return 'no-voice'
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(ttsText(item.ja))
    u.voice = voice
    u.lang = voice.lang
    u.rate = opts.rate
    let settled = false
    const finish = (r: SpeakResult) => {
      if (!settled) {
        settled = true
        resolve(gen !== generation ? 'cancelled' : r)
      }
    }
    u.onend = () => finish('ok')
    u.onerror = (e) => finish(e.error === 'canceled' || e.error === 'interrupted' ? 'cancelled' : 'error')
    window.speechSynthesis.speak(u)
    window.setTimeout(() => finish('ok'), Math.max(4000, item.ja.length * 600))
  })
}
