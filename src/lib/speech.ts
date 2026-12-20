/*
 * Audio-System
 * ------------
 * 1. Für jede Zeile der App gibt es eine eigene Aufnahme (public/audio, erzeugt
 *    mit scripts/audio). Sie wird über ein <audio>-Element abgespielt. Das ist
 *    auf dem iPhone zuverlässig: Es braucht keine installierte japanische
 *    Stimme, folgt dem Wechsel zwischen Bluetooth und Lautsprecher und spielt
 *    auch offline.
 * 2. Nur für Zeilen ohne Aufnahme: Web Speech API mit einer japanischen
 *    Stimme des Geräts (nie eine deutsche oder englische Stimme).
 */
import AUDIO from '../data/audio.json'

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
let cancelRecording: (() => void) | null = null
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
  if (speechSupported()) {
    const synth = window.speechSynthesis
    if (synth.speaking || synth.pending || synth.paused) resetSpeech()
  }
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
  cancelRecording?.()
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

const RECORDINGS = AUDIO as Record<string, string>

/** Pfad der Aufnahme für eine Zeile, falls vorhanden. */
export function recordingFor(item: Playable): string | null {
  if (item.recording) return item.recording
  const id = RECORDINGS[ttsText(item.ja)]
  return id ? `${import.meta.env.BASE_URL}audio/${id}.mp3` : null
}

// Ein einziges <audio>-Element: iOS gibt es beim ersten Antippen frei, danach
// darf es auch Folgezeilen („Ganzen Dialog anhören“) ohne neuen Tipp spielen.
let player: HTMLAudioElement | null = null
function getPlayer(): HTMLAudioElement {
  if (!player) {
    player = new Audio()
    player.preload = 'auto'
    ;(player as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true
    // iOS 17+: als „Wiedergabe“ einstufen (spielt auch bei Stummschalter, folgt dem Ausgabegerät)
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) {
      try {
        session.type = 'playback'
      } catch {
        /* ignorieren */
      }
    }
  }
  return player
}

function playRecording(src: string, slow: boolean, gen: number): Promise<SpeakResult> {
  return new Promise((resolve) => {
    const a = getPlayer()
    currentAudio = a
    let done = false
    const finish = (r: SpeakResult) => {
      if (done) return
      done = true
      a.removeEventListener('ended', onEnded)
      a.removeEventListener('error', onError)
      if (cancelRecording === cancel) cancelRecording = null
      resolve(gen !== generation ? 'cancelled' : r)
    }
    const onEnded = () => finish('ok')
    const onError = () => finish('error')
    const cancel = () => finish('cancelled')
    cancelRecording = cancel
    a.addEventListener('ended', onEnded)
    a.addEventListener('error', onError)
    a.src = src
    a.playbackRate = slow ? 0.7 : 1
    a.defaultPlaybackRate = a.playbackRate
    a.play().catch((e: unknown) => finish(e instanceof DOMException && e.name === 'AbortError' ? 'cancelled' : 'error'))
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

export interface SpeakOptions {
  rate: number
  voiceURI: string | null
  slow?: boolean
}

async function speakOne(item: Playable, opts: SpeakOptions, gen: number): Promise<SpeakResult> {
  const rec = recordingFor(item)
  if (rec) {
    const r = await playRecording(rec, !!opts.slow, gen)
    if (r !== 'error') return r
    // Datei fehlt/defekt → Gerätestimme versuchen
  }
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

export async function speak(item: Playable, opts: SpeakOptions): Promise<SpeakResult> {
  stopSpeaking()
  const gen = generation
  return speakOne(item, opts, gen)
}

/** Mehrere Zeilen nacheinander, abbrechbar über stopSpeaking(). */
export async function speakSequence(
  items: Playable[],
  opts: SpeakOptions & { gapMs?: number; onLine?: (i: number) => void },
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
