import { useRef, useState, type ReactNode } from 'react'
import { useStore } from '../lib/store'
import { isoDate } from '../lib/state'
import { useAudio, useVoices } from '../lib/hooks'
import { getPhrase } from '../data/phrases'
import { recognitionSupported } from '../lib/recognition'
import { Button, Modal, Notice, PageTitle, Window } from '../components/ui'
import { AudioMessage } from '../components/phrase'
import { resetSpeech } from '../lib/speech'
import { VERIFICATION_LABEL } from '../lib/labels'

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="py-3.5 border-b-2 border-ink/10 last:border-b-0 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:justify-between">
      <div className="min-w-0">
        <div className="font-semibold">{label}</div>
        {hint && <div className="text-sm text-stone leading-snug mt-0.5">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-14 h-8 rounded-full border-2 border-ink transition-colors ${checked ? 'bg-forest' : 'bg-card'}`}
    >
      <span className={`absolute top-[2px] h-6 w-6 rounded-full border-2 border-ink bg-butter transition-all ${checked ? 'left-[26px]' : 'left-[2px]'}`} />
    </button>
  )
}

export function SettingsScreen() {
  const { state, setSettings, update, replaceState, reset, saveError } = useStore()
  const s = state.settings
  const voices = useVoices()
  const audio = useAudio()
  const fileRef = useRef<HTMLInputElement>(null)
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetText, setResetText] = useState('')
  const sample = getPhrase('g04')

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: 'TABi', exportedAt: new Date().toISOString(), state }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tabi-fortschritt-${isoDate()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text())
      replaceState(data.state ?? data)
      setImportMsg('Import erfolgreich. Ihr Fortschritt wurde übernommen.')
    } catch (e) {
      setImportMsg(`Import fehlgeschlagen: ${(e as Error).message}. Es wurde nichts verändert.`)
    }
  }

  return (
    <div>
      <PageTitle title="Einstellungen" />
      {saveError && (
        <div className="mt-3">
          <Notice tone="terra">{saveError}. Exportieren Sie Ihren Fortschritt zur Sicherheit.</Notice>
        </div>
      )}

      <Window title="lernen" className="mt-2" bodyClass="px-4 py-1">
        <Row label="Japanische Schrift zusätzlich zeigen" hint="Klein unter der Umschrift – zum Zeigen oder Wiedererkennen.">
          <Toggle label="Japanische Schrift zusätzlich zeigen" checked={s.showJa} onChange={(v) => setSettings({ showJa: v })} />
        </Row>
        <Row label="Tägliches Lernziel">
          <div className="flex gap-1">
            {[15, 20, 30].map((m) => (
              <Button key={m} size="sm" variant={s.dailyMinutes === m ? 'primary' : 'ghost'} onClick={() => setSettings({ dailyMinutes: m })} aria-pressed={s.dailyMinutes === m}>
                {m} Min.
              </Button>
            ))}
          </div>
        </Row>
        <Row label="Schriftgröße">
          <div className="flex gap-1">
            {[
              [1, 'Normal'],
              [1.12, 'Groß'],
              [1.25, 'Sehr groß'],
            ].map(([v, l]) => (
              <Button key={v} size="sm" variant={s.fontScale === v ? 'primary' : 'ghost'} onClick={() => setSettings({ fontScale: v as number })} aria-pressed={s.fontScale === v}>
                {l}
              </Button>
            ))}
          </div>
        </Row>
        <Row label="Kursbeginn" hint="Bestimmt, welcher Kurstag heute ist.">
          <input
            type="date"
            value={state.startDate ?? ''}
            onChange={(e) => e.target.value && update((st) => ({ ...st, startDate: e.target.value }))}
            className="min-h-11 border-2 border-ink bg-card px-3 rounded-[10px]"
            aria-label="Kursbeginn"
          />
        </Row>
      </Window>

      <Window title="audio" className="mt-5" bodyClass="px-4 py-3">
        {!voices.supported ? (
          <Notice tone="terra">Dieser Browser unterstützt keine Sprachausgabe.</Notice>
        ) : voices.loaded && voices.voices.length === 0 ? (
          <Notice tone="terra">
            Keine japanische Stimme gefunden. <br />
            <strong>iPhone/iPad:</strong> Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Japanisch → eine Stimme laden. <br />
            <strong>Android:</strong> Einstellungen → Sprachausgabe → Sprachdaten für Japanisch installieren. <br />
            <strong>Windows/macOS:</strong> Japanische Sprache bzw. Stimme in den Systemeinstellungen hinzufügen, dann den Browser neu starten.
          </Notice>
        ) : null}
        <Row label="Japanische Stimme" hint={voices.loaded ? `${voices.voices.length} japanische Stimme(n) auf diesem Gerät` : 'Stimmen werden geladen …'}>
          <select
            value={s.voiceURI ?? ''}
            onChange={(e) => setSettings({ voiceURI: e.target.value || null })}
            className="min-h-11 max-w-[16rem] border-2 border-ink bg-card px-2 rounded-[10px]"
            disabled={!voices.voices.length}
            aria-label="Japanische Stimme"
          >
            <option value="">Automatisch</option>
            {voices.voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} {v.localService ? '' : '(online)'}
              </option>
            ))}
          </select>
        </Row>
        <Row label={`Normale Geschwindigkeit: ${s.rate.toFixed(2)}×`}>
          <input type="range" min={0.6} max={1.2} step={0.05} value={s.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} className="w-48 accent-[var(--color-forest)]" aria-label="Normale Geschwindigkeit" />
        </Row>
        <Row label={`Langsame Geschwindigkeit: ${s.slowRate.toFixed(2)}×`}>
          <input type="range" min={0.4} max={0.85} step={0.05} value={s.slowRate} onChange={(e) => setSettings({ slowRate: Number(e.target.value) })} className="w-48 accent-[var(--color-forest)]" aria-label="Langsame Geschwindigkeit" />
        </Row>
        <Row label="Automatisch abspielen" hint="In Gesprächen die Sätze des Gegenübers sofort abspielen.">
          <Toggle label="Automatisch abspielen" checked={s.autoplay} onChange={(v) => setSettings({ autoplay: v })} />
        </Row>
        <div className="py-4 flex flex-wrap gap-2 items-center">
          <Button variant="primary" onClick={() => audio.play(sample, 'test')}>
            Stimme testen: Arigatō gozaimasu
          </Button>
          <Button variant="secondary" onClick={() => audio.play(sample, 'test-slow', true)}>
            Langsam
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              resetSpeech()
              audio.play(sample, 'test')
            }}
          >
            Kein Ton? Audio neu starten
          </Button>
        </div>
        <AudioMessage message={audio.message} onClose={audio.clearMessage} />
        <p className="text-sm text-ink-2 leading-relaxed">
          Die Stimme ist die synthetische Sprachausgabe Ihres Geräts. Kein Ton nach dem Trennen von Kopfhörern: „Audio neu starten“ – hilft das nicht, App ganz schließen und neu öffnen. Spracherkennung: {recognitionSupported() ? 'vorhanden (braucht oft Internet)' : 'in diesem Browser nicht verfügbar'}.
        </p>
      </Window>

      <Window title="daten" className="mt-5" bodyClass="px-4 py-1">
        <Row label="Fortschritt exportieren" hint="Als Datei sichern.">
          <Button variant="secondary" onClick={exportJson}>
            Exportieren
          </Button>
        </Row>
        <Row label="Fortschritt importieren" hint="Ersetzt den aktuellen Stand.">
          <>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) importJson(f)
                e.target.value = ''
              }}
            />
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              Datei wählen
            </Button>
          </>
        </Row>
        {importMsg && (
          <div className="my-3">
            <Notice tone={importMsg.startsWith('Import erfolgreich') ? 'forest' : 'terra'}>{importMsg}</Notice>
          </div>
        )}
        <Row label="Fortschritt zurücksetzen" hint="Löscht alles auf diesem Gerät.">
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            Zurücksetzen
          </Button>
        </Row>
      </Window>

      <Window title="aufs iphone" className="mt-5" tone="sky">
        <ol className="list-decimal pl-5 space-y-1.5 text-[0.95rem] leading-relaxed">
          <li>TABi in <strong>Safari</strong> öffnen.</li>
          <li>Teilen-Symbol → <strong>Zum Home-Bildschirm</strong>.</li>
          <li>Einmal mit Internet öffnen – danach geht alles offline.</li>
        </ol>
        <p className="text-sm text-ink-2 mt-3">Offline geht alles außer Spracherkennung. Die Sprachausgabe offline hängt von der installierten Stimme ab.</p>
      </Window>

      <Window title="über die sätze" className="mt-5">
        <p className="text-sm text-ink-2 leading-relaxed">
          Redaktionell geprüft, aber <strong>nicht</strong> von Muttersprachlern verifiziert. Einzelne Sätze sind mit „{VERIFICATION_LABEL.review.label}“ markiert.
        </p>
        <p className="mono text-xs text-stone mt-3">TABi 2.0 · Daten nur auf diesem Gerät</p>
      </Window>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Wirklich zurücksetzen?">
        <p className="text-sm leading-relaxed">Alle Lektionen, Wiederholungen, Merklisten und Einstellungen auf diesem Gerät werden gelöscht.</p>
        <label className="block mt-4 text-sm">
          Zum Bestätigen <strong>LÖSCHEN</strong> eingeben:
          <input value={resetText} onChange={(e) => setResetText(e.target.value)} className="mt-1 w-full min-h-11 border-2 border-ink bg-card px-3 rounded-[10px] text-base" autoCapitalize="characters" />
        </label>
        <div className="mt-4 flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>
            Abbrechen
          </Button>
          <Button
            variant="danger"
            disabled={resetText.trim().toUpperCase() !== 'LÖSCHEN'}
            onClick={() => {
              reset()
              setConfirmReset(false)
              setResetText('')
              window.location.hash = '/today'
            }}
          >
            Endgültig löschen
          </Button>
        </div>
      </Modal>
    </div>
  )
}
