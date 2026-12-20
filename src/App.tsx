import { useEffect, type ReactNode } from 'react'
import { useRoute, href } from './lib/router'
import { useStore } from './lib/store'
import { useOnline } from './lib/hooks'
import { Icon } from './components/ui'
import { TodayScreen } from './screens/Today'
import { LearnScreen } from './screens/Learn'
import { LessonScreen } from './screens/Lesson'
import { PracticeScreen } from './screens/Practice'
import { PhrasebookScreen } from './screens/Phrasebook'
import { ProgressScreen } from './screens/Progress'
import { SettingsScreen } from './screens/Settings'
import { GuideScreen } from './screens/Guides'
import { Onboarding } from './screens/Onboarding'

const TABS = [
  { path: '/today', label: 'Heute', jp: '今日' },
  { path: '/learn', label: 'Lernen', jp: '学ぶ' },
  { path: '/practice', label: 'Üben', jp: '練習' },
  { path: '/phrases', label: 'Phrasen', jp: '言葉' },
  { path: '/progress', label: 'Fortschritt', jp: '記録' },
]

function Header() {
  const online = useOnline()
  return (
    <header className="safe-top sticky top-0 z-30 bg-paper/92 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-3xl px-5 h-14 flex items-center justify-between">
        <a href={href('/today')} className="flex items-baseline gap-2" aria-label="TABi – Startseite">
          <span className="serif text-[1.55rem] tracking-tight leading-none">
            TAB<span className="italic text-terra">i</span>
          </span>
          <span lang="ja" className="jp text-sm text-stone">
            旅
          </span>
          <span className="hidden sm:inline text-[0.7rem] text-stone tracking-[0.12em] uppercase ml-2">Japanese for the Road</span>
        </a>
        <div className="flex items-center gap-1">
          {!online && (
            <span className="inline-flex items-center gap-1 text-[0.7rem] text-ink-2 border border-rule px-2 py-1 rounded-[2px]" title="Offline – Lerninhalte funktionieren weiter">
              <Icon name="offline" size={14} /> Offline
            </span>
          )}
          <a href={href('/settings')} className="min-h-11 min-w-11 inline-flex items-center justify-center text-ink-2 hover:text-ink" aria-label="Einstellungen">
            <Icon name="gear" size={22} />
          </a>
        </div>
      </div>
    </header>
  )
}

function BottomNav({ active }: { active: string }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-paper/95 backdrop-blur border-t border-ink/70 safe-bottom" aria-label="Hauptnavigation">
      <ul className="mx-auto max-w-3xl grid grid-cols-5">
        {TABS.map((t) => {
          const on = active === t.path
          return (
            <li key={t.path}>
              <a
                href={href(t.path)}
                aria-current={on ? 'page' : undefined}
                className={`flex flex-col items-center justify-center pt-2 pb-1 min-h-[3.4rem] ${on ? 'text-forest' : 'text-ink-2'}`}
              >
                <span lang="ja" className={`jp text-[1.05rem] leading-none ${on ? '' : 'text-ink-2'}`}>
                  {t.jp}
                </span>
                <span className={`text-[0.68rem] mt-1 tracking-wide ${on ? 'font-semibold' : ''}`}>{t.label}</span>
                <span className={`mt-1 h-[2px] w-5 ${on ? 'bg-terra' : 'bg-transparent'}`} />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-3xl px-5 pt-5 pb-32 fade-in">{children}</main>
}

export default function App() {
  const { state, ready } = useStore()
  const route = useRoute()

  useEffect(() => {
    document.documentElement.style.setProperty('--scale', String(state.settings.fontScale))
  }, [state.settings.fontScale])

  if (!ready) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <span className="serif text-2xl text-stone">TABi</span>
      </div>
    )
  }

  if (!state.startDate) return <Onboarding />

  const [section, a, b] = route.parts
  const activeTab = `/${section === 'lesson' ? 'learn' : section === 'guide' ? 'learn' : section ?? 'today'}`

  let content: ReactNode
  switch (section) {
    case 'learn':
      content = <LearnScreen />
      break
    case 'lesson':
      content = <LessonScreen day={Number(a) || 1} />
      break
    case 'guide':
      content = <GuideScreen topic={a ?? 'patterns'} />
      break
    case 'practice':
      content = <PracticeScreen mode={a} param={b} />
      break
    case 'phrases':
      content = <PhrasebookScreen key={a ?? 'list'} initialCategory={route.query.get('cat') ?? undefined} openId={a} />
      break
    case 'progress':
      content = <ProgressScreen />
      break
    case 'settings':
      content = <SettingsScreen />
      break
    default:
      content = <TodayScreen />
  }

  return (
    <>
      <Header />
      <Page>{content}</Page>
      <BottomNav active={TABS.some((t) => t.path === activeTab) ? activeTab : ''} />
    </>
  )
}
