import { useMemo, useState } from 'react'
import { PHRASES, CATEGORY_LABELS, PHRASE_MAP } from '../data/phrases'
import { searchPhrases } from '../lib/search'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { Eyebrow, Icon } from '../components/ui'
import { PhraseDetail, PhraseRow } from '../components/phrase'
import type { Category } from '../data/types'

const CATS = Object.keys(CATEGORY_LABELS) as Category[]

export function PhrasebookScreen({ initialCategory, openId }: { initialCategory?: string; openId?: string }) {
  const { state } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Category | 'all'>(CATS.includes(initialCategory as Category) ? (initialCategory as Category) : 'all')
  const [fav, setFav] = useState(false)
  const [listenOnly, setListenOnly] = useState(false)
  const [open, setOpen] = useState<string | null>(openId && PHRASE_MAP[openId] ? openId : null)

  const results = useMemo(
    () => searchPhrases(PHRASES, q, { category: cat, favoritesOnly: fav, favorites: state.favorites, listenOnly }),
    [q, cat, fav, listenOnly, state.favorites],
  )

  const counts = useMemo(() => {
    const c: Partial<Record<Category, number>> = {}
    for (const p of PHRASES) c[p.cat] = (c[p.cat] ?? 0) + 1
    return c
  }, [])

  return (
    <div>
      <Eyebrow>{PHRASES.length} Einträge · offline verfügbar</Eyebrow>
      <h1 className="serif text-[2.4rem] leading-tight mt-1">Phrasenbuch</h1>

      <div className="sticky top-14 z-20 bg-paper/95 backdrop-blur -mx-5 px-5 pt-3 pb-2 border-b border-rule mt-3">
        <label className="flex items-center gap-2 border border-ink/70 bg-card px-3 min-h-12 rounded-[3px]">
          <Icon name="search" size={18} className="text-stone shrink-0" />
          <input
            type="search"
            inputMode="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Deutsch, Japanisch oder Romaji"
            className="flex-1 min-w-0 bg-transparent outline-none text-base py-2"
            aria-label="Phrasen durchsuchen"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="min-h-10 min-w-10 inline-flex items-center justify-center text-stone" aria-label="Suche leeren">
              <Icon name="close" size={16} />
            </button>
          )}
        </label>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2 pb-1 -mx-1 px-1">
          <Chip on={cat === 'all'} onClick={() => setCat('all')}>
            Alle
          </Chip>
          {CATS.map((c) => (
            <Chip key={c} on={cat === c} onClick={() => setCat(cat === c ? 'all' : c)}>
              {CATEGORY_LABELS[c]} <span className="opacity-60 tabular-nums">{counts[c]}</span>
            </Chip>
          ))}
        </div>
        <div className="flex gap-2 mt-1">
          <Chip on={fav} onClick={() => setFav((v) => !v)}>
            <Icon name="star" size={13} filled={fav} /> Merkliste ({state.favorites.length})
          </Chip>
          <Chip on={listenOnly} onClick={() => setListenOnly((v) => !v)}>
            Nur „Zum Verstehen“
          </Chip>
        </div>
      </div>

      <div className="text-xs text-stone mt-3">
        {results.length} {results.length === 1 ? 'Treffer' : 'Treffer'}
      </div>
      {results.length === 0 ? (
        <p className="text-ink-2 mt-6">Keine Phrase gefunden. Versuchen Sie ein anderes Wort – die Suche versteht Deutsch, Japanisch und Romaji (auch ohne Längenzeichen, z. B. „arigato“).</p>
      ) : (
        <div className="mt-1">
          {results.map((p) => (
            <PhraseRow key={p.id} phrase={p} onOpen={() => setOpen(p.id)} />
          ))}
        </div>
      )}

      <PhraseDetail
        phrase={open ? PHRASE_MAP[open] : null}
        onClose={() => {
          setOpen(null)
          if (openId) navigate('/phrases')
        }}
      />
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`shrink-0 inline-flex items-center gap-1.5 min-h-9 px-3 text-[0.8rem] border rounded-[2px] whitespace-nowrap ${on ? 'bg-forest text-paper border-forest' : 'bg-card border-rule text-ink-2 hover:border-ink/50'}`}
    >
      {children}
    </button>
  )
}
