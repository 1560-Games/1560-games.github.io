/*
  1560 Games Eel Pond, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} and {all} are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Eel Pond', nl: 'Palingvijver', fr: 'L’étang aux anguilles', de: 'Aalteich' },
  long: { en: '{n} cm', nl: '{n} cm', fr: '{n} cm', de: '{n} cm' },
  place: { en: '#{n} of {all}', nl: '{n}e van {all}', fr: 'n° {n}/{all}', de: 'Nr. {n} von {all}' },
  swimming: { en: '{n} left', nl: 'Nog {n}', fr: 'Encore {n}', de: 'Noch {n}' },
  comesBack: { en: 'Coming back', nl: 'Komt terug', fr: 'De retour', de: 'Gleich zurück' },
  sprint: { en: 'Sprint', nl: 'Sprinten', fr: 'Accélérer', de: 'Sprinten' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'Two minutes, the same pond for everyone', nl: 'Twee minuten, voor iedereen dezelfde vijver', fr: 'Deux minutes, le même étang pour tous', de: 'Zwei Minuten, für alle derselbe Teich' },
  aboutClassic: { en: 'Eat, grow, and do not bump into anyone', nl: 'Eet, groei en bots tegen niemand', fr: 'Mangez, grandissez, ne heurtez personne', de: 'Friss, wachse und stoß niemanden an' },
  last: { en: 'Last eel swimming', nl: 'Laatste paling', fr: 'La dernière anguille', de: 'Der letzte Aal' },
  aboutLast: { en: 'Nobody comes back, and the pond shrinks', nl: 'Niemand komt terug en de vijver krimpt', fr: 'Personne ne revient et l’étang rétrécit', de: 'Niemand kommt zurück, der Teich schrumpft' },
  clock: { en: 'Three minutes', nl: 'Drie minuten', fr: 'Trois minutes', de: 'Drei Minuten' },
  aboutClock: { en: 'How long are you when time is up?', nl: 'Hoe lang ben je als de tijd om is?', fr: 'Quelle longueur à la fin du temps ?', de: 'Wie lang bist du, wenn die Zeit um ist?' },
  giants: { en: 'Among giants', nl: 'Tussen reuzen', fr: 'Parmi les géantes', de: 'Unter Riesen' },
  aboutGiants: { en: 'You start small, the others do not', nl: 'Jij begint klein, de anderen niet', fr: 'Vous débutez petite, pas les autres', de: 'Du fängst klein an, die anderen nicht' },

  aboutEasy: { en: '7 sleepy eels', nl: '7 slaperige palingen', fr: '7 anguilles endormies', de: '7 verschlafene Aale' },
  aboutMedium: { en: '10 eels that watch out', nl: '10 palingen die opletten', fr: '10 anguilles attentives', de: '10 Aale, die aufpassen' },
  aboutHard: { en: '13 eels that cut you off', nl: '13 palingen die je de pas afsnijden', fr: '13 anguilles qui vous barrent la route', de: '13 Aale, die dir den Weg abschneiden' },

  // How to play
  ruleSteer: {
    en: 'Put your thumb anywhere on the screen and slide: your eel swims that way. Arrow keys work too. Your own eel is orange.',
    nl: 'Zet je duim ergens op het scherm en schuif: je paling zwemt die kant op. Pijltjestoetsen werken ook. Jouw paling is oranje.',
    fr: 'Posez le pouce n’importe où et faites-le glisser : votre anguille nage dans cette direction. Les touches fléchées marchent aussi. Votre anguille est orange.',
    de: 'Setz den Daumen irgendwo auf den Bildschirm und schieb: Dein Aal schwimmt dorthin. Pfeiltasten gehen auch. Dein Aal ist orange.'
  },
  ruleEat: {
    en: 'Every shrimp makes you longer. Yellow ones count for more.',
    nl: 'Van elke garnaal word je langer. Gele tellen voor meer.',
    fr: 'Chaque crevette vous allonge. Les jaunes comptent davantage.',
    de: 'Jede Garnele macht dich länger. Gelbe zählen mehr.'
  },
  ruleBump: {
    en: 'If your head bumps into another eel, you are out. If another eel bumps into you, it dives away and leaves its shrimps for you. You can swim over your own body, and the bank does no harm.',
    nl: 'Bots je met je kop tegen een andere paling, dan lig je eruit. Botst een ander tegen jou, dan duikt die weg en laat garnalen voor je achter. Over je eigen lijf zwemmen mag, en de oever doet geen kwaad.',
    fr: 'Si votre tête heurte une autre anguille, c’est fini. Si une autre vous heurte, elle plonge et vous laisse ses crevettes. Vous pouvez nager par-dessus votre propre corps, et la rive ne fait rien.',
    de: 'Stößt dein Kopf gegen einen anderen Aal, bist du raus. Stößt ein anderer gegen dich, taucht er ab und lässt dir seine Garnelen da. Über deinen eigenen Körper darfst du schwimmen, und das Ufer schadet nicht.'
  },
  ruleSprint: {
    en: 'Hold the round button, a second finger or the space bar to sprint. That costs some of your length. Swim past a head and turn in front of it to catch a larger eel.',
    nl: 'Houd de ronde knop, een tweede vinger of de spatiebalk ingedrukt om te sprinten. Dat kost een stukje van je lengte. Zwem een kop voorbij en draai ervoor om een grotere paling te vangen.',
    fr: 'Maintenez le bouton rond, un deuxième doigt ou la barre d’espace pour accélérer. Cela coûte un peu de longueur. Dépassez une tête et tournez devant elle pour attraper une anguille plus grande.',
    de: 'Halte den runden Knopf, einen zweiten Finger oder die Leertaste gedrückt, um zu sprinten. Das kostet etwas Länge. Schwimm an einem Kopf vorbei und dreh davor ein, um einen größeren Aal zu fangen.'
  },
  ruleDaily: {
    en: 'Everyone starts in the same pond today. You can play as often as you like.',
    nl: 'Vandaag begint iedereen in dezelfde vijver. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde commence dans le même étang. Vous pouvez jouer autant que vous voulez.',
    de: 'Heute fangen alle im selben Teich an. Du kannst so oft spielen, wie du willst.'
  },
  ruleClock: {
    en: 'If you bump, you come back small. Only your length at the end counts.',
    nl: 'Bots je, dan kom je klein terug. Alleen je lengte op het einde telt.',
    fr: 'Après un choc, vous revenez toute petite. Seule compte votre longueur à la fin.',
    de: 'Nach einem Zusammenstoß kommst du klein zurück. Nur deine Länge am Ende zählt.'
  },
  ruleLast: {
    en: 'Nobody comes back here, and the pond gets smaller and smaller. Be the last one swimming.',
    nl: 'Hier komt niemand terug en de vijver wordt steeds kleiner. Blijf als laatste over.',
    fr: 'Ici, personne ne revient et l’étang devient de plus en plus petit. Restez la dernière.',
    de: 'Hier kommt niemand zurück, und der Teich wird immer kleiner. Bleib als Letzter übrig.'
  },
  ruleGiants: {
    en: 'The others are already long when you begin. You are small and quick to turn, so use that.',
    nl: 'De anderen zijn al lang als jij begint. Jij bent klein en draait snel, dus maak daar gebruik van.',
    fr: 'Les autres sont déjà longues quand vous commencez. Vous êtes petite et agile : profitez-en.',
    de: 'Die anderen sind schon lang, wenn du anfängst. Du bist klein und wendig, also nutze das.'
  },

  // The pop-up at the end
  over_caught: { en: 'You bumped into an eel', nl: 'Je botste tegen een paling', fr: 'Vous avez heurté une anguille', de: 'Du bist an einen Aal gestoßen' },
  over_time: { en: 'Time is up', nl: 'De tijd is om', fr: 'Le temps est écoulé', de: 'Die Zeit ist um' },
  over_won: { en: 'You are the last eel!', nl: 'Jij bent de laatste paling!', fr: 'Vous êtes la dernière anguille !', de: 'Du bist der letzte Aal!' },
  caughtSome: {
    en: ['{n} eel bumped into you.', '{n} eels bumped into you.'], nl: ['{n} paling botste tegen jou.', '{n} palingen botsten tegen jou.'],
    fr: ['{n} anguille vous a heurté.', '{n} anguilles vous ont heurté.'], de: ['{n} Aal ist an dich gestoßen.', '{n} Aale sind an dich gestoßen.']
  },

  // The statistics page
  statCaught: { en: 'Eels caught', nl: 'Gevangen', fr: 'Attrapées', de: 'Gefangen' },
  statLongest: { en: 'Longest', nl: 'Langste', fr: 'Plus longue', de: 'Längster' }
};
