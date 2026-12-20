import { useState, type ReactNode } from 'react'
import type { Line, Phrase } from '../data/types'
import { POLITENESS_LABEL, VERIFICATION_LABEL } from '../lib/labels'
import { CATEGORY_LABELS } from '../data/phrases'
import { useStore } from '../lib/store'
import { useAudio } from '../lib/hooks'
import { Badge, Button, Icon, Modal, Notice, Window } from './ui'

type Size = 'xl' | 'lg' | 'md' | 'sm'

const ROMAJI_SIZE: Record<Size, string> = {
  xl: 'text-[2rem] leading-[1.15]',
  lg: 'text-[1.55rem] leading-[1.2]',
  md: 'text-[1.15rem] leading-snug',
  sm: 'text-base leading-snug',
}

/** Japanische Schrift – nur noch klein und zusätzlich, abschaltbar */
export function JaSmall({ text, className = '' }: { text: string; className?: string }) {
  const { state } = useStore()
  if (!state.settings.showJa) return null
  return (
    <div lang="ja" className={`jp text-[0.85rem] text-stone leading-snug ${className}`}>
      {text}
    </div>
  )
}

/**
 * Ein Satz: Umschrift (Romaji) groß und fett, darunter klein die japanische
 * Schrift, optional die deutsche Bedeutung.
 */
export function Say({ line, size = 'lg', de = false, className = '' }: { line: Line; size?: Size; de?: boolean; className?: string }) {
  return (
    <div className={className}>
      <div className={`display font-bold text-ink ${ROMAJI_SIZE[size]}`}>{line.romaji}</div>
      <JaSmall text={line.ja} className="mt-0.5" />
      {de && <div className={`text-ink-2 ${size === 'sm' || size === 'md' ? 'text-sm' : 'text-base'} mt-1`}>{line.de}</div>}
    </div>
  )
}

export function AudioMessage({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null
  return (
    <div className="mt-3">
      <Notice tone="terra">
        <div className="flex gap-2 items-start">
          <span className="flex-1">{message}</span>
          <button type="button" className="text-xs underline shrink-0 min-h-8" onClick={onClose}>
            OK
          </button>
        </div>
      </Notice>
    </div>
  )
}

export function AudioButtons({ line, id, compact = false }: { line: Line & { recording?: string }; id: string; compact?: boolean }) {
  const audio = useAudio()
  const isPlaying = audio.playing === id || audio.playing === `${id}-slow`
  return (
    <div>
      <div className="flex gap-2">
        <Button size={compact ? 'sm' : 'md'} variant="primary" onClick={() => (isPlaying ? audio.stop() : audio.play(line, id))} aria-label="Anhören">
          <Icon name={isPlaying ? 'stop' : 'play'} size={16} /> {isPlaying ? 'Stopp' : 'Anhören'}
        </Button>
        <Button size={compact ? 'sm' : 'md'} variant="secondary" onClick={() => audio.play(line, `${id}-slow`, true)} aria-label="Langsam anhören">
          <Icon name="slow" size={16} /> Langsam
        </Button>
      </div>
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
    </div>
  )
}

export function FavoriteButton({ id, size = 'md' }: { id: string; size?: 'sm' | 'md' }) {
  const { state, toggleFavorite } = useStore()
  const fav = state.favorites.includes(id)
  return (
    <Button size={size} variant="ghost" onClick={() => toggleFavorite(id)} aria-pressed={fav} title={fav ? 'Aus Merkliste entfernen' : 'Merken'}>
      <Icon name="star" size={16} filled={fav} className={fav ? 'text-terra' : ''} /> {fav ? 'Gemerkt' : 'Merken'}
    </Button>
  )
}

/** Großanzeige zum Hinhalten – hier ist die japanische Schrift die Hauptsache */
export function ShowMode({ phrase, onClose }: { phrase: Line | null; onClose: () => void }) {
  if (!phrase) return null
  return (
    <div className="fixed inset-0 z-[60] bg-card flex flex-col safe-top safe-bottom" role="dialog" aria-label="Zeigen-Modus">
      <div className="titlebar bg-butter justify-between">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
        </span>
        <span>Zum Zeigen</span>
        <button type="button" onClick={onClose} className="min-h-11 min-w-11 -mr-3 inline-flex items-center justify-center" aria-label="Schließen">
          <Icon name="close" />
        </button>
      </div>
      <div className="flex-1 flex flex-col justify-center px-6 overflow-auto">
        <div lang="ja" className="jp text-ink text-[clamp(2.2rem,9vw,4.5rem)] leading-[1.4] font-medium">
          {phrase.ja}
        </div>
        <div className="mt-8 display font-bold text-xl">{phrase.romaji}</div>
        <div className="mt-1 text-ink-2">{phrase.de}</div>
      </div>
      <div className="px-5 pb-4 mono text-xs text-stone">Display dem Gegenüber hinhalten.</div>
    </div>
  )
}

/** Volle Phrasenkarte, optional mit verdeckter Antwort (aktives Erinnern) */
export function PhraseCard({ phrase, hidden = false, onReveal, footer, extras = false }: { phrase: Phrase; hidden?: boolean; onReveal?: () => void; footer?: ReactNode; extras?: boolean }) {
  const [show, setShow] = useState(false)
  return (
    <Window title={CATEGORY_LABELS[phrase.cat]} right={phrase.listen ? <span>nur verstehen</span> : undefined} bodyClass="p-5" className="fade-in">
      {hidden ? (
        <>
          <div className="display font-bold text-[1.35rem] leading-snug">{phrase.de}</div>
          <div className="text-sm text-ink-2 mt-2">{phrase.situation}</div>
          <Button variant="primary" className="mt-5 w-full" onClick={onReveal}>
            <Icon name="eye" size={18} /> Aufdecken
          </Button>
        </>
      ) : (
        <>
          <Say line={phrase} />
          <div className="mt-2 text-[1.05rem] text-ink">{phrase.de}</div>
          <div className="mt-3 text-sm leading-relaxed text-ink-2">{phrase.note}</div>
          <div className="mt-4">
            <AudioButtons line={phrase} id={phrase.id} />
          </div>
          {extras && (
            <div className="mt-2 flex flex-wrap gap-2">
              <FavoriteButton id={phrase.id} />
              <Button variant="ghost" onClick={() => setShow(true)} aria-label="Zeigen-Modus">
                <Icon name="show" size={16} /> Zeigen
              </Button>
            </div>
          )}
        </>
      )}
      {footer}
      <ShowMode phrase={show ? phrase : null} onClose={() => setShow(false)} />
    </Window>
  )
}

export function PhraseRow({ phrase, onOpen }: { phrase: Phrase; onOpen: () => void }) {
  const { state } = useStore()
  const fav = state.favorites.includes(phrase.id)
  return (
    <button type="button" onClick={onOpen} className="w-full text-left py-3 border-b-2 border-ink/10 last:border-b-0 flex gap-3 items-start hover:bg-butter-soft/60 px-4">
      <div className="min-w-0 flex-1">
        <div className="display font-bold text-[1.08rem] leading-snug text-ink">{phrase.romaji}</div>
        <div className="text-sm text-ink-2 mt-0.5">{phrase.de}</div>
        {state.settings.showJa && (
          <div lang="ja" className="jp text-[0.8rem] text-stone mt-0.5 truncate">
            {phrase.ja}
          </div>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0 pt-1">
        {fav && <Icon name="star" size={15} filled className="text-terra" />}
        {phrase.listen && <span className="mono text-[0.65rem] border-[1.5px] border-ink rounded-full px-1.5 bg-moss">hören</span>}
      </div>
    </button>
  )
}

export function PhraseDetail({ phrase, onClose }: { phrase: Phrase | null; onClose: () => void }) {
  if (!phrase) return null
  const ver = VERIFICATION_LABEL[phrase.ver]
  return (
    <Modal open={!!phrase} onClose={onClose} title={CATEGORY_LABELS[phrase.cat]}>
      <Say line={phrase} size="xl" />
      <div className="mt-2 text-lg">{phrase.de}</div>
      <div className="mt-4">
        <AudioButtons line={phrase} id={phrase.id} />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <FavoriteButton id={phrase.id} />
        <ShowButton phrase={phrase} />
      </div>
      <dl className="mt-6 space-y-4 text-sm leading-relaxed">
        <div>
          <dt className="eyebrow mb-1">Wann</dt>
          <dd>{phrase.situation}</dd>
        </div>
        <div>
          <dt className="eyebrow mb-1">Tipp</dt>
          <dd className="text-ink-2">{phrase.note}</dd>
        </div>
        {phrase.alt && (
          <div>
            <dt className="eyebrow mb-1">Alternative</dt>
            <dd>
              <LineBlock line={phrase.alt} id={`${phrase.id}-alt`} />
              {phrase.alt.note && <div className="text-ink-2 mt-1">{phrase.alt.note}</div>}
            </dd>
          </div>
        )}
        {phrase.response && (
          <div>
            <dt className="eyebrow mb-1">{phrase.listen ? 'Ihre Antwort' : 'Mögliche Antwort'}</dt>
            <dd>
              <LineBlock line={phrase.response} id={`${phrase.id}-resp`} />
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-5 flex flex-wrap gap-1.5">
        <Badge>{POLITENESS_LABEL[phrase.pol]}</Badge>
        <Badge tone={ver.tone} title={ver.text}>
          {ver.label}
        </Badge>
      </div>
    </Modal>
  )
}

function ShowButton({ phrase }: { phrase: Line }) {
  const [show, setShow] = useState(false)
  return (
    <>
      <Button variant="ghost" onClick={() => setShow(true)}>
        <Icon name="show" size={16} /> Zeigen
      </Button>
      <ShowMode phrase={show ? phrase : null} onClose={() => setShow(false)} />
    </>
  )
}

export function LineBlock({ line, id, revealDe = true }: { line: Line; id: string; revealDe?: boolean }) {
  const audio = useAudio()
  return (
    <div className="flex gap-3 items-start">
      <button
        type="button"
        onClick={() => audio.play(line, id)}
        className="press mt-0.5 shrink-0 h-10 w-10 inline-flex items-center justify-center border-2 border-ink rounded-full bg-butter shadow-[2px_2px_0_var(--color-ink)]"
        aria-label="Anhören"
      >
        <Icon name={audio.playing === id ? 'stop' : 'play'} size={14} />
      </button>
      <div className="min-w-0">
        <Say line={line} size="md" />
        {revealDe && <div className="text-sm text-ink-2 mt-0.5">{line.de}</div>}
        <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      </div>
    </div>
  )
}
