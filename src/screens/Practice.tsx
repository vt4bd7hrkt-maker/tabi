import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { useAudio, useStudyTimer } from '../lib/hooks'
import { dueQueue, isWeak } from '../lib/srs'
import { href, navigate } from '../lib/router'
import { kanaQuestion, listeningSet, shuffle } from '../lib/exercises'
import { listenJapanese, recognitionSupported, similarity, stopRecognition, type RecognitionOutcome } from '../lib/recognition'
import { PHRASES, getPhrase, CATEGORY_LABELS } from '../data/phrases'
import { SCENARIOS, SCENARIO_MAP } from '../data/scenarios'
import { HIRAGANA, KATAKANA } from '../data/kana'
import { Button, Eyebrow, Icon, Notice, SectionTitle } from '../components/ui'
import { AudioMessage, JaText, Romaji } from '../components/phrase'
import { Quiz, QuizSummary, RecallSession, type QuizResult } from '../components/exercise'
import { ScenarioPlayer } from '../components/scenario'
import type { Grade } from '../lib/srs'
import type { Category } from '../data/types'

function BackLink({ to = '/practice', label = 'Üben' }: { to?: string; label?: string }) {
  return (
    <a href={href(to)} className="text-sm text-ink-2 inline-flex items-center gap-1 min-h-11 mb-1">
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
    case 'kana':
      return <KanaMode script={param} />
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
    { to: '/practice/review', jp: '復習', title: 'Wiederholen', text: due ? `${due} Phrasen fällig` : 'Gerade nichts fällig', disabled: !due },
    { to: '/practice/recall', jp: '想起', title: 'Aktives Erinnern', text: 'Deutsch sehen, Japanisch abrufen' },
    { to: '/practice/listening', jp: '聞く', title: 'Hörtraining', text: 'Bedeutung und passende Antwort' },
    { to: '/practice/speaking', jp: '話す', title: 'Sprechen', text: 'Mit Mikrofon oder Selbstbewertung' },
    { to: '/practice/scenario', jp: '会話', title: 'Simulationen', text: `${SCENARIOS.length} realistische Gespräche` },
    { to: '/practice/kana', jp: 'かな', title: 'Schrift', text: 'Hiragana und Katakana üben' },
  ]
  return (
    <div>
      <Eyebrow>Aktiv anwenden</Eyebrow>
      <h1 className="serif text-[2.4rem] leading-tight mt-1">Üben</h1>
      <p className="text-ink-2 mt-2">
        {learned} Phrasen in Ihrer Wiederholung · {weak} davon noch unsicher.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-px bg-rule border border-rule">
        {tiles.map((t) => (
          <a key={t.to} href={href(t.to)} aria-disabled={t.disabled} className={`bg-card p-4 min-h-32 flex flex-col hover:bg-paper-2/60 ${t.disabled ? 'opacity-60' : ''}`}>
            <span lang="ja" className="jp text-2xl text-forest">
              {t.jp}
            </span>
            <span className="serif text-lg mt-auto leading-tight">{t.title}</span>
            <span className="text-xs text-ink-2 mt-1">{t.text}</span>
          </a>
        ))}
      </div>
      <section className="mt-8">
        <SectionTitle title="So funktioniert die Wiederholung" kicker="Transparent statt magisch" />
        <p className="text-sm text-ink-2 leading-relaxed">
          Jede Phrase liegt in einer von sieben Boxen. „Wusste ich“ schiebt sie eine Box weiter – sie kommt dann nach 1, 2, 4, 7, 14 und schließlich 30 Tagen wieder. „Unsicher“ holt sie morgen zurück. „Nicht gewusst“ setzt sie auf Box 0 – sie kommt heute noch einmal. Das ist eine einfache, nachvollziehbare Regel, kein wissenschaftlich validiertes Verfahren.
        </p>
      </section>
    </div>
  )
}

function SessionDone({ stats, onAgain }: { stats: Record<Grade, number>; onAgain?: () => void }) {
  return (
    <div className="fade-in">
      <div className="serif text-3xl">Fertig für jetzt.</div>
      <p className="text-ink-2 mt-2">
        {stats.knew} gewusst · {stats.unsure} unsicher · {stats.didnt} nicht gewusst
      </p>
      <div className="mt-6 grid gap-2">
        {onAgain && (
          <Button variant="primary" onClick={onAgain}>
            Weitere Runde
          </Button>
        )}
        <Button variant="ghost" onClick={() => navigate('/practice')}>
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
      <h1 className="serif text-[2rem] leading-tight mb-4">Wiederholen</h1>
      {stats ? (
        <SessionDone stats={stats} onAgain={dueQueue(state.cards).length ? () => { setStats(null); setRound((r) => r + 1) } : undefined} />
      ) : ids.length ? (
        <RecallSession key={round} ids={ids} onDone={setStats} />
      ) : (
        <Notice>Gerade ist nichts fällig. Schließen Sie eine Lektion ab oder üben Sie frei mit „Aktives Erinnern“.</Notice>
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
        <h1 className="serif text-[2rem] leading-tight">Aktives Erinnern</h1>
        <p className="text-ink-2 mt-2 mb-6">Sie sehen eine deutsche Situation, überlegen den japanischen Satz und decken dann auf. Ihre Bewertung steuert die Wiederholung.</p>
        <Eyebrow className="mb-2">Aus Ihrem Fortschritt</Eyebrow>
        <div className="grid gap-2 mb-6">
          {RECALL_SETS.map((s) => (
            <a key={s.id} href={href(`/practice/recall/${s.id}`)} className="flex items-center justify-between border border-rule bg-card px-4 min-h-14 hover:border-ink/60">
              <span>{s.label}</span>
              <Icon name="next" size={16} />
            </a>
          ))}
        </div>
        <Eyebrow className="mb-2">Nach Situation (auch Neues)</Eyebrow>
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <a key={c} href={href(`/practice/recall/${c}`)} className="border border-rule bg-card px-3 min-h-11 inline-flex items-center text-sm hover:border-ink/60">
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
      <h1 className="serif text-[2rem] leading-tight mb-4">Aktives Erinnern</h1>
      {stats ? (
        <SessionDone stats={stats} onAgain={() => { setStats(null); setRound((r) => r + 1) }} />
      ) : ids.length ? (
        <RecallSession key={round} ids={ids} onDone={setStats} />
      ) : (
        <Notice>Diese Auswahl ist noch leer. Schließen Sie Lektionen ab oder merken Sie sich Phrasen im Phrasenbuch.</Notice>
      )}
    </div>
  )
}

const LEVELS = [
  { level: 1 as const, title: 'Stufe 1 · Bedeutung', text: 'Hören und die deutsche Bedeutung wählen.' },
  { level: 2 as const, title: 'Stufe 2 · Passende Antwort', text: 'Hören und die richtige Reaktion wählen.' },
  { level: 3 as const, title: 'Stufe 3 · Personal verstehen', text: 'Schnelle, höfliche Service-Sprache (Keigo).' },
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
        <h1 className="serif text-[2rem] leading-tight">Hörtraining</h1>
        <p className="text-ink-2 mt-2 mb-6">Geübt wird mit Ihren gelernten Phrasen (ab vier), sonst mit dem ganzen Phrasenbuch. Audio: synthetische japanische Stimme.</p>
        <div className="grid gap-2">
          {LEVELS.map((l) => (
            <a key={l.level} href={href(`/practice/listening/${l.level}`)} className="block border border-rule bg-card px-4 py-3 hover:border-ink/60">
              <span className="serif text-lg block">{l.title}</span>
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
      <h1 className="serif text-[2rem] leading-tight mb-4">{LEVELS[lv - 1].title}</h1>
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
      <h1 className="serif text-[2rem] leading-tight">Sprechen</h1>
      <Notice>
        Die Spracherkennung des Browsers ist nur ein grober Hinweis. Sie bewertet keine Aussprache und versteht Japanisch oft nicht richtig – sie entscheidet hier nie über richtig oder falsch. Das tun Sie selbst.
      </Notice>
      <div className="text-xs text-stone mt-2">
        {i + 1} / {pool.length}
      </div>
      <div className="bg-card border border-rule px-5 py-5 mt-3">
        <Eyebrow className="mb-2">Sagen Sie auf Japanisch:</Eyebrow>
        <div className="serif text-[1.4rem] leading-snug">{p.de}</div>
        <div className="text-sm text-ink-2 mt-1">{p.situation}</div>
        <div className="mt-5 grid gap-2">
          {supported && (
            <Button variant="primary" onClick={listening ? stopRecognition : record}>
              <Icon name="mic" size={18} /> {listening ? 'Ich höre zu … (tippen zum Beenden)' : 'Laut sprechen (Mikrofon)'}
            </Button>
          )}
          {!revealed && (
            <Button variant={supported ? 'ghost' : 'primary'} onClick={() => setRevealed(true)}>
              {supported ? 'Ohne Mikrofon: laut sagen, dann aufdecken' : 'Laut sagen, dann aufdecken'}
            </Button>
          )}
        </div>
        {!supported && <div className="text-xs text-stone mt-2">{RECOG_MSG.unsupported}</div>}
        {outcome && (
          <div className="mt-4 text-sm">
            {outcome.ok ? (
              <div>
                <Eyebrow className="mb-1">Erkannt (ungefähr)</Eyebrow>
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
          <div className="mt-5 pt-4 border-t border-rule fade-in">
            <JaText text={p.ja} />
            <Romaji text={p.romaji} className="mt-1" />
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="ghost" onClick={() => audio.play(p, p.id)}>
                <Icon name="play" size={14} /> Anhören
              </Button>
              <Button size="sm" variant="ghost" onClick={() => audio.play(p, `${p.id}-s`, true)}>
                <Icon name="slow" size={14} /> Langsam
              </Button>
            </div>
            <AudioMessage message={audio.message} onClose={audio.clearMessage} />
            <Eyebrow className="mt-5 mb-2">Ihre Selbsteinschätzung</Eyebrow>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="primary" onClick={() => rate('knew')}>Konnte ich</Button>
              <Button variant="secondary" onClick={() => rate('unsure')}>Unsicher</Button>
              <Button variant="ghost" className="!border-terra/60 !text-terra" onClick={() => rate('didnt')}>Nicht gekonnt</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ScenarioList() {
  const { state } = useStore()
  return (
    <div>
      <BackLink />
      <h1 className="serif text-[2rem] leading-tight">Simulationen</h1>
      <p className="text-ink-2 mt-2 mb-6">Verzweigte Gespräche mit realistischen Rückfragen. Sie hören das Gegenüber und wählen Ihre Antwort.</p>
      <ol className="border-t border-rule">
        {SCENARIOS.map((s, i) => {
          const run = state.scenarios[s.id]
          return (
            <li key={s.id}>
              <a href={href(`/practice/scenario/${s.id}`)} className="flex items-center gap-4 py-3.5 border-b border-rule hover:bg-paper-2/50 px-1">
                <span className="serif text-xl w-7 text-right text-stone tabular-nums">{i + 1}</span>
                <span className="flex-1 min-w-0">
                  <span className="serif text-[1.1rem] block leading-snug">{s.title}</span>
                  <span className="text-xs text-ink-2">{CATEGORY_LABELS[s.cat]}</span>
                </span>
                <span className="text-xs text-stone shrink-0">{run ? `${run.lastScore} %` : 'neu'}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function ScenarioMode({ id }: { id: string }) {
  useStudyTimer(true)
  const s = SCENARIO_MAP[id]
  return (
    <div>
      <BackLink to="/practice/scenario" label="Alle Simulationen" />
      <Eyebrow>{CATEGORY_LABELS[s.cat]} · Simulation</Eyebrow>
      <h1 className="serif text-[2rem] leading-tight mb-4">{s.title}</h1>
      <ScenarioPlayer key={id} scenario={s} onExit={() => navigate('/practice/scenario')} />
    </div>
  )
}

function KanaMode({ script }: { script?: string }) {
  useStudyTimer(!!script)
  const { update } = useStore()
  const [round, setRound] = useState(0)
  const [results, setResults] = useState<QuizResult[] | null>(null)
  const set = script === 'katakana' ? KATAKANA : HIRAGANA
  const qs = useMemo(() => {
    const chars = set.map((k) => k.kana)
    return shuffle(chars).slice(0, 10).map((c) => kanaQuestion(c, chars))
  }, [script, round]) // eslint-disable-line react-hooks/exhaustive-deps

  if (script !== 'hiragana' && script !== 'katakana') {
    return (
      <div>
        <BackLink />
        <h1 className="serif text-[2rem] leading-tight">Schrift üben</h1>
        <p className="text-ink-2 mt-2 mb-6">Zehn zufällige Zeichen pro Runde. Die vollständigen Tabellen finden Sie unter Lernen → Hiragana & Katakana.</p>
        <div className="grid grid-cols-2 gap-2">
          <a href={href('/practice/kana/hiragana')} className="border border-rule bg-card p-4 hover:border-ink/60">
            <span lang="ja" className="jp text-3xl block">あ</span>
            <span className="serif text-lg">Hiragana</span>
          </a>
          <a href={href('/practice/kana/katakana')} className="border border-rule bg-card p-4 hover:border-ink/60">
            <span lang="ja" className="jp text-3xl block">ア</span>
            <span className="serif text-lg">Katakana</span>
          </a>
        </div>
      </div>
    )
  }
  const save = (r: QuizResult[]) => {
    setResults(r)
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
  return (
    <div>
      <BackLink to="/practice/kana" label="Schrift" />
      <h1 className="serif text-[2rem] leading-tight mb-4">{script === 'katakana' ? 'Katakana' : 'Hiragana'}</h1>
      {results ? <QuizSummary results={results} label="Neue Runde" onContinue={() => { setResults(null); setRound((r) => r + 1) }} /> : <Quiz key={round} questions={qs} onDone={save} />}
    </div>
  )
}
