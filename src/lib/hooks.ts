import { useCallback, useEffect, useRef, useState } from 'react'
import { japaneseVoices, loadVoices, speak, speakSequence, speechSupported, stopSpeaking, type Playable, type SpeakResult } from './speech'
import { useStore } from './store'

export interface VoiceInfo {
  supported: boolean
  loaded: boolean
  voices: SpeechSynthesisVoice[]
}

export function useVoices(): VoiceInfo {
  const [info, setInfo] = useState<VoiceInfo>(() => ({ supported: speechSupported(), loaded: !speechSupported(), voices: japaneseVoices() }))
  useEffect(() => {
    if (!speechSupported()) return
    let alive = true
    loadVoices().then((v) => alive && setInfo({ supported: true, loaded: true, voices: v }))
    const on = () => alive && setInfo({ supported: true, loaded: true, voices: japaneseVoices() })
    window.speechSynthesis.addEventListener?.('voiceschanged', on)
    return () => {
      alive = false
      window.speechSynthesis.removeEventListener?.('voiceschanged', on)
    }
  }, [])
  return info
}

export const AUDIO_MESSAGES: Record<Exclude<SpeakResult, 'ok' | 'cancelled'>, string> = {
  'no-voice': 'Auf diesem Gerät ist keine japanische Stimme verfügbar. Lesen Sie die Umschrift – oder installieren Sie eine japanische Stimme (Hinweise in den Einstellungen).',
  unsupported: 'Dieser Browser unterstützt keine Sprachausgabe.',
  error: 'Die Wiedergabe ist fehlgeschlagen. Auf manchen Geräten ist die Sprachausgabe offline nicht verfügbar.',
  stuck: 'Kein Ton: Die Sprachausgabe des Geräts reagiert nicht (passiert z. B. nach dem Trennen von Bluetooth). Tippen Sie noch einmal auf „Anhören“. Hilft das nicht, die App ganz schließen und neu öffnen.',
}

/** Einheitliche Audio-Steuerung mit Statusmeldung */
export function useAudio() {
  const { state } = useStore()
  const { rate, slowRate, voiceURI } = state.settings
  const [playing, setPlaying] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => () => stopSpeaking(), [])

  const handle = (r: SpeakResult) => {
    setPlaying(null)
    if (r !== 'ok' && r !== 'cancelled') setMessage(AUDIO_MESSAGES[r])
  }

  const play = useCallback(
    async (item: Playable, key: string, slow = false) => {
      setMessage(null)
      setPlaying(key)
      handle(await speak(item, { rate: slow ? slowRate : rate, voiceURI }))
    },
    [rate, slowRate, voiceURI],
  )

  const playAll = useCallback(
    async (items: Playable[], key: string, onLine?: (i: number) => void, slow = false) => {
      setMessage(null)
      setPlaying(key)
      handle(await speakSequence(items, { rate: slow ? slowRate : rate, voiceURI, onLine }))
      onLine?.(-1)
    },
    [rate, slowRate, voiceURI],
  )

  const stop = useCallback(() => {
    stopSpeaking()
    setPlaying(null)
  }, [])

  return { play, playAll, stop, playing, message, clearMessage: () => setMessage(null) }
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/** Zählt aktive Lernzeit (nur bei sichtbarem Tab), speichert alle 15 Sekunden. */
export function useStudyTimer(active = true) {
  const { addTime } = useStore()
  const acc = useRef(0)
  useEffect(() => {
    if (!active) return
    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        acc.current += 5
        if (acc.current >= 15) {
          addTime(acc.current)
          acc.current = 0
        }
      }
    }, 5000)
    return () => {
      window.clearInterval(tick)
      if (acc.current > 0) addTime(acc.current)
      acc.current = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])
}

export function isStandalone(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}
