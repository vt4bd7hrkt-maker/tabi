import { useEffect } from 'react'
import { CULTURE, PATTERNS, PRONUNCIATION } from '../data/guides'
import { getPhrase } from '../data/phrases'
import { href } from '../lib/router'
import { Icon, PageTitle, Window } from '../components/ui'
import { JaSmall, LineBlock } from '../components/phrase'

const TITLES: Record<string, string> = {
  patterns: 'Satzmuster',
  pronunciation: 'Aussprache',
  culture: 'Kultur',
}

export function GuideScreen({ topic }: { topic: string }) {
  useEffect(() => {
    const anchor = window.location.hash.split('#')[2]
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: 'start' })
  }, [topic])

  return (
    <div>
      <a href={href('/learn')} className="text-sm font-medium inline-flex items-center gap-1 min-h-11 mb-1">
        <Icon name="back" size={16} /> Lernen
      </a>
      <PageTitle title={TITLES[topic] ?? 'Nachschlagen'} />
      <div className="space-y-5">
        {topic === 'patterns' && <Patterns />}
        {topic === 'pronunciation' && <Pronunciation />}
        {(topic === 'culture' || !TITLES[topic]) && <Culture />}
      </div>
    </div>
  )
}

function Patterns() {
  return (
    <>
      {PATTERNS.map((p, i) => (
        <Window key={p.id} id={p.id} title={`muster ${i + 1}`} tone={i % 2 ? 'sky' : 'butter'} className="scroll-mt-16">
          <div className="display font-bold text-[1.6rem] leading-tight">{p.pattern}</div>
          <JaSmall text={p.ja} />
          <div className="mt-1 font-semibold">{p.meaning}</div>
          <p className="text-[0.95rem] leading-relaxed mt-2 text-ink-2">{p.explanation}</p>
          <p className="mono text-sm leading-relaxed mt-2">{p.structure}</p>
          <div className="mt-4 space-y-3">
            {p.examples.map((id) => (
              <LineBlock key={id} line={getPhrase(id)} id={`pat-${id}`} />
            ))}
          </div>
        </Window>
      ))}
    </>
  )
}

function Pronunciation() {
  return (
    <>
      {PRONUNCIATION.map((t) => (
        <Window key={t.id} title={t.title.toLowerCase()}>
          <p className="text-[0.95rem] leading-relaxed">{t.body}</p>
          <div className="mt-4 space-y-3">
            {t.examples.map((e, j) => (
              <LineBlock key={j} line={e} id={`pr-${t.id}-${j}`} />
            ))}
          </div>
        </Window>
      ))}
    </>
  )
}

function Culture() {
  return (
    <>
      {CULTURE.map((c) => (
        <Window key={c.id} id={c.id} title={c.title.toLowerCase()} className="scroll-mt-16">
          <ul className="space-y-2.5">
            {c.body.map((b, j) => (
              <li key={j} lang="de" className="text-[0.95rem] leading-relaxed pl-4 relative before:content-['›'] before:absolute before:left-0 before:font-bold">
                {b}
              </li>
            ))}
          </ul>
        </Window>
      ))}
      <p className="mono text-xs text-ink-2">Stand 2026. Regeln (z. B. Tax-free, Tattoos) können sich ändern.</p>
    </>
  )
}
