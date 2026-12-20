import { useMemo, useState } from 'react'
import { PHRASES, CATEGORY_LABELS, PHRASE_MAP } from '../data/phrases'
import { searchPhrases } from '../lib/search'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon, PageTitle, Window } from '../components/ui'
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
      <PageTitle title="Sätze" sub={`${PHRASES.length} Sätze · auch offline`} />

      <div className="sticky top-12 z-20 bg-paper/95 backdrop-blur -mx-4 px-4 pt-2 pb-2">
        <label className="flex items-center gap-2 border-2 border-ink bg-card px-3 min-h-12 rounded-[12px] shadow-[3px_3px_0_var(--color-ink)]">
          <Icon name="search" size={18} className="shrink-0" />
          <input
            type="search"
            inputMode="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Suchen: Deutsch oder Japanisch"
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
              {CATEGORY_LABELS[c]} <span className="opacity-80 tabular-nums">{counts[c]}</span>
            </Chip>
          ))}
        </div>
        <div className="flex gap-2 mt-1">
          <Chip on={fav} onClick={() => setFav((v) => !v)}>
            <Icon name="star" size={13} filled={fav} /> Merkliste ({state.favorites.length})
          </Chip>
          <Chip on={listenOnly} onClick={() => setListenOnly((v) => !v)}>
            Nur zum Verstehen
          </Chip>
        </div>
      </div>

      <Window title={`${results.length} treffer`} className="mt-3" bodyClass="">
        {results.length === 0 ? (
          <p className="text-ink-2 p-4">Nichts gefunden. Anderes Wort probieren, z. B. „arigato“ oder „Toilette“.</p>
        ) : (
          results.map((p) => <PhraseRow key={p.id} phrase={p} onOpen={() => setOpen(p.id)} />)
        )}
      </Window>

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
      className={`shrink-0 inline-flex items-center gap-1.5 min-h-10 px-3 text-[0.82rem] font-medium border-2 border-ink rounded-full whitespace-nowrap ${on ? 'bg-butter' : 'bg-card hover:bg-butter-soft'}`}
    >
      {children}
    </button>
  )
}
