import { useEffect } from 'react'
import { CULTURE, PATTERNS, PRONUNCIATION } from '../data/guides'
import { HIRAGANA, KATAKANA, type KanaChar } from '../data/kana'
import { getPhrase } from '../data/phrases'
import { href } from '../lib/router'
import { useAudio } from '../lib/hooks'
import { Eyebrow, Icon, SectionTitle } from '../components/ui'
import { AudioMessage, LineBlock } from '../components/phrase'

const TITLES: Record<string, string> = {
  patterns: 'Satzmuster',
  pronunciation: 'Aussprache',
  kana: 'Hiragana & Katakana',
  culture: 'Kultur-Notizen',
}

export function GuideScreen({ topic }: { topic: string }) {
  useEffect(() => {
    const anchor = window.location.hash.split('#')[2]
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: 'start' })
  }, [topic])

  return (
    <div>
      <a href={href('/learn')} className="text-sm text-ink-2 inline-flex items-center gap-1 min-h-11 mb-1">
        <Icon name="back" size={16} /> Lernen
      </a>
      <h1 className="serif text-[2.2rem] leading-tight">{TITLES[topic] ?? 'Nachschlagen'}</h1>
      <div className="mt-6">
        {topic === 'patterns' && <Patterns />}
        {topic === 'pronunciation' && <Pronunciation />}
        {topic === 'kana' && <Kana />}
        {topic === 'culture' && <Culture />}
      </div>
    </div>
  )
}

function Patterns() {
  return (
    <div className="space-y-10">
      <p className="text-ink-2 leading-relaxed">
        Japanisch stellt das Verb ans Ende und lässt das Subjekt weg, wenn es klar ist. Kleine Partikel zeigen, welche Rolle ein Wort spielt. Mit diesen Mustern bauen Sie aus jedem neuen Wort sofort einen Satz.
      </p>
      {PATTERNS.map((p, i) => (
        <section key={p.id} id={p.id}>
          <SectionTitle index={String(i + 1).padStart(2, '0')} title={p.meaning} />
          <div lang="ja" className="jp text-[1.8rem]">
            {p.pattern}
          </div>
          <p className="text-[0.95rem] leading-relaxed mt-2">{p.explanation}</p>
          <p className="text-sm text-ink-2 leading-relaxed mt-2 border-l-2 border-terra pl-3">{p.structure}</p>
          <div className="mt-4 space-y-3">
            {p.examples.map((id) => (
              <LineBlock key={id} line={getPhrase(id)} id={`pat-${id}`} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Pronunciation() {
  return (
    <div className="space-y-10">
      <p className="text-ink-2 leading-relaxed">
        Bewusst ohne „klingt wie deutsches …“-Vergleiche, die oft in die Irre führen. Hören Sie die Beispiele an und sprechen Sie sie nach. Hinweis: Die Beispiele werden von der synthetischen Stimme Ihres Geräts gesprochen.
      </p>
      {PRONUNCIATION.map((t, i) => (
        <section key={t.id}>
          <SectionTitle index={String(i + 1).padStart(2, '0')} title={t.title} />
          <p className="text-[0.95rem] leading-relaxed">{t.body}</p>
          <div className="mt-4 space-y-3">
            {t.examples.map((e, j) => (
              <LineBlock key={j} line={e} id={`pr-${t.id}-${j}`} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function KanaGrid({ chars }: { chars: KanaChar[] }) {
  const audio = useAudio()
  return (
    <>
      <div className="grid grid-cols-5 gap-px bg-rule border border-rule">
        {chars.map((c) => (
          <button key={c.kana} type="button" onClick={() => audio.play({ ja: c.kana }, c.kana)} className={`bg-card py-2.5 flex flex-col items-center hover:bg-paper-2 ${audio.playing === c.kana ? 'bg-moss' : ''}`}>
            <span lang="ja" className="jp text-[1.7rem] leading-none">
              {c.kana}
            </span>
            <span className="serif italic text-xs text-ink-2 mt-1">{c.romaji}</span>
          </button>
        ))}
      </div>
      <AudioMessage message={audio.message} onClose={audio.clearMessage} />
    </>
  )
}

function Kana() {
  return (
    <div className="space-y-10">
      <p className="text-ink-2 leading-relaxed">
        Hiragana schreibt japanische Wörter und Grammatik, Katakana vor allem Lehnwörter und ausländische Namen. Ein kleines っ/ッ verdoppelt den folgenden Konsonanten, ー verlängert in Katakana den Vokal. Tippen Sie auf ein Zeichen, um es zu hören.
      </p>
      <section>
        <SectionTitle title="Hiragana" kicker="ひらがな" />
        <KanaGrid chars={HIRAGANA} />
      </section>
      <section>
        <SectionTitle title="Katakana" kicker="カタカナ" />
        <KanaGrid chars={KATAKANA} />
      </section>
      <a href={href('/practice/kana')} className="block text-center underline text-ink-2">
        Zeichen jetzt üben
      </a>
    </div>
  )
}

function Culture() {
  return (
    <div className="space-y-10">
      <p className="text-ink-2 leading-relaxed">Kurze, praktische Hinweise. Vieles hier ist verbreitete Praxis, keine feste Regel – Japan ist vielfältig, und Lokale handhaben vieles unterschiedlich.</p>
      {CULTURE.map((c, i) => (
        <section key={c.id} id={c.id}>
          <SectionTitle index={String(i + 1).padStart(2, '0')} title={c.title} />
          <ul className="space-y-2.5">
            {c.body.map((b, j) => (
              <li key={j} lang="de" className="text-[0.95rem] leading-relaxed pl-4 relative before:content-['—'] before:absolute before:left-0 before:text-stone">
                {b}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Eyebrow>Hinweis: allgemeine Reiseinformationen, Stand 2026. Regeln (z. B. Tax-Free, Tattoos) können sich ändern.</Eyebrow>
    </div>
  )
}
