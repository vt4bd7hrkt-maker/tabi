import { useState, type ReactNode } from 'react'
import type { Line, Phrase } from '../data/types'
import { POLITENESS_LABEL, VERIFICATION_LABEL } from '../lib/labels'
import { CATEGORY_LABELS } from '../data/phrases'
import { useStore } from '../lib/store'
import { useAudio } from '../lib/hooks'
import { Badge, Button, Icon, Modal, Notice } from './ui'

export function JaText({ text, size = 'lg', className = '' }: { text: string; size?: 'xl' | 'lg' | 'md' | 'sm'; className?: string }) {
  const s = size === 'xl' ? 'text-[2.1rem] leading-[1.35]' : size === 'lg' ? 'text-[1.6rem] leading-[1.45]' : size === 'md' ? 'text-[1.2rem] leading-normal' : 'text-base leading-normal'
  return (
    <div lang="ja" className={`jp text-ink ${s} ${className}`}>
      {text}
    </div>
  )
}

export function Romaji({ text, className = '' }: { text: string; className?: string }) {
  const { state } = useStore()
  if (!state.settings.romaji) return null
  return <div className={`serif italic text-ink-2 ${className}`}>{text}</div>
}

export function AudioMessage({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null
  return (
    <div className="mt-3">
      <Notice tone="terra">
        <div className="flex gap-2 items-start">
          <span className="flex-1">{message}</span>
          <button type="button" className="text-xs underline shrink-0" onClick={onClose}>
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
        <Button size={compact ? 'sm' : 'md'} variant="ghost" onClick={() => audio.play(line, `${id}-slow`, true)} aria-label="Langsam anhören">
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

export function ShowMode({ phrase, onClose }: { phrase: Line | null; onClose: () => void }) {
  if (!phrase) return null
  return (
    <div className="fixed inset-0 z-[60] bg-card flex flex-col safe-top safe-bottom" role="dialog" aria-label="Zeigen-Modus">
      <div className="flex justify-between items-center px-5 py-3 border-b border-rule">
        <span className="eyebrow">Zeigen · 見せる</span>
        <button type="button" onClick={onClose} className="min-h-11 min-w-11 inline-flex items-center justify-center" aria-label="Schließen">
          <Icon name="close" />
        </button>
      </div>
      <div className="flex-1 flex flex-col justify-center px-6 overflow-auto">
        <div lang="ja" className="jp text-ink text-[clamp(2.2rem,9vw,4.5rem)] leading-[1.4]">
          {phrase.ja}
        </div>
        <div className="mt-8 text-stone text-sm">{phrase.de}</div>
      </div>
      <div className="px-5 pb-4 text-xs text-stone">Halten Sie das Display Ihrem Gegenüber hin.</div>
    </div>
  )
}

/** Volle Phrasenkarte, optional mit verdeckter Antwort (aktives Erinnern) */
export function PhraseCard({ phrase, hidden = false, onReveal, footer, showMeta = true }: { phrase: Phrase; hidden?: boolean; onReveal?: () => void; footer?: ReactNode; showMeta?: boolean }) {
  const [show, setShow] = useState(false)
  const ver = VERIFICATION_LABEL[phrase.ver]
  return (
    <article className="bg-card border border-rule px-5 py-5 fade-in">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="eyebrow">{CATEGORY_LABELS[phrase.cat]}</span>
        {phrase.listen && <Badge tone="forest">Zum Verstehen</Badge>}
      </div>
      {hidden ? (
        <>
          <div className="serif text-[1.35rem] leading-snug">{phrase.de}</div>
          <div className="text-sm text-ink-2 mt-2">{phrase.situation}</div>
          <Button variant="primary" className="mt-5 w-full" onClick={onReveal}>
            <Icon name="eye" size={18} /> Aufdecken
          </Button>
        </>
      ) : (
        <>
          <JaText text={phrase.ja} />
          <Romaji text={phrase.romaji} className="mt-1 text-[1.05rem]" />
          <div className="mt-3 text-[1.05rem] text-ink">{phrase.de}</div>
          <div className="mt-4 pt-3 border-t border-rule text-sm leading-relaxed text-ink-2">{phrase.note}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AudioButtons line={phrase} id={phrase.id} />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <FavoriteButton id={phrase.id} />
            <Button variant="ghost" onClick={() => setShow(true)} aria-label="Zeigen-Modus">
              <Icon name="show" size={16} /> Zeigen
            </Button>
          </div>
          {showMeta && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              <Badge>{POLITENESS_LABEL[phrase.pol]}</Badge>
              <Badge tone={ver.tone} title={ver.text}>
                {ver.label}
              </Badge>
              <Badge title="Synthetische Sprachausgabe des Geräts – keine Muttersprachler-Aufnahme">{phrase.recording ? 'Aufnahme' : 'Audio: TTS'}</Badge>
            </div>
          )}
        </>
      )}
      {footer}
      <ShowMode phrase={show ? phrase : null} onClose={() => setShow(false)} />
    </article>
  )
}

export function PhraseRow({ phrase, onOpen }: { phrase: Phrase; onOpen: () => void }) {
  const { state } = useStore()
  const fav = state.favorites.includes(phrase.id)
  return (
    <button type="button" onClick={onOpen} className="w-full text-left py-3.5 border-b border-rule flex gap-3 items-start hover:bg-paper-2/50 px-1">
      <div className="min-w-0 flex-1">
        <div lang="ja" className="jp text-[1.15rem] leading-snug text-ink">
          {phrase.ja}
        </div>
        {state.settings.romaji && <div className="serif italic text-ink-2 text-[0.95rem] truncate">{phrase.romaji}</div>}
        <div className="text-sm text-ink mt-0.5">{phrase.de}</div>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0 pt-1">
        {fav && <Icon name="star" size={14} filled className="text-terra" />}
        {phrase.listen && <span className="text-[0.65rem] text-forest uppercase tracking-wider">hören</span>}
      </div>
    </button>
  )
}

export function PhraseDetail({ phrase, onClose }: { phrase: Phrase | null; onClose: () => void }) {
  if (!phrase) return null
  const ver = VERIFICATION_LABEL[phrase.ver]
  return (
    <Modal open={!!phrase} onClose={onClose} title={CATEGORY_LABELS[phrase.cat]}>
      <JaText text={phrase.ja} size="xl" />
      <Romaji text={phrase.romaji} className="text-lg mt-1" />
      <div className="mt-3 text-lg">{phrase.de}</div>
      <div className="mt-4">
        <AudioButtons line={phrase} id={phrase.id} />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <FavoriteButton id={phrase.id} />
        <ShowButton phrase={phrase} />
      </div>
      <dl className="mt-6 space-y-4 text-sm leading-relaxed">
        <div>
          <dt className="eyebrow mb-1">Situation</dt>
          <dd>{phrase.situation}</dd>
        </div>
        <div>
          <dt className="eyebrow mb-1">Kontext</dt>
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
            <dt className="eyebrow mb-1">{phrase.listen ? 'Ihre mögliche Antwort' : 'Mögliche Antwort'}</dt>
            <dd>
              <LineBlock line={phrase.response} id={`${phrase.id}-resp`} />
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-4 space-y-4 text-sm leading-relaxed">
        <div className="flex flex-wrap gap-1.5 pt-2">
          <Badge>{POLITENESS_LABEL[phrase.pol]}</Badge>
          <Badge tone={ver.tone}>{ver.label}</Badge>
          <Badge>{phrase.recording ? 'Aufnahme' : 'Audio: synthetisch (TTS)'}</Badge>
        </div>
        <div className="text-xs text-stone">
          Quelle/Status: {phrase.source} · ID {phrase.id}
        </div>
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
        className="mt-1 shrink-0 min-h-10 min-w-10 inline-flex items-center justify-center border border-rule rounded-full text-forest hover:border-forest"
        aria-label="Anhören"
      >
        <Icon name={audio.playing === id ? 'stop' : 'play'} size={14} />
      </button>
      <div className="min-w-0">
        <JaText text={line.ja} size="md" />
        <Romaji text={line.romaji} className="text-sm" />
        {revealDe && <div className="text-sm text-ink">{line.de}</div>}
        <AudioMessage message={audio.message} onClose={audio.clearMessage} />
      </div>
    </div>
  )
}
