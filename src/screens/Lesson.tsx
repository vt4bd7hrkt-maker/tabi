import { useCallback, useMemo, useState } from 'react'
import { LESSON_MAP } from '../data/lessons'
import { getPhrase } from '../data/phrases'
import { CULTURE, PATTERNS } from '../data/guides'
import { SCENARIO_MAP } from '../data/scenarios'
import { useStore } from '../lib/store'
import { useStudyTimer } from '../lib/hooks'
import { finalTest, lessonListening, lessonReview, shuffle } from '../lib/exercises'
import { href, navigate, useBackHandler } from '../lib/router'
import { isoDate } from '../lib/state'
import { Button, Eyebrow, Icon, ProgressBar, Window } from '../components/ui'
import { PhraseCard } from '../components/phrase'
import { MiniDialogue, Quiz, QuizSummary, RecallSession, type QuizResult } from '../components/exercise'
import type { Category, Lesson } from '../data/types'

type Step = 'intro' | 'phrases' | 'listen' | 'recall' | 'dialogue' | 'review' | 'done'

const STEP_LABEL: Record<Step, string> = {
  intro: 'Worum es geht',
  phrases: 'Sätze lernen',
  listen: 'Hören',
  recall: 'Selbst sagen',
  dialogue: 'Gespräch',
  review: 'Kurzer Test',
  done: 'Geschafft',
}

export function LessonScreen({ day }: { day: number }) {
  const lesson = LESSON_MAP[day]
  if (!lesson) {
    return (
      <div>
        <p>Diese Lektion gibt es nicht.</p>
        <a className="underline" href={href('/learn')}>
          Zur Übersicht
        </a>
      </div>
    )
  }
  return <LessonPlayer key={day} lesson={lesson} />
}

function LessonPlayer({ lesson }: { lesson: Lesson }) {
  useStudyTimer(true)
  const steps = useMemo<Step[]>(() => ['intro', 'phrases', 'listen', 'recall', 'dialogue', 'review', 'done'], [])
  const [idx, setIdx] = useState(0)
  const step = steps[idx]
  const go = (d: number) => {
    setIdx((i) => Math.max(0, Math.min(steps.length - 1, i + d)))
    window.scrollTo(0, 0)
  }

  // Zurück im Kopf der App: erst einen Schritt zurück, im ersten Schritt zur Übersicht
  const back = useCallback(() => {
    if (idx === 0) return false
    setIdx(idx - 1)
    window.scrollTo(0, 0)
    return true
  }, [idx])
  useBackHandler(back)
  const shown = steps.length - 1 // „Geschafft“ zählt nicht als Schritt

  return (
    <div>
      <div className="mono text-xs text-ink-2 mt-1">
        Tag {lesson.day} · {step === 'done' ? 'fertig' : `Schritt ${idx + 1} von ${shown}: ${STEP_LABEL[step]}`}
      </div>
      <h1 className="display font-bold text-[2rem] leading-[1.05] mt-1">{lesson.title}</h1>
      <div className="mt-3 mb-6">
        <ProgressBar value={idx / shown} label={`Schritt ${Math.min(idx + 1, shown)} von ${shown}`} />
      </div>

      <div className="fade-in" key={step}>
        {step === 'intro' && <IntroStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'phrases' && <PhrasesStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'listen' && <QuizStep make={() => lessonListening(lesson.items, 4)} intro="Hören und die passende Bedeutung oder Antwort wählen." onNext={() => go(1)} />}
        {step === 'recall' && <RecallStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'dialogue' && <DialogueStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'review' && (lesson.final ? <FinalStep onNext={() => go(1)} /> : <QuizStep make={() => lessonReview(lesson.items, 5)} intro="Welcher Satz passt zur Situation?" onNext={() => go(1)} />)}
        {step === 'done' && <DoneStep lesson={lesson} />}
      </div>
    </div>
  )
}

function IntroStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div className="space-y-4">
      <Window title={`ziele · ca. ${lesson.minutes} min`} tone="sky">
        <ul className="space-y-2">
          {lesson.objectives.map((o, i) => (
            <li key={i} className="flex gap-3 leading-snug">
              <span className="display font-bold tabular-nums">{i + 1}</span>
              <span>{o}</span>
            </li>
          ))}
        </ul>
      </Window>
      {lesson.notes.length > 0 && (
        <Window title="kurz erklärt">
          <div className="space-y-4">
            {lesson.notes.map((n, i) => (
              <div key={i}>
                <div className="display font-bold leading-snug">{n.title}</div>
                <p lang="de" className="text-[0.95rem] text-ink-2 leading-relaxed mt-0.5">
                  {n.body}
                </p>
              </div>
            ))}
          </div>
        </Window>
      )}
      {(lesson.patterns?.length || lesson.culture?.length) && (
        <div className="grid gap-3">
          {lesson.patterns?.map((pid) => {
            const p = PATTERNS.find((x) => x.id === pid)!
            return (
              <a key={pid} href={href(`/guide/patterns#${pid}`)} className="press block win !rounded-[12px] px-4 py-3 bg-butter-soft">
                <Eyebrow>Satzmuster</Eyebrow>
                <span className="display font-bold text-lg mr-2">{p.pattern}</span>
                <span className="text-sm text-ink-2">{p.meaning}</span>
              </a>
            )
          })}
          {lesson.culture?.map((cid) => {
            const c = CULTURE.find((x) => x.id === cid)!
            return (
              <details key={cid} className="win !rounded-[12px] px-4 py-3">
                <summary className="cursor-pointer list-none">
                  <Eyebrow>Kultur</Eyebrow>
                  <span className="display font-bold text-lg">{c.title}</span>
                </summary>
                <ul className="mt-2 space-y-2 text-sm text-ink-2 leading-relaxed">
                  {c.body.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </details>
            )
          })}
        </div>
      )}
      <Button variant="primary" size="lg" className="w-full" onClick={onNext}>
        Los geht’s <Icon name="next" size={18} />
      </Button>
    </div>
  )
}

function PhrasesStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const phrases = lesson.items.map(getPhrase)
  return (
    <div>
      <div className="space-y-4">
        {phrases.map((p) => (
          <PhraseCard key={p.id} phrase={p} />
        ))}
      </div>
      <Button variant="primary" size="lg" className="w-full mt-8" onClick={onNext}>
        Weiter <Icon name="next" size={18} />
      </Button>
    </div>
  )
}

function QuizStep({ make, intro, onNext }: { make: () => ReturnType<typeof lessonReview>; intro: string; onNext: () => void }) {
  const [qs] = useState(make)
  const [results, setResults] = useState<QuizResult[] | null>(null)
  if (results) return <QuizSummary results={results} onContinue={onNext} />
  return (
    <div>
      <p className="text-sm text-ink-2 mb-4">{intro}</p>
      <Quiz questions={qs} onDone={setResults} />
    </div>
  )
}

function RecallStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const [ids] = useState(() => shuffle(lesson.items.filter((id) => !getPhrase(id).listen || lesson.items.length < 6)).slice(0, 6))
  const [done, setDone] = useState<null | Record<string, number>>(null)
  if (done)
    return (
      <div className="fade-in">
        <div className="display font-bold text-2xl">Gut gemacht.</div>
        <p className="text-ink-2 mt-2">
          {done.knew} gewusst · {done.unsure} unsicher · {done.didnt} nicht gewusst
        </p>
        <Button variant="primary" size="lg" className="w-full mt-6" onClick={onNext}>
          Weiter <Icon name="next" size={18} />
        </Button>
      </div>
    )
  return <RecallSession ids={ids} onDone={setDone} />
}

function DialogueStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div>
      <MiniDialogue lines={lesson.dialogue} roles={lesson.roles} />
      {lesson.scenarios && lesson.scenarios.length > 0 && (
        <div className="mt-8">
          <Eyebrow className="mb-2">Selbst ausprobieren</Eyebrow>
          <div className="grid gap-2">
            {lesson.scenarios.map((id) => (
              <a key={id} href={href(`/practice/scenario/${id}`)} className="press flex items-center justify-between win !rounded-[12px] bg-moss px-4 py-3">
                <span className="display font-bold text-lg">{SCENARIO_MAP[id].title}</span>
                <Icon name="next" size={16} />
              </a>
            ))}
          </div>
        </div>
      )}
      <Button variant="primary" size="lg" className="w-full mt-8" onClick={onNext}>
        Weiter <Icon name="next" size={18} />
      </Button>
    </div>
  )
}

function FinalStep({ onNext }: { onNext: () => void }) {
  const { update } = useStore()
  const [qs] = useState(() => finalTest(20))
  const [results, setResults] = useState<QuizResult[] | null>(null)
  const finish = (r: QuizResult[]) => {
    setResults(r)
    const byCat: Partial<Record<Category, { correct: number; total: number }>> = {}
    for (const x of r) {
      const c = x.question.cat
      if (!c) continue
      const prev = byCat[c] ?? { correct: 0, total: 0 }
      byCat[c] = { correct: prev.correct + (x.correct ? 1 : 0), total: prev.total + 1 }
    }
    update((s) => ({ ...s, final: { date: isoDate(), score: r.filter((x) => x.correct).length, total: r.length, byCat } }))
  }
  if (results) return <QuizSummary results={results} onContinue={onNext} label="Abschließen" />
  return (
    <div>
      <p className="text-sm text-ink-2 mb-4">20 gemischte Fragen aus allen Bereichen.</p>
      <Quiz questions={qs} onDone={finish} />
    </div>
  )
}

function DoneStep({ lesson }: { lesson: Lesson }) {
  const { state, completeLesson } = useStore()
  const already = !!state.completed[lesson.day]
  const [saved, setSaved] = useState(already)
  const next = lesson.day < 42 ? lesson.day + 1 : null
  return (
    <Window title="geschafft" tone="butter" bodyClass="p-6 text-center">
      <div className="display font-bold text-[2.6rem] leading-none">{lesson.final ? 'Gōkaku!' : 'Otsukaresama!'}</div>
      <div className="mono text-sm text-ink-2 mt-2">{lesson.final ? 'bestanden' : 'gut gemacht'}</div>
      <h2 className="display font-bold text-xl mt-4">{lesson.final ? 'Bereit für Japan.' : `Tag ${lesson.day} erledigt.`}</h2>
      <p className="text-ink-2 mt-1">{lesson.items.length} Sätze sind jetzt in der Wiederholung.</p>
      {!saved ? (
        <Button
          variant="primary"
          size="lg"
          className="mt-8 w-full"
          onClick={() => {
            completeLesson(lesson.day, lesson.items)
            setSaved(true)
          }}
        >
          Lektion abschließen
        </Button>
      ) : (
        <div className="mt-8 grid gap-2">
          <div className="text-sm font-semibold inline-flex items-center justify-center gap-1">
            <Icon name="check" size={16} /> Gespeichert
          </div>
          {next && (
            <Button variant="primary" onClick={() => navigate(`/lesson/${next}`)}>
              Nächste Lektion (Tag {next})
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/today')}>
            Zur Startseite
          </Button>
        </div>
      )}
    </Window>
  )
}
