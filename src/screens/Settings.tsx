import { useRef, useState, type ReactNode } from 'react'
import { useStore } from '../lib/store'
import { isoDate } from '../lib/state'
import { useAudio, useVoices } from '../lib/hooks'
import { getPhrase } from '../data/phrases'
import { recognitionSupported } from '../lib/recognition'
import { Button, Eyebrow, Modal, Notice, SectionTitle } from '../components/ui'
import { AudioMessage } from '../components/phrase'
import { VERIFICATION_LABEL } from '../lib/labels'

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="py-4 border-b border-rule flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
      <div className="min-w-0">
        <div>{label}</div>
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
      className={`relative w-14 h-8 rounded-full border transition-colors ${checked ? 'bg-forest border-forest' : 'bg-paper-2 border-rule'}`}
    >
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-card shadow transition-all ${checked ? 'left-7' : 'left-1'}`} />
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
      <Eyebrow>Persönlich & auf diesem Gerät</Eyebrow>
      <h1 className="serif text-[2.4rem] leading-tight mt-1">Einstellungen</h1>
      {saveError && (
        <div className="mt-3">
          <Notice tone="terra">{saveError}. Exportieren Sie Ihren Fortschritt zur Sicherheit.</Notice>
        </div>
      )}

      <section className="mt-6">
        <SectionTitle title="Lernen" />
        <Row label="Romaji anzeigen" hint="Lateinische Umschrift. Blenden Sie sie aus, sobald Sie Kana lesen können.">
          <Toggle label="Romaji anzeigen" checked={s.romaji} onChange={(v) => setSettings({ romaji: v })} />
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
            className="min-h-11 border border-rule bg-card px-3 rounded-[3px]"
            aria-label="Kursbeginn"
          />
        </Row>
      </section>

      <section className="mt-8">
        <SectionTitle title="Audio" />
        {!voices.supported ? (
          <Notice tone="terra">Dieser Browser unterstützt keine Sprachausgabe. Sie können trotzdem mit Text und Romaji lernen.</Notice>
        ) : voices.loaded && voices.voices.length === 0 ? (
          <Notice tone="terra">
            Keine japanische Stimme gefunden. TABi verwendet bewusst keine deutsche oder englische Stimme als Ersatz. <br />
            <strong>iPhone/iPad:</strong> Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Japanisch → eine Stimme laden. <br />
            <strong>Android:</strong> Einstellungen → Sprachausgabe → Sprachdaten für Japanisch installieren. <br />
            <strong>Windows/macOS:</strong> Japanische Sprache bzw. Stimme in den Systemeinstellungen hinzufügen, dann den Browser neu starten.
          </Notice>
        ) : null}
        <Row label="Japanische Stimme" hint={voices.loaded ? `${voices.voices.length} japanische Stimme(n) auf diesem Gerät` : 'Stimmen werden geladen …'}>
          <select
            value={s.voiceURI ?? ''}
            onChange={(e) => setSettings({ voiceURI: e.target.value || null })}
            className="min-h-11 max-w-[16rem] border border-rule bg-card px-2 rounded-[3px]"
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
        <Row label="Automatisch abspielen" hint="Spielt in Simulationen die Sätze des Gegenübers automatisch ab.">
          <Toggle label="Automatisch abspielen" checked={s.autoplay} onChange={(v) => setSettings({ autoplay: v })} />
        </Row>
        <div className="py-4 flex flex-wrap gap-2 items-center">
          <Button variant="secondary" onClick={() => audio.play(sample, 'test')}>
            Stimme testen: ありがとうございます
          </Button>
          <Button variant="ghost" onClick={() => audio.play(sample, 'test-slow', true)}>
            Langsam
          </Button>
        </div>
        <AudioMessage message={audio.message} onClose={audio.clearMessage} />
        <p className="text-sm text-stone leading-relaxed">
          Alle Audios in TABi sind synthetisch erzeugt (Text-to-Speech des Geräts). Es sind noch keine Aufnahmen von Muttersprachlern enthalten. Ob die Sprachausgabe ohne Internet funktioniert, hängt vom Gerät ab – auf iOS ist das nicht garantiert. Spracherkennung: {recognitionSupported() ? 'in diesem Browser vorhanden (benötigt oft Internet)' : 'in diesem Browser nicht verfügbar'}.
        </p>
      </section>

      <section className="mt-8">
        <SectionTitle title="Daten" />
        <Row label="Fortschritt exportieren" hint="Speichert Lektionen, Wiederholungen, Merkliste und Einstellungen als JSON-Datei.">
          <Button variant="secondary" onClick={exportJson}>
            Exportieren
          </Button>
        </Row>
        <Row label="Fortschritt importieren" hint="Ersetzt den aktuellen Stand durch eine exportierte Datei.">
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
          <div className="mt-3">
            <Notice tone={importMsg.startsWith('Import erfolgreich') ? 'forest' : 'terra'}>{importMsg}</Notice>
          </div>
        )}
        <Row label="Fortschritt zurücksetzen" hint="Löscht alle Lerndaten auf diesem Gerät. Kann nicht rückgängig gemacht werden.">
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            Zurücksetzen
          </Button>
        </Row>
      </section>

      <section className="mt-8">
        <SectionTitle title="Auf dem iPhone installieren" kicker="Offline nutzen" />
        <ol className="list-decimal pl-5 space-y-1.5 text-[0.95rem] leading-relaxed">
          <li>TABi in <strong>Safari</strong> öffnen (andere Browser auf iOS können oft nicht installieren).</li>
          <li>Unten auf das Teilen-Symbol tippen (Quadrat mit Pfeil nach oben).</li>
          <li>„Zum Home-Bildschirm“ wählen und bestätigen.</li>
          <li>TABi einmal mit Internet vom Home-Bildschirm öffnen, damit alle Inhalte gespeichert werden.</li>
        </ol>
        <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <Eyebrow className="mb-1">Funktioniert offline</Eyebrow>
            <ul className="space-y-1 text-ink-2">
              <li>Alle 42 Lektionen und Erklärungen</li>
              <li>Phrasenbuch mit Suche und Merkliste</li>
              <li>Dialoge, Simulationen, Quiz, Kana</li>
              <li>Wiederholungssystem und Fortschritt</li>
              <li>Export und Import</li>
            </ul>
          </div>
          <div>
            <Eyebrow className="mb-1">Geräteabhängig / braucht ggf. Internet</Eyebrow>
            <ul className="space-y-1 text-ink-2">
              <li>Sprachausgabe (auf iOS offline nicht garantiert; als „online“ markierte Stimmen brauchen Internet)</li>
              <li>Spracherkennung (in Chrome serverbasiert)</li>
              <li>Erste Installation und Updates</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle title="Über die Sprachinhalte" kicker="Transparenz" />
        <p className="text-sm text-ink-2 leading-relaxed">
          Die Phrasen wurden nach einer Qualitäts-Checkliste (Grammatik, Natürlichkeit, Höflichkeit, Situation, Übersetzung, Aussprache, Konsistenz mit den Dialogen) redaktionell erstellt und geprüft. Sie wurden <strong>nicht</strong> von Muttersprachlern verifiziert. Jede Phrase trägt einen Status:
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {Object.values(VERIFICATION_LABEL).map((v) => (
            <li key={v.label}>
              <strong>{v.label}:</strong> <span className="text-ink-2">{v.text}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-2 leading-relaxed mt-3">
          Empfohlene Referenzen zum Weiterlernen: Japan Foundation – IRODORI (irodori.jpf.go.jp), Minato (minato-jf.jp), NHK Easy Japanese (nhk.or.jp/lesson). Umschrift: modifiziertes Hepburn mit Längenzeichen (ō, ū).
        </p>
        <p className="text-xs text-stone mt-4">TABi · Version 1.0 · Alle Daten lokal auf diesem Gerät.</p>
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Wirklich zurücksetzen?">
        <p className="text-sm leading-relaxed">Alle Lektionen, Wiederholungen, Merklisten und Einstellungen auf diesem Gerät werden gelöscht. Tipp: Exportieren Sie vorher Ihren Fortschritt.</p>
        <label className="block mt-4 text-sm">
          Zum Bestätigen <strong>LÖSCHEN</strong> eingeben:
          <input value={resetText} onChange={(e) => setResetText(e.target.value)} className="mt-1 w-full min-h-11 border border-rule bg-card px-3 rounded-[3px]" autoCapitalize="characters" />
        </label>
        <div className="mt-4 flex gap-2 justify-end">
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>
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
