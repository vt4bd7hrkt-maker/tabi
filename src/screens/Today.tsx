import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { courseDay, isoDate, nextLessonDay } from '../lib/state'
import { dueQueue } from '../lib/srs'
import { href, navigate } from '../lib/router'
import { LESSON_MAP, WEEKS } from '../data/lessons'
import { getPhrase, QUICK_ACCESS } from '../data/phrases'
import { isIOS, isStandalone } from '../lib/hooks'
import { Button, Icon, Notice, ProgressBar, Window } from '../components/ui'
import { PhraseDetail } from '../components/phrase'
import type { Phrase } from '../data/types'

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
  const doneToday = Object.values(state.completed).some((d) => d === isoDate())
  const showInstall = isIOS() && !isStandalone()

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="mono text-sm text-ink-2">{cal > 42 ? 'Kurs abgeschlossen' : `Woche ${week.week} · ${week.title}`}</div>
          <div className="display font-bold text-[3.4rem] leading-[0.95] tabular-nums mt-1">
            Tag {shownDay}
            <span className="text-[1.4rem] text-stone font-medium"> / 42</span>
          </div>
        </div>
      </div>
      <ProgressBar value={doneCount / 42} label="Lektionen abgeschlossen" />

      {showInstall && (
        <Notice>
          Tipp: In Safari <strong>Teilen → Zum Home-Bildschirm</strong>. Dann läuft TABi wie eine App, auch offline.
        </Notice>
      )}

      <Window title={lesson ? `lektion ${lesson.day} · ${lesson.minutes} min` : 'fertig'} tone="sky" bodyClass="p-5">
        {lesson ? (
          <>
            {doneToday && <div className="mono text-xs text-ink-2 mb-2">Heute schon eine Lektion geschafft.</div>}
            <h2 className="display font-bold text-[1.8rem] leading-tight">{lesson.title}</h2>
            <div className="text-ink-2 mt-1">{lesson.subtitle}</div>
            <Button variant="primary" size="lg" className="w-full mt-5" onClick={() => navigate(`/lesson/${lesson.day}`)}>
              {doneCount ? 'Weiterlernen' : 'Erste Lektion starten'} <Icon name="next" size={18} />
            </Button>
          </>
        ) : (
          <>
            <h2 className="display font-bold text-[1.6rem] leading-tight">Alle 42 Lektionen geschafft.</h2>
            <p className="text-ink-2 mt-1">Gute Reise! Wiederholen hält alles frisch.</p>
            <Button variant="secondary" className="mt-4" onClick={() => navigate('/learn')}>
              Lektionen ansehen
            </Button>
          </>
        )}
      </Window>

      <Window title="wiederholen" bodyClass="p-4 flex items-center justify-between gap-4">
        <div>
          <div className="display font-bold text-[2.4rem] leading-none tabular-nums">{due.length}</div>
          <div className="text-sm text-ink-2 mt-1">{due.length === 1 ? 'Satz fällig' : 'Sätze fällig'}</div>
        </div>
        <Button variant={due.length ? 'secondary' : 'ghost'} disabled={!due.length} onClick={() => navigate('/practice/review')}>
          {due.length ? `${Math.min(due.length, 20)} wiederholen` : 'Nichts fällig'}
        </Button>
      </Window>

      <Window title="schnell gebraucht" tone="butter" bodyClass="py-1" right={<a href={href('/phrases')} className="underline">alle</a>}>
        <ul>
          {QUICK_ACCESS.map((id) => {
            const p = getPhrase(id)
            return (
              <li key={id}>
                <button type="button" onClick={() => setOpen(p)} className="w-full text-left px-4 py-2.5 border-b-2 border-ink/10 flex items-center justify-between gap-3 hover:bg-butter-soft">
                  <span className="min-w-0">
                    <span className="display font-bold text-[1.05rem] block truncate">{p.romaji}</span>
                    <span className="text-sm text-ink-2">{p.de}</span>
                  </span>
                  <Icon name="next" size={16} className="shrink-0" />
                </button>
              </li>
            )
          })}
        </ul>
      </Window>

      <PhraseDetail phrase={open} onClose={() => setOpen(null)} />
    </div>
  )
}
