import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { courseDay, isoDate, nextLessonDay } from '../lib/state'
import { dueQueue } from '../lib/srs'
import { href, navigate } from '../lib/router'
import { LESSON_MAP, WEEKS } from '../data/lessons'
import { getPhrase, QUICK_ACCESS } from '../data/phrases'
import { isIOS, isStandalone } from '../lib/hooks'
import { Button, Eyebrow, Icon, Notice, SectionTitle } from '../components/ui'
import { PhraseDetail } from '../components/phrase'
import type { Phrase } from '../data/types'

const KANJI_NUM = ['〇', '一', '二', '三', '四', '五', '六']

export function TodayScreen() {
  const { state } = useStore()
  const [open, setOpen] = useState<Phrase | null>(null)
  const cal = courseDay(state.startDate)
  const next = nextLessonDay(state.completed)
  const lesson = next ? LESSON_MAP[next] : null
  const due = useMemo(() => dueQueue(state.cards, undefined, 999), [state.cards])
  const doneCount = Object.keys(state.completed).length
  const shownDay = Math.min(cal, 42)
  const week = WEEKS[Math.min(5, Math.floor((shownDay - 1) / 7))]
  const behind = next !== null && next < Math.min(cal, 42)
  const doneToday = Object.values(state.completed).some((d) => d === isoDate())
  const showInstall = isIOS() && !isStandalone()

  return (
    <div>
      {/* Masthead */}
      <section className="flex items-stretch gap-4 border-b border-ink/80 pb-5">
        <div className="flex-1 min-w-0">
          <Eyebrow>
            {cal > 42 ? 'Kurs abgeschlossen' : `Woche ${week.week} · ${week.title}`}
          </Eyebrow>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="serif text-[4.2rem] leading-[0.9] tabular-nums">{shownDay}</span>
            <span className="serif text-xl text-stone">/ 42</span>
          </div>
          <div className="text-sm text-ink-2 mt-2">
            {cal > 42 ? 'Ihre sechs Wochen sind um – gute Reise! Wiederholen Sie weiter, was fällig ist.' : `Kurstag ${shownDay} von 42 · ${doneCount} Lektionen abgeschlossen`}
          </div>
        </div>
        <div className="vertical-jp text-[1.35rem] text-forest select-none border-l border-rule pl-3" aria-hidden="true">
          第{KANJI_NUM[week.week]}週
        </div>
      </section>

      {showInstall && (
        <div className="mt-5">
          <Notice>
            Tipp: In Safari über <strong>Teilen → Zum Home-Bildschirm</strong> installieren. Dann startet TABi wie eine App und funktioniert offline. <a className="underline" href={href('/settings')}>Anleitung</a>
          </Notice>
        </div>
      )}

      {/* Lesson of the day */}
      <section className="mt-7">
        <SectionTitle index="01" title="Heutige Lektion" kicker={lesson ? `Tag ${lesson.day} · ca. ${lesson.minutes} Min.` : 'Alle Lektionen abgeschlossen'} />
        {lesson ? (
          <div>
            {behind && <div className="text-sm text-ink-2 mb-3">Sie sind ein paar Tage zurück – kein Problem. Machen Sie einfach mit der nächsten Lektion weiter.</div>}
            {doneToday && !behind && <div className="text-sm text-forest mb-3">Heute schon eine Lektion geschafft. Die nächste wartet, wenn Sie Zeit haben.</div>}
            <h3 className="serif text-[1.9rem] leading-tight">{lesson.title}</h3>
            <div className="text-ink-2 mt-1">{lesson.subtitle}</div>
            <ul className="mt-4 space-y-2">
              {lesson.objectives.map((o, i) => (
                <li key={i} className="flex gap-3 text-[0.95rem] leading-snug">
                  <span className="text-terra serif tabular-nums">{i + 1}</span>
                  <span>{o}</span>
                </li>
              ))}
            </ul>
            <Button variant="primary" size="lg" className="w-full mt-6" onClick={() => navigate(`/lesson/${lesson.day}`)}>
              {Object.keys(state.completed).length ? 'Weiterlernen' : 'Erste Lektion beginnen'} <Icon name="next" size={18} />
            </Button>
          </div>
        ) : (
          <div>
            <p className="serif text-xl leading-relaxed">Sie haben alle 42 Lektionen abgeschlossen. 旅を楽しんでください – genießen Sie die Reise!</p>
            <Button variant="primary" className="mt-4" onClick={() => navigate('/learn')}>
              Lektionen wiederholen
            </Button>
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="mt-10">
        <SectionTitle index="02" title="Wiederholen" kicker="Fällige Phrasen" />
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="serif text-[2.6rem] leading-none tabular-nums">{due.length}</div>
            <div className="text-sm text-ink-2 mt-1">{due.length === 1 ? 'Phrase ist fällig' : 'Phrasen sind fällig'}</div>
          </div>
          <Button variant={due.length ? 'secondary' : 'ghost'} disabled={!due.length} onClick={() => navigate('/practice/review')}>
            {due.length ? `${Math.min(due.length, 20)} wiederholen` : 'Nichts fällig'}
          </Button>
        </div>
        {!due.length && Object.keys(state.cards).length === 0 && <div className="text-sm text-stone mt-3">Phrasen aus abgeschlossenen Lektionen erscheinen hier zur Wiederholung.</div>}
      </section>

      {/* Quick access */}
      <section className="mt-10">
        <SectionTitle index="03" title="Schnellzugriff" kicker="Für dringende Momente" right={<a href={href('/phrases')} className="text-sm underline underline-offset-4 text-ink-2">Alle</a>} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
          {QUICK_ACCESS.map((id) => {
            const p = getPhrase(id)
            return (
              <button key={id} type="button" onClick={() => setOpen(p)} className="text-left py-3 border-b border-rule flex items-baseline justify-between gap-3 hover:bg-paper-2/50 px-1">
                <span className="min-w-0">
                  <span lang="ja" className="jp text-[1.1rem] block truncate">
                    {p.ja}
                  </span>
                  <span className="text-sm text-ink-2">{p.de}</span>
                </span>
                <Icon name="next" size={16} className="text-stone shrink-0" />
              </button>
            )
          })}
        </div>
      </section>

      <PhraseDetail phrase={open} onClose={() => setOpen(null)} />
    </div>
  )
}
