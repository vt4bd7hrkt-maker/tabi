import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { useAudio, useStudyTimer } from '../lib/hooks'
import { dueQueue, isWeak } from '../lib/srs'
import { href, navigate } from '../lib/router'
import { listeningSet, shuffle } from '../lib/exercises'
import { listenJapanese, recognitionSupported, similarity, stopRecognition, type RecognitionOutcome } from '../lib/recognition'
import { PHRASES, getPhrase, CATEGORY_LABELS } from '../data/phrases'
import { SCENARIOS, SCENARIO_MAP } from '../data/scenarios'
import { Button, Eyebrow, Icon, Notice, PageTitle, Window } from '../components/ui'
import { AudioMessage, Say } from '../components/phrase'
import { Quiz, QuizSummary, RecallSession, type QuizResult } from '../components/exercise'
import { ScenarioPlayer } from '../components/scenario'
import type { Grade } from '../lib/srs'
import type { Category } from '../data/types'

function BackLink({ to = '/practice', label = 'Üben' }: { to?: string; label?: string }) {
  return (
    <a href={href(to)} className="text-sm font-medium inline-flex items-center gap-1 min-h-11 mb-1">
      <Icon name="back" size={16} /> {label}
    </a>
  )
}

export function PracticeScreen({ mode, param }: { mode?: string; param?: string }) {
  switch (mode) {
    case 'review':
      return <ReviewMode />
    case 'recall':
      return <RecallMode set={param} />
    case 'listening':
      return <ListeningMode level={param} />
    case 'speaking':
      return <SpeakingMode />
    case 'scenario':
      return param && SCENARIO_MAP[param] ? <ScenarioMode id={param} /> : <ScenarioList />
    default:
      return <PracticeHub />
  }
}

function PracticeHub() {
  const { state } = useStore()
  const due = dueQueue(state.cards, undefined, 999).length
  const learned = Object.keys(state.cards).length
  const weak = Object.values(state.cards).filter(isWeak).length
  const tiles = [
    { to: '/practice/review', icon: 'refresh', title: 'Wiederholen', text: due ? `${due} fällig` : 'nichts fällig', tone: 'bg-butter', disabled: !due },
    { to: '/practice/scenario', icon: 'chat', title: 'Gespräche', text: `${SCENARIOS.length} Situationen`, tone: 'bg-sky' },
    { to: '/practice/recall', icon: 'cards', title: 'Abfragen', text: 'Deutsch → Japanisch', tone: 'bg-card' },
    { to: '/practice/listening', icon: 'headphones', title: 'Hören', text: 'Verstehen & antworten', tone: 'bg-moss' },
    { to: '/practice/speaking', icon: 'mic', title: 'Sprechen', text: 'Laut sagen', tone: 'bg-terra-soft' },
  ]
  return (
    <div>
      <PageTitle title="Üben" sub={`${learned} Sätze gelernt · ${weak} unsicher`} />
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t, i) => (
          <a
            key={t.to}
            href={href(t.to)}
            aria-disabled={t.disabled}
            className={`press win !rounded-[14px] p-4 min-h-32 flex flex-col ${t.tone} ${i === 0 ? 'col-span-2 min-h-24' : ''} ${t.disabled ? 'opacity-70' : ''}`}
          >
            <Icon name={t.icon} size={26} />
            <span className="display font-bold text-[1.2rem] mt-auto leading-tight">{t.title}</span>
            <span className="text-sm text-ink-2">{t.text}</span>
          </a>
        ))}
      </div>
      <p className="mono text-xs text-ink-2 mt-5 leading-relaxed">
        Wiederholung: „Wusste ich“ → Satz kommt nach 1, 2, 4, 7, 14, 30 Tagen wieder. „Unsicher“ → morgen. „Nicht gewusst“ → heute nochmal.
      </p>
    </div>
  )
}

function SessionDone({ stats, onAgain }: { stats: Record<Grade, number>; onAgain?: () => void }) {
  return (
    <div className="fade-in">
      <div className="display font-bold text-3xl">Fertig für jetzt.</div>
      <p className="text-ink-2 mt-2">
        {stats.knew} gewusst · {stats.unsure} unsicher · {stats.didnt} nicht gewusst
      </p>
      <div className="mt-6 grid gap-2">
        {onAgain && (
          <Button variant="primary" onClick={onAgain}>
            Weitere Runde
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate('/practice')}>
          Zurück zu Üben
        </Button>
      </div>
    </div>
  )
}

function ReviewMode() {
  useStudyTimer(true)
  const { state } = useStore()
  const [round, setRound] = useState(0)
  const ids = useMemo(() => dueQueue(state.cards, undefined, 20), [round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [stats, setStats] = useState<Record<Grade, number> | null>(null)
  return (
    <div>
      <BackLink />
      <PageTitle title="Wiederholen" />
      {stats ? (
        <SessionDone stats={stats} onAgain={dueQueue(state.cards).length ? () => { setStats(null); setRound((r) => r + 1) } : undefined} />
      ) : ids.length ? (
        <RecallSession key={round} ids={ids} onDone={setStats} />
      ) : (
        <Notice>Gerade ist nichts fällig.</Notice>
      )}
    </div>
  )
}

const RECALL_SETS: { id: string; label: string }[] = [
  { id: 'learned', label: 'Alle gelernten' },
  { id: 'weak', label: 'Unsichere zuerst' },
  { id: 'favorites', label: 'Merkliste' },
]

function RecallMode({ set }: { set?: string }) {
  useStudyTimer(!!set)
  const { state } = useStore()
  const [stats, setStats] = useState<Record<Grade, number> | null>(null)
  const [round, setRound] = useState(0)
  const ids = useMemo(() => {
    if (!set) return []
    let pool: string[]
    if (set === 'learned') pool = Object.keys(state.cards)
    else if (set === 'weak') pool = Object.entries(state.cards).filter(([, c]) => isWeak(c)).map(([id]) => id)
    else if (set === 'favorites') pool = state.favorites
    else pool = PHRASES.filter((p) => p.cat === set).map((p) => p.id)
    return shuffle(pool).slice(0, 12)
  }, [set, round]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!set) {
    const cats = Object.keys(CATEGORY_LABELS) as Category[]
    return (
      <div>
        <BackLink />
        <PageTitle title="Abfragen" sub="Deutsch sehen, Japanisch sagen, aufdecken" />
        <div className="grid gap-2.5 mb-6">
          {RECALL_SETS.map((s) => (
            <a key={s.id} href={href(`/practice/recall/${s.id}`)} className="press flex items-center justify-between win !rounded-[12px] px-4 min-h-14 font-semibold">
              <span>{s.label}</span>
              <Icon name="next" size={16} />
            </a>
          ))}
        </div>
        <Eyebrow className="mb-2">Nach Situation</Eyebrow>
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <a key={c} href={href(`/practice/recall/${c}`)} className="border-2 border-ink rounded-full bg-card px-3.5 min-h-11 inline-flex items-center text-sm font-medium hover:bg-butter-soft">
              {CATEGORY_LABELS[c]}
            </a>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <BackLink to="/practice/recall" label="Auswahl" />
      <PageTitle title="Abfragen" />
      {stats ? (
        <SessionDone stats={stats} onAgain={() => { setStats(null); setRound((r) => r + 1) }} />
      ) : ids.length ? (
        <RecallSession key={round} ids={ids} onDone={setStats} />
      ) : (
        <Notice>Hier ist noch nichts drin.</Notice>
      )}
    </div>
  )
}

const LEVELS = [
  { level: 1 as const, title: 'Stufe 1 · Bedeutung', text: 'Was heißt das?' },
  { level: 2 as const, title: 'Stufe 2 · Antworten', text: 'Was sage ich darauf?' },
  { level: 3 as const, title: 'Stufe 3 · Personal', text: 'Schnelle, sehr höfliche Service-Sprache' },
]

function ListeningMode({ level }: { level?: string }) {
  useStudyTimer(!!level)
  const { state } = useStore()
  const lv = Number(level) as 1 | 2 | 3
  const [round, setRound] = useState(0)
  const [results, setResults] = useState<QuizResult[] | null>(null)
  const qs = useMemo(() => (lv ? listeningSet(lv, Object.keys(state.cards), 8) : []), [lv, round]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!lv || ![1, 2, 3].includes(lv)) {
    return (
      <div>
        <BackLink />
        <PageTitle title="Hören" />
        <div className="grid gap-2.5">
          {LEVELS.map((l) => (
            <a key={l.level} href={href(`/practice/listening/${l.level}`)} className="press block win !rounded-[12px] px-4 py-3">
              <span className="display font-bold text-lg block">{l.title}</span>
              <span className="text-sm text-ink-2">{l.text}</span>
            </a>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div>
      <BackLink to="/practice/listening" label="Stufen" />
      <PageTitle title={LEVELS[lv - 1].title} />
      {results ? (
        <QuizSummary results={results} label="Neue Runde" onContinue={() => { setResults(null); setRound((r) => r + 1) }} />
      ) : (
        <Quiz key={round} questions={qs} onDone={setResults} />
      )}
    </div>
  )
}

const RECOG_MSG: Record<string, string> = {
  unsupported: 'Dieser Browser bietet keine Spracherkennung. Nutzen Sie die Selbstbewertung.',
  'not-allowed': 'Kein Zugriff auf das Mikrofon. Erlauben Sie den Zugriff in den Browser-Einstellungen – oder nutzen Sie die Selbstbewertung.',
  'no-speech': 'Es wurde nichts erkannt. Das liegt oft an der Erkennung, nicht an Ihnen.',
  language: 'Japanische Spracherkennung ist auf diesem Gerät nicht verfügbar.',
  network: 'Die Spracherkennung braucht hier eine Internetverbindung.',
  aborted: 'Abgebrochen.',
  error: 'Die Spracherkennung hat nicht funktioniert.',
}

function SpeakingMode() {
  useStudyTimer(true)
  const { state, gradePhrase } = useStore()
  const audio = useAudio()
  const pool = useMemo(() => {
    const learned = Object.keys(state.cards).filter((id) => !getPhrase(id).listen && getPhrase(id).cat !== 'basics')
    const base = learned.length >= 5 ? learned : PHRASES.filter((p) => !p.listen && p.cat !== 'basics').map((p) => p.id)
    return shuffle(base).slice(0, 10)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [listening, setListening] = useState(false)
  const [outcome, setOutcome] = useState<RecognitionOutcome | null>(null)
  const supported = recognitionSupported()
  const p = pool[i] ? getPhrase(pool[i]) : null

  if (!p) return <div><BackLink /><SessionDone stats={{ knew: 0, unsure: 0, didnt: 0 }} /></div>

  const record = async () => {
    setOutcome(null)
    setListening(true)
    const o = await listenJapanese()
    setListening(false)
    setOutcome(o)
    setRevealed(true)
  }
  const rate = (g: Grade) => {
    gradePhrase(p.id, g)
    setRevealed(false)
    setOutcome(null)
    setI(i + 1)
  }
  const best = outcome?.ok ? Math.max(...outcome.transcripts.map((t) => similarity(t, p.ja))) : 0

  return (
    <div>
      <BackLink />
      <PageTitle title="Sprechen" sub="Laut sagen, dann selbst vergleichen" />
      <Window title={`${i + 1} / ${pool.length}`} bodyClass="p-5">
        <Eyebrow className="mb-2">Sagen Sie auf Japanisch:</Eyebrow>
        <div className="display font-bold text-[1.4rem] leading-snug">{p.de}</div>
        <div className="text-sm text-ink-2 mt-1">{p.situation}</div>
        <div className="mt-5 grid gap-2">
          {supported && (
            <Button variant="primary" onClick={listening ? stopRecognition : record}>
              <Icon name="mic" size={18} /> {listening ? 'Ich höre zu … (tippen zum Beenden)' : 'Laut sprechen (Mikrofon)'}
            </Button>
          )}
          {!revealed && (
            <Button variant={supported ? 'secondary' : 'primary'} onClick={() => setRevealed(true)}>
              {supported ? 'Ohne Mikrofon aufdecken' : 'Laut sagen, dann aufdecken'}
            </Button>
          )}
        </div>
        {outcome && (
          <div className="mt-4 text-sm">
            {outcome.ok ? (
              <div>
                <Eyebrow className="mb-1">Erkannt (nur grober Hinweis)</Eyebrow>
                <div lang="ja" className="jp text-lg">{outcome.transcripts[0]}</div>
                <div className="text-ink-2 mt-1">
                  {best >= 0.75 ? 'Sieht sehr ähnlich aus.' : best >= 0.4 ? 'Teilweise ähnlich – vergleichen Sie selbst.' : 'Wenig Übereinstimmung erkannt – das kann an der Erkennung liegen.'}
                </div>
              </div>
            ) : (
              <div className="text-ink-2">{RECOG_MSG[outcome.reason]}</div>
            )}
          </div>
        )}
        {revealed && (
          <div className="mt-5 pt-4 border-t-2 border-ink/15 fade-in">
            <Say line={p} />
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="primary" onClick={() => audio.play(p, p.id)}>
                <Icon name="play" size={14} /> Anhören
              </Button>
              <Button size="sm" variant="secondary" onClick={() => audio.play(p, `${p.id}-s`, true)}>
                <Icon name="slow" size={14} /> Langsam
              </Button>
            </div>
            <AudioMessage message={audio.message} onClose={audio.clearMessage} />
            <Eyebrow className="mt-5 mb-2">Wie lief’s?</Eyebrow>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="primary" onClick={() => rate('knew')}>Konnte ich</Button>
              <Button variant="secondary" onClick={() => rate('unsure')}>Unsicher</Button>
              <Button variant="secondary" className="!bg-terra-soft" onClick={() => rate('didnt')}>Nicht gekonnt</Button>
            </div>
          </div>
        )}
      </Window>
    </div>
  )
}

function ScenarioList() {
  const { state } = useStore()
  return (
    <div>
      <BackLink />
      <PageTitle title="Gespräche" sub="Zuhören, Antwort wählen" />
      <Window title="situationen" bodyClass="">
      <ol>
        {SCENARIOS.map((s, i) => {
          const run = state.scenarios[s.id]
          return (
            <li key={s.id}>
              <a href={href(`/practice/scenario/${s.id}`)} className={`flex items-center gap-3 py-3 px-4 hover:bg-butter-soft ${i ? 'border-t-2 border-ink/10' : ''}`}>
                <span className="flex-1 min-w-0">
                  <span className="display font-bold text-[1.08rem] block leading-snug">{s.title}</span>
                  <span className="text-sm text-ink-2">{CATEGORY_LABELS[s.cat]}</span>
                </span>
                <span className={`mono text-xs shrink-0 border-2 border-ink rounded-full px-2 py-0.5 ${run ? 'bg-moss' : 'bg-card'}`}>{run ? `${run.lastScore} %` : 'neu'}</span>
              </a>
            </li>
          )
        })}
      </ol>
      </Window>
    </div>
  )
}

function ScenarioMode({ id }: { id: string }) {
  useStudyTimer(true)
  const s = SCENARIO_MAP[id]
  return (
    <div>
      <BackLink to="/practice/scenario" label="Alle Gespräche" />
      <Eyebrow>{CATEGORY_LABELS[s.cat]}</Eyebrow>
      <h1 className="display font-bold text-[2rem] leading-[1.05] mb-4">{s.title}</h1>
      <ScenarioPlayer key={id} scenario={s} onExit={() => navigate('/practice/scenario')} />
    </div>
  )
}
