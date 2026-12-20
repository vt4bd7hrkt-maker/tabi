import { useEffect, type ReactNode } from 'react'
import { useRoute, href, goBack, parentOf } from './lib/router'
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
  { path: '/today', label: 'Heute', icon: 'sun' },
  { path: '/learn', label: 'Lernen', icon: 'book' },
  { path: '/practice', label: 'Üben', icon: 'target' },
  { path: '/phrases', label: 'Sätze', icon: 'bubble' },
  { path: '/progress', label: 'Stand', icon: 'chart' },
]

function Header({ back }: { back: string | null }) {
  const online = useOnline()
  return (
    <header className="safe-top sticky top-0 z-30 bg-card border-b-2 border-ink">
      <div className="mx-auto max-w-3xl px-4 h-14 flex items-center justify-between gap-3">
        {back ? (
          <button type="button" onClick={() => goBack(back)} className="press inline-flex items-center gap-1.5 min-h-11 pl-2 pr-4 -ml-1 border-2 border-ink rounded-full bg-butter font-semibold shadow-[2px_2px_0_var(--color-ink)]">
            <Icon name="back" size={18} /> Zurück
          </button>
        ) : (
          <a href={href('/today')} className="flex items-center gap-2 min-h-11" aria-label="TABi – Startseite">
            <Logo />
            <span className="display font-bold text-[1.2rem] tracking-tight leading-none">TABi</span>
          </a>
        )}
        <div className="flex items-center gap-1">
          {!online && (
            <span className="inline-flex items-center gap-1 mono text-[0.7rem] border-2 border-ink rounded-full px-2 py-0.5 bg-butter" title="Offline – Lerninhalte funktionieren weiter">
              <Icon name="offline" size={13} /> Offline
            </span>
          )}
          <a href={href('/settings')} className="min-h-11 min-w-11 inline-flex items-center justify-center" aria-label="Einstellungen">
            <Icon name="gear" size={22} />
          </a>
        </div>
      </div>
    </header>
  )
}

function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <rect x="1" y="1" width="24" height="24" rx="6" fill="var(--color-butter)" stroke="var(--color-ink)" strokeWidth="2" />
      <circle cx="17.5" cy="9" r="3.2" fill="var(--color-coral)" stroke="var(--color-ink)" strokeWidth="1.6" />
      <path d="M4 19c3-3 6-3 9 0s6 3 9 0" fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function BottomNav({ active }: { active: string }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 px-3 pb-2 safe-bottom pointer-events-none" aria-label="Hauptnavigation">
      <ul className="pointer-events-auto mx-auto max-w-xl grid grid-cols-5 win !rounded-[16px] px-1 py-1">
        {TABS.map((t) => {
          const on = active === t.path
          return (
            <li key={t.path}>
              <a
                href={href(t.path)}
                aria-current={on ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-h-[3.2rem] rounded-[11px] ${on ? 'bg-butter border-2 border-ink' : 'border-2 border-transparent'}`}
              >
                <Icon name={t.icon} size={21} />
                <span className={`text-[0.7rem] mt-0.5 ${on ? 'font-bold' : 'font-medium text-ink-2'}`}>{t.label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-3xl px-4 pt-5 pb-32 fade-in">{children}</main>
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
        <span className="display font-bold text-2xl">TABi</span>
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
      <Header back={parentOf(route.parts)} />
      <Page>{content}</Page>
      <BottomNav active={TABS.some((t) => t.path === activeTab) ? activeTab : ''} />
    </>
  )
}
