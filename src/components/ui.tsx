import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-forest text-paper hover:bg-forest-2 border border-forest',
  secondary: 'bg-card text-ink border border-ink/80 hover:bg-paper-2',
  ghost: 'bg-transparent text-ink border border-rule hover:border-ink/60',
  quiet: 'bg-transparent text-ink-2 border border-transparent hover:text-ink underline-offset-4 hover:underline',
  danger: 'bg-terra text-paper border border-terra hover:opacity-90',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'lg' ? 'min-h-14 px-6 text-base' : size === 'sm' ? 'min-h-10 px-3 text-sm' : 'min-h-12 px-4 text-[0.95rem]'
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-[3px] font-medium tracking-[0.01em] transition-colors disabled:opacity-40 disabled:pointer-events-none ${sz} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`eyebrow ${className}`}>{children}</div>
}

export function SectionTitle({ index, title, kicker, right }: { index?: string; title: string; kicker?: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-ink/80 pb-2 mb-4">
      <div className="min-w-0">
        {kicker && <Eyebrow className="mb-1">{kicker}</Eyebrow>}
        <h2 className="serif text-[1.45rem] leading-tight text-ink">
          {index && <span className="text-terra mr-2 tabular-nums">{index}</span>}
          {title}
        </h2>
      </div>
      {right}
    </div>
  )
}

export function Badge({ children, tone = 'stone', title }: { children: ReactNode; tone?: 'stone' | 'forest' | 'terra'; title?: string }) {
  const t = tone === 'forest' ? 'border-forest/50 text-forest bg-moss/60' : tone === 'terra' ? 'border-terra/50 text-terra bg-terra-soft/60' : 'border-rule text-ink-2 bg-paper'
  return (
    <span title={title} className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[0.68rem] font-medium tracking-wide rounded-[2px] ${t}`}>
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className={`relative w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'} max-h-[92dvh] overflow-y-auto bg-paper border-t sm:border border-ink/70 sm:rounded-[3px] fade-in safe-bottom`}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-paper/95 backdrop-blur px-5 pt-4 pb-3 border-b border-rule">
          <div className="serif text-lg truncate">{title}</div>
          <button type="button" onClick={onClose} className="min-h-11 min-w-11 -mr-2 inline-flex items-center justify-center text-ink-2 hover:text-ink" aria-label="Schließen">
            <Icon name="close" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

export function ProgressBar({ value, className = '', label = 'Fortschritt' }: { value: number; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className={`h-[3px] w-full bg-rule ${className}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <div className="h-full bg-forest transition-[width] duration-300" style={{ width: `${v * 100}%` }} />
    </div>
  )
}

export function Notice({ children, tone = 'stone' }: { children: ReactNode; tone?: 'stone' | 'terra' | 'forest' }) {
  const t = tone === 'terra' ? 'border-terra bg-terra-soft/50' : tone === 'forest' ? 'border-forest bg-moss/50' : 'border-stone bg-paper-2/60'
  return <div className={`border-l-2 ${t} px-3 py-2 text-sm text-ink-2 leading-relaxed`}>{children}</div>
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
}

export function Icon({ name, size = 20, className = '', filled = false }: { name: keyof typeof PATHS | string; size?: number; className?: string; filled?: boolean }) {
  const d = PATHS[name] ?? ''
  const isFill = name === 'play' || name === 'stop' || (name === 'star' && filled)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} fill={isFill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={isFill ? 0 : 1.6} strokeLinecap="round" strokeLinejoin="round">
      {name === 'star' && !filled ? <path d={d} strokeWidth={1.6} /> : <path d={d} />}
    </svg>
  )
}
