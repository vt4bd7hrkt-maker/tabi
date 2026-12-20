import type { CultureNote, Pattern } from './types'

export const CULTURE: CultureNote[] = [
  {
    id: 'enter-restaurant',
    title: 'Ein Restaurant betreten',
    body: [
      'Beim Eintreten ruft das Personal meist „Irasshaimase“. Eine Antwort wird nicht erwartet.',
      'Danach kommt fast immer die Frage nach der Personenzahl (Nanmeisama desu ka?). Zahl sagen und gleichzeitig mit den Fingern zeigen ist üblich.',
      'In den meisten Restaurants wartet man, bis man platziert wird. In Ramen-Läden mit Ticketautomat kauft man zuerst das Ticket.',
      'Oft gibt es kostenloses Wasser oder Tee und ein feuchtes Tuch (oshibori) für die Hände.',
    ],
  },
  {
    id: 'staff-attention',
    title: 'Personal rufen',
    body: [
      'In vielen Restaurants ruft man laut, aber freundlich „Sumimasen!“ – das ist normal und nicht unhöflich.',
      'Viele Tische haben eine Rufklingel (yobidashi botan). Dann ist Rufen nicht nötig.',
      'In gehobenen Restaurants genügt oft Blickkontakt und ein leicht erhobener Arm.',
    ],
  },
  {
    id: 'ramen',
    title: 'Ramen-Läden',
    body: [
      'Viele Ramen- und Soba-Läden haben am Eingang einen Ticketautomaten (kenbaiki). Man zahlt dort, bekommt ein Ticket und gibt es am Tresen ab.',
      'Die Automaten haben oft Bilder; der Knopf oben links ist häufig das Standardgericht. Das ist eine verbreitete Gewohnheit, keine feste Regel.',
      'Schlürfen ist bei Nudeln üblich und völlig in Ordnung. Man bleibt nach dem Essen meist nicht lange sitzen, wenn draußen eine Schlange wartet.',
    ],
  },
  {
    id: 'konbini',
    title: 'An der Konbini-Kasse',
    body: [
      'Typische Fragen: Aufwärmen? (Atatamemasu ka?), Tüte? (Fukuro wa goriyō desu ka?), Stäbchen? (ohashi wa?), Punktekarte? (pointo kādo wa?).',
      'Für fast alle diese Fragen reichen zwei Antworten: „Hai, onegaishimasu“ oder „Daijōbu desu“.',
      'Bezahlt wird bar, mit Karte oder mit IC-Karte (Suica usw.). Manchmal bedient man ein Kassendisplay selbst.',
      'Konbini-ATMs (z. B. Seven Bank) akzeptieren meist ausländische Karten.',
    ],
  },
  {
    id: 'payment',
    title: 'Bezahlen',
    body: [
      'Bargeld legt man in die kleine Schale auf dem Tresen. Das Wechselgeld bekommt man meist in die Hand oder ebenfalls in die Schale.',
      'Karte und IC-Karte gehen in Städten fast überall; kleine Lokale, Tempel und ländliche Gegenden sind oft nur bar.',
      'In Restaurants zahlt man meist an der Kasse am Ausgang, nicht am Tisch. Den Bon vom Tisch mitnehmen.',
    ],
  },
  {
    id: 'tipping',
    title: 'Trinkgeld',
    body: [
      'Trinkgeld ist in Japan in der Regel nicht üblich. Liegengelassenes Geld wird Ihnen oft hinterhergetragen.',
      'Ein herzliches „Gochisōsama deshita“ beim Gehen wird mehr geschätzt als Geld.',
      'In manchen Ryokan gibt es die Tradition eines Umschlags (kokorozuke) für das Personal – das ist selten und für Reisende keine Erwartung.',
    ],
  },
  {
    id: 'onsen',
    title: 'Onsen-Etikette',
    body: [
      'Vor dem Baden wäscht man sich gründlich im Sitzen an den Duschplätzen. Erst danach geht man ins Becken.',
      'Im Bad trägt man keine Badekleidung. Das kleine Handtuch kommt nicht ins Wasser – man legt es auf den Kopf oder an den Rand.',
      'Tattoos: Die Regeln sind sehr unterschiedlich. Manche Bäder erlauben sie, manche mit Abdeckpflaster, manche gar nicht. Vorher fragen oder ein privates Bad (kashikiriburo) wählen.',
      'Lange Haare zusammenbinden, nicht schwimmen, nicht laut sein. Kinder dürfen meist mit; die Altersgrenze für das Bad des anderen Elternteils regelt jede Präfektur und jedes Bad unterschiedlich.',
    ],
  },
  {
    id: 'not-understanding',
    title: 'Wenn Sie nichts verstehen',
    body: [
      'Das passiert jedem und ist kein Problem. Freundlich „Sumimasen, wakarimasen“ sagen, dann „Mō ichido onegaishimasu“ oder „Yukkuri onegaishimasu“.',
      'Zahlen und Namen kann man sich aufschreiben lassen (Kaite moraemasu ka?) oder auf dem Handy zeigen lassen.',
      'Viele Menschen in Japan sind beim Englischsprechen unsicher, helfen aber gern mit Gesten, Zeigen oder Übersetzungs-Apps.',
      'Japanische Gesprächspartner sagen selten direkt „nein“. Ein zögerliches „chotto …“ bedeutet oft „leider nicht“.',
    ],
  },
  {
    id: 'trains',
    title: 'Züge und Bahnhöfe',
    body: [
      'Man stellt sich an den markierten Stellen am Bahnsteig in einer Reihe an und lässt erst alle aussteigen.',
      'Im Zug telefoniert man nicht und spricht eher leise. Essen ist im Shinkansen normal, in Stadtbahnen eher nicht.',
      'An der Sperre (kaisatsu) sitzt fast immer Personal, das bei Problemen hilft.',
      'Große Bahnhöfe haben viele Ausgänge. Den richtigen Ausgang (higashiguchi, nishiguchi …) vorher zu kennen spart viel Zeit.',
    ],
  },
  {
    id: 'taxi',
    title: 'Taxi fahren',
    body: [
      'Die hintere linke Tür öffnet und schließt der Fahrer automatisch. Nicht selbst zuschlagen.',
      'Viele Fahrer sprechen kaum Englisch. Am besten die Adresse oder den Ortsnamen auf Japanisch zeigen.',
      'Kartenzahlung ist in Städten verbreitet, aber nicht garantiert. Trinkgeld ist nicht üblich.',
    ],
  },
  {
    id: 'ryokan',
    title: 'Im Ryokan',
    body: [
      'Schuhe zieht man am Eingang aus. Auf Tatami-Matten geht man nur barfuß oder in Socken, nicht mit Hausschuhen.',
      'Für die Toilette gibt es oft eigene Toilettenschuhe, die man dort lässt.',
      'Abendessen und Frühstück gibt es meist zu festen Zeiten. Der Yukata darf im Haus, oft auch zum Essen getragen werden – links über rechts schließen.',
      'Personal betritt das Zimmer manchmal zum Servieren oder Futon-Ausrollen und sagt dabei „Shitsurei shimasu“.',
    ],
  },
  {
    id: 'children',
    title: 'Mit Kindern unterwegs',
    body: [
      'Japan ist für Familien sehr praktisch: Kaufhäuser, Bahnhöfe und Einkaufszentren haben oft hervorragende Babyräume mit Wickeltisch und heißem Wasser.',
      'Familienrestaurants (famiresu) haben fast immer Kinderstühle, Kindermenüs und Kindergeschirr. Sehr kleine Lokale und Bars sind nicht immer auf Kinder eingestellt – kurz fragen.',
      'In Zügen gibt es Prioritätssitze (yūsenseki) und in vielen Bahnhöfen Aufzüge, aber nicht an jedem Ausgang.',
      'Viele Menschen sprechen Kinder freundlich an. Die häufigste Frage: „nansai desu ka?“ (Wie alt?)',
    ],
  },
  {
    id: 'politeness',
    title: 'Höflichkeitsstufen – was Sie wirklich brauchen',
    body: [
      'Locker (plain form): unter Freunden und in der Familie. Für Reisende gegenüber Fremden zu vertraut.',
      'Höflich (desu/masu): Ihre Standardsprache. Freundlich, respektvoll, nie falsch.',
      'Service-Keigo: Das Personal spricht Sie sehr höflich an (omeshiagari desu ka?, Kashikomarimashita). Sie müssen das verstehen, aber nicht selbst sprechen.',
      'Faustregel: Antworten Sie in einfachem „desu“/„masu“-Japanisch. Niemand erwartet Keigo von Reisenden.',
    ],
  },
]

export const PATTERNS: Pattern[] = [
  {
    id: 'kudasai',
    pattern: '… o kudasai',
    ja: '〜をください',
    meaning: 'Bitte geben Sie mir …',
    explanation: 'Direkte, klare Bitte um einen Gegenstand. Natürlich an Tresen und beim Bestellen. Im gesprochenen Japanisch fällt „o“ oft weg: „Kore kudasai“.',
    structure: '[Ding] „o kudasai“ – das Verb steht am Ende, wie bei „Wasser geben Sie bitte“.',
    examples: ['r11', 'k09', 'i01', 'k01'],
  },
  {
    id: 'onegai',
    pattern: '… o onegaishimasu',
    ja: '〜をお願いします',
    meaning: '… bitte',
    explanation: 'Weicher und vielseitiger als „kudasai“. Funktioniert für Dinge (Okaikei o onegaishimasu) und Dienstleistungen (Chekkuin o onegaishimasu). Mit „de“ statt „o“ wählt man eine Option: „Kādo de onegaishimasu“.',
    structure: '[Ding] „o onegaishimasu“ / [Option] „de onegaishimasu“',
    examples: ['k02', 'r14', 'h01', 's03', 'h14'],
  },
  {
    id: 'doko',
    pattern: '… wa doko desu ka?',
    ja: '〜はどこですか',
    meaning: 'Wo ist …?',
    explanation: 'Der wichtigste Fragesatz für unterwegs. „wa“ markiert das Thema, „doko“ heißt „wo“, „ka“ macht die Frage. Höflicher: „dochira desu ka“.',
    structure: '[Ort/Ding] „wa doko desu ka?“ – wörtlich „Was … angeht: wo ist es?“',
    examples: ['d01', 'd02', 't19', 'y09', 'e05'],
  },
  {
    id: 'arimasu',
    pattern: '… wa arimasu ka?',
    ja: '〜はありますか',
    meaning: 'Gibt es …? / Haben Sie …?',
    explanation: 'Für Dinge und Einrichtungen. Für Menschen und Tiere: „imasu“ (Eigo o hanaseru hito wa imasu ka?).',
    structure: '[Ding] „wa arimasu ka?“',
    examples: ['r06', 'y01', 'o05', 'f08', 'k18'],
  },
  {
    id: 'temoii',
    pattern: '…-te mo ii desu ka?',
    ja: '〜てもいいですか',
    meaning: 'Darf ich …?',
    explanation: 'Um Erlaubnis bitten. Das Verb steht in der „te“-Form. Die Sätze lernen Sie am besten als Ganzes.',
    structure: '[Verb in „te“-Form] „mo ii desu ka?“ – wörtlich „Ist es gut, auch wenn ich … tue?“',
    examples: ['c12', 'k12', 's10'],
  },
  {
    id: 'dekimasu',
    pattern: '… dekimasu ka?',
    ja: '〜できますか',
    meaning: 'Ist … möglich? / Geht …?',
    explanation: 'Fragt nach einer Möglichkeit, nicht nach einer Fähigkeit der Person. Sehr nützlich bei Sonderwünschen.',
    structure: '[Nomen] ni „dekimasu ka?“ – z. B. „Ōmori ni dekimasu ka?“ (Kann man es groß machen?)',
    examples: ['r21', 'y03', 's12', 'h16'],
  },
  {
    id: 'tai',
    pattern: '…-tai desu',
    ja: '〜たいです',
    meaning: 'Ich möchte …',
    explanation: 'Drückt einen Wunsch aus. Gegenüber Fremden oft weicher mit „…-tai n desu ga …“ (offenes Ende = Bitte um Hilfe).',
    structure: '[Verbstamm] „tai desu“ – „ikimasu“ → „ikitai desu“',
    examples: ['d03', 't11'],
  },
  {
    id: 'moraemasu',
    pattern: '…-te moraemasu ka?',
    ja: '〜てもらえますか',
    meaning: 'Könnten Sie (für mich) …?',
    explanation: 'Höfliche Bitte um eine Handlung. Für Reisende ideal: freundlich, aber nicht übertrieben formell.',
    structure: '[Verb in „te“-Form] „moraemasu ka?“',
    examples: ['h05', 'h12', 'g24', 'c13', 'd12'],
  },
  {
    id: 'particles',
    pattern: 'wa · o · ni · de · ka',
    ja: 'は・を・に・で・か',
    meaning: 'Die wichtigsten Partikel',
    explanation: '„wa“: Thema – „was … angeht“. „o“: Objekt – das, womit etwas getan wird. „ni“: Ziel oder Zeitpunkt. „de“: Ort einer Handlung oder Mittel (kādo de = mit Karte). „ka“ am Satzende macht eine Frage – Satzmelodie leicht hoch.',
    structure: 'Japanisch: Thema – Details – Verb. Deutsch: „Ich möchte Wasser“ → Japanisch: „(Ich) Wasser bitte-geben.“ Das Subjekt „ich“ fällt meist weg, wenn es klar ist.',
    examples: ['k07', 't05', 't08', 's03'],
  },
]

export interface PronunciationTopic {
  id: string
  title: string
  body: string
  examples: { ja: string; romaji: string; de: string }[]
}

export const PRONUNCIATION: PronunciationTopic[] = [
  {
    id: 'vowels',
    title: 'Die fünf Vokale',
    body: 'Japanisch hat nur fünf Vokale: a, i, u, e, o. Sie sind kurz, klar und ohne Gleitlaut. Das u wird mit entspannten, kaum gerundeten Lippen gesprochen. „ai“ ist a + i, kein deutsches „ei“.',
    examples: [
      { ja: 'あい', romaji: 'ai', de: 'Liebe' },
      { ja: 'いえ', romaji: 'ie', de: 'Haus' },
      { ja: 'うえ', romaji: 'ue', de: 'oben' },
    ],
  },
  {
    id: 'long',
    title: 'Lange Vokale',
    body: 'Ein langer Vokal dauert doppelt so lang und kann die Bedeutung ändern. In TABi steht dafür ein Strich über dem Vokal: ō, ū, ā.',
    examples: [
      { ja: 'おばさん', romaji: 'obasan', de: 'Tante' },
      { ja: 'おばあさん', romaji: 'obāsan', de: 'Großmutter' },
      { ja: 'コーヒー', romaji: 'kōhī', de: 'Kaffee' },
    ],
  },
  {
    id: 'double',
    title: 'Doppelkonsonanten',
    body: 'Ein doppelter Konsonant (tt, kk, pp, ss) bedeutet eine kurze Pause davor. Sie verändert die Bedeutung.',
    examples: [
      { ja: 'きて', romaji: 'kite', de: 'komm' },
      { ja: 'きって', romaji: 'kitte', de: 'Briefmarke' },
      { ja: 'ちょっと', romaji: 'chotto', de: 'ein bisschen' },
    ],
  },
  {
    id: 'n',
    title: 'Das n am Silbenende',
    body: 'Ein n am Silbenende ist eine eigene, volle Silbe. Vor b, m, p klingt es wie m, vor k und g wie ng.',
    examples: [
      { ja: 'さんぽ', romaji: 'sanpo', de: 'Spaziergang' },
      { ja: 'かんぱい', romaji: 'kanpai', de: 'Prost' },
      { ja: 'てんない', romaji: 'ten\'nai', de: 'im Laden' },
    ],
  },
  {
    id: 'rhythm',
    title: 'Rhythmus und stumme Laute',
    body: 'Japanisch hat einen gleichmäßigen Silbentakt: Jede Silbe (Mora) dauert etwa gleich lang. Das u in desu und -masu wird fast verschluckt: desu klingt wie „dess“, sukoshi wie „skoshi“.',
    examples: [
      { ja: 'です', romaji: 'desu', de: '(ist)' },
      { ja: 'すこし', romaji: 'sukoshi', de: 'ein bisschen' },
      { ja: 'ありがとうございます', romaji: 'arigatō gozaimasu', de: 'vielen Dank' },
    ],
  },
  {
    id: 'consonants',
    title: 'Besondere Konsonanten',
    body: 'r ist ein kurzes Antippen der Zungenspitze hinter den Zähnen – weder deutsches Zäpfchen-r noch englisches r. fu wird mit beiden Lippen gebildet, ohne die Zähne. tsu ist ein t mit direkt folgendem s. j und ch sind weich wie in englisch „jeans“ und „cheese“. y ist wie deutsches j in „ja“.',
    examples: [
      { ja: 'ふじさん', romaji: 'Fujisan', de: 'Berg Fuji' },
      { ja: 'つぎ', romaji: 'tsugi', de: 'nächste(r)' },
      { ja: 'ありがとう', romaji: 'arigatō', de: 'danke' },
    ],
  },
  {
    id: 'pitch',
    title: 'Tonhöhe (nur wo es zählt)',
    body: 'Japanisch betont Wörter nicht durch Lautstärke, sondern durch Tonhöhe. Im Alltag versteht man Sie fast immer auch mit „falscher“ Tonhöhe, weil der Kontext hilft. Beispiel: hashi als „Stäbchen“ (hoch–tief) und als „Brücke“ (tief–hoch). Wichtiger sind lange Vokale und Doppelkonsonanten.',
    examples: [
      { ja: '箸', romaji: 'hashi', de: 'Stäbchen' },
      { ja: '橋', romaji: 'hashi', de: 'Brücke' },
    ],
  },
  {
    id: 'questions',
    title: 'Fragen',
    body: 'Fragen enden meist mit „ka“. Die Stimme geht am Ende leicht nach oben. In lockerer Sprache reicht oft die steigende Satzmelodie ohne „ka“.',
    examples: [
      { ja: 'いくらですか？', romaji: 'ikura desu ka?', de: 'Wie viel kostet es?' },
      { ja: 'トイレはどこですか？', romaji: 'toire wa doko desu ka?', de: 'Wo ist die Toilette?' },
    ],
  },
]
