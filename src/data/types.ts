// Core content types for TABi.

export type Category =
  | 'greetings'
  | 'restaurant'
  | 'izakaya'
  | 'cafe'
  | 'konbini'
  | 'shopping'
  | 'transport'
  | 'directions'
  | 'hotel'
  | 'onsen'
  | 'family'
  | 'emergency'
  | 'conversation'
  | 'basics'

/**
 * casual    – locker, unter Freunden
 * neutral   – feste Floskel, in fast jeder Situation passend
 * polite    – höfliche です/ます-Form, Standard für Reisende
 * honorific – Service-Höflichkeit (Keigo), meist vom Personal gehört
 */
export type Politeness = 'casual' | 'neutral' | 'polite' | 'honorific'

/**
 * reference – gegen eine konkret benannte Referenz geprüft (Quelle im Feld `source`)
 * common    – etablierter, weit verbreiteter Sprachgebrauch; redaktionell geprüft,
 *             aber nicht gegen eine externe Quelle abgeglichen
 * review    – plausibel, aber Formulierung/Nuance sollte muttersprachlich geprüft werden
 *
 * Bewusst gibt es KEIN "native-verified", solange keine solche Prüfung stattgefunden hat.
 */
export type Verification = 'reference' | 'common' | 'review'

export interface Line {
  ja: string
  romaji: string
  de: string
}

export interface Phrase extends Line {
  id: string
  cat: Category
  /** Wann man das sagt / hört */
  situation: string
  pol: Politeness
  /** Kontext und Nutzungserklärung */
  note: string
  /** true = Satz, den man vor allem VERSTEHEN muss (vom Personal gesagt) */
  listen?: boolean
  alt?: Line & { note?: string }
  /** Typische Antwort des Gegenübers (bzw. eigene Antwort bei Hör-Sätzen) */
  response?: Line
  ver: Verification
  source?: string
  /** Pfad zu einer echten Aufnahme (noch keine vorhanden – TTS wird genutzt) */
  recording?: string
}

export type Speaker = 'A' | 'B'

/** Mini-dialogue line: either a phrase reference or a full line */
export type DialogueLine = [Speaker, string] | [Speaker, string, string, string]

export interface LessonNote {
  title: string
  body: string
}

export interface Lesson {
  day: number
  week: number
  title: string
  subtitle: string
  objectives: string[]
  /** Phrase-IDs, 5–10 pro Lektion */
  items: string[]
  notes: LessonNote[]
  /** Wer ist A, wer ist B im Mini-Dialog */
  roles: [string, string]
  dialogue: DialogueLine[]
  scenarios?: string[]
  culture?: string[]
  patterns?: string[]
  minutes: number
  /** Tag 42: Abschlusstest statt normaler Wiederholung */
  final?: boolean
}

export type Quality = 'best' | 'ok' | 'wrong'

export interface ScenarioOption extends Line {
  q: Quality
  fb: string
  /** undefined = gleiche Frage erneut, null = Ende */
  next?: string | null
}

export type ScenarioNode =
  | ({ who: 'staff'; next: string | null; note?: string } & Line)
  | { who: 'you'; prompt: string; options: ScenarioOption[] }

export interface Scenario {
  id: string
  title: string
  cat: Category
  partner: string
  setting: string
  context: string[]
  start: string
  nodes: Record<string, ScenarioNode>
  ver: Verification
}

export interface CultureNote {
  id: string
  title: string
  body: string[]
}

export interface Pattern {
  id: string
  /** Muster in Romaji */
  pattern: string
  /** Muster in japanischer Schrift (klein angezeigt) */
  ja: string
  meaning: string
  explanation: string
  structure: string
  examples: string[]
}
