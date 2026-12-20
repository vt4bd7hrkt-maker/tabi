import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { courseDay, isoDate } from '../lib/state'
import { dueQueue, isMastered, isWeak, INTERVALS } from '../lib/srs'
import { href } from '../lib/router'
import { CATEGORY_LABELS, getPhrase, PHRASE_MAP } from '../data/phrases'
import { PageTitle, ProgressBar, Window } from '../components/ui'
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
      <PageTitle title="Stand" />

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Kurstag" value={`${Math.min(cal, 42)}`} sub="von 42" tone="bg-butter" />
        <Stat label="Lektionen" value={`${completed}`} sub="von 42 erledigt" tone="bg-sky" />
        <Stat label="Sätze gelernt" value={`${ids.length}`} sub={`${practiced} wiederholt`} tone="bg-card" />
        <Stat label="Sitzen" value={`${mastered}`} sub="Box 4 oder höher" tone="bg-moss" />
        <Stat label="Fällig" value={`${due}`} sub="zum Wiederholen" tone="bg-card" />
        <Stat label="Lernzeit" value={fmtMinutes(totalTime)} sub="gesamt" tone="bg-terra-soft" />
      </section>

      <Window title="lektionen" className="mt-5">
        <ProgressBar value={completed / 42} />
        <div className="grid grid-cols-7 gap-1 mt-4" aria-label="Lektionen">
          {Array.from({ length: 42 }, (_, i) => i + 1).map((d) => (
            <a
              key={d}
              href={href(`/lesson/${d}`)}
              className={`aspect-square flex items-center justify-center text-xs tabular-nums border-2 rounded-[8px] font-semibold ${state.completed[d] ? 'bg-forest text-white border-ink' : d === Math.min(cal, 42) ? 'border-ink bg-butter' : 'border-ink/25 text-ink-2'}`}
              aria-label={`Tag ${d}${state.completed[d] ? ', abgeschlossen' : ''}`}
            >
              {d}
            </a>
          ))}
        </div>
      </Window>

      <Window title="lernzeit · 7 tage" className="mt-5">
        <div className="flex items-end gap-2 h-28">
          {last7.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full bg-butter border-2 border-ink rounded-t-[6px]" style={{ height: `${(d.sec / maxSec) * 100}%`, minHeight: d.sec ? 2 : 0 }} title={fmtMinutes(d.sec)} />
              <div className="text-[0.65rem] text-stone">{d.label}</div>
            </div>
          ))}
        </div>
        <div className="mono text-xs text-ink-2 mt-2">Tagesziel: {state.settings.dailyMinutes} Minuten</div>
      </Window>

      <Window title="wiederholungs-boxen" className="mt-5">
        <div className="grid grid-cols-7 gap-1 text-center">
          {boxes.map((n, b) => (
            <div key={b} className="border-2 border-ink rounded-[8px] bg-paper py-2">
              <div className="display font-bold text-xl tabular-nums">{n}</div>
              <div className="mono text-[0.62rem] text-ink-2">{INTERVALS[b] === 0 ? 'heute' : `${INTERVALS[b]} T.`}</div>
            </div>
          ))}
        </div>
      </Window>

      <Window title="schwächere bereiche" className="mt-5">
        {catStats.length === 0 ? (
          <p className="text-sm text-ink-2">Noch zu wenig geübt.</p>
        ) : (
          <ul className="divide-y-2 divide-ink/10">
            {catStats.slice(0, 5).map((c) => (
              <li key={c.cat} className="py-2.5 flex items-center gap-3">
                <span className="flex-1">{CATEGORY_LABELS[c.cat]}</span>
                <span className="w-24">
                  <ProgressBar value={1 - c.rate} tone="coral" />
                </span>
                <a href={href(`/practice/recall/${c.cat}`)} className="text-sm underline font-medium min-h-10 inline-flex items-center">
                  üben
                </a>
              </li>
            ))}
          </ul>
        )}
      </Window>

      <Window title={`unsichere sätze · ${weakIds.length}`} className="mt-5" right={weakIds.length ? <a href={href('/practice/recall/weak')} className="underline">üben</a> : undefined}>
        {weakIds.length === 0 ? (
          <p className="text-sm text-ink-2">Keine.</p>
        ) : (
          <ul className="divide-y-2 divide-ink/10">
            {weakIds.slice(0, 12).map((id) => {
              const p = getPhrase(id)
              return (
                <li key={id}>
                  <a href={href(`/phrases/${id}`)} className="block py-2.5">
                    <span className="display font-bold block">{p.romaji}</span>
                    <span className="text-sm text-ink-2">{p.de}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </Window>

      {state.final && (
        <Window title={`abschlusstest · ${state.final.date}`} className="mt-5" tone="butter">
          <div className="display font-bold text-3xl">
            {state.final.score} / {state.final.total}
          </div>
          <ul className="mt-3 text-sm grid grid-cols-2 gap-x-4">
            {(Object.entries(state.final.byCat) as [Category, { correct: number; total: number }][]).map(([c, v]) => (
              <li key={c} className="flex justify-between border-b-2 border-ink/10 py-1">
                <span>{CATEGORY_LABELS[c]}</span>
                <span className="tabular-nums">
                  {v.correct}/{v.total}
                </span>
              </li>
            ))}
          </ul>
        </Window>
      )}
    </div>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: string }) {
  return (
    <div className={`win !rounded-[14px] p-4 ${tone}`}>
      <div className="eyebrow !text-ink-2">{label}</div>
      <div className="display font-bold text-[2rem] leading-tight tabular-nums mt-1">{value}</div>
      <div className="text-xs text-ink-2">{sub}</div>
    </div>
  )
}
