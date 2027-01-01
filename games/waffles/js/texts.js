/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} and the other names between braces are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Waffle Watch', nl: 'Wafelwacht', fr: 'Gare aux gaufres', de: 'Waffelwache' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same market for everyone', nl: 'Voor iedereen dezelfde markt', fr: 'Le même marché pour tous', de: 'Für alle der gleiche Markt' },
  journey: { en: 'Journey', nl: 'Tocht', fr: 'Voyage', de: 'Reise' },
  aboutJourney: { en: 'Twelve markets, from easy to hard', nl: 'Twaalf markten, van makkelijk naar moeilijk', fr: 'Douze marchés, du plus facile au plus difficile', de: 'Zwölf Märkte, von leicht bis schwer' },
  markets: { en: 'New markets', nl: 'Nieuwe markten', fr: 'Nouveaux marchés', de: 'Neue Märkte' },
  aboutMarkets: { en: '999 more markets, each with its own number', nl: 'Nog 999 markten, elk met een eigen nummer', fr: '999 marchés de plus, chacun avec son numéro', de: '999 weitere Märkte, jeder mit eigener Nummer' },
  marketsPick: { en: 'Which number? A number gives everyone the same market.', nl: 'Welk nummer? Een nummer geeft iedereen dezelfde markt.', fr: 'Quel numéro ? Un numéro donne le même marché à tous.', de: 'Welche Nummer? Eine Nummer gibt allen den gleichen Markt.' },
  marketsOther: { en: 'Other market', nl: 'Andere markt', fr: 'Autre marché', de: 'Anderer Markt' },
  marketsName: { en: 'Market {n}', nl: 'Markt {n}', fr: 'Marché {n}', de: 'Markt {n}' },
  wavesLong: { en: '{n} waves', nl: '{n} golven', fr: '{n} vagues', de: '{n} Wellen' },
  aboutClassic: { en: 'How long can you hold a new market?', nl: 'Hoelang houd je een nieuwe markt vol?', fr: 'Combien de temps tiendrez-vous un nouveau marché ?', de: 'Wie lange hältst du einen neuen Markt?' },
  open: { en: 'Open square', nl: 'Open plein', fr: 'Place ouverte', de: 'Offener Platz' },
  aboutOpen: { en: 'No road: your towers are the maze', nl: 'Geen weg: je torens zijn het doolhof', fr: 'Pas de route : vos tours forment le labyrinthe', de: 'Kein Weg: Deine Türme sind das Labyrinth' },
  double: { en: 'Two roads', nl: 'Twee wegen', fr: 'Deux routes', de: 'Zwei Wege' },
  aboutDouble: { en: 'They come from two sides', nl: 'Ze komen van twee kanten', fr: 'Ils arrivent de deux côtés', de: 'Sie kommen von zwei Seiten' },
  surprise: { en: 'Surprise box', nl: 'Verrassingsdoos', fr: 'Boîte surprise', de: 'Wundertüte' },
  aboutSurprise: { en: 'No coins: you get a tower after every wave', nl: 'Geen munten: na elke golf krijg je een toren', fr: 'Sans pièces : une tour après chaque vague', de: 'Keine Münzen: Nach jeder Welle gibt es einen Turm' },
  purse: { en: 'Full purse', nl: 'Volle beurs', fr: 'Bourse pleine', de: 'Voller Beutel' },
  aboutPurse: { en: 'All coins at once, and no more after that', nl: 'Alle munten meteen, en daarna geen meer', fr: 'Toutes les pièces d’un coup, puis plus rien', de: 'Alle Münzen sofort, danach keine mehr' },

  aboutEasy: { en: 'More coins, calm animals', nl: 'Meer munten, rustige dieren', fr: 'Plus de pièces, animaux tranquilles', de: 'Mehr Münzen, ruhige Tiere' },
  aboutMedium: { en: 'The animals get braver', nl: 'De dieren worden dapperder', fr: 'Les animaux s’enhardissent', de: 'Die Tiere werden mutiger' },
  aboutHard: { en: 'Few coins, very brave animals', nl: 'Weinig munten, heel dappere dieren', fr: 'Peu de pièces, animaux très courageux', de: 'Wenig Münzen, sehr mutige Tiere' },

  // The markets of the journey
  pickRules: { en: 'Pick a market.', nl: 'Kies een markt.', fr: 'Choisissez un marché.', de: 'Wähle einen Markt.' },
  otherRules: { en: 'Other market', nl: 'Andere markt', fr: 'Autre marché', de: 'Anderer Markt' },
  nextMarket: { en: 'Next market', nl: 'Volgende markt', fr: 'Marché suivant', de: 'Nächster Markt' },
  stars0: { en: 'Not held yet', nl: 'Nog niet gehaald', fr: 'Pas encore réussi', de: 'Noch nicht geschafft' },
  stars1: { en: '★☆☆', nl: '★☆☆', fr: '★☆☆', de: '★☆☆' },
  stars2: { en: '★★☆', nl: '★★☆', fr: '★★☆', de: '★★☆' },
  stars3: { en: '★★★', nl: '★★★', fr: '★★★', de: '★★★' },
  bread: { en: '1. Bread Market', nl: '1. Broodmarkt', fr: '1. Marché au pain', de: '1. Brotmarkt' },
  vegetables: { en: '2. Vegetable Market', nl: '2. Groentemarkt', fr: '2. Marché aux légumes', de: '2. Gemüsemarkt' },
  fish: { en: '3. Fish Market', nl: '3. Vismarkt', fr: '3. Marché aux poissons', de: '3. Fischmarkt' },
  flowers: { en: '4. Flower Market', nl: '4. Bloemenmarkt', fr: '4. Marché aux fleurs', de: '4. Blumenmarkt' },
  butter: { en: '5. Butter Market', nl: '5. Botermarkt', fr: '5. Marché au beurre', de: '5. Buttermarkt' },
  horses: { en: '6. Horse Market', nl: '6. Paardenmarkt', fr: '6. Marché aux chevaux', de: '6. Pferdemarkt' },
  cheese: { en: '7. Cheese Market', nl: '7. Kaasmarkt', fr: '7. Marché au fromage', de: '7. Käsemarkt' },
  harbour: { en: '8. Harbour Market', nl: '8. Havenmarkt', fr: '8. Marché du port', de: '8. Hafenmarkt' },
  poultry: { en: '9. Poultry Market', nl: '9. Kiekenmarkt', fr: '9. Marché aux poulets', de: '9. Hühnermarkt' },
  clogs: { en: '10. Clog Market', nl: '10. Klompenmarkt', fr: '10. Marché aux sabots', de: '10. Holzschuhmarkt' },
  cloth: { en: '11. Cloth Market', nl: '11. Lakenmarkt', fr: '11. Marché aux draps', de: '11. Tuchmarkt' },
  fair: { en: '12. Night Fair', nl: '12. Avondkermis', fr: '12. Kermesse du soir', de: '12. Abendkirmes' },

  // The towers. The names stand on small buttons: keep them short.
  tower_water: { en: 'Pump', nl: 'Pomp', fr: 'Pompe', de: 'Pumpe' },
  tower_water_about: { en: 'Fast and cheap. Splashes one animal at a time.', nl: 'Snel en goedkoop. Spuit één dier tegelijk nat.', fr: 'Rapide et bon marché. Arrose un animal à la fois.', de: 'Schnell und günstig. Spritzt ein Tier nach dem anderen nass.' },
  tower_drum: { en: 'Drum', nl: 'Trommel', fr: 'Tambour', de: 'Trommel' },
  tower_drum_about: { en: 'Startles everything close by, birds too.', nl: 'Laat alles dichtbij schrikken, ook vogels.', fr: 'Effraie tout ce qui est proche, même les oiseaux.', de: 'Erschreckt alles in der Nähe, auch Vögel.' },
  tower_catapult: { en: 'Turnips', nl: 'Rapen', fr: 'Navets', de: 'Rüben' },
  tower_catapult_about: { en: 'Throws turnips at a whole group. Not at birds.', nl: 'Gooit rapen naar een hele groep. Niet naar vogels.', fr: 'Lance des navets sur tout un groupe. Pas sur les oiseaux.', de: 'Wirft Rüben auf eine ganze Gruppe. Nicht auf Vögel.' },
  tower_syrup: { en: 'Syrup', nl: 'Stroop', fr: 'Sirop', de: 'Sirup' },
  tower_syrup_about: { en: 'Sticky feet: everything on the ground walks slower.', nl: 'Plakpoten: alles op de grond loopt trager.', fr: 'Pattes collantes : tout ce qui marche ralentit.', de: 'Klebrige Pfoten: Alles am Boden läuft langsamer.' },
  tower_sling: { en: 'Sling', nl: 'Slinger', fr: 'Fronde', de: 'Schleuder' },
  tower_sling_about: { en: 'Shoots chestnuts, slow but far and hard. Even through thick fur.', nl: 'Schiet kastanjes, traag maar ver en hard. Ook door een dikke vacht.', fr: 'Tire des marrons, lentement mais loin et fort. Même à travers une fourrure épaisse.', de: 'Schießt Kastanien, langsam, aber weit und fest. Auch durch dickes Fell.' },

  // The animals
  animal_goose: { en: 'Goose', nl: 'Gans', fr: 'Oie', de: 'Gans' },
  animal_goose_about: { en: 'Loves waffles. Nothing special.', nl: 'Dol op wafels. Verder niets bijzonders.', fr: 'Adore les gaufres. Rien de spécial.', de: 'Liebt Waffeln. Sonst nichts Besonderes.' },
  animal_mouse: { en: 'Mouse', nl: 'Muis', fr: 'Souris', de: 'Maus' },
  animal_mouse_about: { en: 'Easily scared, but fast, and never alone.', nl: 'Snel bang, maar rap, en nooit alleen.', fr: 'Peureuse, mais rapide et jamais seule.', de: 'Schnell verschreckt, aber flink und nie allein.' },
  animal_gull: { en: 'Gull', nl: 'Meeuw', fr: 'Mouette', de: 'Möwe' },
  animal_gull_about: { en: 'Flies straight to the stall. Turnips and syrup do not reach it.', nl: 'Vliegt recht naar het kraam. Rapen en stroop raken haar niet.', fr: 'Vole droit vers le stand. Les navets et le sirop ne l’atteignent pas.', de: 'Fliegt direkt zum Stand. Rüben und Sirup erreichen sie nicht.' },
  animal_goat: { en: 'Goat', nl: 'Geit', fr: 'Chèvre', de: 'Ziege' },
  animal_goat_about: { en: 'Slow and stubborn. Takes two waffles.', nl: 'Traag en koppig. Neemt twee wafels.', fr: 'Lente et têtue. Prend deux gaufres.', de: 'Langsam und stur. Nimmt zwei Waffeln.' },
  animal_hen: { en: 'Hen', nl: 'Kloek', fr: 'Poule', de: 'Glucke' },
  animal_hen_about: { en: 'When she runs off, her three chicks go on.', nl: 'Loopt zij weg, dan gaan haar drie kuikens verder.', fr: 'Quand elle s’enfuit, ses trois poussins continuent.', de: 'Läuft sie weg, gehen ihre drei Küken weiter.' },
  animal_boar: { en: 'Boar', nl: 'Everzwijn', fr: 'Sanglier', de: 'Wildschwein' },
  animal_boar_about: { en: 'Thick fur: small hits hardly help. Use the sling. Takes two waffles.', nl: 'Dikke vacht: kleine tikjes helpen amper. Neem de slinger. Neemt twee wafels.', fr: 'Fourrure épaisse : les petits coups ne servent à rien. Prenez la fronde. Prend deux gaufres.', de: 'Dickes Fell: Kleine Treffer helfen kaum. Nimm die Schleuder. Nimmt zwei Waffeln.' },
  animal_bear: { en: 'Bear', nl: 'Beer', fr: 'Ours', de: 'Bär' },
  animal_bear_about: { en: 'Comes every tenth wave. Very brave, and takes five waffles.', nl: 'Komt elke tiende golf. Heel dapper, en neemt vijf wafels.', fr: 'Vient toutes les dix vagues. Très courageux, il prend cinq gaufres.', de: 'Kommt jede zehnte Welle. Sehr mutig und nimmt fünf Waffeln.' },
  newAnimal: { en: 'New: {name}.', nl: 'Nieuw: {name}.', fr: 'Nouveau : {name}.', de: 'Neu: {name}.' },

  // Around the board
  wave: { en: 'Wave {n}', nl: 'Golf {n}', fr: 'Vague {n}', de: 'Welle {n}' },
  waveOf: { en: 'Wave {n}/{all}', nl: 'Golf {n}/{all}', fr: 'Vague {n}/{all}', de: 'Welle {n}/{all}' },
  callWaveButton: { en: 'Wave {n}', nl: 'Golf {n}', fr: 'Vague {n}', de: 'Welle {n}' },
  allWaves: { en: 'Last wave', nl: 'Laatste golf', fr: 'Dernière vague', de: 'Letzte Welle' },
  goOn: { en: 'Go on', nl: 'Verder', fr: 'Continuer', de: 'Weiter' },
  speed: { en: 'Speed: {n} times', nl: 'Snelheid: {n} keer', fr: 'Vitesse : {n} fois', de: 'Tempo: {n}-fach' },
  buildFirst: { en: 'Tap a free spot to build', nl: 'Tik op een vrije plek om te bouwen', fr: 'Touchez un endroit libre pour construire', de: 'Tippe auf einen freien Platz zum Bauen' },
  pausedBuild: { en: 'Paused. You can still build.', nl: 'Pauze. Bouwen kan nog.', fr: 'Pause. Vous pouvez construire.', de: 'Pause. Bauen kannst du trotzdem.' },
  noteStart: { en: 'Build, then call the first wave.', nl: 'Bouw, en roep dan de eerste golf.', fr: 'Construisez, puis appelez la première vague.', de: 'Baue, und ruf dann die erste Welle.' },
  notePick: { en: 'Pick a tower for this spot.', nl: 'Kies een toren voor deze plek.', fr: 'Choisissez une tour pour cet endroit.', de: 'Wähle einen Turm für diesen Platz.' },
  noteNoBuild: { en: 'You cannot build here.', nl: 'Hier kun je niet bouwen.', fr: 'Impossible de construire ici.', de: 'Hier kannst du nicht bauen.' },
  noteNoMoney: { en: 'Not enough coins.', nl: 'Niet genoeg munten.', fr: 'Pas assez de pièces.', de: 'Nicht genug Münzen.' },
  noteNoStock: { en: 'You do not have one of those now.', nl: 'Die heb je nu niet.', fr: 'Vous n’en avez pas pour l’instant.', de: 'So einen hast du gerade nicht.' },
  noteClosed: { en: 'That would close the way to the stall.', nl: 'Dan is de weg naar het kraam dicht.', fr: 'Cela bloquerait le chemin du stand.', de: 'Dann wäre der Weg zum Stand zu.' },
  noteBusy: { en: 'An animal is standing there.', nl: 'Daar staat een dier.', fr: 'Il y a un animal à cet endroit.', de: 'Dort steht ein Tier.' },
  noteCleared: { en: 'Wave over: {n} coins.', nl: 'Golf voorbij: {n} munten.', fr: 'Vague terminée : {n} pièces.', de: 'Welle vorbei: {n} Münzen.' },
  noteQuiet: { en: 'Wave over. Take your time.', nl: 'Golf voorbij. Neem je tijd.', fr: 'Vague terminée. Prenez votre temps.', de: 'Welle vorbei. Lass dir Zeit.' },
  noteGift: { en: 'You got a tower: {name}.', nl: 'Je kreeg een toren: {name}.', fr: 'Vous recevez une tour : {name}.', de: 'Du bekommst einen Turm: {name}.' },
  noteEarly: { en: 'Call it now for {n} extra.', nl: 'Roep nu, dat geeft {n} extra.', fr: 'Appelez maintenant : {n} de plus.', de: 'Jetzt rufen gibt {n} extra.' },
  upgrade: { en: 'Stronger', nl: 'Sterker', fr: 'Renforcer', de: 'Stärker' },
  highest: { en: 'Strongest', nl: 'Op zijn sterkst', fr: 'Au maximum', de: 'Voll ausgebaut' },
  sell: { en: 'Sell', nl: 'Verkoop', fr: 'Vendre', de: 'Verkaufen' },
  takeBack: { en: 'Take back', nl: 'Neem terug', fr: 'Reprendre', de: 'Zurück' },
  aim: { en: 'Aim at', nl: 'Mik op', fr: 'Viser', de: 'Ziel' },
  aim_first: { en: 'First', nl: 'Eerste', fr: 'Premier', de: 'Erster' },
  aim_strongest: { en: 'Bravest', nl: 'Dapperste', fr: 'Plus brave', de: 'Mutigster' },
  aim_nearest: { en: 'Nearest', nl: 'Dichtste', fr: 'Plus proche', de: 'Nächster' },
  towerNumbers: { en: '{name}, level {level}. Scares {power}, reaches {range} tiles.', nl: '{name}, niveau {level}. Schrik {power}, bereik {range} tegels.', fr: '{name}, niveau {level}. Peur {power}, portée {range} cases.', de: '{name}, Stufe {level}. Schreck {power}, Reichweite {range} Felder.' },
  syrupNumbers: { en: '{name}, level {level}. {power}% slower, reaches {range} tiles.', nl: '{name}, niveau {level}. {power}% trager, bereik {range} tegels.', fr: '{name}, niveau {level}. {power} % plus lent, portée {range} cases.', de: '{name}, Stufe {level}. {power} % langsamer, Reichweite {range} Felder.' },

  // How to play
  ruleGoal: {
    en: 'Hungry animals want your waffles. Your towers scare them, until they run home. When all twenty waffles are gone, the game is over. Nobody gets hurt.',
    nl: 'Hongerige dieren willen je wafels. Je torens laten ze schrikken, tot ze naar huis lopen. Zijn alle twintig wafels weg, dan is het spel voorbij. Niemand raakt gewond.',
    fr: 'Des animaux affamés veulent vos gaufres. Vos tours les effraient jusqu’à ce qu’ils rentrent chez eux. Quand les vingt gaufres sont parties, c’est fini. Personne n’est blessé.',
    de: 'Hungrige Tiere wollen deine Waffeln. Deine Türme erschrecken sie, bis sie nach Hause laufen. Sind alle zwanzig Waffeln weg, ist das Spiel vorbei. Niemand wird verletzt.'
  },
  ruleBuild: {
    en: 'Tap a free spot and pick a tower, or pick a tower first. Tap a tower to make it stronger, to choose its target or to remove it.',
    nl: 'Tik op een vrije plek en kies een toren, of kies eerst een toren. Tik op een toren om hem sterker te maken, zijn doel te kiezen of hem weg te halen.',
    fr: 'Touchez un endroit libre et choisissez une tour, ou l’inverse. Touchez une tour pour la renforcer, choisir sa cible ou l’enlever.',
    de: 'Tippe auf einen freien Platz und wähle einen Turm, oder umgekehrt. Tippe auf einen Turm, um ihn zu verstärken, sein Ziel zu wählen oder ihn zu entfernen.'
  },
  ruleWave: {
    en: 'A new wave only comes when you call it. The button shows what is coming. Calling early, while animals are still on their way, gives something extra. You can also build while the game is paused.',
    nl: 'Een nieuwe golf komt pas als je hem roept. De knop toont wat eraan komt. Roep je vroeg, terwijl er nog dieren onderweg zijn, dan krijg je iets extra. Bouwen kan ook tijdens een pauze.',
    fr: 'Une vague ne vient que si vous l’appelez. Le bouton montre ce qui arrive. L’appeler tôt, avec des animaux encore en route, donne un bonus. On peut aussi construire pendant la pause.',
    de: 'Eine neue Welle kommt erst, wenn du sie rufst. Der Knopf zeigt, was kommt. Rufst du früh, während noch Tiere unterwegs sind, gibt es etwas extra. Bauen geht auch in der Pause.'
  },
  ruleStars: {
    en: 'Hold a market for one star. With at least 10 waffles left you get two, with 18 or more three.',
    nl: 'Houd een markt vol voor één ster. Met minstens 10 wafels over krijg je er twee, met 18 of meer drie.',
    fr: 'Un marché tenu vaut une étoile. Avec au moins 10 gaufres restantes, deux ; avec 18 ou plus, trois.',
    de: 'Für einen gehaltenen Markt gibt es einen Stern, mit mindestens 10 Waffeln zwei und mit 18 oder mehr drei.'
  },
  ruleDaily: {
    en: 'Everyone gets the same market and the same animals today. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde markt en dezelfde dieren. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a le même marché et les mêmes animaux. Jouez autant que vous voulez.',
    de: 'Heute bekommen alle den gleichen Markt und die gleichen Tiere. Du kannst so oft spielen, wie du willst.'
  },
  ruleMarkets: {
    en: 'The game makes these markets itself. A computer player has already held every one of them, so it can always be done. The same number is the same market for everyone, so you can try the one of a friend.',
    nl: 'Het spel maakt deze markten zelf. Een computerspeler heeft ze allemaal al eens volgehouden, dus het kan altijd. Hetzelfde nummer is voor iedereen dezelfde markt, dus je kunt ook die van een vriend proberen.',
    fr: 'Le jeu crée ces marchés lui-même. Un joueur ordinateur les a déjà tous tenus : c’est donc toujours possible. Un même numéro donne le même marché à tous : essayez celui d’un ami.',
    de: 'Das Spiel baut diese Märkte selbst. Ein Computerspieler hat jeden schon einmal gehalten, es geht also immer. Die gleiche Nummer ist für alle der gleiche Markt, du kannst also auch den eines Freundes probieren.'
  },
  ruleOpen: {
    en: 'There is no road. The animals take the shortest way around your towers, so build a long detour. You cannot close the way.',
    nl: 'Er is geen weg. De dieren nemen de kortste weg rond je torens, dus bouw een lange omweg. Helemaal afsluiten kan niet.',
    fr: 'Il n’y a pas de route. Les animaux prennent le chemin le plus court autour de vos tours : faites-leur faire un détour. On ne peut pas tout fermer.',
    de: 'Es gibt keinen Weg. Die Tiere nehmen den kürzesten Weg um deine Türme, also baue einen langen Umweg. Ganz schließen geht nicht.'
  },
  ruleDouble: {
    en: 'The animals share themselves over both roads.',
    nl: 'De dieren verdelen zich over beide wegen.',
    fr: 'Les animaux se répartissent sur les deux routes.',
    de: 'Die Tiere verteilen sich auf beide Wege.'
  },
  ruleSurprise: {
    en: 'You have no coins. After every wave you get a tower by chance. Put the same tower on top to make it stronger.',
    nl: 'Je hebt geen munten. Na elke golf krijg je een toren door het toeval. Met nog zo een maak je een toren sterker.',
    fr: 'Vous n’avez pas de pièces. Après chaque vague, vous recevez une tour au hasard. Une tour identique renforce celle qui est en place.',
    de: 'Du hast keine Münzen. Nach jeder Welle bekommst du zufällig einen Turm. Mit dem gleichen Turm verstärkst du einen, der schon steht.'
  },
  rulePurse: {
    en: 'All your coins are there at the start. You earn nothing after that, so spend them well.',
    nl: 'Al je munten heb je meteen. Daarna verdien je niets meer, dus geef ze goed uit.',
    fr: 'Toutes vos pièces sont là dès le début. Ensuite, vous ne gagnez plus rien : dépensez-les bien.',
    de: 'Alle Münzen hast du am Anfang. Danach verdienst du nichts mehr, also gib sie gut aus.'
  },
  ruleKeys: {
    en: 'With a keyboard: arrows choose a spot, 1 to 5 a tower. U makes it stronger, S removes it, A changes its target, N calls the wave, F changes the speed, P pauses.',
    nl: 'Met een toetsenbord: pijltjes kiezen een plek, 1 tot 5 een toren. U maakt hem sterker, S haalt hem weg, A wisselt het doel, N roept de golf, F wisselt de snelheid, P is pauze.',
    fr: 'Au clavier : les flèches choisissent un endroit, 1 à 5 une tour. U la renforce, S l’enlève, A change la cible, N appelle la vague, F change la vitesse, P met en pause.',
    de: 'Mit Tastatur: Pfeile wählen einen Platz, 1 bis 5 einen Turm. U verstärkt ihn, S entfernt ihn, A wechselt das Ziel, N ruft die Welle, F ändert das Tempo, P macht Pause.'
  },
  theTowers: { en: 'The towers', nl: 'De torens', fr: 'Les tours', de: 'Die Türme' },
  theAnimals: { en: 'The animals', nl: 'De dieren', fr: 'Les animaux', de: 'Die Tiere' },

  // The pop-up at the end
  over_won: { en: 'The waffles are safe', nl: 'De wafels zijn veilig', fr: 'Les gaufres sont sauvées', de: 'Die Waffeln sind sicher' },
  over_lost: { en: 'All waffles are gone', nl: 'Alle wafels zijn weg', fr: 'Plus une seule gaufre', de: 'Alle Waffeln sind weg' },
  wavesHeld: { en: 'Held {n} of {all} waves', nl: '{n} van de {all} golven doorstaan', fr: '{n} vagues sur {all} repoussées', de: '{n} von {all} Wellen geschafft' },
  keptWaffles: { en: ['{n} waffle left.', '{n} waffles left.'], nl: ['Nog {n} wafel over.', 'Nog {n} wafels over.'], fr: ['Il reste {n} gaufre.', 'Il reste {n} gaufres.'], de: ['Noch {n} Waffel übrig.', 'Noch {n} Waffeln übrig.'] },
  tryAgain: { en: 'Try other towers or other spots.', nl: 'Probeer andere torens of andere plekken.', fr: 'Essayez d’autres tours ou d’autres endroits.', de: 'Versuch andere Türme oder andere Plätze.' },

  // The statistics page
  statScared: { en: 'Animals', nl: 'Dieren', fr: 'Animaux', de: 'Tiere' },
  statStars: { en: 'Stars', nl: 'Sterren', fr: 'Étoiles', de: 'Sterne' },
  statWave: { en: 'Furthest wave', nl: 'Verste golf', fr: 'Vague atteinte', de: 'Weiteste Welle' }
};
