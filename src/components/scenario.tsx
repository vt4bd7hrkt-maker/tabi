import { useEffect, useMemo, useRef, useState } from 'react'
import type { Line, Scenario, ScenarioNode, ScenarioOption } from '../data/types'
import { useAudio } from '../lib/hooks'
import { useStore } from '../lib/store'
import { isoDate } from '../lib/state'
import { AudioMessage, JaText, Romaji } from './phrase'
import { Button, Icon, Notice } from './ui'
import { VERIFICATION_LABEL } from '../lib/labels'
import { bestPath } from '../lib/scenario'

type Entry =
  | { kind: 'staff'; line: Line; note?: string }
  | { kind: 'you'; option: ScenarioOption }

export function ScenarioPlayer({ scenario, onExit }: { scenario: Scenario; onExit: () => void }) {
  const { state, update } = useStore()
  const audio = useAudio()
  const [history, setHistory] = useState<Entry[]>([])
  const [nodeId, setNodeId] = useState<string | null>(null)
  const [started, setStarted] = useState(false)
  const [feedback, setFeedback] = useState<{ option: ScenarioOption; idx: number } | null>(null)
  const [disabled, setDisabled] = useState<number[]>([])
  const [score, setScore] = useState({ best: 0, ok: 0, wrong: 0, turns: 0 })
  const [showDe, setShowDe] = useState(false)
  const [finished, setFinished] = useState(false)
  const [mode, setMode] = useState<'play' | 'read'>('play')
  const bottom = useRef<HTMLDivElement>(null)
  const firstAttempt = useRef(true)
  const path = useMemo(() => bestPath(scenario), [scenario])

  const node = nodeId ? scenario.nodes[nodeId] : null

  /** Personal-Zeilen hintereinander einblenden, bis eine Entscheidung ansteht */
  const advance = (id: string | null) => {
    const staff: Entry[] = []
    let cur: string | null = id
    let guard = 0
    while (cur && guard++ < 20) {
      const n: ScenarioNode = scenario.nodes[cur]
      if (n.who !== 'staff') break
      staff.push({ kind: 'staff', line: { ja: n.ja, romaji: n.romaji, de: n.de }, note: n.note })
      cur = n.next
    }
    setHistory((h) => [...h, ...staff])
    setNodeId(cur)
    if (!cur) finish()
    if (staff.length && state.settings.autoplay) {
      audio.playAll(
        staff.map((e) => (e as { line: Line }).line),
        'staff',
      )
    }
  }

  const finish = () => setFinished(true)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [history.length, feedback, finished])

  useEffect(() => {
    if (!finished || score.turns === 0) return
    const pct = Math.round((score.best / Math.max(1, score.turns)) * 100)
    update((s) => {
      const prev = s.scenarios[scenario.id]
      return {
        ...s,
        scenarios: {
          ...s.scenarios,
          [scenario.id]: { runs: (prev?.runs ?? 0) + 1, bestScore: Math.max(prev?.bestScore ?? 0, pct), lastScore: pct, last: isoDate() },
        },
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  const start = () => {
    setStarted(true)
    setHistory([])
    setFinished(false)
    setScore({ best: 0, ok: 0, wrong: 0, turns: 0 })
    setFeedback(null)
    setDisabled([])
    firstAttempt.current = true
    advance(scenario.start)
  }

  const choose = (o: ScenarioOption, idx: number) => {
    setFeedback({ option: o, idx })
    if (firstAttempt.current) {
      setScore((s) => ({ ...s, turns: s.turns + 1, [o.q]: s[o.q] + 1 }))
      firstAttempt.current = false
    }
    audio.play(o, `opt-${idx}`)
    if (o.q === 'wrong' && o.next === undefined) setDisabled((d) => [...d, idx])
  }

  const proceed = () => {
    if (!feedback) return
    const o = feedback.option
    setFeedback(null)
    if (o.q === 'wrong' && o.next === undefined) return // gleiche Frage erneut
    setHistory((h) => [...h, { kind: 'you', option: o }])
    setDisabled([])
    firstAttempt.current = true
    if (o.next === null || o.next === undefined) {
      setNodeId(null)
      finish()
    } else advance(o.next)
  }

  const ver = VERIFICATION_LABEL[scenario.ver]

  if (mode === 'read') {
    return (
      <div>
        <div className="flex flex-wrap gap-2 mb-4">
          <Button variant="primary" onClick={() => (audio.playing === 'path' ? audio.stop() : audio.playAll(path, 'path'))}>
            <Icon name={audio.playing === 'path' ? 'stop' : 'play'} size={16} /> {audio.playing === 'path' ? 'Stopp' : 'Mustergespräch anhören'}
          </Button>
          <Button variant="ghost" onClick={() => setMode('play')}>
            Zurück zur Simulation
          </Button>
        </div>
        <AudioMessage message={audio.message} onClose={audio.clearMessage} />
        <ol className="space-y-3">
          {path.map((l, i) => (
            <li key={i} className={`border-l-2 pl-3 ${l.who === 'you' ? 'border-forest' : 'border-terra'}`}>
              <div className={`text-[0.65rem] uppercase tracking-wider ${l.who === 'you' ? 'text-forest' : 'text-terra'}`}>{l.who === 'you' ? 'Sie' : scenario.partner}</div>
              <JaText text={l.ja} size="md" />
              <Romaji text={l.romaji} className="text-sm" />
              <div className="text-sm text-ink-2">{l.de}</div>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  if (!started) {
    return (
      <div>
        <p className="serif text-lg leading-relaxed">{scenario.setting}</p>
        <ul className="mt-4 space-y-2">
          {scenario.context.map((c, i) => (
            <li key={i} className="text-sm text-ink-2 leading-relaxed pl-4 relative before:content-['—'] before:absolute before:left-0 before:text-stone">
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-4 text-xs text-stone">
          Sprachstatus: {ver.label}. Gesprächspartner: {scenario.partner}. Audio: synthetische Stimme.
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <Button variant="primary" size="lg" onClick={start}>
            Simulation starten
          </Button>
          <Button variant="ghost" onClick={() => setMode('read')}>
            Mustergespräch lesen und anhören
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <Button size="sm" variant="quiet" onClick={() => setShowDe((v) => !v)}>
          {showDe ? 'Deutsch ausblenden' : 'Deutsch zeigen'}
        </Button>
        <span className="text-xs text-stone">{state.settings.autoplay ? 'Auto-Audio an' : 'Tippen zum Anhören'}</span>
      </div>
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      <ol className="space-y-3">
        {history.map((e, i) =>
          e.kind === 'staff' ? (
            <li key={i} className="fade-in">
              <div className="text-[0.65rem] uppercase tracking-wider text-terra mb-1">{scenario.partner}</div>
              <button type="button" onClick={() => audio.play(e.line, `h-${i}`)} className="w-full text-left bg-card border border-rule px-3 py-2.5 rounded-[3px] hover:border-terra/60">
                <div className="flex gap-2 items-start">
                  <Icon name={audio.playing === `h-${i}` ? 'stop' : 'play'} size={14} className="mt-2.5 text-terra shrink-0" />
                  <div className="min-w-0">
                    <JaText text={e.line.ja} size="md" />
                    <Romaji text={e.line.romaji} className="text-sm" />
                    {showDe && <div className="text-sm text-ink-2 mt-0.5">{e.line.de}</div>}
                  </div>
                </div>
              </button>
              {e.note && <div className="text-xs text-stone mt-1 pl-1">{e.note}</div>}
            </li>
          ) : (
            <li key={i} className="fade-in flex flex-col items-end">
              <div className="text-[0.65rem] uppercase tracking-wider text-forest mb-1">Sie</div>
              <div className="max-w-[90%] bg-moss/70 border border-forest/30 px-3 py-2.5 rounded-[3px]">
                <JaText text={e.option.ja} size="md" />
                <Romaji text={e.option.romaji} className="text-sm" />
                {showDe && <div className="text-sm text-ink-2 mt-0.5">{e.option.de}</div>}
              </div>
            </li>
          ),
        )}
      </ol>

      {node && node.who === 'you' && !finished && (
        <div className="mt-6 border-t border-ink/70 pt-4">
          <div className="eyebrow mb-1">Ihre Antwort</div>
          <div className="serif text-lg mb-3 leading-snug">{node.prompt}</div>
          {!feedback && (
            <div className="grid gap-2">
              {node.options.map((o, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled.includes(idx)}
                  onClick={() => choose(o, idx)}
                  className="text-left min-h-14 px-4 py-3 border border-rule bg-card rounded-[3px] hover:border-ink/60 disabled:opacity-35 disabled:line-through"
                >
                  <span lang="ja" className="jp text-[1.1rem] block">
                    {o.ja}
                  </span>
                  <Romaji text={o.romaji} className="text-sm" />
                  {showDe && <span className="block text-sm text-ink-2">{o.de}</span>}
                </button>
              ))}
            </div>
          )}
          {feedback && (
            <div className="fade-in">
              <div
                className={`border-l-2 px-3 py-2 ${feedback.option.q === 'best' ? 'border-forest bg-moss/60' : feedback.option.q === 'ok' ? 'border-stone bg-paper-2' : 'border-terra bg-terra-soft/60'}`}
              >
                <div className="text-sm font-medium mb-1">{feedback.option.q === 'best' ? 'Sehr natürlich.' : feedback.option.q === 'ok' ? 'Geht – aber es gibt Besseres.' : 'Das passt hier nicht.'}</div>
                <div lang="ja" className="jp text-lg">{feedback.option.ja}</div>
                <div className="text-sm text-ink-2">{feedback.option.de}</div>
                <div className="text-sm mt-2 leading-relaxed">{feedback.option.fb}</div>
              </div>
              <Button variant="primary" className="w-full mt-3" onClick={proceed}>
                {feedback.option.q === 'wrong' && feedback.option.next === undefined ? 'Nochmal versuchen' : 'Weiter'} <Icon name="next" size={16} />
              </Button>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="mt-8 border-t border-ink/70 pt-5 fade-in">
          <div className="eyebrow mb-1">Gespräch beendet</div>
          <div className="serif text-2xl">
            {score.best} von {score.turns} Antworten sehr natürlich
          </div>
          <div className="text-sm text-ink-2 mt-1">
            {score.ok > 0 && `${score.ok} verständlich, aber verbesserbar. `}
            {score.wrong > 0 && `${score.wrong}× zuerst unpassend gewählt.`}
          </div>
          <Notice>Die Bewertung bezieht sich auf Ihre erste Wahl pro Frage. Es gibt im echten Leben oft mehrere richtige Antworten.</Notice>
          <div className="mt-4 grid gap-2">
            <Button variant="primary" onClick={start}>
              Nochmal spielen
            </Button>
            <Button variant="ghost" onClick={() => setMode('read')}>
              Mustergespräch lesen und anhören
            </Button>
            <Button variant="quiet" onClick={onExit}>
              Zurück
            </Button>
          </div>
        </div>
      )}
      <div ref={bottom} />
    </div>
  )
}
