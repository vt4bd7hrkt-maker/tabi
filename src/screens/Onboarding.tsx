import { useState } from 'react'
import { useStore } from '../lib/store'
import { isoDate } from '../lib/state'
import { useVoices } from '../lib/hooks'
import { Button, Notice, Window } from '../components/ui'

export function Onboarding() {
  const { update, state } = useStore()
  const voices = useVoices()
  const [start, setStart] = useState(isoDate())
  const [minutes, setMinutes] = useState(state.settings.dailyMinutes)

  const begin = () => update((s) => ({ ...s, startDate: start, settings: { ...s.settings, dailyMinutes: minutes } }))

  return (
    <main className="mx-auto max-w-md px-4 py-8 safe-top fade-in">
      <Window title="willkommen" tone="butter" bodyClass="p-6">
        <div className="display font-bold text-[3.2rem] leading-none tracking-tight">TABi</div>
        <div className="mono text-sm text-ink-2 mt-2">Japanese for the Road</div>
        <p className="mt-6 text-[1.1rem] leading-relaxed">Die wichtigsten Sätze für Ihre Japanreise. 6 Wochen, 15–20 Minuten am Tag.</p>

        <div className="mt-6 space-y-5">
          <label className="block">
            <span className="eyebrow block mb-1.5">Erster Kurstag</span>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value || isoDate())}
              className="w-full min-h-12 border-2 border-ink bg-card px-3 rounded-[10px] text-base"
            />
          </label>

          <div>
            <span className="eyebrow block mb-1.5">Minuten pro Tag</span>
            <div className="grid grid-cols-3 gap-2">
              {[15, 20, 30].map((m) => (
                <Button key={m} variant={minutes === m ? 'primary' : 'secondary'} onClick={() => setMinutes(m)} aria-pressed={minutes === m}>
                  {m}
                </Button>
              ))}
            </div>
          </div>

          {voices.loaded && voices.voices.length === 0 && (
            <Notice tone="terra">Keine japanische Stimme auf diesem Gerät gefunden – Hinweise dazu in den Einstellungen.</Notice>
          )}
        </div>

        <Button variant="primary" size="lg" className="w-full mt-7" onClick={begin}>
          Los geht’s
        </Button>
        <p className="mono text-xs text-stone mt-4">Kein Konto. Alles bleibt auf diesem Gerät.</p>
      </Window>
    </main>
  )
}
