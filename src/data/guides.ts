import type { CultureNote, Pattern } from './types'

export const CULTURE: CultureNote[] = [
  {
    id: 'enter-restaurant',
    title: 'Ein Restaurant betreten',
    body: [
      'Beim Eintreten ruft das Personal meist いらっしゃいませ. Eine Antwort wird nicht erwartet.',
      'Danach kommt fast immer die Frage nach der Personenzahl (何名様ですか？). Zahl sagen und gleichzeitig mit den Fingern zeigen ist üblich.',
      'In den meisten Restaurants wartet man, bis man platziert wird. In Ramen-Läden mit Ticketautomat kauft man zuerst das Ticket.',
      'Oft gibt es kostenloses Wasser oder Tee und ein feuchtes Tuch (おしぼり) für die Hände.',
    ],
  },
  {
    id: 'staff-attention',
    title: 'Personal rufen',
    body: [
      'In vielen Restaurants ruft man laut, aber freundlich すみません！ – das ist normal und nicht unhöflich.',
      'Viele Tische haben eine Rufklingel (呼び出しボタン). Dann ist Rufen nicht nötig.',
      'In gehobenen Restaurants genügt oft Blickkontakt und ein leicht erhobener Arm.',
    ],
  },
  {
    id: 'ramen',
    title: 'Ramen-Läden',
    body: [
      'Viele Ramen- und Soba-Läden haben am Eingang einen Ticketautomaten (券売機). Man zahlt dort, bekommt ein Ticket und gibt es am Tresen ab.',
      'Die Automaten haben oft Bilder; der Knopf oben links ist häufig das Standardgericht. Das ist eine verbreitete Gewohnheit, keine feste Regel.',
      'Schlürfen ist bei Nudeln üblich und völlig in Ordnung. Man bleibt nach dem Essen meist nicht lange sitzen, wenn draußen eine Schlange wartet.',
    ],
  },
  {
    id: 'konbini',
    title: 'An der Konbini-Kasse',
    body: [
      'Typische Fragen: Aufwärmen? (温めますか？), Tüte? (袋はご利用ですか？), Stäbchen? (お箸は？), Punktekarte? (ポイントカードは？).',
      'Für fast alle diese Fragen reichen zwei Antworten: はい、お願いします oder 大丈夫です.',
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
      'Ein herzliches ごちそうさまでした beim Gehen wird mehr geschätzt als Geld.',
      'In manchen Ryokan gibt es die Tradition eines Umschlags (心付け) für das Personal – das ist selten und für Reisende keine Erwartung.',
    ],
  },
  {
    id: 'onsen',
    title: 'Onsen-Etikette',
    body: [
      'Vor dem Baden wäscht man sich gründlich im Sitzen an den Duschplätzen. Erst danach geht man ins Becken.',
      'Im Bad trägt man keine Badekleidung. Das kleine Handtuch kommt nicht ins Wasser – man legt es auf den Kopf oder an den Rand.',
      'Tattoos: Die Regeln sind sehr unterschiedlich. Manche Bäder erlauben sie, manche mit Abdeckpflaster, manche gar nicht. Vorher fragen oder ein privates Bad (貸切風呂) wählen.',
      'Lange Haare zusammenbinden, nicht schwimmen, nicht laut sein. Kinder dürfen meist mit; die Altersgrenze für das Bad des anderen Elternteils regelt jede Präfektur und jedes Bad unterschiedlich.',
    ],
  },
  {
    id: 'not-understanding',
    title: 'Wenn Sie nichts verstehen',
    body: [
      'Das passiert jedem und ist kein Problem. Freundlich すみません、わかりません sagen, dann もう一度お願いします oder ゆっくりお願いします.',
      'Zahlen und Namen kann man sich aufschreiben lassen (書いてもらえますか？) oder auf dem Handy zeigen lassen.',
      'Viele Menschen in Japan sind beim Englischsprechen unsicher, helfen aber gern mit Gesten, Zeigen oder Übersetzungs-Apps.',
      'Japanische Gesprächspartner sagen selten direkt „nein“. Ein zögerliches ちょっと… bedeutet oft „leider nicht“.',
    ],
  },
  {
    id: 'trains',
    title: 'Züge und Bahnhöfe',
    body: [
      'Man stellt sich an den markierten Stellen am Bahnsteig in einer Reihe an und lässt erst alle aussteigen.',
      'Im Zug telefoniert man nicht und spricht eher leise. Essen ist im Shinkansen normal, in Stadtbahnen eher nicht.',
      'An der Sperre (改札) sitzt fast immer Personal, das bei Problemen hilft.',
      'Große Bahnhöfe haben viele Ausgänge. Den richtigen Ausgang (東口, 西口 …) vorher zu kennen spart viel Zeit.',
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
      'Personal betritt das Zimmer manchmal zum Servieren oder Futon-Ausrollen und sagt dabei 失礼します.',
    ],
  },
  {
    id: 'children',
    title: 'Mit Kindern unterwegs',
    body: [
      'Japan ist für Familien sehr praktisch: Kaufhäuser, Bahnhöfe und Einkaufszentren haben oft hervorragende Babyräume mit Wickeltisch und heißem Wasser.',
      'Familienrestaurants (ファミレス) haben fast immer Kinderstühle, Kindermenüs und Kindergeschirr. Sehr kleine Lokale und Bars sind nicht immer auf Kinder eingestellt – kurz fragen.',
      'In Zügen gibt es Prioritätssitze (優先席) und in vielen Bahnhöfen Aufzüge, aber nicht an jedem Ausgang.',
      'Viele Menschen sprechen Kinder freundlich an. Die häufigste Frage: 何歳ですか？ (Wie alt?)',
    ],
  },
  {
    id: 'politeness',
    title: 'Höflichkeitsstufen – was Sie wirklich brauchen',
    body: [
      'Locker (plain form): unter Freunden und in der Familie. Für Reisende gegenüber Fremden zu vertraut.',
      'Höflich (です/ます): Ihre Standardsprache. Freundlich, respektvoll, nie falsch.',
      'Service-Keigo: Das Personal spricht Sie sehr höflich an (お召し上がりですか？, かしこまりました). Sie müssen das verstehen, aber nicht selbst sprechen.',
      'Faustregel: Antworten Sie in einfachem です/ます-Japanisch. Niemand erwartet Keigo von Reisenden.',
    ],
  },
]

export const PATTERNS: Pattern[] = [
  {
    id: 'kudasai',
    pattern: '〜をください',
    meaning: 'Bitte geben Sie mir …',
    explanation: 'Direkte, klare Bitte um einen Gegenstand. Natürlich an Tresen und beim Bestellen. Im gesprochenen Japanisch fällt を oft weg: これください.',
    structure: '[Ding] を ください – das Verb steht am Ende, wie bei „Wasser geben Sie bitte“.',
    examples: ['r11', 'k09', 'i01', 'k01'],
  },
  {
    id: 'onegai',
    pattern: '〜をお願いします',
    meaning: '… bitte',
    explanation: 'Weicher und vielseitiger als ください. Funktioniert für Dinge (お会計をお願いします) und Dienstleistungen (チェックインをお願いします). Mit で statt を wählt man eine Option: カードでお願いします.',
    structure: '[Ding] を お願いします / [Option] で お願いします',
    examples: ['k02', 'r14', 'h01', 's03', 'h14'],
  },
  {
    id: 'doko',
    pattern: '〜はどこですか',
    meaning: 'Wo ist …?',
    explanation: 'Der wichtigste Fragesatz für unterwegs. は markiert das Thema, どこ heißt „wo“, か macht die Frage. Höflicher: どちらですか.',
    structure: '[Ort/Ding] は どこ ですか？ – wörtlich „Was … angeht: wo ist es?“',
    examples: ['d01', 'd02', 't19', 'y09', 'e05'],
  },
  {
    id: 'arimasu',
    pattern: '〜はありますか',
    meaning: 'Gibt es …? / Haben Sie …?',
    explanation: 'Für Dinge und Einrichtungen. Für Menschen und Tiere: います (英語を話せる人はいますか？).',
    structure: '[Ding] は ありますか？',
    examples: ['r06', 'y01', 'o05', 'f08', 'k18'],
  },
  {
    id: 'temoii',
    pattern: '〜てもいいですか',
    meaning: 'Darf ich …?',
    explanation: 'Um Erlaubnis bitten. Das Verb steht in der て-Form. Die Sätze lernen Sie am besten als Ganzes.',
    structure: '[Verb in て-Form] も いい ですか？ – wörtlich „Ist es gut, auch wenn ich … tue?“',
    examples: ['c12', 'k12', 's10'],
  },
  {
    id: 'dekimasu',
    pattern: '〜できますか',
    meaning: 'Ist … möglich? / Geht …?',
    explanation: 'Fragt nach einer Möglichkeit, nicht nach einer Fähigkeit der Person. Sehr nützlich bei Sonderwünschen.',
    structure: '[Nomen] (に) できますか？ – z. B. 大盛りにできますか？ (Kann man es groß machen?)',
    examples: ['r21', 'y03', 's12', 'h16'],
  },
  {
    id: 'tai',
    pattern: '〜たいです',
    meaning: 'Ich möchte …',
    explanation: 'Drückt einen Wunsch aus. Gegenüber Fremden oft weicher mit 〜たいんですが… (offenes Ende = Bitte um Hilfe).',
    structure: '[Verbstamm] たい です – 行きます → 行きたいです',
    examples: ['d03', 't11'],
  },
  {
    id: 'moraemasu',
    pattern: '〜てもらえますか',
    meaning: 'Könnten Sie (für mich) …?',
    explanation: 'Höfliche Bitte um eine Handlung. Für Reisende ideal: freundlich, aber nicht übertrieben formell.',
    structure: '[Verb in て-Form] もらえますか？',
    examples: ['h05', 'h12', 'g24', 'c13', 'd12'],
  },
  {
    id: 'particles',
    pattern: 'は・を・に・で・か',
    meaning: 'Die wichtigsten Partikel',
    explanation: 'は (wa): Thema – „was … angeht“. を (o): Objekt – das, womit etwas getan wird. に: Ziel oder Zeitpunkt. で: Ort einer Handlung oder Mittel (カードで = mit Karte). か am Satzende macht eine Frage – Satzmelodie leicht hoch.',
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
    body: 'Japanisch hat nur fünf Vokale: a, i, u, e, o. Sie sind kurz, klar und ohne Gleitlaut. Das u wird mit entspannten, kaum gerundeten Lippen gesprochen. Jeder Vokal behält seinen Klang – ai ist a + i, nicht ein deutsches „ei“.',
    examples: [
      { ja: 'あい', romaji: 'ai', de: 'Liebe' },
      { ja: 'いえ', romaji: 'ie', de: 'Haus' },
      { ja: 'うえ', romaji: 'ue', de: 'oben' },
    ],
  },
  {
    id: 'long',
    title: 'Lange Vokale',
    body: 'Ein langer Vokal dauert doppelt so lang und kann die Bedeutung ändern. In TABi werden lange Vokale mit Makron geschrieben: ō, ū, ā. In Hiragana steht ein zusätzlicher Vokal (おう, うう), in Katakana ein Strich (ー).',
    examples: [
      { ja: 'おばさん', romaji: 'obasan', de: 'Tante' },
      { ja: 'おばあさん', romaji: 'obāsan', de: 'Großmutter' },
      { ja: 'コーヒー', romaji: 'kōhī', de: 'Kaffee' },
    ],
  },
  {
    id: 'double',
    title: 'Doppelkonsonanten (kleines っ)',
    body: 'Ein kleines っ bedeutet eine kurze Pause von einer Silbenlänge vor dem nächsten Konsonanten. In Romaji wird der Konsonant verdoppelt. Diese Pause ist bedeutungsunterscheidend.',
    examples: [
      { ja: 'きて', romaji: 'kite', de: 'komm' },
      { ja: 'きって', romaji: 'kitte', de: 'Briefmarke' },
      { ja: 'ちょっと', romaji: 'chotto', de: 'ein bisschen' },
    ],
  },
  {
    id: 'n',
    title: 'Das ん',
    body: 'ん ist eine eigene Silbe und wird genauso lang gesprochen wie ka oder sa. Vor b, m, p klingt es wie m, vor k und g eher wie ng. In TABi wird es immer als n geschrieben. Vor Vokalen steht ein Apostroph: ten\'nai.',
    examples: [
      { ja: 'さんぽ', romaji: 'sanpo', de: 'Spaziergang' },
      { ja: 'かんぱい', romaji: 'kanpai', de: 'Prost' },
      { ja: 'てんない', romaji: 'ten\'nai', de: 'im Laden' },
    ],
  },
  {
    id: 'rhythm',
    title: 'Rhythmus und stumme Laute',
    body: 'Japanisch hat einen gleichmäßigen Silbentakt: Jede Silbe (Mora) dauert etwa gleich lang. Das u in です und ます und das i in Silben wie し zwischen stimmlosen Konsonanten werden in der Standardaussprache oft fast verschluckt: desu klingt eher wie „dess“, sukoshi wie „skoshi“.',
    examples: [
      { ja: 'です', romaji: 'desu', de: '(ist)' },
      { ja: 'すこし', romaji: 'sukoshi', de: 'ein bisschen' },
      { ja: 'ありがとうございます', romaji: 'arigatō gozaimasu', de: 'vielen Dank' },
    ],
  },
  {
    id: 'consonants',
    title: 'Besondere Konsonanten',
    body: 'r ist ein kurzes Antippen der Zungenspitze hinter den Zähnen – weder deutsches Zäpfchen-r noch englisches r. ふ (fu) wird mit beiden Lippen gebildet, ohne die Zähne. つ (tsu) ist ein t mit direkt folgendem s. j und ch sind weich wie in englisch „jeans“ und „cheese“. y ist wie deutsches j in „ja“.',
    examples: [
      { ja: 'ふじさん', romaji: 'Fujisan', de: 'Berg Fuji' },
      { ja: 'つぎ', romaji: 'tsugi', de: 'nächste(r)' },
      { ja: 'ありがとう', romaji: 'arigatō', de: 'danke' },
    ],
  },
  {
    id: 'pitch',
    title: 'Tonhöhe (nur wo es zählt)',
    body: 'Japanisch betont Wörter nicht durch Lautstärke, sondern durch Tonhöhe. Im Alltag versteht man Sie fast immer auch mit „falscher“ Tonhöhe, weil der Kontext hilft. Ein bekanntes Beispiel aus dem Tokioter Standard: はし als „Stäbchen“ (hoch–tief) und als „Brücke“ (tief–hoch). Konzentrieren Sie sich lieber auf lange Vokale und Doppelkonsonanten.',
    examples: [
      { ja: '箸', romaji: 'hashi', de: 'Stäbchen' },
      { ja: '橋', romaji: 'hashi', de: 'Brücke' },
    ],
  },
  {
    id: 'questions',
    title: 'Fragen',
    body: 'Fragen enden meist mit か. Die Stimme geht am Ende leicht nach oben. In lockerer Sprache reicht oft die steigende Satzmelodie ohne か.',
    examples: [
      { ja: 'いくらですか？', romaji: 'ikura desu ka?', de: 'Wie viel kostet es?' },
      { ja: 'トイレはどこですか？', romaji: 'toire wa doko desu ka?', de: 'Wo ist die Toilette?' },
    ],
  },
]
