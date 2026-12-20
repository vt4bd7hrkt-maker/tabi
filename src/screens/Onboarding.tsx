import { useState } from 'react'
import { useStore } from '../lib/store'
import { isoDate } from '../lib/state'
import { useVoices } from '../lib/hooks'
import { Button, Eyebrow, Notice } from '../components/ui'

export function Onboarding() {
  const { update, state } = useStore()
  const voices = useVoices()
  const [start, setStart] = useState(isoDate())
  const [minutes, setMinutes] = useState(state.settings.dailyMinutes)
  const [romaji, setRomaji] = useState(true)

  const begin = () =>
    update((s) => ({ ...s, startDate: start, settings: { ...s.settings, dailyMinutes: minutes, romaji } }))

  return (
    <main className="mx-auto max-w-xl px-6 py-10 safe-top fade-in">
      <div className="flex items-start justify-between">
        <div>
          <div className="serif text-[3.4rem] leading-none tracking-tight">
            TAB<span className="italic text-terra">i</span>
          </div>
          <div className="eyebrow mt-3">Japanese for the Road</div>
        </div>
        <div className="vertical-jp text-2xl text-forest h-28 select-none" aria-hidden="true">
          旅の日本語
        </div>
      </div>

      <p className="serif text-xl leading-relaxed mt-10">
        Sechs Wochen, fünfzehn bis zwanzig Minuten am Tag – und Sie bestellen in Japan selbst, kaufen im Konbini ein, finden den richtigen Bahnsteig und kommen im Ryokan an.
      </p>
      <p className="text-ink-2 leading-relaxed mt-4">
        TABi lehrt höfliches, natürliches Alltagsjapanisch für Reisende. Keine Punkte, keine Herzen, kein Druck – nur das, was Sie unterwegs wirklich brauchen.
      </p>

      <div className="mt-10 space-y-6 border-t border-ink/80 pt-6">
        <label className="block">
          <Eyebrow className="mb-2">Erster Kurstag</Eyebrow>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value || isoDate())}
            className="w-full min-h-12 border border-rule bg-card px-3 rounded-[3px] text-base"
          />
          <span className="block text-sm text-stone mt-1">Idealerweise sechs Wochen vor Ihrer Abreise. Lässt sich später ändern.</span>
        </label>

        <div>
          <Eyebrow className="mb-2">Tägliche Lernzeit</Eyebrow>
          <div className="grid grid-cols-3 gap-2">
            {[15, 20, 30].map((m) => (
              <Button key={m} variant={minutes === m ? 'primary' : 'ghost'} onClick={() => setMinutes(m)} aria-pressed={minutes === m}>
                {m} Min.
              </Button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 min-h-12">
          <span>
            <span className="block">Romaji anzeigen</span>
            <span className="block text-sm text-stone">Lateinische Umschrift als Lernhilfe. Später abschaltbar.</span>
          </span>
          <input type="checkbox" checked={romaji} onChange={(e) => setRomaji(e.target.checked)} className="h-6 w-6 accent-[var(--color-forest)]" />
        </label>

        {voices.loaded && (
          <Notice tone={voices.voices.length ? 'forest' : 'terra'}>
            {voices.voices.length
              ? `Japanische Stimme gefunden (${voices.voices[0].name}). Die Sprachausgabe ist synthetisch – keine Aufnahme einer Muttersprachlerin.`
              : 'Auf diesem Gerät wurde keine japanische Stimme gefunden. TABi funktioniert trotzdem; Hinweise zum Installieren einer Stimme finden Sie in den Einstellungen.'}
          </Notice>
        )}
      </div>

      <Button variant="primary" size="lg" className="w-full mt-10" onClick={begin}>
        Kurs beginnen
      </Button>
      <p className="text-xs text-stone mt-4 leading-relaxed">
        Alle Daten bleiben auf diesem Gerät. Kein Konto, keine Anmeldung. Sie können Ihren Fortschritt jederzeit als Datei exportieren.
      </p>
    </main>
  )
}
