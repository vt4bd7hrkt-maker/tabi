import { useStore } from '../lib/store'
import { nextLessonDay } from '../lib/state'
import { href } from '../lib/router'
import { LESSONS, WEEKS } from '../data/lessons'
import { Icon, PageTitle, Window } from '../components/ui'

const GUIDES = [
  { topic: 'patterns', title: 'Satzmuster', text: 'Mit wenigen Mustern viel sagen', tone: 'bg-sky' },
  { topic: 'pronunciation', title: 'Aussprache', text: 'Lange Vokale, Doppel-Konsonanten', tone: 'bg-butter' },
  { topic: 'culture', title: 'Kultur', text: 'Restaurant, Onsen, Bezahlen', tone: 'bg-terra-soft' },
]

export function LearnScreen() {
  const { state } = useStore()
  const next = nextLessonDay(state.completed)
  return (
    <div>
      <PageTitle title="Lernen" sub="42 Lektionen · 6 Wochen" />

      <div className="grid gap-2.5 sm:grid-cols-3">
        {GUIDES.map((g) => (
          <a key={g.topic} href={href(`/guide/${g.topic}`)} className={`press win !rounded-[12px] px-4 py-3 flex items-center gap-3 ${g.tone}`}>
            <span className="flex-1 min-w-0">
              <span className="display font-bold text-[1.1rem] leading-tight block">{g.title}</span>
              <span className="text-sm text-ink-2 leading-snug">{g.text}</span>
            </span>
            <Icon name="next" size={16} />
          </a>
        ))}
      </div>

      {WEEKS.map((w) => (
        <Window key={w.week} title={`woche ${w.week}`} className="mt-6" bodyClass="">
          <div className="px-4 pt-3 pb-2">
            <h2 className="display font-bold text-[1.3rem] leading-tight">{w.title}</h2>
            <div className="text-sm text-ink-2">{w.subtitle}</div>
          </div>
          <ol>
            {LESSONS.filter((l) => l.week === w.week).map((l) => {
              const done = !!state.completed[l.day]
              const isNext = l.day === next
              return (
                <li key={l.day}>
                  <a href={href(`/lesson/${l.day}`)} className={`flex items-center gap-3 py-3 px-4 border-t-2 border-ink/10 hover:bg-butter-soft ${isNext ? 'bg-butter-soft' : ''}`}>
                    <span className={`shrink-0 h-9 w-9 rounded-full border-2 border-ink inline-flex items-center justify-center display font-bold tabular-nums ${done ? 'bg-moss' : isNext ? 'bg-butter' : 'bg-card'}`}>
                      {done ? <Icon name="check" size={16} /> : l.day}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block display font-bold text-[1.05rem] leading-snug">{l.title}</span>
                      <span className="block text-sm text-ink-2 truncate">{l.subtitle}</span>
                    </span>
                    <span className="shrink-0 mono text-xs text-ink-2">{done ? 'erledigt' : isNext ? 'als Nächstes' : `${l.minutes} min`}</span>
                  </a>
                </li>
              )
            })}
          </ol>
        </Window>
      ))}
    </div>
  )
}
