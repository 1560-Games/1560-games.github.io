/*
  Drums at Dawn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.
  Texts about what somebody did have no verb that must agree, because the name can be "You".

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Drums at Dawn', nl: 'Trommels bij dageraad', fr: 'Tambours à l’aube', de: 'Trommeln im Morgengrauen' },

  // Ways to play
  classicAbout: { en: 'Take towns, and train soldiers with their gold', nl: 'Verover steden en leid soldaten op met hun goud', fr: 'Prenez des villes et formez des soldats avec leur or', de: 'Nimm Städte ein und bilde mit ihrem Gold Soldaten aus' },
  short: { en: 'Short', nl: 'Kort', fr: 'Court', de: 'Kurz' },
  shortAbout: { en: 'The most towns after ten rounds', nl: 'De meeste steden na tien rondes', fr: 'Le plus de villes après dix tours', de: 'Die meisten Städte nach zehn Runden' },
  battle: { en: 'Field battle', nl: 'Veldslag', fr: 'Bataille rangée', de: 'Feldschlacht' },
  battleAbout: { en: 'No towns, only the soldiers you have', nl: 'Geen steden, alleen de soldaten die je hebt', fr: 'Pas de villes, seulement vos soldats', de: 'Keine Städte, nur die Soldaten, die du hast' },
  castle: { en: 'The castle', nl: 'Het kasteel', fr: 'Le château', de: 'Die Burg' },
  castleAbout: { en: 'Hold the castle in the middle for five dawns', nl: 'Hou het kasteel in het midden vijf keer tot de dageraad', fr: 'Tenez le château au centre pendant cinq aubes', de: 'Halte die Burg in der Mitte fünfmal bis zum Morgen' },
  winter: { en: 'Winter', nl: 'Winter', fr: 'Hiver', de: 'Winter' },
  winterAbout: { en: 'The water is frozen: you can walk over it', nl: 'Het water is bevroren: je kunt erover lopen', fr: 'L’eau est gelée : on peut marcher dessus', de: 'Das Wasser ist gefroren: Man kann darüberlaufen' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two', nl: 'Twee tegen twee', fr: 'Deux contre deux', de: 'Zwei gegen zwei' },
  large: { en: 'Large map', nl: 'Grote kaart', fr: 'Grande carte', de: 'Große Karte' },
  largeAbout: { en: 'More land, more towns, more time', nl: 'Meer land, meer steden, meer tijd', fr: 'Plus de terres, de villes et de temps', de: 'Mehr Land, mehr Städte, mehr Zeit' },

  // Levels
  easyInfo: { en: 'Sleeps late and walks into every trap', nl: 'Slaapt lang uit en loopt in elke val', fr: 'Fait la grasse matinée et tombe dans tous les pièges', de: 'Schläft lange und läuft in jede Falle' },
  mediumInfo: { en: 'Takes towns quickly, but sometimes overlooks danger', nl: 'Neemt snel steden in, maar ziet soms gevaar over het hoofd', fr: 'Prend vite des villes, mais oublie parfois le danger', de: 'Nimmt schnell Städte ein, übersieht aber manchmal Gefahren' },
  hardInfo: { en: 'Works out every hit, and guards its capital', nl: 'Rekent elke aanval uit en bewaakt zijn hoofdstad', fr: 'Calcule chaque coup et garde sa capitale', de: 'Berechnet jeden Angriff und bewacht seine Hauptstadt' },
  expertInfo: { en: 'Also thinks about what you will do next', nl: 'Denkt ook na over wat jij daarna doet', fr: 'Pense aussi à ce que vous ferez ensuite', de: 'Überlegt auch, was du danach tust' },
  fairPlay: { en: 'The computer gets no extra gold and sees nothing that you cannot see.', nl: 'De computer krijgt geen extra goud en ziet niets dat jij niet ziet.', fr: 'L’ordinateur ne reçoit pas d’or en plus et ne voit rien que vous ne voyez pas.', de: 'Der Computer bekommt kein Extragold und sieht nichts, was du nicht siehst.' },

  // The soldiers
  soldiers: { en: 'Soldiers', nl: 'Soldaten', fr: 'Soldats', de: 'Soldaten' },
  pike: { en: 'Pikemen', nl: 'Piekeniers', fr: 'Piquiers', de: 'Pikeniere' },
  archer: { en: 'Archers', nl: 'Boogschutters', fr: 'Archers', de: 'Bogenschützen' },
  horse: { en: 'Horsemen', nl: 'Ruiters', fr: 'Cavaliers', de: 'Reiter' },
  cannon: { en: 'Cannon', nl: 'Kanon', fr: 'Canon', de: 'Kanone' },
  drummer: { en: 'Drummers', nl: 'Trommelaars', fr: 'Tambours', de: 'Trommler' },
  market: { en: 'Market', nl: 'Markt', fr: 'Marché', de: 'Markt' },
  pikeAbout: { en: 'Lose one health less with every hit, and hit horsemen half as hard again.', nl: 'Verliezen bij elke aanval één leven minder, en slaan ruiters anderhalf keer zo hard.', fr: 'Perdent un point de vie de moins à chaque coup, et frappent les cavaliers une fois et demie plus fort.', de: 'Verlieren bei jedem Angriff einen Lebenspunkt weniger und treffen Reiter anderthalbmal so hart.' },
  archerAbout: { en: 'Shoot over one square. Pikemen and horsemen cannot strike back from there.', nl: 'Schieten over één vak heen. Piekeniers en ruiters kunnen dan niet terugslaan.', fr: 'Tirent par-dessus une case. Piquiers et cavaliers ne peuvent alors pas riposter.', de: 'Schießen über ein Feld hinweg. Pikeniere und Reiter können dann nicht zurückschlagen.' },
  horseAbout: { en: 'Fast and strong, but watch out for pikemen.', nl: 'Snel en sterk, maar pas op voor piekeniers.', fr: 'Rapides et forts, mais gare aux piquiers.', de: 'Schnell und stark, aber Vorsicht vor Pikenieren.' },
  cannonAbout: { en: 'Hits hard from afar. Either walks or shoots in a turn, and never hits a neighbour.', nl: 'Raakt hard van ver. Rijdt of schiet in een beurt, en raakt nooit een buur.', fr: 'Frappe fort de loin. Avance ou tire pendant un tour, et ne touche jamais un voisin.', de: 'Trifft hart aus der Ferne. Fährt oder schießt in einem Zug und trifft nie einen Nachbarn.' },
  drummerAbout: { en: 'Do not hit. Soldiers next to them hit 2 harder.', nl: 'Slaan zelf niet. Soldaten naast hen slaan 2 harder.', fr: 'Ne frappent pas. Les soldats à côté d’eux frappent 2 plus fort.', de: 'Greifen nicht an. Soldaten neben ihnen treffen um 2 härter.' },
  marketAbout: { en: 'Brings 2 more gold at every dawn.', nl: 'Brengt bij elke dageraad 2 goud meer op.', fr: 'Rapporte 2 pièces d’or de plus à chaque aube.', de: 'Bringt bei jedem Morgengrauen 2 Gold mehr.' },
  price: { en: '{n} gold', nl: '{n} goud', fr: '{n} or', de: '{n} Gold' },
  steps: { en: ['{n} step', '{n} steps'], nl: ['{n} stap', '{n} stappen'], fr: ['{n} pas', '{n} pas'], de: ['{n} Schritt', '{n} Schritte'] },
  power: { en: 'strength {n}', nl: 'kracht {n}', fr: 'force {n}', de: 'Stärke {n}' },
  distance: { en: 'hits from {one} to {two} squares away', nl: 'raakt van {one} tot {two} vakken ver', fr: 'touche de {one} à {two} cases', de: 'trifft {one} bis {two} Felder weit' },

  // The land
  grass: { en: 'grass', nl: 'gras', fr: 'herbe', de: 'Gras' },
  wood: { en: 'wood', nl: 'bos', fr: 'bois', de: 'Wald' },
  hill: { en: 'hill', nl: 'heuvel', fr: 'colline', de: 'Hügel' },
  water: { en: 'water', nl: 'water', fr: 'eau', de: 'Wasser' },
  ice: { en: 'ice', nl: 'ijs', fr: 'glace', de: 'Eis' },
  town: { en: 'town', nl: 'stad', fr: 'ville', de: 'Stadt' },
  capital: { en: 'capital', nl: 'hoofdstad', fr: 'capitale', de: 'Hauptstadt' },
  castleHere: { en: 'castle', nl: 'kasteel', fr: 'château', de: 'Burg' },
  grassAbout: { en: 'Grass: easy to walk on, but no cover.', nl: 'Gras: je loopt er vlot over, maar zonder dekking.', fr: 'Herbe : on y marche facilement, mais sans abri.', de: 'Gras: Hier läuft es sich leicht, aber ohne Deckung.' },
  woodAbout: { en: 'Wood: stops you, but you lose one health less there.', nl: 'Bos: het houdt je tegen, maar je verliest er één leven minder.', fr: 'Bois : on s’y arrête, mais on y perd un point de vie de moins.', de: 'Wald: Er hält dich auf, aber du verlierst dort einen Lebenspunkt weniger.' },
  hillAbout: { en: 'Hill: stops you, but you lose one health less there.', nl: 'Heuvel: hij houdt je tegen, maar je verliest er één leven minder.', fr: 'Colline : on s’y arrête, mais on y perd un point de vie de moins.', de: 'Hügel: Er hält dich auf, aber du verlierst dort einen Lebenspunkt weniger.' },
  waterAbout: { en: 'Water: nobody can cross, but arrows and cannonballs can.', nl: 'Water: niemand kan erover, pijlen en kanonskogels wel.', fr: 'Eau : personne ne passe, sauf les flèches et les boulets.', de: 'Wasser: Niemand kommt hinüber, nur Pfeile und Kanonenkugeln.' },
  iceAbout: { en: 'Ice: you can cross, but you lose one health more there.', nl: 'IJs: je kunt erover, maar je verliest er één leven meer.', fr: 'Glace : on peut passer, mais on y perd un point de vie de plus.', de: 'Eis: Du kommst hinüber, verlierst dort aber einen Lebenspunkt mehr.' },
  townAbout: { en: 'Town: stand here until your next dawn and it is yours.', nl: 'Stad: blijf hier tot je volgende dageraad en ze is van jou.', fr: 'Ville : restez-y jusqu’à votre prochaine aube et elle est à vous.', de: 'Stadt: Bleib hier bis zu deinem nächsten Morgengrauen, dann gehört sie dir.' },
  capitalAbout: { en: 'Capital: whoever loses it is out of the game.', nl: 'Hoofdstad: wie ze verliest, ligt uit het spel.', fr: 'Capitale : qui la perd est éliminé.', de: 'Hauptstadt: Wer sie verliert, ist raus.' },
  castleHereAbout: { en: 'Castle: every dawn here counts.', nl: 'Kasteel: elke dageraad hier telt.', fr: 'Château : chaque aube passée ici compte.', de: 'Burg: Jedes Morgengrauen hier zählt.' },

  // During the game
  yourTurn: { en: 'Tap your soldiers, or a town to train new ones', nl: 'Tik op je soldaten, of op een stad om er nieuwe op te leiden', fr: 'Touchez vos soldats, ou une ville pour en former', de: 'Tippe auf deine Soldaten, oder auf eine Stadt, um neue auszubilden' },
  allDone: { en: 'Everybody is done. Tap a town to buy, or end your turn', nl: 'Iedereen is klaar. Tik op een stad om te kopen, of stop je beurt', fr: 'Tout le monde a fini. Touchez une ville pour acheter, ou terminez votre tour', de: 'Alle sind fertig. Tippe zum Kaufen auf eine Stadt, oder beende deinen Zug' },
  allDoneBattle: { en: 'Everybody is done. End your turn', nl: 'Iedereen is klaar. Stop je beurt', fr: 'Tout le monde a fini. Terminez votre tour', de: 'Alle sind fertig. Beende deinen Zug' },
  walkWhere: { en: '{what}: tap where they go', nl: '{what}: tik waar ze heen gaan', fr: '{what} : touchez leur destination', de: '{what}: Tippe auf das Ziel' },
  walkOrHit: { en: '{what}: tap where they go, or whom they attack', nl: '{what}: tik waar ze heen gaan, of wie ze aanvallen', fr: '{what} : touchez une destination ou un ennemi', de: '{what}: Tippe auf das Ziel oder auf einen Gegner' },
  willHit: { en: '{what}: lose {n}, {left} left.', nl: '{what}: verliest {n}, nog {left} over.', fr: '{what} : perte de {n}, reste {left}.', de: '{what}: Verlust {n}, noch {left}.' },
  willBeat: { en: '{what}: beaten!', nl: '{what}: verslagen!', fr: '{what} : vaincus !', de: '{what}: besiegt!' },
  willCost: { en: 'You lose {n}.', nl: 'Jij verliest {n}.', fr: 'Vous perdez {n}.', de: 'Du verlierst {n}.' },
  willBeSafe: { en: 'You lose nothing.', nl: 'Jij verliest niets.', fr: 'Vous ne perdez rien.', de: 'Du verlierst nichts.' },
  willDie: { en: 'Your own soldiers do not survive.', nl: 'Je eigen soldaten overleven het niet.', fr: 'Vos propres soldats n’y survivent pas.', de: 'Deine eigenen Soldaten überleben das nicht.' },
  attack: { en: 'Attack', nl: 'Val aan', fr: 'Attaquer', de: 'Angreifen' },
  back: { en: 'Back', nl: 'Terug', fr: 'Retour', de: 'Zurück' },
  nextSoldiers: { en: 'Next', nl: 'Volgende', fr: 'Suivants', de: 'Nächste' },
  endTurn: { en: 'End turn', nl: 'Beurt klaar', fr: 'Fin du tour', de: 'Zug beenden' },
  buyHere: { en: 'Gold: {n}, and {more} more at dawn. Groups of soldiers: {have} of {most}', nl: 'Goud: {n}, en bij dageraad {more} erbij. Groepen soldaten: {have} van {most}', fr: 'Or : {n}, et {more} de plus à l’aube. Groupes de soldats : {have} sur {most}', de: 'Gold: {n}, im Morgengrauen {more} mehr. Soldatengruppen: {have} von {most}' },
  tooExpensive: { en: 'You need {n} gold.', nl: 'Daar heb je {n} goud voor nodig.', fr: 'Il vous faut {n} pièces d’or.', de: 'Dafür brauchst du {n} Gold.' },
  townFull: { en: 'There are soldiers in this town already.', nl: 'Er staan al soldaten in deze stad.', fr: 'Il y a déjà des soldats dans cette ville.', de: 'In dieser Stadt stehen schon Soldaten.' },
  tooMany: { en: 'You already have {n} groups. More towns feed more soldiers.', nl: 'Je hebt al {n} groepen. Meer steden voeden meer soldaten.', fr: 'Vous avez déjà {n} groupes. Plus de villes nourrissent plus de soldats.', de: 'Du hast schon {n} Gruppen. Mehr Städte ernähren mehr Soldaten.' },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  nobody: { en: 'nobody', nl: 'niemand', fr: 'personne', de: 'niemand' },
  unitLabel: { en: '{what} ({name}), health {n}', nl: '{what} ({name}), leven {n}', fr: '{what} ({name}), vie {n}', de: '{what} ({name}), Leben {n}' },
  squareLabel: { en: 'row {row}, column {column}', nl: 'rij {row}, kolom {column}', fr: 'ligne {row}, colonne {column}', de: 'Zeile {row}, Spalte {column}' },
  townsLabel: { en: 'Towns: {n}', nl: 'Steden: {n}', fr: 'Villes : {n}', de: 'Städte: {n}' },
  soldiersLabel: { en: 'Soldiers: {n}', nl: 'Soldaten: {n}', fr: 'Soldats : {n}', de: 'Soldaten: {n}' },
  castleLabel: { en: 'Dawns in the castle: {n}', nl: 'Dageraden in het kasteel: {n}', fr: 'Aubes au château : {n}', de: 'Morgen in der Burg: {n}' },
  goldLabel: { en: 'gold: {n}', nl: 'goud: {n}', fr: 'or : {n}', de: 'Gold: {n}' },

  // What just happened
  didTrain: { en: '{name}: new, {what}', nl: '{name}: nieuw, {what}', fr: '{name} : nouveau, {what}', de: '{name}: neu, {what}' },
  didBeat: { en: '{name}: {what} beaten!', nl: '{name}: {what} verslagen!', fr: '{name} : victoire contre {what} !', de: '{name}: {what} besiegt!' },
  didTakeTowns: { en: ['{name}: {n} town taken!', '{name}: {n} towns taken!'], nl: ['{name}: {n} stad veroverd!', '{name}: {n} steden veroverd!'], fr: ['{name} : {n} ville prise !', '{name} : {n} villes prises !'], de: ['{name}: {n} Stadt erobert!', '{name}: {n} Städte erobert!'] },
  didTakeCapital: { en: '{name}: capital taken! Out of the game: {loser}', nl: '{name}: hoofdstad veroverd! Uit het spel: {loser}', fr: '{name} : capitale prise ! Hors jeu : {loser}', de: '{name}: Hauptstadt erobert! Aus dem Spiel: {loser}' },
  didHoldCastle: { en: ['{name}: {n} dawn in the castle', '{name}: {n} dawns in the castle'], nl: ['{name}: {n} dageraad in het kasteel', '{name}: {n} dageraden in het kasteel'], fr: ['{name} : {n} aube au château', '{name} : {n} aubes au château'], de: ['{name}: {n} Morgen in der Burg', '{name}: {n} Morgen in der Burg'] },
  didDawn: { en: '{name}: drums at dawn, +{n} gold', nl: '{name}: trommels bij dageraad, +{n} goud', fr: '{name} : tambours à l’aube, +{n} or', de: '{name}: Trommeln im Morgengrauen, +{n} Gold' },
  isOut: { en: 'Out of the game: {name}', nl: 'Uit het spel: {name}', fr: 'Hors jeu : {name}', de: 'Aus dem Spiel: {name}' },

  // Hints
  tryGo: { en: '{what}: go to the green spot', nl: '{what}: ga naar de groene stip', fr: '{what} : allez au point vert', de: '{what}: Geh zum grünen Punkt' },
  tryHit: { en: '{what}: attack them, {other}', nl: '{what}: val aan, {other}', fr: '{what} : attaque contre {other}', de: '{what}: Angriff auf {other}' },
  tryBuy: { en: 'Buy here: {what}', nl: 'Koop hier: {what}', fr: 'Achetez ici : {what}', de: 'Kauf hier: {what}' },
  tryEnd: { en: 'Nothing better to do: end your turn', nl: 'Er is niets beters te doen: stop je beurt', fr: 'Rien de mieux à faire : terminez votre tour', de: 'Es gibt nichts Besseres zu tun: Beende deinen Zug' },

  // The end
  endAlone: { en: 'Nobody else is left.', nl: 'Er is niemand anders meer over.', fr: 'Il ne reste personne d’autre.', de: 'Es ist niemand sonst übrig.' },
  endShare: { en: '{n} of the {all} towns are under one flag.', nl: '{n} van de {all} steden staan onder één vlag.', fr: '{n} des {all} villes sont sous un même drapeau.', de: '{n} der {all} Städte stehen unter einer Flagge.' },
  endCastle: { en: 'The castle was held for {n} dawns.', nl: 'Het kasteel hield {n} keer stand tot de dageraad.', fr: 'Le château a été tenu pendant {n} aubes.', de: 'Die Burg wurde {n} Mal bis zum Morgen gehalten.' },
  endTime: { en: 'After {rounds} rounds the most towns count.', nl: 'Na {rounds} rondes tellen de meeste steden.', fr: 'Après {rounds} tours, le plus de villes gagne.', de: 'Nach {rounds} Runden zählen die meisten Städte.' },
  endTimeCastle: { en: 'After {rounds} rounds the most dawns in the castle count.', nl: 'Na {rounds} rondes telt wie het vaakst het kasteel had bij dageraad.', fr: 'Après {rounds} tours, le plus d’aubes au château gagne.', de: 'Nach {rounds} Runden zählt, wer am häufigsten morgens in der Burg war.' },
  endTimeBattle: { en: 'After {rounds} rounds the most soldiers count.', nl: 'Na {rounds} rondes tellen de meeste soldaten.', fr: 'Après {rounds} tours, le plus de soldats gagne.', de: 'Nach {rounds} Runden zählen die meisten Soldaten.' },
  towns: { en: 'Towns', nl: 'Steden', fr: 'Villes', de: 'Städte' },
  beaten: { en: 'Beaten soldiers', nl: 'Verslagen soldaten', fr: 'Soldats vaincus', de: 'Besiegte Soldaten' },
  dawnsInCastle: { en: 'Castle', nl: 'Kasteel', fr: 'Château', de: 'Burg' },
  statFastest: { en: 'Fastest win', nl: 'Snelste winst', fr: 'Victoire la plus rapide', de: 'Schnellster Sieg' },
  statRounds: { en: ['{n} round', '{n} rounds'], nl: ['{n} ronde', '{n} rondes'], fr: ['{n} tour', '{n} tours'], de: ['{n} Runde', '{n} Runden'] },

  // How to play
  ruleGoal: { en: 'The first with {n} of the {all} towns wins, or the last one left.', nl: 'Wie eerst {n} van de {all} steden heeft, wint, of wie als laatste overblijft.', fr: 'Le premier à avoir {n} des {all} villes gagne, ou le dernier en jeu.', de: 'Wer zuerst {n} der {all} Städte hat, gewinnt, oder wer als Letzter übrig bleibt.' },
  ruleShort: { en: 'After {rounds} rounds, whoever has the most towns wins. With {n} towns you win at once.', nl: 'Na {rounds} rondes wint wie de meeste steden heeft. Met {n} steden win je meteen.', fr: 'Après {rounds} tours, le plus de villes gagne. Avec {n} villes, vous gagnez tout de suite.', de: 'Nach {rounds} Runden gewinnt, wer die meisten Städte hat. Mit {n} Städten gewinnst du sofort.' },
  ruleBattle: { en: 'Everybody has the same soldiers, and there are no new ones. The last one with soldiers wins, or whoever has the most after {rounds} rounds.', nl: 'Iedereen heeft dezelfde soldaten, en er komen er geen bij. Wie als laatste soldaten heeft, wint, of wie er na {rounds} rondes het meeste heeft.', fr: 'Chacun a les mêmes soldats, et il n’en vient pas d’autres. Le dernier à avoir des soldats gagne, ou celui qui en a le plus après {rounds} tours.', de: 'Alle haben die gleichen Soldaten, und es kommen keine neuen. Wer als Letzter Soldaten hat, gewinnt, oder wer nach {rounds} Runden die meisten hat.' },
  ruleCastle: { en: 'In the middle stands a castle. Every time your turn starts with your soldiers in it, you get a point. The first with {n} points wins, or the last one left.', nl: 'In het midden staat een kasteel. Telkens als je beurt begint met jouw soldaten erin, krijg je een punt. Wie eerst {n} punten heeft, wint, of wie als laatste overblijft.', fr: 'Au centre se trouve un château. Chaque fois que votre tour commence avec vos soldats dedans, vous marquez un point. Le premier à {n} points gagne, ou le dernier en jeu.', de: 'In der Mitte steht eine Burg. Jedes Mal, wenn dein Zug mit deinen Soldaten darin beginnt, bekommst du einen Punkt. Wer zuerst {n} Punkte hat, gewinnt, oder wer als Letzter übrig bleibt.' },
  rulePartners: { en: 'Partners: you play together with the player opposite you. You do not attack each other, you may walk past each other, drummers help both, and your towns count together.', nl: 'Partners: je speelt samen met de speler tegenover jou. Jullie vallen elkaar niet aan, mogen langs elkaar lopen, trommelaars helpen allebei, en jullie steden tellen samen.', fr: 'Partenaires : vous jouez avec le joueur en face. Vous ne vous attaquez pas, vous pouvez vous croiser, les tambours aident les deux, et vos villes comptent ensemble.', de: 'Partner: Du spielst mit dem Spieler gegenüber zusammen. Ihr greift euch nicht an, dürft aneinander vorbei, Trommler helfen beiden, und eure Städte zählen gemeinsam.' },
  ruleIce: { en: 'Winter: the water is ice. You can walk over it, but whoever stands there loses one health more with every hit.', nl: 'Winter: het water is ijs. Je kunt erover lopen, maar wie daar staat, verliest bij elke aanval één leven meer.', fr: 'Hiver : l’eau est gelée. On peut y marcher, mais qui s’y trouve perd un point de vie de plus à chaque coup.', de: 'Winter: Das Wasser ist Eis. Du kannst darüberlaufen, aber wer dort steht, verliert bei jedem Angriff einen Lebenspunkt mehr.' },
  ruleTurn: { en: 'In your turn every group of soldiers may walk once and then attack once. After an attack they are done.', nl: 'In je beurt mag elke groep soldaten één keer lopen en dan één keer aanvallen. Na een aanval zijn ze klaar.', fr: 'Pendant votre tour, chaque groupe de soldats peut marcher une fois, puis attaquer une fois. Après une attaque, il a fini.', de: 'In deinem Zug darf jede Gruppe Soldaten einmal laufen und dann einmal angreifen. Nach einem Angriff ist sie fertig.' },
  ruleWalk: { en: 'You can walk in all directions, also at an angle. Woods, hills and squares next to an enemy stop you. Your own soldiers do not.', nl: 'Je kunt in alle richtingen lopen, ook schuin. Bossen, heuvels en vakken naast een vijand houden je tegen. Je eigen soldaten niet.', fr: 'On marche dans toutes les directions, aussi en diagonale. Les bois, les collines et les cases voisines d’un ennemi arrêtent. Vos propres soldats non.', de: 'Du kannst in alle Richtungen laufen, auch schräg. Wälder, Hügel und Felder neben einem Gegner halten dich auf. Deine eigenen Soldaten nicht.' },
  ruleHit: { en: 'Everybody has 10 health. An attack takes away as much as the strength of the attacker, and wounded soldiers are weaker. Whoever survives strikes back at half strength, if the attacker is within reach. Tap an enemy to see first what will happen.', nl: 'Iedereen heeft 10 leven. Een aanval kost zoveel als de kracht van de aanvaller, en gewonde soldaten zijn zwakker. Wie overleeft, slaat terug met halve kracht, als de aanvaller dichtbij genoeg is. Tik op een vijand om eerst te zien wat er gebeurt.', fr: 'Chacun a 10 points de vie. Une attaque en enlève autant que la force de l’attaquant, et les blessés sont plus faibles. Qui survit riposte à demi-force, si l’attaquant est à portée. Touchez un ennemi pour voir d’abord ce qui va se passer.', de: 'Alle haben 10 Lebenspunkte. Ein Angriff kostet so viel wie die Stärke des Angreifers, und Verwundete sind schwächer. Wer überlebt, schlägt mit halber Stärke zurück, wenn der Angreifer in Reichweite ist. Tippe auf einen Gegner, um vorher zu sehen, was passiert.' },
  ruleCover: { en: 'In a wood, on a hill, in a town and in a castle you lose one health less.', nl: 'In een bos, op een heuvel, in een stad en in een kasteel verlies je één leven minder.', fr: 'Dans un bois, sur une colline, dans une ville et dans un château, on perd un point de vie de moins.', de: 'In einem Wald, auf einem Hügel, in einer Stadt und in einer Burg verlierst du einen Lebenspunkt weniger.' },
  ruleKinds: { en: 'Tap the crossed pikes at the top to read what every kind of soldier can do.', nl: 'Tik bovenaan op de gekruiste pieken om te lezen wat elke soort soldaten kan.', fr: 'Touchez les piques croisées en haut pour lire ce que sait faire chaque sorte de soldats.', de: 'Tippe oben auf die gekreuzten Piken, um zu lesen, was jede Art von Soldaten kann.' },
  ruleDawn: { en: 'Your turn starts with the drums at dawn. A town with your soldiers in it then becomes yours. So the others have one turn to chase you away.', nl: 'Je beurt begint met de trommels bij dageraad. Een stad waar jouw soldaten staan, wordt dan van jou. De anderen hebben dus één beurt om je weg te jagen.', fr: 'Votre tour commence par les tambours à l’aube. Une ville où se trouvent vos soldats devient alors la vôtre. Les autres ont donc un tour pour vous chasser.', de: 'Dein Zug beginnt mit den Trommeln im Morgengrauen. Eine Stadt, in der deine Soldaten stehen, gehört dann dir. Die anderen haben also einen Zug, um dich zu vertreiben.' },
  ruleCapital: { en: 'The town with the big walls is your capital. Whoever loses it is out, and the other towns are then free.', nl: 'De stad met de grote muren is je hoofdstad. Wie ze verliest, ligt eruit, en de andere steden zijn dan vrij.', fr: 'La ville aux grands murs est votre capitale. Qui la perd est éliminé, et ses autres villes sont alors libres.', de: 'Die Stadt mit den großen Mauern ist deine Hauptstadt. Wer sie verliert, ist raus, und die anderen Städte sind dann frei.' },
  ruleGold: { en: 'At dawn your capital brings 3 gold, every other town 2, and a market 2 more.', nl: 'Bij dageraad brengt je hoofdstad 3 goud op, elke andere stad 2, en een markt nog 2 extra.', fr: 'À l’aube, votre capitale rapporte 3 pièces d’or, chaque autre ville 2, et un marché 2 de plus.', de: 'Im Morgengrauen bringt deine Hauptstadt 3 Gold, jede andere Stadt 2 und ein Markt 2 dazu.' },
  ruleBuy: { en: 'Tap a town of yours to train soldiers there or to build a market. New soldiers can walk from your next turn. For every town you can have two groups, and one extra.', nl: 'Tik op een stad van jou om er soldaten op te leiden of een markt te bouwen. Nieuwe soldaten kunnen vanaf je volgende beurt lopen. Per stad kun je twee groepen hebben, en één extra.', fr: 'Touchez une de vos villes pour y former des soldats ou bâtir un marché. Les nouveaux soldats marchent dès votre prochain tour. Vous pouvez avoir deux groupes par ville, plus un.', de: 'Tippe auf eine deiner Städte, um dort Soldaten auszubilden oder einen Markt zu bauen. Neue Soldaten können ab deinem nächsten Zug laufen. Pro Stadt kannst du zwei Gruppen haben, und eine dazu.' },
  ruleRest: { en: 'Soldiers who do nothing in a turn get 2 health back, or 4 in a town of their own.', nl: 'Soldaten die een beurt niets doen, krijgen 2 leven terug, of 4 in een eigen stad.', fr: 'Les soldats qui ne font rien pendant un tour regagnent 2 points de vie, ou 4 dans une de leurs villes.', de: 'Soldaten, die einen Zug lang nichts tun, bekommen 2 Lebenspunkte zurück, in einer eigenen Stadt 4.' },
  ruleTime: { en: 'After {n} rounds the most towns win.', nl: 'Na {n} rondes winnen de meeste steden.', fr: 'Après {n} tours, le plus de villes gagne.', de: 'Nach {n} Runden gewinnen die meisten Städte.' },
  ruleTimeCastle: { en: 'After {n} rounds the most points win.', nl: 'Na {n} rondes winnen de meeste punten.', fr: 'Après {n} tours, le plus de points gagne.', de: 'Nach {n} Runden gewinnen die meisten Punkte.' },
  ruleTip: { en: 'Tip: attack one group with several of yours, archers and cannons first. And never leave your capital alone when enemies are near.', nl: 'Tip: val één groep aan met verschillende van jou, eerst met boogschutters en kanonnen. En laat je hoofdstad nooit alleen als er vijanden in de buurt zijn.', fr: 'Astuce : attaquez un groupe avec plusieurs des vôtres, d’abord avec les archers et les canons. Et ne laissez jamais votre capitale seule quand des ennemis approchent.', de: 'Tipp: Greif eine Gruppe mit mehreren von deinen an, zuerst mit Bogenschützen und Kanonen. Und lass deine Hauptstadt nie allein, wenn Gegner in der Nähe sind.' }
};
