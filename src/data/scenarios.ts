import type { Scenario } from './types'

/*
 * Verzweigte Dialog-Simulationen.
 * Jeder "you"-Knoten bietet mehrere Antworten:
 *   best  – die natürlichste Wahl
 *   ok    – verständlich, aber weniger ideal (führt trotzdem weiter)
 *   wrong – passt nicht; Feedback, dann neuer Versuch (ohne next) oder realistische Abzweigung
 */

export const SCENARIOS: Scenario[] = [
  {
    id: 'ramen',
    title: 'Im Ramen-Laden',
    cat: 'restaurant',
    partner: 'Personal',
    setting: 'Ein kleiner Ramen-Laden mit Theke. Am Eingang steht ein Ticketautomat.',
    context: [
      'Viele Ramen-Läden arbeiten mit Ticketautomat (kenbaiki): erst zahlen, dann Ticket abgeben.',
      'Theke (kauntā) ist normal und oft der beste Platz.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'いらっしゃいませ！', romaji: 'Irasshaimase!', de: 'Willkommen!', next: 'n2', note: 'Keine Antwort nötig.' },
      n2: { who: 'staff', ja: '先に食券をお願いします。', romaji: 'Saki ni shokken o onegaishimasu.', de: 'Bitte zuerst ein Essensticket.', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie wissen nicht genau, was gemeint ist.',
        options: [
          { ja: 'すみません、もう一度お願いします。', romaji: 'Sumimasen, mō ichido onegaishimasu.', de: 'Entschuldigung, noch einmal bitte.', q: 'best', fb: 'Genau richtig: Nachfragen ist immer besser als raten.', next: 'n3' },
          { ja: 'ラーメンをください。', romaji: 'Rāmen o kudasai.', de: 'Ramen, bitte.', q: 'ok', fb: 'Verständlich – aber hier bestellt man am Automaten. Das Personal zeigt es Ihnen.', next: 'n3' },
          { ja: 'お会計をお願いします。', romaji: 'Okaikei o onegaishimasu.', de: 'Die Rechnung, bitte.', q: 'wrong', fb: 'Die Rechnung kommt ganz am Ende. „shokken“ ist das Essensticket vom Automaten.' },
        ],
      },
      n3: { who: 'staff', ja: 'あちらの券売機で食券を買ってください。', romaji: 'Achira no kenbaiki de shokken o katte kudasai.', de: 'Bitte kaufen Sie am Automaten dort ein Ticket.', next: 'c2', note: 'Das Personal zeigt meist auf den Automaten.' },
      c2: {
        who: 'you', prompt: 'Sie haben das Ticket gekauft und geben es ab. Danach fragt das Personal:',
        options: [
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte (hier).', q: 'best', fb: 'Kurz und passend beim Überreichen des Tickets.', next: 'n4' },
          { ja: 'どうぞ。', romaji: 'Dōzo.', de: 'Bitte schön.', q: 'ok', fb: 'Auch möglich beim Überreichen. „Onegaishimasu“ ist noch etwas üblicher.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '麺の硬さはどうしますか？', romaji: 'Men no katasa wa dō shimasu ka?', de: 'Wie fest sollen die Nudeln sein?', next: 'c3', note: 'Nicht jeder Laden fragt das – typisch für Tonkotsu-Ramen.' },
      c3: {
        who: 'you', prompt: 'Sie möchten die Nudeln ganz normal.',
        options: [
          { ja: '普通でお願いします。', romaji: 'Futsū de onegaishimasu.', de: 'Normal, bitte.', q: 'best', fb: 'Perfekt. „futsū“ ist der sichere Standard.', next: 'n5' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'wrong', fb: 'Die Frage ist keine Ja/Nein-Frage. Sagen Sie, welche Härte Sie möchten: „futsū de …“' },
          { ja: '硬めでお願いします。', romaji: 'Katame de onegaishimasu.', de: 'Etwas fester, bitte.', q: 'ok', fb: 'Völlig korrekt – nur nicht das, was Sie wollten. Aber gute Wahl für Ramen-Fans!', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: 'カウンター席でもよろしいですか？', romaji: 'Kauntā seki demo yoroshii desu ka?', de: 'Ist ein Platz an der Theke in Ordnung?', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Die Theke ist für Sie in Ordnung.',
        options: [
          { ja: 'はい、大丈夫です。', romaji: 'Hai, daijōbu desu.', de: 'Ja, das passt.', q: 'best', fb: 'Genau so.', next: 'n6' },
          { ja: 'いいえ、大丈夫です。', romaji: 'Iie, daijōbu desu.', de: 'Nein, alles gut.', q: 'wrong', fb: 'Vorsicht: Das klingt wie eine Ablehnung. Für „Ja, passt“: „Hai, daijōbu desu.“' },
        ],
      },
      n6: { who: 'staff', ja: 'お待たせしました。', romaji: 'Omatase shimashita.', de: 'Hier, bitte – danke fürs Warten.', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Die Ramen kommen. Was sagen Sie vor dem Essen?',
        options: [
          { ja: 'いただきます。', romaji: 'Itadakimasu.', de: '(vor dem Essen)', q: 'best', fb: 'Schön. Halblaut für sich gesagt ist völlig normal.', next: 'n7' },
          { ja: 'ごちそうさまでした。', romaji: 'Gochisōsama deshita.', de: 'Danke für das Essen.', q: 'wrong', fb: 'Das sagt man erst nach dem Essen, beim Gehen.' },
        ],
      },
      n7: { who: 'staff', ja: 'ありがとうございました！', romaji: 'Arigatō gozaimashita!', de: 'Vielen Dank!', next: 'c6', note: 'Sie stehen nach dem Essen auf.' },
      c6: {
        who: 'you', prompt: 'Sie gehen. Was sagen Sie zum Personal?',
        options: [
          { ja: 'ごちそうさまでした。', romaji: 'Gochisōsama deshita.', de: 'Danke für das Essen.', q: 'best', fb: 'Perfekt – gerade in kleinen Läden eine sehr geschätzte Geste.', next: null },
          { ja: 'さようなら。', romaji: 'Sayōnara.', de: 'Auf Wiedersehen.', q: 'ok', fb: 'Verständlich, aber ungewöhnlich gegenüber Personal. Üblich ist „Gochisōsama deshita.“', next: null },
        ],
      },
    },
  },
  {
    id: 'restaurant-order',
    title: 'Im Restaurant bestellen',
    cat: 'restaurant',
    partner: 'Kellner(in)',
    setting: 'Ein Familienrestaurant am Abend. Sie sind zu zweit und haben nicht reserviert.',
    context: [
      'Nach dem Platznehmen bekommen Sie oft Wasser und „oshibori“.',
      'Bestellen durch Zeigen auf die Bilderkarte ist völlig normal.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'いらっしゃいませ。何名様ですか？', romaji: 'Irasshaimase. Nanmeisama desu ka?', de: 'Willkommen. Wie viele Personen?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie sind zu zweit.',
        options: [
          { ja: '二人です。', romaji: 'Futari desu.', de: 'Zwei Personen.', q: 'best', fb: 'Richtig. Personen zählt man hitori, futari, sannin …', next: 'n2' },
          { ja: '二つです。', romaji: 'Futatsu desu.', de: 'Zwei Stück.', q: 'wrong', fb: '„Futatsu“ zählt Dinge. Für Menschen: „futari“.' },
          { ja: 'にです。', romaji: 'Ni desu.', de: 'Zwei.', q: 'ok', fb: 'Man versteht Sie (vor allem mit zwei Fingern), aber richtig ist „futari“.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'ご予約はされていますか？', romaji: 'Goyoyaku wa sarete imasu ka?', de: 'Haben Sie reserviert?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie haben nicht reserviert.',
        options: [
          { ja: '予約していません。', romaji: 'Yoyaku shite imasen.', de: 'Wir haben nicht reserviert.', q: 'best', fb: 'Klar und höflich.', next: 'n3' },
          { ja: 'いいえ。', romaji: 'Iie.', de: 'Nein.', q: 'ok', fb: 'Funktioniert, wirkt aber knapp. Besser einen ganzen Satz.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: 'かしこまりました。こちらへどうぞ。', romaji: 'Kashikomarimashita. Kochira e dōzo.', de: 'Sehr wohl. Hier entlang.', next: 'n4' },
      n4: { who: 'staff', ja: 'ご注文はお決まりですか？', romaji: 'Gochūmon wa okimari desu ka?', de: 'Haben Sie schon gewählt?', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie brauchen noch etwas Zeit.',
        options: [
          { ja: 'すみません、もう少し待ってください。', romaji: 'Sumimasen, mō sukoshi matte kudasai.', de: 'Entschuldigung, noch einen Moment bitte.', q: 'best', fb: 'Sehr gut – mit „Sumimasen“ klingt es weich.', next: 'n5' },
          { ja: 'これをお願いします。', romaji: 'Kore o onegaishimasu.', de: 'Das hier, bitte.', q: 'wrong', fb: 'Sie wollten ja noch warten. Probieren Sie: „Mō sukoshi matte kudasai.“' },
        ],
      },
      n5: { who: 'staff', ja: 'はい、お決まりになりましたらお呼びください。', romaji: 'Hai, okimari ni narimashitara oyobi kudasai.', de: 'Gern, rufen Sie, wenn Sie gewählt haben.', next: 'c4', note: 'Später rufen Sie „Sumimasen!“ oder drücken die Klingel.' },
      c4: {
        who: 'you', prompt: 'Sie haben gewählt und rufen das Personal.',
        options: [
          { ja: 'すみません！', romaji: 'Sumimasen!', de: 'Entschuldigung!', q: 'best', fb: 'Genau so – freundlich und hörbar.', next: 'n6' },
          { ja: 'お願いします！', romaji: 'Onegaishimasu!', de: 'Bitte!', q: 'ok', fb: 'Hört man auch, ist aber weniger eindeutig als „Sumimasen“.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: 'はい、伺います。', romaji: 'Hai, ukagaimasu.', de: 'Ja, ich nehme Ihre Bestellung auf.', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Sie zeigen auf zwei Gerichte in der Karte.',
        options: [
          { ja: 'これと、これをお願いします。', romaji: 'Kore to, kore o onegaishimasu.', de: 'Das und das, bitte.', q: 'best', fb: 'Perfekt mit Zeigen.', next: 'n7' },
          { ja: 'これとこれをください。', romaji: 'Kore to kore o kudasai.', de: 'Das und das, bitte.', q: 'ok', fb: 'Ebenfalls korrekt – etwas direkter.', next: 'n7' },
        ],
      },
      n7: { who: 'staff', ja: 'お飲み物はいかがですか？', romaji: 'Onomimono wa ikaga desu ka?', de: 'Möchten Sie etwas trinken?', next: 'c6' },
      c6: {
        who: 'you', prompt: 'Sie möchten nur Wasser.',
        options: [
          { ja: 'お水をお願いします。', romaji: 'Omizu o onegaishimasu.', de: 'Wasser, bitte.', q: 'best', fb: 'Richtig. Wasser ist meist kostenlos.', next: 'n8' },
          { ja: '大丈夫です。', romaji: 'Daijōbu desu.', de: 'Nein danke.', q: 'ok', fb: 'Auch möglich, wenn Sie schon Wasser haben.', next: 'n8' },
        ],
      },
      n8: { who: 'staff', ja: 'かしこまりました。少々お待ちください。', romaji: 'Kashikomarimashita. Shōshō omachi kudasai.', de: 'Sehr wohl. Einen Moment, bitte.', next: null },
    },
  },
  {
    id: 'izakaya',
    title: 'Im Izakaya: Getränke und Empfehlung',
    cat: 'izakaya',
    partner: 'Personal',
    setting: 'Ein lebhaftes Izakaya. Sie sitzen und haben die Karte, die nur auf Japanisch ist.',
    context: [
      'Die kleine Vorspeise „otōshi“ kommt ungefragt und wird meist berechnet – das ist normal.',
      'Viele bestellen zuerst Getränke und dann nach und nach kleine Gerichte zum Teilen.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'お飲み物は何になさいますか？', romaji: 'Onomimono wa nan ni nasaimasu ka?', de: 'Was möchten Sie trinken?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie möchten ein Bier vom Fass, Ihre Begleitung einen Oolong-Tee.',
        options: [
          { ja: '生ビールとウーロン茶をお願いします。', romaji: 'Nama bīru to ūroncha o onegaishimasu.', de: 'Ein Bier vom Fass und einen Oolong-Tee, bitte.', q: 'best', fb: 'Sehr gut. „to“ verbindet die beiden Getränke.', next: 'n2' },
          { ja: 'とりあえず生で。', romaji: 'Toriaezu nama de.', de: 'Erst mal ein Bier.', q: 'ok', fb: 'Sehr idiomatisch! Aber Ihr Tee fehlt noch.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'はい、お待たせしました。こちら、お通しです。', romaji: 'Hai, omatase shimashita. Kochira, otōshi desu.', de: 'Hier, bitte. Und das ist die Otōshi.', next: 'c2', note: 'Ein kleines Schälchen, das Sie nicht bestellt haben.' },
      c2: {
        who: 'you', prompt: 'Sie haben das Schälchen nicht bestellt. Wie reagieren Sie?',
        options: [
          { ja: 'ありがとうございます。', romaji: 'Arigatō gozaimasu.', de: 'Danke.', q: 'best', fb: 'Richtig – die „otōshi“ gehört zum Izakaya-Besuch und ist kein Fehler.', next: 'n3' },
          { ja: 'これは頼んでいません。', romaji: 'Kore wa tanonde imasen.', de: 'Das habe ich nicht bestellt.', q: 'wrong', fb: 'Verständliche Reaktion, aber die „otōshi“ ist ein üblicher Gang (eine Art Sitzgebühr). Einfach annehmen.' },
        ],
      },
      n3: { who: 'staff', ja: 'お料理はお決まりですか？', romaji: 'Oryōri wa okimari desu ka?', de: 'Wissen Sie schon, was Sie essen möchten?', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie können die Karte nicht lesen und fragen nach einer Empfehlung.',
        options: [
          { ja: 'おすすめは何ですか？', romaji: 'Osusume wa nan desu ka?', de: 'Was empfehlen Sie?', q: 'best', fb: 'Die beste Frage in einem Izakaya.', next: 'n4' },
          { ja: '英語のメニューはありますか？', romaji: 'Eigo no menyū wa arimasu ka?', de: 'Gibt es eine englische Karte?', q: 'ok', fb: 'Auch eine gute Strategie! Hier hat das Lokal aber keine – das Personal empfiehlt Ihnen trotzdem etwas.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '焼き鳥の盛り合わせが人気ですよ。', romaji: 'Yakitori no moriawase ga ninki desu yo.', de: 'Die gemischte Yakitori-Platte ist beliebt.', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Das klingt gut. Sie nehmen es.',
        options: [
          { ja: 'じゃあ、それをお願いします。', romaji: 'Jā, sore o onegaishimasu.', de: 'Dann bitte das.', q: 'best', fb: 'Natürlich: „sore“ = das (was Sie gerade gesagt haben).', next: 'n5' },
          { ja: 'これをお願いします。', romaji: 'Kore o onegaishimasu.', de: 'Das hier, bitte.', q: 'ok', fb: 'Funktioniert, wenn Sie auf die Karte zeigen. Für etwas Gesagtes passt „sore“ besser.', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: '塩とタレ、どちらにしますか？', romaji: 'Shio to tare, dochira ni shimasu ka?', de: 'Mit Salz oder mit Soße?', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Sie möchten Soße.',
        options: [
          { ja: 'タレでお願いします。', romaji: 'Tare de onegaishimasu.', de: 'Mit Soße, bitte.', q: 'best', fb: 'Genau. [Wahl] „de onegaishimasu“.', next: 'n6' },
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'wrong', fb: 'Hier ist eine Wahl gefragt, kein Ja. Sagen Sie „tare de“ oder „shio de“.' },
          { ja: 'おすすめでお願いします。', romaji: 'Osusume de onegaishimasu.', de: 'Wie Sie empfehlen.', q: 'ok', fb: 'Clever – wenn man unsicher ist, immer eine gute Antwort.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: 'かしこまりました。', romaji: 'Kashikomarimashita.', de: 'Sehr wohl.', next: 'c6' },
      c6: {
        who: 'you', prompt: 'Später möchten Sie noch ein Bier.',
        options: [
          { ja: 'すみません、おかわりお願いします。', romaji: 'Sumimasen, okawari onegaishimasu.', de: 'Entschuldigung, noch eins, bitte.', q: 'best', fb: 'Perfekt, am besten mit dem leeren Glas in der Hand.', next: 'n7' },
          { ja: 'もう一杯お願いします。', romaji: 'Mō ippai onegaishimasu.', de: 'Noch ein Glas, bitte.', q: 'best', fb: 'Ebenfalls sehr natürlich.', next: 'n7' },
        ],
      },
      n7: { who: 'staff', ja: 'はい、生おかわりですね！', romaji: 'Hai, nama okawari desu ne!', de: 'Ein weiteres Gezapftes!', next: null },
    },
  },
  {
    id: 'pay-restaurant',
    title: 'Im Restaurant bezahlen',
    cat: 'restaurant',
    partner: 'Personal',
    setting: 'Sie haben gegessen und möchten zahlen.',
    context: [
      'Oft zahlt man an der Kasse beim Ausgang. Den Bon (denpyō) nimmt man vom Tisch mit.',
      'Trinkgeld ist nicht üblich.',
    ],
    ver: 'common',
    start: 'c1',
    nodes: {
      c1: {
        who: 'you', prompt: 'Sie möchten die Rechnung.',
        options: [
          { ja: 'すみません、お会計をお願いします。', romaji: 'Sumimasen, okaikei o onegaishimasu.', de: 'Entschuldigung, die Rechnung bitte.', q: 'best', fb: 'Standard und höflich.', next: 'n1' },
          { ja: 'いくらですか？', romaji: 'Ikura desu ka?', de: 'Wie viel kostet es?', q: 'ok', fb: 'Verständlich, aber „okaikei“ ist die übliche Bitte um die Rechnung.', next: 'n1' },
        ],
      },
      n1: { who: 'staff', ja: 'お会計はレジでお願いします。', romaji: 'Okaikei wa reji de onegaishimasu.', de: 'Bitte zahlen Sie an der Kasse.', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie gehen zur Kasse. Was sagen Sie?',
        options: [
          { ja: 'わかりました。', romaji: 'Wakarimashita.', de: 'Verstanden.', q: 'best', fb: 'Gut – und den Bon vom Tisch mitnehmen.', next: 'n2' },
          { ja: 'わかりません。', romaji: 'Wakarimasen.', de: 'Ich verstehe nicht.', q: 'ok', fb: 'Ehrlich ist gut! Das Personal zeigt dann auf die Kasse (reji).', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: '三千二百円です。', romaji: 'Sanzen nihyaku en desu.', de: 'Das macht 3.200 Yen.', next: 'c3', note: '3.000 = sanzen (nicht sansen).' },
      c3: {
        who: 'you', prompt: 'Sie möchten wissen, ob Karte geht.',
        options: [
          { ja: 'カードで払えますか？', romaji: 'Kādo de haraemasu ka?', de: 'Kann ich mit Karte zahlen?', q: 'best', fb: 'Perfekt.', next: 'n3' },
          { ja: 'カード、使えますか？', romaji: 'Kādo, tsukaemasu ka?', de: 'Geht Karte?', q: 'best', fb: 'Ebenfalls sehr gebräuchlich.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: 'すみません、現金のみなんです。', romaji: 'Sumimasen, genkin nomi nan desu.', de: 'Tut mir leid, nur bar.', next: 'c4', note: 'In kleinen Lokalen häufig.' },
      c4: {
        who: 'you', prompt: 'Kein Problem, Sie zahlen bar.',
        options: [
          { ja: 'じゃあ、現金でお願いします。', romaji: 'Jā, genkin de onegaishimasu.', de: 'Dann bar, bitte.', q: 'best', fb: 'Genau. Das Geld in die kleine Schale legen.', next: 'n4' },
          { ja: '大丈夫です。', romaji: 'Daijōbu desu.', de: 'Kein Problem.', q: 'ok', fb: 'Freundlich und verständlich – dann einfach das Geld hinlegen.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '五千円お預かりします。千八百円のお返しです。', romaji: 'Gosen en oazukari shimasu. Sen happyaku en no okaeshi desu.', de: '5.000 Yen erhalten. 1.800 Yen zurück.', next: 'c5', note: 'Das Personal wiederholt Betrag und Wechselgeld.' },
      c5: {
        who: 'you', prompt: 'Sie gehen. Was sagen Sie?',
        options: [
          { ja: 'ごちそうさまでした。', romaji: 'Gochisōsama deshita.', de: 'Danke für das Essen.', q: 'best', fb: 'Perfekter Abschluss.', next: 'n5' },
          { ja: 'おいしかったです。ありがとうございます。', romaji: 'Oishikatta desu. Arigatō gozaimasu.', de: 'Es war lecker. Danke.', q: 'best', fb: 'Sehr herzlich.', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: 'ありがとうございました！またお越しください。', romaji: 'Arigatō gozaimashita! Mata okoshi kudasai.', de: 'Vielen Dank! Beehren Sie uns wieder.', next: null },
    },
  },
  {
    id: 'konbini-food',
    title: 'Konbini: Essen kaufen',
    cat: 'konbini',
    partner: 'Kassierer(in)',
    setting: 'Sie legen ein Bento und eine Flasche Tee auf den Kassentresen.',
    context: [
      'Kassierer sprechen schnell und routiniert. Die Fragen sind aber immer ähnlich.',
      'Zwei Antworten decken fast alles ab: „Hai, onegaishimasu“ und „Daijōbu desu“.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'いらっしゃいませ。お弁当、温めますか？', romaji: 'Irasshaimase. Obentō, atatamemasu ka?', de: 'Willkommen. Soll ich das Bento aufwärmen?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Ja, Sie möchten es warm.',
        options: [
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'best', fb: 'Genau.', next: 'n2' },
          { ja: '大丈夫です。', romaji: 'Daijōbu desu.', de: 'Nicht nötig.', q: 'wrong', fb: 'Das hieße „nein danke“. Für „ja“: „Hai, onegaishimasu“.' },
        ],
      },
      n2: { who: 'staff', ja: 'お箸はおつけしますか？', romaji: 'Ohashi wa otsuke shimasu ka?', de: 'Möchten Sie Stäbchen?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie möchten lieber einen Löffel.',
        options: [
          { ja: 'スプーンをお願いします。', romaji: 'Supūn o onegaishimasu.', de: 'Einen Löffel, bitte.', q: 'best', fb: 'Sehr gut – kein Problem in Konbini.', next: 'n3' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'ok', fb: 'Dann bekommen Sie Stäbchen – auch okay, aber nicht, was Sie wollten.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: '袋はご利用ですか？', romaji: 'Fukuro wa goriyō desu ka?', de: 'Brauchen Sie eine Tüte?', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie haben eine eigene Tasche.',
        options: [
          { ja: '大丈夫です。', romaji: 'Daijōbu desu.', de: 'Nicht nötig, danke.', q: 'best', fb: 'Perfekt.', next: 'n4' },
          { ja: '袋は大丈夫です。', romaji: 'Fukuro wa daijōbu desu.', de: 'Keine Tüte, danke.', q: 'best', fb: 'Ebenfalls richtig, etwas ausführlicher.', next: 'n4' },
          { ja: 'いいえ。', romaji: 'Iie.', de: 'Nein.', q: 'ok', fb: 'Verständlich, aber knapp. „Daijōbu desu“ klingt freundlicher.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '六百四十円です。', romaji: 'Roppyaku yonjū en desu.', de: 'Das macht 640 Yen.', next: 'c4', note: '600 = roppyaku. Der Betrag steht auch auf dem Display.' },
      c4: {
        who: 'you', prompt: 'Sie zahlen mit Suica.',
        options: [
          { ja: 'Suicaでお願いします。', romaji: 'Suika de onegaishimasu.', de: 'Mit Suica, bitte.', q: 'best', fb: 'Richtig. Danach die Karte auf das Lesegerät legen.', next: 'n5' },
          { ja: 'Suicaをください。', romaji: 'Suika o kudasai.', de: 'Geben Sie mir eine Suica.', q: 'wrong', fb: 'Das hieße, Sie möchten eine Suica-Karte kaufen. Für die Zahlungsart: [Mittel] „de onegaishimasu“.' },
        ],
      },
      n5: { who: 'staff', ja: 'こちらにタッチしてください。', romaji: 'Kochira ni tatchi shite kudasai.', de: 'Bitte hier antippen.', next: 'n6' },
      n6: { who: 'staff', ja: 'ありがとうございました。', romaji: 'Arigatō gozaimashita.', de: 'Vielen Dank.', next: null },
    },
  },
  {
    id: 'konbini-checkout',
    title: 'Konbini: Kassenfragen verstehen',
    cat: 'konbini',
    partner: 'Kassierer(in)',
    setting: 'Morgens in einem vollen Konbini. Der Kassierer spricht schnell.',
    context: [
      'Ziel: die Schlüsselwörter heraushören – „pointo kādo“, „fukuro“, „atatame“, „tennai“, „reshīto“.',
      'Wenn Sie nichts verstehen: „Sumimasen, mō ichido onegaishimasu“.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'ポイントカードはお持ちですか？', romaji: 'Pointo kādo wa omochi desu ka?', de: 'Haben Sie eine Punktekarte?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie haben keine Punktekarte.',
        options: [
          { ja: 'いいえ、大丈夫です。', romaji: 'Iie, daijōbu desu.', de: 'Nein, danke.', q: 'best', fb: 'Genau richtig.', next: 'n2' },
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'wrong', fb: 'Dann wartet der Kassierer auf Ihre Karte. Für „nein“: „Iie, daijōbu desu“.' },
          { ja: 'すみません、もう一度お願いします。', romaji: 'Sumimasen, mō ichido onegaishimasu.', de: 'Entschuldigung, noch einmal bitte.', q: 'ok', fb: 'Immer legitim! Der Kassierer zeigt dann oft eine Karte als Beispiel.', next: 'n1b' },
        ],
      },
      n1b: { who: 'staff', ja: 'ポイントカード、ありますか？', romaji: 'Pointo kādo, arimasu ka?', de: 'Punktekarte – haben Sie eine?', next: 'c1', note: 'Einfacher wiederholt, mit Karte in der Hand.' },
      n2: { who: 'staff', ja: '店内でお召し上がりですか？', romaji: 'Ten\'nai de omeshiagari desu ka?', de: 'Essen Sie hier?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie nehmen das Essen mit.',
        options: [
          { ja: '持ち帰りでお願いします。', romaji: 'Mochikaeri de onegaishimasu.', de: 'Zum Mitnehmen, bitte.', q: 'best', fb: 'Perfekt.', next: 'n3' },
          { ja: 'いいえ。', romaji: 'Iie.', de: 'Nein.', q: 'ok', fb: 'Verständlich – „mochikaeri de“ ist aber eindeutiger.', next: 'n3' },
          { ja: '店内でお願いします。', romaji: 'Ten\'nai de onegaishimasu.', de: 'Zum Hieressen, bitte.', q: 'wrong', fb: 'Das wäre zum Hieressen. Sie wollten mitnehmen: „mochikaeri de“.' },
        ],
      },
      n3: { who: 'staff', ja: '袋にお入れしますか？', romaji: 'Fukuro ni oire shimasu ka?', de: 'Soll ich es in eine Tüte packen?', next: 'c3', note: 'Eine weitere Variante der Tütenfrage.' },
      c3: {
        who: 'you', prompt: 'Ja, Sie brauchen eine Tüte.',
        options: [
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'best', fb: 'Richtig. Die Tüte kostet ein paar Yen.', next: 'n4' },
          { ja: '袋をお願いします。', romaji: 'Fukuro o onegaishimasu.', de: 'Eine Tüte, bitte.', q: 'best', fb: 'Auch richtig.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: 'お支払いはどうなさいますか？', romaji: 'Oshiharai wa dō nasaimasu ka?', de: 'Wie möchten Sie bezahlen?', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Sie zahlen mit Karte.',
        options: [
          { ja: 'カードでお願いします。', romaji: 'Kādo de onegaishimasu.', de: 'Mit Karte, bitte.', q: 'best', fb: 'Genau.', next: 'n5' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'wrong', fb: 'Die Frage lautet „Wie?“ – nennen Sie das Zahlungsmittel: „kādo de“.' },
        ],
      },
      n5: { who: 'staff', ja: 'レシートはご利用ですか？', romaji: 'Reshīto wa goriyō desu ka?', de: 'Brauchen Sie den Kassenbon?', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Sie brauchen keinen Bon.',
        options: [
          { ja: '大丈夫です。', romaji: 'Daijōbu desu.', de: 'Nicht nötig.', q: 'best', fb: 'Perfekt – das Universal-„Nein danke“.', next: 'n6' },
          { ja: 'レシートをください。', romaji: 'Reshīto o kudasai.', de: 'Den Bon, bitte.', q: 'ok', fb: 'Korrekt, falls Sie ihn doch wollen.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: 'ありがとうございました。', romaji: 'Arigatō gozaimashita.', de: 'Vielen Dank.', next: null },
    },
  },
  {
    id: 'shopping',
    title: 'Im Geschäft: Geschenk und Tüte',
    cat: 'shopping',
    partner: 'Verkäufer(in)',
    setting: 'Ein Laden für Keramik. Sie möchten eine Tasse als Geschenk kaufen.',
    context: [
      'Verkaufspersonal bietet oft Hilfe an. „Mite iru dake desu“ ist eine freundliche Antwort.',
      'Geschenkverpackung ist oft kostenlos und sehr sorgfältig.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'いらっしゃいませ。何かお探しですか？', romaji: 'Irasshaimase. Nanika osagashi desu ka?', de: 'Willkommen. Suchen Sie etwas Bestimmtes?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie möchten erst stöbern.',
        options: [
          { ja: '見ているだけです。', romaji: 'Mite iru dake desu.', de: 'Ich schaue nur.', q: 'best', fb: 'Freundlich und völlig normal.', next: 'n2' },
          { ja: 'いいえ。', romaji: 'Iie.', de: 'Nein.', q: 'ok', fb: 'Verständlich, aber etwas abrupt.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'ごゆっくりどうぞ。', romaji: 'Goyukkuri dōzo.', de: 'Lassen Sie sich Zeit.', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie finden eine Tasse und fragen nach dem Preis.',
        options: [
          { ja: 'すみません、これはいくらですか？', romaji: 'Sumimasen, kore wa ikura desu ka?', de: 'Entschuldigung, wie viel kostet das?', q: 'best', fb: 'Perfekt.', next: 'n3' },
          { ja: 'これは何ですか？', romaji: 'Kore wa nan desu ka?', de: 'Was ist das?', q: 'wrong', fb: 'Das fragt, was es ist. Für den Preis: „ikura desu ka?“' },
        ],
      },
      n3: { who: 'staff', ja: '二千八百円です。', romaji: 'Nisen happyaku en desu.', de: '2.800 Yen.', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie möchten eine andere Farbe sehen.',
        options: [
          { ja: 'ほかの色はありますか？', romaji: 'Hoka no iro wa arimasu ka?', de: 'Gibt es eine andere Farbe?', q: 'best', fb: 'Genau.', next: 'n4' },
          { ja: 'もう少し小さいのはありますか？', romaji: 'Mō sukoshi chiisai no wa arimasu ka?', de: 'Gibt es eine kleinere?', q: 'ok', fb: 'Korrekt, aber Sie wollten eine andere Farbe.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '青もございます。', romaji: 'Ao mo gozaimasu.', de: 'Es gibt sie auch in Blau.', next: 'c4', note: '„gozaimasu“ ist die sehr höfliche Form von „arimasu“.' },
      c4: {
        who: 'you', prompt: 'Sie entscheiden sich für die blaue.',
        options: [
          { ja: 'じゃあ、これにします。', romaji: 'Jā, kore ni shimasu.', de: 'Dann nehme ich die.', q: 'best', fb: 'Sehr natürlich.', next: 'n5' },
          { ja: 'これをお願いします。', romaji: 'Kore o onegaishimasu.', de: 'Diese bitte.', q: 'best', fb: 'Auch perfekt.', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: 'ご自宅用ですか？', romaji: 'Gojitaku-yō desu ka?', de: 'Ist es für Sie selbst?', next: 'c5', note: 'Die Frage, ob verpackt werden soll – nicht jeder Laden fragt so.' },
      c5: {
        who: 'you', prompt: 'Es ist ein Geschenk.',
        options: [
          { ja: 'いいえ、プレゼント用でお願いします。', romaji: 'Iie, purezento-yō de onegaishimasu.', de: 'Nein, bitte als Geschenk.', q: 'best', fb: 'Sehr gut.', next: 'n6' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'wrong', fb: 'Das hieße „für mich selbst“ – dann wird nicht als Geschenk verpackt.' },
        ],
      },
      n6: { who: 'staff', ja: 'かしこまりました。袋はご利用ですか？', romaji: 'Kashikomarimashita. Fukuro wa goriyō desu ka?', de: 'Sehr wohl. Brauchen Sie eine Tüte?', next: 'c6' },
      c6: {
        who: 'you', prompt: 'Ja, für das Geschenk möchten Sie eine Tüte.',
        options: [
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'best', fb: 'Perfekt.', next: 'n7' },
          { ja: '袋は大丈夫です。', romaji: 'Fukuro wa daijōbu desu.', de: 'Keine Tüte, danke.', q: 'ok', fb: 'Korrekt – falls Sie doch keine wollen.', next: 'n7' },
        ],
      },
      n7: { who: 'staff', ja: 'お支払いはカードでよろしいですか？', romaji: 'Oshiharai wa kādo de yoroshii desu ka?', de: 'Zahlen Sie mit Karte?', next: 'c7', note: 'Sie halten schon die Karte in der Hand.' },
      c7: {
        who: 'you', prompt: 'Ja, mit Karte.',
        options: [
          { ja: 'はい、カードでお願いします。', romaji: 'Hai, kādo de onegaishimasu.', de: 'Ja, mit Karte bitte.', q: 'best', fb: 'Sehr gut.', next: 'n8' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'ok', fb: 'Hier reicht tatsächlich auch ein „Hai“.', next: 'n8' },
        ],
      },
      n8: { who: 'staff', ja: 'ありがとうございました。', romaji: 'Arigatō gozaimashita.', de: 'Vielen Dank.', next: null },
    },
  },
  {
    id: 'train-ticket',
    title: 'Fahrkarten am Schalter kaufen',
    cat: 'transport',
    partner: 'Bahnpersonal',
    setting: 'Am JR-Fahrkartenschalter in Tokio. Sie möchten mit dem Shinkansen nach Kyoto.',
    context: [
      'Am Schalter (Midori no madoguchi) und an Automaten kann man Shinkansen-Tickets kaufen.',
      '„shiteiseki“ = reserviert, „jiyūseki“ = unreserviert.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'お次の方、どうぞ。', romaji: 'Otsugi no kata, dōzo.', de: 'Der Nächste, bitte.', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie möchten zwei Erwachsenentickets nach Kyoto.',
        options: [
          { ja: '京都まで大人二枚お願いします。', romaji: 'Kyōto made otona nimai onegaishimasu.', de: 'Zwei Erwachsene nach Kyoto, bitte.', q: 'best', fb: 'Perfekt: Ziel, Personenart, Anzahl.', next: 'n2' },
          { ja: '京都に行きたいです。', romaji: 'Kyōto ni ikitai desu.', de: 'Ich möchte nach Kyoto.', q: 'ok', fb: 'Verständlich. Das Personal fragt dann nach der Anzahl.', next: 'n1b' },
        ],
      },
      n1b: { who: 'staff', ja: '何名様ですか？', romaji: 'Nanmeisama desu ka?', de: 'Für wie viele Personen?', next: 'c1b' },
      c1b: {
        who: 'you', prompt: 'Zwei Erwachsene.',
        options: [
          { ja: '大人二人です。', romaji: 'Otona futari desu.', de: 'Zwei Erwachsene.', q: 'best', fb: 'Genau.', next: 'n2' },
          { ja: '二つです。', romaji: 'Futatsu desu.', de: 'Zwei Stück.', q: 'wrong', fb: 'Für Personen: „futari“. (Für Tickets wäre „nimai“ richtig.)' },
        ],
      },
      n2: { who: 'staff', ja: '指定席と自由席、どちらにしますか？', romaji: 'Shiteiseki to jiyūseki, dochira ni shimasu ka?', de: 'Reserviert oder unreserviert?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie möchten reservierte Plätze.',
        options: [
          { ja: '指定席でお願いします。', romaji: 'Shiteiseki de onegaishimasu.', de: 'Reserviert, bitte.', q: 'best', fb: 'Sehr gut.', next: 'n3' },
          { ja: '自由席でお願いします。', romaji: 'Jiyūseki de onegaishimasu.', de: 'Unreserviert, bitte.', q: 'wrong', fb: 'Das wäre unreserviert. Reserviert = „shiteiseki“.' },
        ],
      },
      n3: { who: 'staff', ja: '十時三十分発ののぞみはいかがですか？', romaji: 'Jūji sanjuppun hatsu no Nozomi wa ikaga desu ka?', de: 'Wie wäre der Nozomi um 10:30 Uhr?', next: 'c3', note: '„hatsu“ = Abfahrt.' },
      c3: {
        who: 'you', prompt: 'Die Zeit passt.',
        options: [
          { ja: 'はい、それでお願いします。', romaji: 'Hai, sore de onegaishimasu.', de: 'Ja, den bitte.', q: 'best', fb: 'Perfekt.', next: 'n4' },
          { ja: 'もう一度お願いします。', romaji: 'Mō ichido onegaishimasu.', de: 'Noch einmal, bitte.', q: 'ok', fb: 'Gut, wenn Sie die Uhrzeit nicht verstanden haben. Hier zeigt das Personal sie dann auf dem Bildschirm.', next: 'n3b' },
        ],
      },
      n3b: { who: 'staff', ja: '十時半です。こちらです。', romaji: 'Jūji han desu. Kochira desu.', de: 'Halb elf. Hier, sehen Sie.', next: 'c3' },
      n4: { who: 'staff', ja: '窓側と通路側、ご希望はありますか？', romaji: 'Madogawa to tsūrogawa, gokibō wa arimasu ka?', de: 'Fenster oder Gang – haben Sie einen Wunsch?', next: 'c4', note: 'Eine Frage, die Reisende oft überrascht.' },
      c4: {
        who: 'you', prompt: 'Sie verstehen die Frage nicht ganz.',
        options: [
          { ja: 'すみません、ゆっくりお願いします。', romaji: 'Sumimasen, yukkuri onegaishimasu.', de: 'Entschuldigung, langsam bitte.', q: 'best', fb: 'Genau richtig.', next: 'n5' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'wrong', fb: 'Nicken ohne Verstehen führt zu Missverständnissen. Lieber nachfragen.' },
        ],
      },
      n5: { who: 'staff', ja: '窓側、いいですか？', romaji: 'Madogawa, ii desu ka?', de: 'Fensterplatz – ist das gut?', next: 'c5', note: 'Das Personal vereinfacht und zeigt auf ein Fenster-Symbol.' },
      c5: {
        who: 'you', prompt: 'Fenster ist super.',
        options: [
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'best', fb: 'Perfekt.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: '二枚で二万八千円です。', romaji: 'Nimai de niman hassen en desu.', de: 'Zwei Tickets, 28.000 Yen.', next: null, note: '28.000 = niman hassen (2 × 10.000 + 8.000).' },
    },
  },
  {
    id: 'directions',
    title: 'Nach dem Weg fragen',
    cat: 'directions',
    partner: 'Passant(in)',
    setting: 'Sie suchen in Asakusa den Bahnhof und sprechen eine Passantin an.',
    context: [
      'Viele Menschen helfen gern, auch ohne Englisch – oft gehen sie sogar ein Stück mit.',
      'Achten Sie auf die Schlüsselwörter: „massugu“, „migi“, „hidari“, „shingō“, „kado“.',
    ],
    ver: 'common',
    start: 'c1',
    nodes: {
      c1: {
        who: 'you', prompt: 'Sprechen Sie die Person an.',
        options: [
          { ja: 'すみません、ちょっといいですか？', romaji: 'Sumimasen, chotto ii desu ka?', de: 'Entschuldigung, haben Sie kurz Zeit?', q: 'best', fb: 'Sehr höflicher Gesprächseinstieg.', next: 'n1' },
          { ja: 'すみません。', romaji: 'Sumimasen.', de: 'Entschuldigung.', q: 'best', fb: 'Kurz und völlig ausreichend.', next: 'n1' },
        ],
      },
      n1: { who: 'staff', ja: 'はい、何でしょう？', romaji: 'Hai, nan deshō?', de: 'Ja, was gibt es?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Fragen Sie nach dem Bahnhof.',
        options: [
          { ja: '駅はどこですか？', romaji: 'Eki wa doko desu ka?', de: 'Wo ist der Bahnhof?', q: 'best', fb: 'Genau.', next: 'n2' },
          { ja: '駅に行きたいです。', romaji: 'Eki ni ikitai desu.', de: 'Ich möchte zum Bahnhof.', q: 'best', fb: 'Ebenfalls natürlich.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'この道をまっすぐ行って、二つ目の信号を左です。', romaji: 'Kono michi o massugu itte, futatsume no shingō o hidari desu.', de: 'Diese Straße geradeaus und an der zweiten Ampel links.', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie möchten prüfen, ob Sie richtig verstanden haben.',
        options: [
          { ja: 'まっすぐ行って、左ですね。', romaji: 'Massugu itte, hidari desu ne.', de: 'Geradeaus und dann links, richtig?', q: 'best', fb: 'Sehr gut: Wiederholen mit „ne“ zur Bestätigung.', next: 'n3' },
          { ja: '右ですか？', romaji: 'Migi desu ka?', de: 'Rechts?', q: 'wrong', fb: '„hidari“ heißt links, „migi“ rechts. Hören Sie noch einmal hin.' },
        ],
      },
      n3: { who: 'staff', ja: 'そうです。歩いて五分くらいですよ。', romaji: 'Sō desu. Aruite gofun kurai desu yo.', de: 'Genau. Etwa fünf Minuten zu Fuß.', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Bedanken Sie sich.',
        options: [
          { ja: 'ありがとうございます。', romaji: 'Arigatō gozaimasu.', de: 'Vielen Dank.', q: 'best', fb: 'Perfekt.', next: 'n4' },
          { ja: 'どうぞ。', romaji: 'Dōzo.', de: 'Bitte schön.', q: 'wrong', fb: '„Dōzo“ sagt man beim Anbieten. Hier passt „arigatō gozaimasu“.' },
        ],
      },
      n4: { who: 'staff', ja: 'いいえ。気をつけて。', romaji: 'Iie. Ki o tsukete.', de: 'Gern geschehen. Passen Sie auf sich auf.', next: null },
    },
  },
  {
    id: 'ryokan-checkin',
    title: 'Check-in im Ryokan',
    cat: 'hotel',
    partner: 'Rezeption',
    setting: 'Sie kommen am Nachmittag in einem traditionellen Ryokan an.',
    context: [
      'Am Eingang zieht man die Schuhe aus. Oft gibt es Hausschuhe.',
      'Abendessen hat meist feste Zeiten, die beim Check-in gewählt werden.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'いらっしゃいませ。ようこそお越しくださいました。', romaji: 'Irasshaimase. Yōkoso okoshi kudasaimashita.', de: 'Willkommen. Schön, dass Sie da sind.', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie möchten einchecken.',
        options: [
          { ja: 'チェックインをお願いします。シュミットです。', romaji: 'Chekkuin o onegaishimasu. Shumitto desu.', de: 'Ich möchte einchecken. Schmidt.', q: 'best', fb: 'Sehr gut – Name gleich dazu.', next: 'n2' },
          { ja: 'こんにちは。', romaji: 'Konnichiwa.', de: 'Guten Tag.', q: 'ok', fb: 'Freundlich, aber sagen Sie danach, was Sie möchten.', next: 'n1b' },
        ],
      },
      n1b: { who: 'staff', ja: 'こんにちは。お名前をお願いします。', romaji: 'Konnichiwa. Onamae o onegaishimasu.', de: 'Guten Tag. Ihren Namen, bitte.', next: 'c1b' },
      c1b: {
        who: 'you', prompt: 'Nennen Sie Ihre Reservierung.',
        options: [
          { ja: 'シュミットの名前で予約しています。', romaji: 'Shumitto no namae de yoyaku shite imasu.', de: 'Ich habe auf den Namen Schmidt reserviert.', q: 'best', fb: 'Perfekt.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'シュミット様ですね。パスポートを拝見してもよろしいですか？', romaji: 'Shumitto-sama desu ne. Pasupōto o haiken shite mo yoroshii desu ka?', de: 'Herr/Frau Schmidt. Dürfte ich Ihren Pass sehen?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Sie geben den Pass.',
        options: [
          { ja: 'はい、どうぞ。', romaji: 'Hai, dōzo.', de: 'Ja, bitte.', q: 'best', fb: 'Genau – „Dōzo“ beim Überreichen.', next: 'n3' },
          { ja: 'お願いします。', romaji: 'Onegaishimasu.', de: 'Bitte.', q: 'ok', fb: 'Hört man auch. „Dōzo“ passt beim Geben etwas besser.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: '夕食は六時と七時半、どちらがよろしいですか？', romaji: 'Yūshoku wa rokuji to shichiji han, dochira ga yoroshii desu ka?', de: 'Abendessen um 18 Uhr oder 19:30 Uhr – was ist Ihnen lieber?', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Mit Kindern lieber früh.',
        options: [
          { ja: '六時でお願いします。', romaji: 'Rokuji de onegaishimasu.', de: 'Um sechs, bitte.', q: 'best', fb: 'Sehr gut. [Wahl] „de onegaishimasu“.', next: 'n4' },
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'wrong', fb: 'Hier müssen Sie wählen: „rokuji“ oder „shichiji han“.' },
        ],
      },
      n4: { who: 'staff', ja: 'かしこまりました。朝食は七時から九時までです。', romaji: 'Kashikomarimashita. Chōshoku wa shichiji kara kuji made desu.', de: 'Sehr wohl. Frühstück gibt es von 7 bis 9 Uhr.', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Fragen Sie nach dem Check-out.',
        options: [
          { ja: 'チェックアウトは何時ですか？', romaji: 'Chekkuauto wa nanji desu ka?', de: 'Wann ist der Check-out?', q: 'best', fb: 'Genau.', next: 'n5' },
          { ja: '朝ごはんは何時からですか？', romaji: 'Asagohan wa nanji kara desu ka?', de: 'Ab wann gibt es Frühstück?', q: 'wrong', fb: 'Das wurde gerade gesagt (7 Uhr). Fragen Sie nach „chekkuauto“.' },
        ],
      },
      n5: { who: 'staff', ja: '十時です。お部屋は二階の「さくら」です。ご案内します。', romaji: 'Jūji desu. Oheya wa nikai no “Sakura” desu. Goannai shimasu.', de: 'Um 10 Uhr. Ihr Zimmer ist „Sakura“ im 2. Stock (japanisch gezählt). Ich bringe Sie hin.', next: null, note: 'Ryokan-Zimmer haben oft Namen statt Nummern.' },
    },
  },
  {
    id: 'onsen',
    title: 'Fragen zum Onsen',
    cat: 'onsen',
    partner: 'Rezeption',
    setting: 'Im Ryokan möchten Sie das Bad benutzen. Ein Familienmitglied hat ein kleines Tattoo.',
    context: [
      'Tattoo-Regeln unterscheiden sich stark. Höflich vorher fragen ist der beste Weg.',
      'Private Bäder (kashikiriburo) sind ideal für Familien.',
    ],
    ver: 'common',
    start: 'c1',
    nodes: {
      c1: {
        who: 'you', prompt: 'Fragen Sie, bis wann man baden kann.',
        options: [
          { ja: 'お風呂は何時まで入れますか？', romaji: 'Ofuro wa nanji made hairemasu ka?', de: 'Bis wann kann man baden?', q: 'best', fb: 'Sehr gut.', next: 'n1' },
          { ja: '何時ですか？', romaji: 'Nanji desu ka?', de: 'Wie spät ist es?', q: 'wrong', fb: 'Das fragt nach der aktuellen Uhrzeit. Bis wann = „nanji made“.' },
        ],
      },
      n1: { who: 'staff', ja: '夜十一時までです。朝は六時から入れます。', romaji: 'Yoru jūichiji made desu. Asa wa rokuji kara hairemasu.', de: 'Bis 23 Uhr. Morgens ab 6 Uhr.', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Fragen Sie nach dem Tattoo.',
        options: [
          { ja: 'タトゥーがありますが、入れますか？', romaji: 'Tatū ga arimasu ga, hairemasu ka?', de: 'Ich habe ein Tattoo – darf ich hinein?', q: 'best', fb: 'Höflich und klar. „ga“ verbindet hier wie „aber“.', next: 'n2' },
          { ja: 'タトゥーは大丈夫ですか？', romaji: 'Tatū wa daijōbu desu ka?', de: 'Sind Tattoos okay?', q: 'best', fb: 'Kurz und ebenso verständlich.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: '申し訳ございません、大浴場はご遠慮いただいております。', romaji: 'Mōshiwake gozaimasen, daiyokujō wa goenryo itadaite orimasu.', de: 'Es tut uns sehr leid, das große Bad können wir dann leider nicht anbieten.', next: 'c3', note: '„goenryo“ = höflich formuliertes „bitte nicht“. Ein typisches indirektes Nein.' },
      c3: {
        who: 'you', prompt: 'Sie haben nur „mōshiwakegozaimasen“ verstanden – also wohl „nein“. Fragen Sie nach einer Alternative.',
        options: [
          { ja: '貸切風呂はありますか？', romaji: 'Kashikiriburo wa arimasu ka?', de: 'Gibt es ein privates Bad?', q: 'best', fb: 'Die perfekte Lösung.', next: 'n3' },
          { ja: 'わかりません。', romaji: 'Wakarimasen.', de: 'Ich verstehe nicht.', q: 'ok', fb: 'Ehrlich – das Personal erklärt es dann einfacher und bietet oft von selbst das private Bad an.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: 'はい、貸切風呂でしたら大丈夫です。四十分、無料でご利用いただけます。', romaji: 'Hai, kashikiriburo deshitara daijōbu desu. Yonjuppun, muryō de goriyō itadakemasu.', de: 'Ja, das private Bad ist kein Problem. 40 Minuten, kostenlos.', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Fragen Sie, ob die Kinder mitkommen dürfen.',
        options: [
          { ja: '子どもも入れますか？', romaji: 'Kodomo mo hairemasu ka?', de: 'Dürfen die Kinder auch hinein?', q: 'best', fb: 'Genau.', next: 'n4' },
          { ja: '子どもが二人います。', romaji: 'Kodomo ga futari imasu.', de: 'Ich habe zwei Kinder.', q: 'ok', fb: 'Das Personal versteht die Absicht meist, eine direkte Frage ist aber klarer.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: 'もちろんです。ご家族でどうぞ。タオルはお部屋にございます。', romaji: 'Mochiron desu. Gokazoku de dōzo. Taoru wa oheya ni gozaimasu.', de: 'Selbstverständlich. Gern mit der ganzen Familie. Handtücher sind im Zimmer.', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Sie möchten es für 8 Uhr reservieren.',
        options: [
          { ja: '八時でお願いします。', romaji: 'Hachiji de onegaishimasu.', de: 'Um acht, bitte.', q: 'best', fb: 'Perfekt.', next: 'n5' },
          { ja: '八時に予約できますか？', romaji: 'Hachiji ni yoyaku dekimasu ka?', de: 'Kann ich für acht reservieren?', q: 'best', fb: 'Ebenfalls sehr gut.', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: '八時ですね。お待ちしております。', romaji: 'Hachiji desu ne. Omachi shite orimasu.', de: 'Um acht. Wir erwarten Sie.', next: null },
    },
  },
  {
    id: 'coffee',
    title: 'Kaffee bestellen',
    cat: 'cafe',
    partner: 'Barista',
    setting: 'Ein Café mit Bestellung am Tresen.',
    context: [
      'Viele Cafés fragen nach hier/mitnehmen, weil der Steuersatz unterschiedlich ist.',
      'Abgeholt wird oft am Tresen, wenn Ihre Nummer aufgerufen wird.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'いらっしゃいませ。ご注文をどうぞ。', romaji: 'Irasshaimase. Gochūmon o dōzo.', de: 'Willkommen. Was darf es sein?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie möchten einen heißen Kaffee.',
        options: [
          { ja: 'ホットコーヒーをください。', romaji: 'Hotto kōhī o kudasai.', de: 'Einen heißen Kaffee, bitte.', q: 'best', fb: 'Genau.', next: 'n2' },
          { ja: 'コーヒーをお願いします。', romaji: 'Kōhī o onegaishimasu.', de: 'Einen Kaffee, bitte.', q: 'ok', fb: 'Gut – aber man fragt Sie dann vielleicht: „hotto“ oder „aisu“?', next: 'n1b' },
        ],
      },
      n1b: { who: 'staff', ja: 'ホットとアイス、どちらになさいますか？', romaji: 'Hotto to aisu, dochira ni nasaimasu ka?', de: 'Heiß oder kalt?', next: 'c1b' },
      c1b: {
        who: 'you', prompt: 'Heiß.',
        options: [
          { ja: 'ホットでお願いします。', romaji: 'Hotto de onegaishimasu.', de: 'Heiß, bitte.', q: 'best', fb: 'Perfekt.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'サイズはいかがなさいますか？', romaji: 'Saizu wa ikaga nasaimasu ka?', de: 'Welche Größe möchten Sie?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Klein, bitte.',
        options: [
          { ja: 'Sサイズでお願いします。', romaji: 'Esu saizu de onegaishimasu.', de: 'Größe S, bitte.', q: 'best', fb: 'Genau.', next: 'n3' },
          { ja: '小さいのをお願いします。', romaji: 'Chiisai no o onegaishimasu.', de: 'Den kleinen, bitte.', q: 'ok', fb: 'Auch verständlich.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: '店内でお召し上がりですか？', romaji: 'Ten\'nai de omeshiagari desu ka?', de: 'Trinken Sie ihn hier?', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie bleiben im Café.',
        options: [
          { ja: 'はい、店内でお願いします。', romaji: 'Hai, ten\'nai de onegaishimasu.', de: 'Ja, hier, bitte.', q: 'best', fb: 'Sehr gut.', next: 'n4' },
          { ja: '持ち帰りでお願いします。', romaji: 'Mochikaeri de onegaishimasu.', de: 'Zum Mitnehmen.', q: 'wrong', fb: 'Das wäre zum Mitnehmen. Sie wollten bleiben: „tennai de“.' },
        ],
      },
      n4: { who: 'staff', ja: 'ミルクとお砂糖はお使いですか？', romaji: 'Miruku to osatō wa otsukai desu ka?', de: 'Nehmen Sie Milch und Zucker?', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Sie trinken ihn schwarz.',
        options: [
          { ja: '大丈夫です。', romaji: 'Daijōbu desu.', de: 'Nicht nötig.', q: 'best', fb: 'Perfekt.', next: 'n5' },
          { ja: 'ミルクと砂糖は大丈夫です。', romaji: 'Miruku to satō wa daijōbu desu.', de: 'Milch und Zucker brauche ich nicht.', q: 'best', fb: 'Ausführlich und klar.', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: '三百八十円です。番号でお呼びしますので、お待ちください。', romaji: 'Sanbyaku hachijū en desu. Bangō de oyobi shimasu node, omachi kudasai.', de: '380 Yen. Wir rufen Ihre Nummer auf, bitte warten Sie.', next: null },
    },
  },
  {
    id: 'lost-item',
    title: 'Hilfe: Etwas im Zug vergessen',
    cat: 'emergency',
    partner: 'Bahnhofspersonal',
    setting: 'Sie haben Ihre Tasche im Zug liegen lassen und gehen zum Personal an der Sperre.',
    context: [
      'In Japan werden Fundsachen sehr oft abgegeben. Schnell melden lohnt sich.',
      'Hilfreich: ungefähre Uhrzeit, Linie, Richtung, Wagennummer.',
    ],
    ver: 'common',
    start: 'c1',
    nodes: {
      c1: {
        who: 'you', prompt: 'Sagen Sie, was passiert ist.',
        options: [
          { ja: 'すみません、電車に忘れ物をしました。', romaji: 'Sumimasen, densha ni wasuremono o shimashita.', de: 'Entschuldigung, ich habe etwas im Zug vergessen.', q: 'best', fb: 'Sehr gut und präzise.', next: 'n1' },
          { ja: '助けてください！', romaji: 'Tasukete kudasai!', de: 'Hilfe!', q: 'ok', fb: 'Das klingt nach Notfall. Für eine vergessene Tasche ist „Wasuremono o shimashita“ passender.', next: 'n1' },
        ],
      },
      n1: { who: 'staff', ja: '何を忘れましたか？', romaji: 'Nani o wasuremashita ka?', de: 'Was haben Sie vergessen?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Eine schwarze Tasche.',
        options: [
          { ja: '黒いかばんです。', romaji: 'Kuroi kaban desu.', de: 'Eine schwarze Tasche.', q: 'best', fb: 'Kurz und klar. „kuroi“ = schwarz.', next: 'n2' },
          { ja: 'かばんです。', romaji: 'Kaban desu.', de: 'Eine Tasche.', q: 'ok', fb: 'Gut – die Farbe hilft zusätzlich.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: '何時ごろの、どこ行きの電車ですか？', romaji: 'Nanji goro no, doko yuki no densha desu ka?', de: 'Welcher Zug – ungefähr wann und in welche Richtung?', next: 'c3', note: 'Eine schwierige Frage. Zeigen ist erlaubt!' },
      c3: {
        who: 'you', prompt: 'Sie haben die Frage nicht ganz verstanden.',
        options: [
          { ja: 'すみません、もう一度ゆっくりお願いします。', romaji: 'Sumimasen, mō ichido yukkuri onegaishimasu.', de: 'Entschuldigung, noch einmal langsam, bitte.', q: 'best', fb: 'Genau richtig.', next: 'n3' },
          { ja: 'はい。', romaji: 'Hai.', de: 'Ja.', q: 'wrong', fb: 'Hier wird eine Information erwartet. Lieber nachfragen.' },
        ],
      },
      n3: { who: 'staff', ja: '電車は、何時ですか？', romaji: 'Densha wa, nanji desu ka?', de: 'Der Zug – um wie viel Uhr?', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Es war gegen 10 Uhr, Richtung Shinjuku.',
        options: [
          { ja: '十時ごろです。新宿行きです。', romaji: 'Jūji goro desu. Shinjuku yuki desu.', de: 'Gegen zehn. Richtung Shinjuku.', q: 'best', fb: 'Perfekt: „goro“ = gegen, „yuki“ = Richtung.', next: 'n4' },
          { ja: '十時です。', romaji: 'Jūji desu.', de: 'Zehn Uhr.', q: 'ok', fb: 'Gut – die Richtung wäre zusätzlich hilfreich.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '確認しますので、少々お待ちください。', romaji: 'Kakunin shimasu node, shōshō omachi kudasai.', de: 'Ich prüfe das, einen Moment bitte.', next: 'n5' },
      n5: { who: 'staff', ja: 'ありました。終点の駅で預かっています。', romaji: 'Arimashita. Shūten no eki de azukatte imasu.', de: 'Gefunden. Sie wird an der Endstation aufbewahrt.', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Bedanken Sie sich herzlich.',
        options: [
          { ja: '本当にありがとうございます！', romaji: 'Hontō ni arigatō gozaimasu!', de: 'Vielen, vielen Dank!', q: 'best', fb: '„hontō ni“ = wirklich. Sehr herzlich.', next: null },
          { ja: 'ありがとうございます。', romaji: 'Arigatō gozaimasu.', de: 'Vielen Dank.', q: 'best', fb: 'Perfekt.', next: null },
        ],
      },
    },
  },
  {
    id: 'family-talk',
    title: 'Smalltalk über die Familie',
    cat: 'conversation',
    partner: 'Ryokan-Gastgeberin',
    setting: 'Beim Frühstück spricht die Gastgeberin Sie freundlich an. Ihre Kinder sitzen dabei.',
    context: [
      'Fragen nach Herkunft, Aufenthaltsdauer und dem Alter der Kinder sind typischer, freundlicher Smalltalk.',
      'Kurze Antworten sind völlig normal.',
    ],
    ver: 'common',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'おはようございます。よく眠れましたか？', romaji: 'Ohayō gozaimasu. Yoku nemuremashita ka?', de: 'Guten Morgen. Haben Sie gut geschlafen?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Ja, sehr gut.',
        options: [
          { ja: 'はい、よく眠れました。', romaji: 'Hai, yoku nemuremashita.', de: 'Ja, ich habe gut geschlafen.', q: 'best', fb: 'Sehr natürlich: das Verb der Frage wiederholen.', next: 'n2' },
          { ja: 'はい、おはようございます。', romaji: 'Hai, ohayō gozaimasu.', de: 'Ja, guten Morgen.', q: 'ok', fb: 'Freundlich – die Frage nach dem Schlaf bleibt aber offen.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'どちらから来られたんですか？', romaji: 'Dochira kara korareta n desu ka?', de: 'Woher kommen Sie denn?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Aus Deutschland.',
        options: [
          { ja: 'ドイツから来ました。', romaji: 'Doitsu kara kimashita.', de: 'Aus Deutschland.', q: 'best', fb: 'Perfekt.', next: 'n3' },
          { ja: 'ドイツです。', romaji: 'Doitsu desu.', de: 'Deutschland.', q: 'best', fb: 'Kurz und völlig natürlich.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: 'まあ、遠いところから。お子さんは何歳ですか？', romaji: 'Mā, tōi tokoro kara. Okosan wa nansai desu ka?', de: 'Oh, von so weit her. Wie alt sind die Kinder?', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Die Kinder sind 3 und 5.',
        options: [
          { ja: '三歳と五歳です。', romaji: 'Sansai to gosai desu.', de: 'Drei und fünf.', q: 'best', fb: 'Genau.', next: 'n4' },
          { ja: '三つと五つです。', romaji: 'Mittsu to itsutsu desu.', de: 'Drei und fünf.', q: 'ok', fb: 'Tatsächlich möglich – mit „Hitotsu“, „futatsu …“ zählt man auch das Alter kleiner Kinder. „…-sai“ ist aber der Standard.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: 'かわいいですね。日本はどのくらいいるんですか？', romaji: 'Kawaii desu ne. Nihon wa dono kurai iru n desu ka?', de: 'Wie süß. Wie lange bleiben Sie in Japan?', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Zwei Wochen.',
        options: [
          { ja: '二週間です。', romaji: 'Nishūkan desu.', de: 'Zwei Wochen.', q: 'best', fb: 'Perfekt.', next: 'n5' },
          { ja: '二時間です。', romaji: 'Nijikan desu.', de: 'Zwei Stunden.', q: 'wrong', fb: '„jikan“ = Stunden, „shūkan“ = Wochen.' },
        ],
      },
      n5: { who: 'staff', ja: 'いいですね。日本はどうですか？', romaji: 'Ii desu ne. Nihon wa dō desu ka?', de: 'Schön. Wie gefällt Ihnen Japan?', next: 'c5' },
      c5: {
        who: 'you', prompt: 'Es macht großen Spaß.',
        options: [
          { ja: 'とても楽しいです。', romaji: 'Totemo tanoshii desu.', de: 'Es macht großen Spaß.', q: 'best', fb: 'Wunderbar.', next: 'n6' },
          { ja: 'ごはんがとてもおいしいです。', romaji: 'Gohan ga totemo oishii desu.', de: 'Das Essen ist sehr lecker.', q: 'best', fb: 'Ein Kompliment, über das sich jede Gastgeberin freut.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: 'よかったです。ゆっくりしていってくださいね。', romaji: 'Yokatta desu. Yukkuri shite itte kudasai ne.', de: 'Das freut mich. Genießen Sie Ihren Aufenthalt.', next: null },
    },
  },
  {
    id: 'misunderstanding',
    title: 'Ein Missverständnis klären',
    cat: 'restaurant',
    partner: 'Kellner(in)',
    setting: 'Im Restaurant bekommen Sie ein Gericht, das Sie nicht bestellt haben.',
    context: [
      'Ruhig und freundlich bleiben – Personal entschuldigt sich in der Regel sofort.',
      'Zeigen auf die Karte hilft, das richtige Gericht zu erklären.',
    ],
    ver: 'review',
    start: 'n1',
    nodes: {
      n1: { who: 'staff', ja: 'お待たせしました。カツ丼です。', romaji: 'Omatase shimashita. Katsudon desu.', de: 'Danke fürs Warten. Hier ist das Katsudon.', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Sie haben aber Oyakodon bestellt. Sprechen Sie es höflich an.',
        options: [
          { ja: 'すみません、これは頼んでいないと思います。', romaji: 'Sumimasen, kore wa tanonde inai to omoimasu.', de: 'Entschuldigung, ich glaube, das habe ich nicht bestellt.', q: 'best', fb: 'Sehr höflich: „to omoimasu“ (ich glaube) macht es weich.', next: 'n2' },
          { ja: 'すみません、違います。', romaji: 'Sumimasen, chigaimasu.', de: 'Entschuldigung, das stimmt nicht.', q: 'ok', fb: 'Kurz und verständlich – mit freundlichem Ton völlig in Ordnung.', next: 'n2' },
          { ja: 'いただきます。', romaji: 'Itadakimasu.', de: '(vor dem Essen)', q: 'wrong', fb: 'Dann essen Sie etwas, das Sie nicht wollten! Sprechen Sie es an.' },
        ],
      },
      n2: { who: 'staff', ja: '申し訳ございません。ご注文は何でしたか？', romaji: 'Mōshiwake gozaimasen. Gochūmon wa nan deshita ka?', de: 'Das tut mir sehr leid. Was hatten Sie bestellt?', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Zeigen Sie auf die Karte.',
        options: [
          { ja: 'これです。親子丼です。', romaji: 'Kore desu. Oyakodon desu.', de: 'Das hier. Oyakodon.', q: 'best', fb: 'Perfekt mit Zeigen.', next: 'n3' },
          { ja: '親子丼をください。', romaji: 'Oyakodon o kudasai.', de: 'Oyakodon, bitte.', q: 'ok', fb: 'Funktioniert. Es klingt wie eine neue Bestellung, aber das Personal versteht.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: '大変失礼しました。すぐにお持ちします。', romaji: 'Taihen shitsurei shimashita. Sugu ni omochi shimasu.', de: 'Entschuldigen Sie vielmals. Ich bringe es sofort.', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Reagieren Sie freundlich.',
        options: [
          { ja: '大丈夫です。ありがとうございます。', romaji: 'Daijōbu desu. Arigatō gozaimasu.', de: 'Kein Problem. Danke.', q: 'best', fb: 'Sehr freundlich – so bleibt die Stimmung angenehm.', next: 'n4' },
          { ja: 'ごめんなさい。', romaji: 'Gomen nasai.', de: 'Tut mir leid.', q: 'wrong', fb: 'Sie haben ja nichts falsch gemacht. Besser: „Daijōbu desu“.' },
        ],
      },
      n4: { who: 'staff', ja: 'お待たせしました。親子丼です。', romaji: 'Omatase shimashita. Oyakodon desu.', de: 'Bitte schön, Ihr Oyakodon.', next: null },
    },
  },
  {
    id: 'taxi',
    title: 'Mit dem Taxi fahren',
    cat: 'transport',
    partner: 'Taxifahrer(in)',
    setting: 'Sie steigen mit Koffer vor dem Hotel in ein Taxi.',
    context: [
      'Die Tür öffnet und schließt sich automatisch.',
      'Die Adresse auf Japanisch zu zeigen ist der zuverlässigste Weg.',
    ],
    ver: 'common',
    start: 'c0',
    nodes: {
      c0: {
        who: 'you', prompt: 'Sie haben einen großen Koffer.',
        options: [
          { ja: 'トランクを開けてもらえますか？', romaji: 'Toranku o akete moraemasu ka?', de: 'Können Sie den Kofferraum öffnen?', q: 'best', fb: 'Sehr gut.', next: 'n1' },
          { ja: 'トランク、お願いします。', romaji: 'Toranku, onegaishimasu.', de: 'Kofferraum, bitte.', q: 'ok', fb: 'Kurz und verständlich.', next: 'n1' },
        ],
      },
      n1: { who: 'staff', ja: 'はい。どちらまでですか？', romaji: 'Hai. Dochira made desu ka?', de: 'Gern. Wohin möchten Sie?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Zum Bahnhof Kyoto.',
        options: [
          { ja: '京都駅までお願いします。', romaji: 'Kyōto eki made onegaishimasu.', de: 'Zum Bahnhof Kyoto, bitte.', q: 'best', fb: 'Perfekt.', next: 'n2' },
          { ja: '京都駅に行きたいです。', romaji: 'Kyōto eki ni ikitai desu.', de: 'Ich möchte zum Bahnhof Kyoto.', q: 'ok', fb: 'Verständlich – im Taxi ist „made“ + „Onegaishimasu“ üblicher.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: '八条口と中央口、どちらにしますか？', romaji: 'Hachijōguchi to chūōguchi, dochira ni shimasu ka?', de: 'Zum Hachijō-Ausgang oder zum Hauptausgang?', next: 'c2', note: 'Große Bahnhöfe haben mehrere Seiten. Für den Shinkansen ist in Kyoto der Hachijō-Ausgang nah.' },
      c2: {
        who: 'you', prompt: 'Sie fahren mit dem Shinkansen, wissen aber nicht, welcher Ausgang.',
        options: [
          { ja: '新幹線に乗ります。', romaji: 'Shinkansen ni norimasu.', de: 'Ich nehme den Shinkansen.', q: 'best', fb: 'Klug: Sagen Sie Ihr Ziel, der Fahrer weiß den Ausgang.', next: 'n3' },
          { ja: 'わかりません。', romaji: 'Wakarimasen.', de: 'Ich weiß es nicht.', q: 'ok', fb: 'Ehrlich – der Fahrer fragt dann wahrscheinlich nach.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: 'じゃあ、八条口ですね。', romaji: 'Jā, hachijōguchi desu ne.', de: 'Dann zum Hachijō-Ausgang.', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Sie fragen, wie lange es dauert.',
        options: [
          { ja: 'どのくらいかかりますか？', romaji: 'Dono kurai kakarimasu ka?', de: 'Wie lange dauert es?', q: 'best', fb: 'Genau.', next: 'n4' },
          { ja: 'いくらですか？', romaji: 'Ikura desu ka?', de: 'Wie viel kostet es?', q: 'ok', fb: 'Gültige Frage – aber Sie wollten die Dauer wissen.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: '十五分くらいですね。', romaji: 'Jūgofun kurai desu ne.', de: 'Etwa 15 Minuten.', next: 'n5' },
      n5: { who: 'staff', ja: '着きました。千七百円です。', romaji: 'Tsukimashita. Sen nanahyaku en desu.', de: 'Wir sind da. 1.700 Yen.', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Fragen Sie, ob Sie mit Karte zahlen können.',
        options: [
          { ja: 'カードで払えますか？', romaji: 'Kādo de haraemasu ka?', de: 'Kann ich mit Karte zahlen?', q: 'best', fb: 'Perfekt.', next: 'n6' },
          { ja: 'カードでお願いします。', romaji: 'Kādo de onegaishimasu.', de: 'Mit Karte, bitte.', q: 'ok', fb: 'Geht auch – vorher fragen ist aber sicherer.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: 'はい、大丈夫です。ありがとうございました。', romaji: 'Hai, daijōbu desu. Arigatō gozaimashita.', de: 'Ja, kein Problem. Vielen Dank.', next: null },
    },
  },
  {
    id: 'family-restaurant',
    title: 'Mit Kindern im Restaurant',
    cat: 'family',
    partner: 'Personal',
    setting: 'Sie kommen mit zwei kleinen Kindern in ein Restaurant.',
    context: [
      'Familienrestaurants haben fast immer Kinderstühle, Kindermenüs und Kinderbesteck.',
      'In kleinen Lokalen kurz fragen, ob Kinder willkommen sind.',
    ],
    ver: 'common',
    start: 'c0',
    nodes: {
      c0: {
        who: 'you', prompt: 'Sie stehen am Eingang eines kleinen Lokals. Fragen Sie, ob Kinder willkommen sind.',
        options: [
          { ja: '子ども連れでも大丈夫ですか？', romaji: 'Kodomozure demo daijōbu desu ka?', de: 'Ist es in Ordnung mit Kindern?', q: 'best', fb: 'Rücksichtsvoll und klar.', next: 'n1' },
          { ja: '子どもも入れますか？', romaji: 'Kodomo mo hairemasu ka?', de: 'Dürfen Kinder auch hinein?', q: 'ok', fb: 'Auch verständlich.', next: 'n1' },
        ],
      },
      n1: { who: 'staff', ja: 'はい、どうぞ。何名様ですか？', romaji: 'Hai, dōzo. Nanmeisama desu ka?', de: 'Ja, gern. Wie viele Personen?', next: 'c1' },
      c1: {
        who: 'you', prompt: 'Zwei Erwachsene und zwei Kinder.',
        options: [
          { ja: '大人二人と子ども二人です。', romaji: 'Otona futari to kodomo futari desu.', de: 'Zwei Erwachsene und zwei Kinder.', q: 'best', fb: 'Perfekt.', next: 'n2' },
          { ja: '四人です。', romaji: 'Yonin desu.', de: 'Vier Personen.', q: 'ok', fb: 'Richtig. Mit der Aufteilung kann das Personal Kinderstühle gleich mitdenken.', next: 'n2' },
        ],
      },
      n2: { who: 'staff', ja: 'こちらのお席へどうぞ。', romaji: 'Kochira no oseki e dōzo.', de: 'Bitte, hier ist Ihr Tisch.', next: 'c2' },
      c2: {
        who: 'you', prompt: 'Das jüngere Kind braucht einen Kinderstuhl.',
        options: [
          { ja: '子ども用の椅子はありますか？', romaji: 'Kodomoyō no isu wa arimasu ka?', de: 'Gibt es einen Kinderstuhl?', q: 'best', fb: 'Genau.', next: 'n3' },
          { ja: 'ベビーチェアはありますか？', romaji: 'Bebī chea wa arimasu ka?', de: 'Gibt es einen Babystuhl?', q: 'best', fb: 'Ebenfalls gängig.', next: 'n3' },
        ],
      },
      n3: { who: 'staff', ja: 'はい、お持ちしますね。お子様用のメニューもございます。', romaji: 'Hai, omochi shimasu ne. Okosamayō no menyū mo gozaimasu.', de: 'Ja, ich bringe einen. Es gibt auch eine Kinderkarte.', next: 'c3' },
      c3: {
        who: 'you', prompt: 'Super. Für das ältere Kind möchten Sie aber eine kleinere Portion Udon.',
        options: [
          { ja: 'このうどんを少なめにできますか？', romaji: 'Kono udon o sukuname ni dekimasu ka?', de: 'Kann man diese Udon etwas kleiner machen?', q: 'best', fb: 'Perfekt.', next: 'n4' },
          { ja: '小さいうどんをください。', romaji: 'Chiisai udon o kudasai.', de: 'Eine kleine Udon, bitte.', q: 'ok', fb: 'Verständlich, wenn auch nicht ganz idiomatisch. Besser: „sukuname ni“ / „komori“.', next: 'n4' },
        ],
      },
      n4: { who: 'staff', ja: 'はい、できますよ。お取り皿もお持ちしましょうか？', romaji: 'Hai, dekimasu yo. Otorizara mo omochi shimashō ka?', de: 'Ja, das geht. Soll ich auch kleine Teller bringen?', next: 'c4' },
      c4: {
        who: 'you', prompt: 'Ja, gern – und Sie hätten gern eine Gabel.',
        options: [
          { ja: 'はい、お願いします。フォークもありますか？', romaji: 'Hai, onegaishimasu. Fōku mo arimasu ka?', de: 'Ja, bitte. Gibt es auch eine Gabel?', q: 'best', fb: 'Sehr gut: „mo“ = auch.', next: 'n5' },
          { ja: 'はい、お願いします。', romaji: 'Hai, onegaishimasu.', de: 'Ja, bitte.', q: 'ok', fb: 'Gut – die Gabel können Sie später noch bestellen.', next: 'n5' },
        ],
      },
      n5: { who: 'staff', ja: 'かしこまりました。', romaji: 'Kashikomarimashita.', de: 'Sehr wohl.', next: 'c5', note: 'Später verschüttet ein Kind sein Wasser …' },
      c5: {
        who: 'you', prompt: 'Ihr Kind hat Wasser verschüttet.',
        options: [
          { ja: 'すみません、子どもが水をこぼしてしまいました。', romaji: 'Sumimasen, kodomo ga mizu o koboshite shimaimashita.', de: 'Entschuldigung, mein Kind hat Wasser verschüttet.', q: 'best', fb: 'Sehr gut erklärt.', next: 'n6' },
          { ja: 'すみません！', romaji: 'Sumimasen!', de: 'Entschuldigung!', q: 'ok', fb: 'Mit Zeigen auf die Pfütze reicht das völlig.', next: 'n6' },
        ],
      },
      n6: { who: 'staff', ja: '大丈夫ですよ。すぐ拭きますね。', romaji: 'Daijōbu desu yo. Sugu fukimasu ne.', de: 'Kein Problem. Ich wische es gleich weg.', next: null },
    },
  },
]

// Normalize: options without explicit next stay on the node; `null` ends the scenario.
export const SCENARIO_MAP: Record<string, Scenario> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]))
