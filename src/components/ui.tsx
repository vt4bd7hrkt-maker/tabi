import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'press bg-forest text-white border-2 border-ink shadow-[3px_3px_0_var(--color-ink)] hover:bg-forest-2',
  secondary: 'press bg-card text-ink border-2 border-ink shadow-[3px_3px_0_var(--color-ink)] hover:bg-butter-soft',
  ghost: 'bg-transparent text-ink border-2 border-ink/80 hover:bg-card',
  quiet: 'bg-transparent text-ink-2 border-2 border-transparent hover:text-ink underline-offset-4 hover:underline',
  danger: 'press bg-terra text-white border-2 border-ink shadow-[3px_3px_0_var(--color-ink)] hover:opacity-90',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'lg' ? 'min-h-14 px-6 text-[1.05rem]' : size === 'sm' ? 'min-h-10 px-3 text-sm' : 'min-h-12 px-4 text-[0.95rem]'
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold display transition-colors disabled:opacity-40 disabled:pointer-events-none ${sz} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Fenster mit Titelleiste – das zentrale Gestaltungselement */
export function Window({
  title,
  right,
  children,
  className = '',
  bodyClass = 'p-4',
  tone = 'card',
  id,
}: {
  title?: ReactNode
  right?: ReactNode
  children: ReactNode
  className?: string
  bodyClass?: string
  tone?: 'card' | 'sky' | 'butter' | 'blue'
  id?: string
}) {
  const bar = tone === 'blue' ? 'bg-forest text-white' : tone === 'butter' ? 'bg-butter' : tone === 'sky' ? 'bg-sky' : 'bg-paper-2/70'
  return (
    <section id={id} className={`win overflow-hidden ${className}`}>
      {title !== undefined && (
        <div className={`titlebar ${bar}`}>
          <span className="dots" aria-hidden="true">
            <i className={tone === 'blue' ? '!border-white' : ''} />
            <i className={tone === 'blue' ? '!border-white' : ''} />
          </span>
          <span className="flex-1 min-w-0 truncate text-center">{title}</span>
          <span className="min-w-[30px] flex justify-end">{right}</span>
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`eyebrow ${className}`}>{children}</div>
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <h1 className="display font-bold text-[2.1rem] leading-[1.05] tracking-tight">{title}</h1>
      {sub && <div className="mono text-sm text-ink-2 mt-1.5">{sub}</div>}
    </div>
  )
}

export function SectionTitle({ title, kicker, right }: { index?: string; title: string; kicker?: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3">
      <div className="min-w-0">
        {kicker && <Eyebrow className="mb-0.5">{kicker}</Eyebrow>}
        <h2 className="display font-bold text-[1.3rem] leading-tight text-ink">{title}</h2>
      </div>
      {right}
    </div>
  )
}

export function Badge({ children, tone = 'stone', title }: { children: ReactNode; tone?: 'stone' | 'forest' | 'terra'; title?: string }) {
  const t = tone === 'forest' ? 'bg-moss' : tone === 'terra' ? 'bg-terra-soft' : 'bg-paper'
  return (
    <span title={title} className={`inline-flex items-center gap-1 border-[1.5px] border-ink px-2 py-0.5 text-[0.7rem] mono rounded-full text-ink ${t}`}>
      {children}
    </span>
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/45" onClick={onClose} />
      <div className={`relative w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'} max-h-[90dvh] flex flex-col win fade-in safe-bottom`}>
        <div className="titlebar bg-butter rounded-t-[12px] shrink-0">
          <span className="dots" aria-hidden="true">
            <i />
            <i />
          </span>
          <span className="flex-1 min-w-0 truncate text-center">{title}</span>
          <button type="button" onClick={onClose} className="min-h-11 min-w-11 -mr-3 inline-flex items-center justify-center" aria-label="Schließen">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="px-5 py-4 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

export function ProgressBar({ value, className = '', label = 'Fortschritt', tone = 'butter' }: { value: number; className?: string; label?: string; tone?: 'butter' | 'blue' | 'coral' }) {
  const v = Math.max(0, Math.min(1, value))
  const fill = tone === 'blue' ? 'bg-forest' : tone === 'coral' ? 'bg-coral' : 'bg-butter'
  return (
    <div className={`h-3.5 w-full rounded-full border-2 border-ink bg-card overflow-hidden ${className}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <div className={`h-full ${fill} transition-[width] duration-300 ${v > 0 ? 'border-r-2 border-ink' : ''}`} style={{ width: `${v * 100}%` }} />
    </div>
  )
}

export function Notice({ children, tone = 'stone' }: { children: ReactNode; tone?: 'stone' | 'terra' | 'forest' }) {
  const t = tone === 'terra' ? 'bg-terra-soft' : tone === 'forest' ? 'bg-moss' : 'bg-butter-soft'
  return <div className={`border-2 border-ink rounded-[10px] ${t} px-3 py-2 text-sm text-ink leading-relaxed`}>{children}</div>
}

const PATHS: Record<string, string> = {
  play: 'M7 5.5v13l11-6.5z',
  slow: 'M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0Zm8-4v4l3 2',
  stop: 'M7 7h10v10H7z',
  star: 'M12 3.5l2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3.1-5.4 3.1 1.2-6-4.5-4.1 6.1-.7z',
  close: 'M6 6l12 12M18 6L6 18',
  eye: 'M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  show: 'M4 5h16v11H4zM9 20h6M12 16v4',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Zm-6 9a6 6 0 0 0 12 0M12 18v3',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.6 7.6 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.6 7.6 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  replay: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4',
  offline: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M12 20h.01M19 13a10 10 0 0 0-2.1-1.6M2 9.5a15 15 0 0 1 4.4-2.6M22 9.5a15 15 0 0 0-10-3.9',
  // Navigation
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  book: 'M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5c-.8 0-1.5.7-1.5 1.5ZM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5ZM4 5.5v15M20 5.5v15',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  bubble: 'M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5',
  chart: 'M4 20h16M7 16v-5M12 16V7M17 16v-8',
  headphones: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z',
  cards: 'M7 4h12v14H7zM4 7v13h12',
  chat: 'M3 5h12v8H7l-4 3zM9 16h8l4 3v-9h-3',
  refresh: 'M20 12a8 8 0 0 1-14.3 5M4 12a8 8 0 0 1 14.3-5M18 3v4h-4M6 21v-4h4',
}

export function Icon({ name, size = 20, className = '', filled = false }: { name: keyof typeof PATHS | string; size?: number; className?: string; filled?: boolean }) {
  const d = PATHS[name] ?? ''
  const isFill = name === 'play' || name === 'stop' || (name === 'star' && filled)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} fill={isFill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={isFill ? 0 : 2} strokeLinecap="round" strokeLinejoin="round">
      {name === 'star' && !filled ? <path d={d} strokeWidth={2} /> : <path d={d} />}
    </svg>
  )
}
