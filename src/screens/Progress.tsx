import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { courseDay, isoDate } from '../lib/state'
import { dueQueue, isMastered, isWeak, INTERVALS } from '../lib/srs'
import { href } from '../lib/router'
import { CATEGORY_LABELS, getPhrase, PHRASE_MAP } from '../data/phrases'
import { Eyebrow, ProgressBar, SectionTitle } from '../components/ui'
import type { Category } from '../data/types'

function fmtMinutes(sec: number) {
  const m = Math.round(sec / 60)
  if (m < 60) return `${m} Min.`
  return `${Math.floor(m / 60)} Std. ${m % 60} Min.`
}

export function ProgressScreen() {
  const { state } = useStore()
  const cards = state.cards
  const ids = Object.keys(cards).filter((id) => PHRASE_MAP[id])
  const completed = Object.keys(state.completed).length
  const due = dueQueue(cards, undefined, 999).length
  const mastered = ids.filter((id) => isMastered(cards[id])).length
  const practiced = ids.filter((id) => cards[id].seen > 0).length
  const weakIds = ids.filter((id) => isWeak(cards[id]))
  const totalTime = Object.values(state.timeLog).reduce((a, b) => a + b, 0)
  const cal = courseDay(state.startDate)

  const [now] = useState(() => Date.now())
  const last7 = useMemo(() => {
    const out: { label: string; sec: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      out.push({ label: d.toLocaleDateString('de-DE', { weekday: 'short' }).slice(0, 2), sec: state.timeLog[isoDate(d)] ?? 0 })
    }
    return out
  }, [state.timeLog, now])
  const maxSec = Math.max(60, ...last7.map((d) => d.sec))

  const catStats = useMemo(() => {
    const m: Partial<Record<Category, { attempts: number; errors: number; n: number }>> = {}
    for (const id of ids) {
      const c = cards[id]
      const cat = getPhrase(id).cat
      const s = m[cat] ?? { attempts: 0, errors: 0, n: 0 }
      s.attempts += c.correct + c.unsure + c.wrong
      s.errors += c.wrong + c.unsure * 0.5
      s.n++
      m[cat] = s
    }
    return (Object.entries(m) as [Category, { attempts: number; errors: number; n: number }][])
      .filter(([, s]) => s.attempts >= 3)
      .map(([cat, s]) => ({ cat, rate: s.errors / s.attempts, n: s.n }))
      .sort((a, b) => b.rate - a.rate)
  }, [cards]) // eslint-disable-line react-hooks/exhaustive-deps

  const boxes = INTERVALS.map((_, b) => ids.filter((id) => cards[id].box === b).length)

  return (
    <div>
      <Eyebrow>Ehrliche Zahlen, keine Punkte</Eyebrow>
      <h1 className="serif text-[2.4rem] leading-tight mt-1">Fortschritt</h1>

      <section className="mt-6 grid grid-cols-2 gap-px bg-rule border border-rule">
        <Stat label="Kurstag" value={`${Math.min(cal, 42)}`} sub="von 42" />
        <Stat label="Lektionen" value={`${completed}`} sub="von 42 abgeschlossen" />
        <Stat label="Phrasen gelernt" value={`${ids.length}`} sub={`${practiced} schon wiederholt`} />
        <Stat label="Gefestigt" value={`${mastered}`} sub="Box 4 oder höher" />
        <Stat label="Fällig" value={`${due}`} sub="zur Wiederholung" />
        <Stat label="Lernzeit" value={fmtMinutes(totalTime)} sub="aktive Zeit gesamt" />
      </section>

      <section className="mt-8">
        <SectionTitle title="Kursfortschritt" kicker="Abgeschlossene Lektionen" />
        <ProgressBar value={completed / 42} />
        <div className="grid grid-cols-7 gap-1 mt-4" aria-label="Lektionen">
          {Array.from({ length: 42 }, (_, i) => i + 1).map((d) => (
            <a
              key={d}
              href={href(`/lesson/${d}`)}
              className={`aspect-square flex items-center justify-center text-xs tabular-nums border ${state.completed[d] ? 'bg-forest text-paper border-forest' : d === Math.min(cal, 42) ? 'border-terra text-terra' : 'border-rule text-stone'}`}
              aria-label={`Tag ${d}${state.completed[d] ? ', abgeschlossen' : ''}`}
            >
              {d}
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle title="Lernzeit" kicker="Letzte sieben Tage" />
        <div className="flex items-end gap-2 h-28">
          {last7.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full bg-forest/85" style={{ height: `${(d.sec / maxSec) * 100}%`, minHeight: d.sec ? 2 : 0 }} title={fmtMinutes(d.sec)} />
              <div className="text-[0.65rem] text-stone">{d.label}</div>
            </div>
          ))}
        </div>
        <div className="text-xs text-stone mt-2">Gezählt wird nur Zeit in Lektionen und Übungen, während die App sichtbar ist. Tagesziel: {state.settings.dailyMinutes} Minuten.</div>
      </section>

      <section className="mt-8">
        <SectionTitle title="Wiederholungs-Boxen" kicker="Verteilung" />
        <div className="grid grid-cols-7 gap-1 text-center">
          {boxes.map((n, b) => (
            <div key={b} className="border border-rule bg-card py-2">
              <div className="serif text-xl tabular-nums">{n}</div>
              <div className="text-[0.6rem] text-stone">{INTERVALS[b] === 0 ? 'heute' : `${INTERVALS[b]} T.`}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle title="Schwächere Bereiche" kicker="Nach Fehlerquote" />
        {catStats.length === 0 ? (
          <p className="text-sm text-ink-2">Noch zu wenige Wiederholungen für eine Aussage.</p>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {catStats.slice(0, 5).map((c) => (
              <li key={c.cat} className="py-2.5 flex items-center gap-3">
                <span className="flex-1">{CATEGORY_LABELS[c.cat]}</span>
                <span className="w-24">
                  <ProgressBar value={1 - c.rate} />
                </span>
                <a href={href(`/practice/recall/${c.cat}`)} className="text-xs underline text-ink-2">
                  üben
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <SectionTitle title="Unsichere Phrasen" kicker={`${weakIds.length} Phrasen`} right={weakIds.length ? <a href={href('/practice/recall/weak')} className="text-sm underline">üben</a> : undefined} />
        {weakIds.length === 0 ? (
          <p className="text-sm text-ink-2">Keine – oder noch nicht genug geübt.</p>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {weakIds.slice(0, 12).map((id) => {
              const p = getPhrase(id)
              return (
                <li key={id}>
                  <a href={href(`/phrases/${id}`)} className="block py-2.5">
                    <span lang="ja" className="jp text-lg block">{p.ja}</span>
                    <span className="text-sm text-ink-2">{p.de}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {state.final && (
        <section className="mt-8">
          <SectionTitle title="Abschlusstest" kicker={state.final.date} />
          <div className="serif text-3xl">
            {state.final.score} / {state.final.total}
          </div>
          <ul className="mt-3 text-sm grid grid-cols-2 gap-x-4">
            {(Object.entries(state.final.byCat) as [Category, { correct: number; total: number }][]).map(([c, v]) => (
              <li key={c} className="flex justify-between border-b border-rule py-1">
                <span>{CATEGORY_LABELS[c]}</span>
                <span className="tabular-nums">
                  {v.correct}/{v.total}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-card p-4">
      <div className="eyebrow">{label}</div>
      <div className="serif text-[2rem] leading-tight tabular-nums mt-1">{value}</div>
      <div className="text-xs text-ink-2">{sub}</div>
    </div>
  )
}
