import { useEffect, useMemo, useState } from 'react'
import type { DialogueLine } from '../data/types'
import { resolveLine } from '../lib/dialogue'
import { getPhrase } from '../data/phrases'
import type { Question } from '../lib/exercises'
import type { Grade } from '../lib/srs'
import { useAudio } from '../lib/hooks'
import { useStore } from '../lib/store'
import { AudioMessage, JaText, PhraseCard, Romaji } from './phrase'
import { Button, Icon, ProgressBar } from './ui'

export interface QuizResult {
  question: Question
  correct: boolean
}

/** Multiple-Choice-Quiz für Hör-, Antwort-, Auswahl- und Kana-Fragen */
export function Quiz({ questions, onDone, autoplay }: { questions: Question[]; onDone: (r: QuizResult[]) => void; autoplay?: boolean }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [results, setResults] = useState<QuizResult[]>([])
  const audio = useAudio()
  const q = questions[i]

  useEffect(() => {
    if (q?.audio && (autoplay || q.kind === 'listen-meaning' || q.kind === 'listen-response')) {
      // Hörfragen spielen automatisch ab (nach einer Nutzerinteraktion – iOS-kompatibel)
      audio.play(q.audio, q.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  if (!q) return null
  const isListen = q.kind === 'listen-meaning' || q.kind === 'listen-response'

  const choose = (idx: number) => {
    if (picked !== null) return
    setPicked(idx)
    setResults((r) => [...r, { question: q, correct: q.choices[idx].correct }])
  }
  const next = () => {
    if (i + 1 >= questions.length) {
      onDone(results)
      return
    }
    setPicked(null)
    setI(i + 1)
  }

  return (
    <div className="fade-in" key={q.id + i}>
      <div className="flex items-center gap-3 mb-4">
        <ProgressBar value={i / questions.length} />
        <span className="text-xs text-stone tabular-nums shrink-0">
          {i + 1}/{questions.length}
        </span>
      </div>
      <div className="eyebrow mb-2">{q.prompt}</div>
      {q.kind === 'kana' && q.display && (
        <div lang="ja" className="jp text-[5rem] leading-none text-center py-6">
          {q.display}
        </div>
      )}
      {q.kind === 'choose-japanese' && q.display && <div className="serif text-[1.35rem] leading-snug mb-2">„{q.display}“</div>}
      {q.audio && (
        <div className="flex gap-2 my-3">
          <Button variant={isListen ? 'primary' : 'ghost'} onClick={() => audio.play(q.audio!, q.id)}>
            <Icon name={isListen ? 'replay' : 'play'} size={16} /> {isListen ? 'Nochmal' : 'Anhören'}
          </Button>
          {isListen && (
            <Button variant="ghost" onClick={() => audio.play(q.audio!, `${q.id}-s`, true)}>
              <Icon name="slow" size={16} /> Langsam
            </Button>
          )}
        </div>
      )}
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      {isListen && audio.message && picked === null && q.audio && (
        <div className="text-sm text-ink-2 mb-2">
          Text statt Audio: <span lang="ja" className="jp">{q.audio.ja}</span>
        </div>
      )}
      <div className="grid gap-2 mt-3">
        {q.choices.map((c, idx) => {
          const state = picked === null ? 'idle' : c.correct ? 'correct' : picked === idx ? 'wrong' : 'dim'
          const cls =
            state === 'correct'
              ? 'border-forest bg-moss'
              : state === 'wrong'
                ? 'border-terra bg-terra-soft'
                : state === 'dim'
                  ? 'border-rule opacity-50'
                  : 'border-rule bg-card hover:border-ink/60'
          return (
            <button key={idx} type="button" onClick={() => choose(idx)} disabled={picked !== null} className={`text-left min-h-14 px-4 py-3 border rounded-[3px] transition-colors ${cls}`}>
              {q.kind === 'kana' ? (
                <span className="serif text-xl">{c.label}</span>
              ) : /[\u3040-\u30ff\u4e00-\u9faf]/.test(c.label) ? (
                <>
                  <span lang="ja" className="jp text-[1.15rem] block">
                    {c.label}
                  </span>
                  {c.sub && <Romaji text={c.sub} className="text-sm" />}
                </>
              ) : (
                <span>{c.label}</span>
              )}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <div className="mt-4 fade-in">
          <div className={`text-sm font-medium ${q.choices[picked].correct ? 'text-forest' : 'text-terra'}`}>{q.choices[picked].correct ? 'Richtig.' : 'Nicht ganz.'}</div>
          {q.explain && <div lang="ja" className="text-sm text-ink-2 mt-1 leading-relaxed">{q.explain}</div>}
          <Button variant="primary" className="mt-4 w-full" onClick={next}>
            {i + 1 >= questions.length ? 'Auswerten' : 'Weiter'} <Icon name="next" size={16} />
          </Button>
        </div>
      )}
    </div>
  )
}

export function QuizSummary({ results, onContinue, label = 'Weiter' }: { results: QuizResult[]; onContinue: () => void; label?: string }) {
  const correct = results.filter((r) => r.correct).length
  const wrong = results.filter((r) => !r.correct)
  return (
    <div className="fade-in">
      <div className="serif text-3xl">
        {correct} <span className="text-stone">von</span> {results.length}
      </div>
      <div className="text-sm text-ink-2 mt-1">richtig beantwortet</div>
      {wrong.length > 0 && (
        <div className="mt-5">
          <div className="eyebrow mb-2">Noch einmal ansehen</div>
          <ul className="divide-y divide-rule border-y border-rule">
            {wrong.map((r) => {
              const p = r.question.phraseId ? getPhrase(r.question.phraseId) : null
              return (
                <li key={r.question.id} className="py-2">
                  {p ? (
                    <>
                      <div lang="ja" className="jp text-lg">{p.ja}</div>
                      <div className="text-sm text-ink-2">{p.de}</div>
                    </>
                  ) : (
                    <div className="text-sm">
                      <span lang="ja" className="jp text-lg mr-2">{r.question.display}</span>
                      {r.question.choices.find((c) => c.correct)?.label}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
      <Button variant="primary" className="mt-6 w-full" onClick={onContinue}>
        {label} <Icon name="next" size={16} />
      </Button>
    </div>
  )
}

/** Aktives Erinnern: Deutsch → selbst überlegen → aufdecken → bewerten */
export function RecallSession({ ids, onDone, requeueWrong = true }: { ids: string[]; onDone: (stats: Record<Grade, number>) => void; requeueWrong?: boolean }) {
  const { gradePhrase } = useStore()
  const [queue, setQueue] = useState(ids)
  const [revealed, setRevealed] = useState(false)
  const [stats, setStats] = useState<Record<Grade, number>>({ knew: 0, unsure: 0, didnt: 0 })
  const [requeued, setRequeued] = useState<Set<string>>(new Set())
  const total = ids.length
  const current = queue[0]
  const phrase = useMemo(() => (current ? getPhrase(current) : null), [current])

  useEffect(() => {
    if (!current) onDone(stats)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  if (!phrase) return null

  const rate = (g: Grade) => {
    gradePhrase(phrase.id, g)
    setStats((s) => ({ ...s, [g]: s[g] + 1 }))
    setRevealed(false)
    const rest = queue.slice(1)
    if (g === 'didnt' && requeueWrong && !requeued.has(phrase.id)) {
      setRequeued(new Set(requeued).add(phrase.id))
      setQueue([...rest, phrase.id])
    } else {
      setQueue(rest)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <ProgressBar value={Math.max(0, (total - queue.length) / total)} />
        <span className="text-xs text-stone tabular-nums shrink-0">noch {queue.length}</span>
      </div>
      <div className="eyebrow mb-2">Wie sagt man das auf Japanisch? Erst überlegen, dann aufdecken.</div>
      <PhraseCard
        key={phrase.id + queue.length}
        phrase={phrase}
        hidden={!revealed}
        onReveal={() => setRevealed(true)}
        showMeta={false}
        footer={
          revealed ? (
            <div className="mt-5 pt-4 border-t border-rule">
              <div className="eyebrow mb-2">Wie gut wussten Sie es?</div>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="primary" onClick={() => rate('knew')}>
                  Wusste ich
                </Button>
                <Button variant="secondary" onClick={() => rate('unsure')}>
                  Unsicher
                </Button>
                <Button variant="ghost" className="!border-terra/60 !text-terra" onClick={() => rate('didnt')}>
                  Nicht gewusst
                </Button>
              </div>
            </div>
          ) : null
        }
      />
    </div>
  )
}

/** Mini-Dialog mit Einzel- und Gesamtwiedergabe */
export function MiniDialogue({ lines, roles }: { lines: DialogueLine[]; roles: [string, string] }) {
  const resolved = useMemo(() => lines.map(resolveLine), [lines])
  const [active, setActive] = useState(-1)
  const [showDe, setShowDe] = useState(false)
  const audio = useAudio()
  const playingAll = audio.playing === 'dialogue' || audio.playing === 'dialogue-slow'
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <Button variant="primary" onClick={() => (playingAll ? audio.stop() : audio.playAll(resolved, 'dialogue', setActive))}>
          <Icon name={playingAll ? 'stop' : 'play'} size={16} /> {playingAll ? 'Stopp' : 'Ganzen Dialog anhören'}
        </Button>
        <Button variant="ghost" onClick={() => audio.playAll(resolved, 'dialogue-slow', setActive, true)}>
          <Icon name="slow" size={16} /> Langsam
        </Button>
        <Button variant="quiet" onClick={() => setShowDe((v) => !v)}>
          {showDe ? 'Deutsch ausblenden' : 'Deutsch zeigen'}
        </Button>
      </div>
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      <ol className="space-y-3 mt-2">
        {resolved.map((l, idx) => (
          <li key={idx} className={`flex flex-col ${l.speaker === 'A' ? 'items-start' : 'items-end'}`}>
            <div className={`text-[0.65rem] uppercase tracking-wider mb-1 ${l.speaker === 'A' ? 'text-forest' : 'text-terra'}`}>{l.speaker === 'A' ? roles[0] : roles[1]}</div>
            <button
              type="button"
              onClick={() => {
                setActive(idx)
                audio.play(l, `dl-${idx}`)
              }}
              className={`max-w-[88%] min-w-0 text-left border px-3 py-2 rounded-[3px] transition-colors ${active === idx ? 'border-forest bg-moss/60' : l.speaker === 'A' ? 'border-forest/30 bg-moss/30' : 'border-rule bg-card'}`}
            >
              <JaText text={l.ja} size="md" />
              <Romaji text={l.romaji} className="text-sm" />
              {showDe && <div className="text-sm text-ink-2 mt-0.5">{l.de}</div>}
            </button>
          </li>
        ))}
      </ol>
      <div className="text-xs text-stone mt-3">Tippen Sie auf eine Zeile, um sie einzeln zu hören.</div>
    </div>
  )
}
