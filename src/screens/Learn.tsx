import { useStore } from '../lib/store'
import { nextLessonDay } from '../lib/state'
import { href } from '../lib/router'
import { LESSONS, WEEKS } from '../data/lessons'
import { Eyebrow, Icon, SectionTitle } from '../components/ui'

const GUIDES = [
  { topic: 'pronunciation', title: 'Aussprache', jp: '発音', text: 'Vokale, lange Laute, kleines っ, ん, Rhythmus' },
  { topic: 'patterns', title: 'Satzmuster', jp: '文型', text: 'Die acht Muster, mit denen Sie fast alles sagen' },
  { topic: 'kana', title: 'Hiragana & Katakana', jp: 'かな', text: 'Alle Zeichen mit Lesung und Audio' },
  { topic: 'culture', title: 'Kultur-Notizen', jp: '文化', text: 'Restaurant, Onsen, Bezahlen, Trinkgeld' },
]

export function LearnScreen() {
  const { state } = useStore()
  const next = nextLessonDay(state.completed)
  return (
    <div>
      <Eyebrow>42 Tage · 6 Wochen</Eyebrow>
      <h1 className="serif text-[2.4rem] leading-tight mt-1">Lernen</h1>
      <p className="text-ink-2 mt-2 leading-relaxed">Jede Lektion dauert 15–20 Minuten: Ziele, Ausdrücke, Hören, Erinnern, ein kurzer Dialog und eine Wiederholung. Sie können jede Lektion jederzeit öffnen.</p>

      <section className="mt-8">
        <SectionTitle title="Nachschlagen" kicker="Grundlagen" />
        <div className="grid grid-cols-2 gap-px bg-rule border border-rule">
          {GUIDES.map((g) => (
            <a key={g.topic} href={href(`/guide/${g.topic}`)} className="bg-card p-4 hover:bg-paper-2/60 min-h-28 flex flex-col">
              <span lang="ja" className="jp text-xl text-forest">
                {g.jp}
              </span>
              <span className="serif text-lg mt-1 leading-tight">{g.title}</span>
              <span className="text-xs text-ink-2 mt-1 leading-snug">{g.text}</span>
            </a>
          ))}
        </div>
      </section>

      {WEEKS.map((w) => (
        <section key={w.week} className="mt-10">
          <SectionTitle index={String(w.week).padStart(2, '0')} title={w.title} kicker={`Woche ${w.week} · ${w.subtitle}`} />
          <ol>
            {LESSONS.filter((l) => l.week === w.week).map((l) => {
              const done = !!state.completed[l.day]
              const isNext = l.day === next
              return (
                <li key={l.day}>
                  <a href={href(`/lesson/${l.day}`)} className={`flex items-center gap-4 py-3.5 border-b border-rule hover:bg-paper-2/50 px-1 ${isNext ? 'bg-moss/40' : ''}`}>
                    <span className={`serif text-2xl w-9 tabular-nums text-right ${done ? 'text-stone' : 'text-ink'}`}>{l.day}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block serif text-[1.15rem] leading-snug">{l.title}</span>
                      <span className="block text-sm text-ink-2 truncate">{l.subtitle}</span>
                    </span>
                    <span className="shrink-0 text-xs">
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-forest">
                          <Icon name="check" size={16} /> erledigt
                        </span>
                      ) : isNext ? (
                        <span className="text-terra font-medium">als Nächstes</span>
                      ) : (
                        <span className="text-stone">{l.minutes} Min.</span>
                      )}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
