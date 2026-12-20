import { useMemo, useState } from 'react'
import { LESSON_MAP } from '../data/lessons'
import { getPhrase } from '../data/phrases'
import { CULTURE, PATTERNS } from '../data/guides'
import { SCENARIO_MAP } from '../data/scenarios'
import { KANA_MAP } from '../data/kana'
import { useStore } from '../lib/store'
import { useAudio, useStudyTimer } from '../lib/hooks'
import { finalTest, kanaQuestion, lessonListening, lessonReview, shuffle } from '../lib/exercises'
import { href, navigate } from '../lib/router'
import { isoDate } from '../lib/state'
import { Button, Eyebrow, Icon, ProgressBar } from '../components/ui'
import { AudioMessage, PhraseCard, Romaji } from '../components/phrase'
import { MiniDialogue, Quiz, QuizSummary, RecallSession, type QuizResult } from '../components/exercise'
import type { Category, Lesson } from '../data/types'

type Step = 'intro' | 'kana' | 'phrases' | 'listen' | 'recall' | 'dialogue' | 'review' | 'done'

const STEP_LABEL: Record<Step, string> = {
  intro: 'Ziele',
  kana: 'Schrift',
  phrases: 'Ausdrücke',
  listen: 'Hören',
  recall: 'Erinnern',
  dialogue: 'Dialog',
  review: 'Wiederholung',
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
  const steps = useMemo<Step[]>(() => ['intro', ...(lesson.kana ? (['kana'] as Step[]) : []), 'phrases', 'listen', 'recall', 'dialogue', 'review', 'done'], [lesson])
  const [idx, setIdx] = useState(0)
  const step = steps[idx]
  const go = (d: number) => {
    setIdx((i) => Math.max(0, Math.min(steps.length - 1, i + d)))
    window.scrollTo(0, 0)
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-1">
        <a href={href('/learn')} className="text-sm text-ink-2 inline-flex items-center gap-1 min-h-11">
          <Icon name="back" size={16} /> Übersicht
        </a>
        <span className="eyebrow">
          Tag {lesson.day} · Woche {lesson.week}
        </span>
      </div>
      <h1 className="serif text-[2rem] leading-tight">{lesson.title}</h1>
      <div className="text-ink-2">{lesson.subtitle}</div>

      <div className="mt-4 mb-6">
        <ProgressBar value={idx / (steps.length - 1)} />
        <div className="flex gap-3 mt-2 overflow-x-auto no-scrollbar text-[0.7rem] uppercase tracking-wider">
          {steps.map((s, i) => (
            <button key={s} type="button" onClick={() => setIdx(i)} className={`shrink-0 min-h-8 ${i === idx ? 'text-terra font-semibold' : i < idx ? 'text-ink-2' : 'text-stone'}`}>
              {STEP_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="fade-in" key={step}>
        {step === 'intro' && <IntroStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'kana' && <KanaStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'phrases' && <PhrasesStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'listen' && <QuizStep make={() => lessonListening(lesson.items, 4)} intro="Hören Sie genau hin und wählen Sie die passende Bedeutung oder Antwort." onNext={() => go(1)} />}
        {step === 'recall' && <RecallStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'dialogue' && <DialogueStep lesson={lesson} onNext={() => go(1)} />}
        {step === 'review' && (lesson.final ? <FinalStep onNext={() => go(1)} /> : <QuizStep make={() => lessonReview(lesson.items, 5)} intro="Welcher Satz passt zur Situation?" onNext={() => go(1)} />)}
        {step === 'done' && <DoneStep lesson={lesson} />}
      </div>

      {step !== 'done' && step !== 'intro' && (
        <div className="mt-10 flex justify-between border-t border-rule pt-4">
          <Button variant="quiet" onClick={() => go(-1)}>
            <Icon name="back" size={16} /> Zurück
          </Button>
          <Button variant="quiet" onClick={() => go(1)}>
            Überspringen <Icon name="next" size={16} />
          </Button>
        </div>
      )}
    </div>
  )
}

function IntroStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div>
      <Eyebrow className="mb-2">Lernziele · ca. {lesson.minutes} Minuten</Eyebrow>
      <ul className="space-y-2 mb-8">
        {lesson.objectives.map((o, i) => (
          <li key={i} className="flex gap-3 leading-snug">
            <span className="text-terra serif tabular-nums">{i + 1}</span>
            <span>{o}</span>
          </li>
        ))}
      </ul>
      <Eyebrow className="mb-3">Kurz erklärt</Eyebrow>
      <div className="space-y-5">
        {lesson.notes.map((n, i) => (
          <div key={i} className="border-l-2 border-forest pl-4">
            <div className="serif text-lg leading-snug">{n.title}</div>
            <p lang="de" className="text-[0.95rem] text-ink-2 leading-relaxed mt-1">
              {n.body}
            </p>
          </div>
        ))}
      </div>
      {(lesson.patterns?.length || lesson.culture?.length) && (
        <div className="mt-8 grid gap-3">
          {lesson.patterns?.map((pid) => {
            const p = PATTERNS.find((x) => x.id === pid)!
            return (
              <a key={pid} href={href(`/guide/patterns#${pid}`)} className="block border border-rule bg-card px-4 py-3 hover:border-ink/60">
                <Eyebrow>Satzmuster</Eyebrow>
                <span lang="ja" className="jp text-lg mr-2">
                  {p.pattern}
                </span>
                <span className="text-sm text-ink-2">{p.meaning}</span>
              </a>
            )
          })}
          {lesson.culture?.map((cid) => {
            const c = CULTURE.find((x) => x.id === cid)!
            return (
              <details key={cid} className="border border-rule bg-card px-4 py-3">
                <summary className="cursor-pointer list-none">
                  <Eyebrow>Kultur-Notiz</Eyebrow>
                  <span className="serif text-lg">{c.title}</span>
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
      <Button variant="primary" size="lg" className="w-full mt-8" onClick={onNext}>
        Los geht’s <Icon name="next" size={18} />
      </Button>
    </div>
  )
}

function KanaStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const kana = lesson.kana!
  const { update } = useStore()
  const audio = useAudio()
  const [drill, setDrill] = useState<'table' | 'quiz' | 'done'>('table')
  const [results, setResults] = useState<QuizResult[]>([])
  const qs = useMemo(() => shuffle(kana.chars).slice(0, 6).map((c) => kanaQuestion(c, kana.chars)), [kana])

  const saveKana = (r: QuizResult[]) => {
    update((s) => {
      const k = { ...s.kana }
      for (const x of r) {
        const ch = x.question.display!
        const prev = k[ch] ?? { c: 0, w: 0 }
        k[ch] = x.correct ? { ...prev, c: prev.c + 1 } : { ...prev, w: prev.w + 1 }
      }
      return { ...s, kana: k }
    })
  }

  if (drill === 'quiz') return <Quiz questions={qs} onDone={(r) => { setResults(r); saveKana(r); setDrill('done') }} />
  if (drill === 'done') return <QuizSummary results={results} onContinue={onNext} />

  return (
    <div>
      <Eyebrow className="mb-1">{kana.script === 'hiragana' ? 'Hiragana' : 'Katakana'} · neue Zeichen</Eyebrow>
      <p className="text-sm text-ink-2 mb-4">Tippen Sie auf ein Zeichen, um es zu hören.</p>
      <div className="grid grid-cols-5 gap-px bg-rule border border-rule">
        {kana.chars.map((c) => (
          <button key={c} type="button" onClick={() => audio.play({ ja: c }, c)} className={`bg-card py-3 flex flex-col items-center hover:bg-paper-2 ${audio.playing === c ? 'bg-moss' : ''}`}>
            <span lang="ja" className="jp text-[2rem] leading-none">
              {c}
            </span>
            <span className="serif italic text-sm text-ink-2 mt-1">{KANA_MAP[c]}</span>
          </button>
        ))}
      </div>
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      {kana.words && (
        <div className="mt-6">
          <Eyebrow className="mb-2">Lesebeispiele</Eyebrow>
          <ul className="divide-y divide-rule border-y border-rule">
            {kana.words.map((w) => (
              <li key={w.ja}>
                <button type="button" onClick={() => audio.play(w, w.ja)} className="w-full text-left py-2.5 flex items-baseline gap-3">
                  <span lang="ja" className="jp text-xl w-32 shrink-0">
                    {w.ja}
                  </span>
                  <span className="serif italic text-ink-2">{w.romaji}</span>
                  <span className="text-sm text-ink ml-auto">{w.de}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button variant="primary" size="lg" className="w-full mt-6" onClick={() => setDrill('quiz')}>
        Zeichen üben (6 Fragen)
      </Button>
    </div>
  )
}

function PhrasesStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const phrases = lesson.items.map(getPhrase)
  const audio = useAudio()
  const playing = audio.playing === 'all'
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <Eyebrow>{phrases.length} Ausdrücke</Eyebrow>
        <Button size="sm" variant="ghost" onClick={() => (playing ? audio.stop() : audio.playAll(phrases, 'all'))}>
          <Icon name={playing ? 'stop' : 'play'} size={14} /> {playing ? 'Stopp' : 'Alle nacheinander'}
        </Button>
      </div>
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      <div className="space-y-4">
        {phrases.map((p) => (
          <PhraseCard key={p.id} phrase={p} />
        ))}
      </div>
      <Button variant="primary" size="lg" className="w-full mt-8" onClick={onNext}>
        Weiter zum Hören <Icon name="next" size={18} />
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
        <div className="serif text-2xl">Gut gemacht.</div>
        <p className="text-ink-2 mt-2">
          {done.knew} gewusst · {done.unsure} unsicher · {done.didnt} nicht gewusst. Diese Phrasen kommen jetzt in Ihre Wiederholung – Schwieriges öfter, Sicheres seltener.
        </p>
        <Button variant="primary" size="lg" className="w-full mt-6" onClick={onNext}>
          Weiter zum Dialog <Icon name="next" size={18} />
        </Button>
      </div>
    )
  return <RecallSession ids={ids} onDone={setDone} />
}

function DialogueStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div>
      <Eyebrow className="mb-3">Mini-Dialog</Eyebrow>
      <MiniDialogue lines={lesson.dialogue} roles={lesson.roles} />
      {lesson.scenarios && lesson.scenarios.length > 0 && (
        <div className="mt-8">
          <Eyebrow className="mb-2">Jetzt selbst sprechen – Simulation</Eyebrow>
          <div className="grid gap-2">
            {lesson.scenarios.map((id) => (
              <a key={id} href={href(`/practice/scenario/${id}`)} className="flex items-center justify-between border border-rule bg-card px-4 py-3 hover:border-ink/60">
                <span className="serif text-lg">{SCENARIO_MAP[id].title}</span>
                <Icon name="next" size={16} />
              </a>
            ))}
          </div>
          <div className="text-xs text-stone mt-2">Öffnet die Simulation. Mit „Zurück“ im Browser kommen Sie hierher zurück.</div>
        </div>
      )}
      <Button variant="primary" size="lg" className="w-full mt-8" onClick={onNext}>
        Zur Wiederholung <Icon name="next" size={18} />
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
      <p className="text-sm text-ink-2 mb-4">20 gemischte Fragen aus allen Bereichen. Ihr Ergebnis erscheint danach unter „Fortschritt“.</p>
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
    <div className="text-center py-6">
      <div lang="ja" className="jp text-[3.5rem] text-forest leading-none">
        {lesson.final ? '合格' : '完了'}
      </div>
      <Romaji text={lesson.final ? 'gōkaku – bestanden' : 'kanryō – abgeschlossen'} className="mt-2" />
      <h2 className="serif text-2xl mt-4">{lesson.final ? 'Sie sind bereit für Japan.' : `Tag ${lesson.day} geschafft.`}</h2>
      <p className="text-ink-2 mt-2 max-w-md mx-auto leading-relaxed">
        {lesson.items.length} Ausdrücke sind jetzt in Ihrer Wiederholung. Morgen oder übermorgen tauchen sie wieder auf – genau dann, wenn Sie sie fast vergessen hätten.
      </p>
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
          <div className="text-sm text-forest inline-flex items-center justify-center gap-1">
            <Icon name="check" size={16} /> Gespeichert
          </div>
          {next && (
            <Button variant="primary" onClick={() => navigate(`/lesson/${next}`)}>
              Nächste Lektion (Tag {next})
            </Button>
          )}
          <Button variant="ghost" onClick={() => navigate('/today')}>
            Zur Startseite
          </Button>
        </div>
      )}
    </div>
  )
}
