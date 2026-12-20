/*
 * Audio-System
 * ------------
 * 1. Gibt es für eine Zeile eine echte Aufnahme (`recording`), wird sie abgespielt.
 *    (Aktuell enthält TABi noch keine Aufnahmen – die Struktur ist vorbereitet.)
 * 2. Sonst: Web Speech API (synthetische Stimme) – NUR mit einer japanischen Stimme.
 *    Es wird nie stillschweigend eine deutsche oder englische Stimme verwendet.
 *
 * Robustheit (vor allem iOS Safari): Nach einem Wechsel des Audio-Ausgangs
 * (z. B. Bluetooth aus) bleibt die Sprachausgabe manchmal „hängen“ – sie meldet
 * sich als beschäftigt oder pausiert und gibt nichts mehr aus. Deshalb:
 *  - vor jeder Ausgabe: abbrechen, ggf. fortsetzen, Stimmen frisch holen
 *  - Wächter: Beginnt die Ausgabe nicht innerhalb kurzer Zeit, wird die
 *    Engine zurückgesetzt und einmal neu versucht (ohne gespeichertes
 *    Stimmen-Objekt, nur mit Sprache ja-JP)
 *  - bei Gerätewechsel und beim Zurückkehren in die App wird zurückgesetzt
 */

export type SpeakResult = 'ok' | 'no-voice' | 'unsupported' | 'cancelled' | 'error' | 'stuck'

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

/** Sprachausgabe hart zurücksetzen – hilft, wenn sie nach einem Ausgangswechsel hängt. */
export function resetSpeech(): void {
  if (!speechSupported()) return
  const synth = window.speechSynthesis
  try {
    synth.cancel()
    // iOS: eine pausierte Engine nimmt neue Ausgaben an, spielt sie aber nicht ab
    synth.resume()
  } catch {
    /* ignorieren */
  }
}

export function stopSpeaking(): void {
  generation++
  resetSpeech()
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
}

let watchersInstalled = false
/** Bei Wechsel des Audiogeräts oder Rückkehr in die App die Engine zurücksetzen. */
export function installSpeechWatchers(): void {
  if (watchersInstalled || typeof window === 'undefined') return
  watchersInstalled = true
  const reset = () => {
    if (!speechSupported()) return
    const synth = window.speechSynthesis
    if (synth.speaking || synth.pending || synth.paused) stopSpeaking()
    else resetSpeech()
  }
  navigator.mediaDevices?.addEventListener?.('devicechange', reset)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') reset()
  })
  window.addEventListener('pageshow', reset)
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

/** Wie lange auf den Start der Ausgabe gewartet wird, bevor neu versucht wird. */
const START_TIMEOUT = 1600

/**
 * Eine Zeile sprechen. Liefert 'stuck', wenn die Engine nicht startet –
 * der Aufrufer versucht es dann einmal mit frischem Zustand erneut.
 */
function utter(text: string, voice: SpeechSynthesisVoice | null, rate: number, gen: number): Promise<SpeakResult> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis
    const u = new SpeechSynthesisUtterance(text)
    if (voice) u.voice = voice
    u.lang = voice?.lang ?? 'ja-JP'
    u.rate = rate
    u.pitch = 1
    let started = false
    let settled = false
    const finish = (r: SpeakResult) => {
      if (settled) return
      settled = true
      window.clearTimeout(startTimer)
      window.clearTimeout(endTimer)
      resolve(gen !== generation && r === 'ok' ? 'cancelled' : r)
    }
    u.onstart = () => {
      started = true
    }
    u.onend = () => finish('ok')
    u.onerror = (e) => finish(e.error === 'canceled' || e.error === 'interrupted' ? 'cancelled' : 'error')
    synth.speak(u)
    if (synth.paused) synth.resume()
    // Startet die Ausgabe nicht, hängt die Engine (typisch nach Bluetooth-Wechsel auf iOS)
    const startTimer = window.setTimeout(() => {
      if (!started && !synth.speaking) finish('stuck')
    }, START_TIMEOUT)
    // Sicherheitsnetz, falls Safari kein onend meldet
    const endTimer = window.setTimeout(() => finish('ok'), START_TIMEOUT + Math.max(4000, text.length * 600))
  })
}

async function speakOne(item: Playable, opts: { rate: number; voiceURI: string | null }, gen: number): Promise<SpeakResult> {
  if (item.recording) return playRecording(item.recording, opts.rate)
  if (!speechSupported()) return 'unsupported'
  let voice = pickVoice(opts.voiceURI)
  if (!voice) {
    await loadVoices(1500)
    voice = pickVoice(opts.voiceURI)
  }
  if (!voice) return 'no-voice'
  if (gen !== generation) return 'cancelled'
  const text = ttsText(item.ja)
  const first = await utter(text, voice, opts.rate, gen)
  if (first !== 'stuck' && first !== 'error') return first
  if (gen !== generation) return 'cancelled'
  // Zweiter Versuch mit frisch zurückgesetzter Engine und frisch geholter Stimme
  resetSpeech()
  await new Promise((r) => window.setTimeout(r, 250))
  if (gen !== generation) return 'cancelled'
  const fresh = japaneseVoices().find((v) => v.voiceURI === voice.voiceURI) ?? pickVoice(opts.voiceURI)
  const second = await utter(text, fresh, opts.rate, gen)
  return second
}

export async function speak(item: Playable, opts: { rate: number; voiceURI: string | null }): Promise<SpeakResult> {
  stopSpeaking()
  const gen = generation
  return speakOne(item, opts, gen)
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
    const r = await speakOne(items[i], opts, gen)
    if (r !== 'ok') return r
    await new Promise((res) => window.setTimeout(res, opts.gapMs ?? 500))
  }
  return gen === generation ? 'ok' : 'cancelled'
}
