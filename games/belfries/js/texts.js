/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} and the other names between braces are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Belfries and Bastions', nl: 'Belfort en bolwerk', fr: 'Beffrois et bastions', de: 'Belfriede und Bastionen' },
  board: { en: 'Map with towers', nl: 'Kaart met torens', fr: 'Carte avec des tours', de: 'Karte mit Türmen' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same map for everyone', nl: 'Voor iedereen dezelfde kaart', fr: 'La même carte pour tous', de: 'Für alle die gleiche Karte' },
  journey: { en: 'Campaign', nl: 'Veldtocht', fr: 'Campagne', de: 'Feldzug' },
  aboutJourney: { en: 'Sixty battles, from easy to hard', nl: 'Zestig slagen, van makkelijk naar moeilijk', fr: 'Soixante batailles, de la plus facile à la plus difficile', de: 'Sechzig Schlachten, von leicht bis schwer' },
  aboutClassic: { en: 'A new map every time', nl: 'Elke keer een nieuwe kaart', fr: 'Une nouvelle carte à chaque fois', de: 'Jedes Mal eine neue Karte' },
  together: { en: 'Together', nl: 'Met twee', fr: 'À deux', de: 'Zu zweit' },
  aboutTogether: { en: 'Against each other on one phone', nl: 'Tegen elkaar op één telefoon', fr: 'L’un contre l’autre sur un téléphone', de: 'Gegeneinander auf einem Handy' },
  rivals: { en: 'Three rivals', nl: 'Drie rivalen', fr: 'Trois rivaux', de: 'Drei Rivalen' },
  aboutRivals: { en: 'Four colours, each on its own', nl: 'Vier kleuren, elk voor zich', fr: 'Quatre couleurs, chacun pour soi', de: 'Vier Farben, jeder für sich' },
  plain: { en: 'Ordinary rules', nl: 'Gewone regels', fr: 'Règles ordinaires', de: 'Normale Regeln' },
  aboutPlain: { en: 'Up to three roads from a tower', nl: 'Tot drie wegen uit een toren', fr: 'Jusqu’à trois routes par tour', de: 'Bis zu drei Wege aus einem Turm' },
  apart: { en: 'No crossing', nl: 'Niet kruisen', fr: 'Sans croisement', de: 'Ohne Kreuzung' },
  aboutApart: { en: 'Roads are walls: they never cross', nl: 'Wegen zijn muren: ze kruisen nooit', fr: 'Les routes sont des murs : elles ne se croisent jamais', de: 'Wege sind Mauern: Sie kreuzen sich nie' },
  single: { en: 'One road', nl: 'Eén weg', fr: 'Une seule route', de: 'Nur ein Weg' },
  aboutSingle: { en: 'Every tower has a single road', nl: 'Elke toren heeft maar één weg', fr: 'Chaque tour n’a qu’une route', de: 'Jeder Turm hat nur einen Weg' },
  hidden: { en: 'Hidden numbers', nl: 'Verborgen getallen', fr: 'Nombres cachés', de: 'Verdeckte Zahlen' },
  aboutHidden: { en: 'You only see your own soldiers', nl: 'Je ziet alleen je eigen soldaten', fr: 'Vous ne voyez que vos propres soldats', de: 'Du siehst nur deine eigenen Soldaten' },

  aboutEasy: { en: 'The others are slow and careless', nl: 'De anderen zijn traag en slordig', fr: 'Les autres sont lents et négligents', de: 'Die anderen sind langsam und nachlässig' },
  aboutMedium: { en: 'The others help their towers', nl: 'De anderen helpen hun torens', fr: 'Les autres soutiennent leurs tours', de: 'Die anderen helfen ihren Türmen' },
  aboutHard: { en: 'The others are quick and clever', nl: 'De anderen zijn snel en slim', fr: 'Les autres sont rapides et malins', de: 'Die anderen sind schnell und schlau' },

  // The campaign
  pickRules: { en: 'Make your choice.', nl: 'Maak je keuze.', fr: 'Faites votre choix.', de: 'Triff deine Wahl.' },
  otherRules: { en: 'Something else', nl: 'Iets anders', fr: 'Autre choix', de: 'Etwas anderes' },
  nextBattle: { en: 'Next battle', nl: 'Volgende slag', fr: 'Bataille suivante', de: 'Nächste Schlacht' },
  stars0: { en: '☆☆☆', nl: '☆☆☆', fr: '☆☆☆', de: '☆☆☆' },
  stars1: { en: '★☆☆', nl: '★☆☆', fr: '★☆☆', de: '★☆☆' },
  stars2: { en: '★★☆', nl: '★★☆', fr: '★★☆', de: '★★☆' },
  stars3: { en: '★★★', nl: '★★★', fr: '★★★', de: '★★★' },

  // While playing
  dragToStart: { en: 'Drag from your blue tower to another tower', nl: 'Sleep van je blauwe toren naar een andere toren', fr: 'Glissez de votre tour bleue vers une autre tour', de: 'Ziehe von deinem blauen Turm zu einem anderen Turm' },
  towersOwned: { en: '{n} of {all} towers', nl: '{n} van de {all} torens', fr: '{n} tours sur {all}', de: '{n} von {all} Türmen' },
  tipRoad: { en: 'Drag from tower to tower to make a road. Your soldiers follow it.', nl: 'Sleep van toren naar toren om een weg te maken. Je soldaten volgen die.', fr: 'Glissez de tour en tour pour tracer une route. Vos soldats la suivent.', de: 'Ziehe von Turm zu Turm, um einen Weg zu bauen. Deine Soldaten folgen ihm.' },
  tipCut: { en: 'Swipe across your road to cut it. Without a road, the tower grows.', nl: 'Veeg dwars over je weg om hem door te knippen. Zonder weg groeit de toren.', fr: 'Balayez en travers de votre route pour la couper. Sans route, la tour grandit.', de: 'Wische quer über deinen Weg, um ihn zu kappen. Ohne Weg wächst der Turm.' },
  tipPond: { en: 'A road cannot cross water. Go around it, tower by tower.', nl: 'Een weg kan niet over water. Ga eromheen, toren na toren.', fr: 'Une route ne traverse pas l’eau. Contournez-la, tour après tour.', de: 'Ein Weg führt nicht über Wasser. Geh Turm für Turm außen herum.' },
  tipGrow: { en: 'From 10 soldiers a tower may have two roads, from 30 three.', nl: 'Vanaf 10 soldaten mag een toren twee wegen hebben, vanaf 30 drie.', fr: 'Dès 10 soldats, une tour peut avoir deux routes, dès 30, trois.', de: 'Ab 10 Soldaten darf ein Turm zwei Wege haben, ab 30 drei.' },
  tipHelp: { en: 'Send soldiers to your own towers too. Those at the front need them.', nl: 'Stuur ook soldaten naar je eigen torens. Die vooraan hebben ze nodig.', fr: 'Envoyez aussi des soldats à vos propres tours. Celles du front en ont besoin.', de: 'Schicke auch Soldaten zu deinen eigenen Türmen. Die vorderen brauchen sie.' },
  tipTogether: { en: 'Blue sits at the bottom, red at the top. Play at the same time.', nl: 'Blauw zit onderaan, rood bovenaan. Speel tegelijk.', fr: 'Bleu est en bas, rouge en haut. Jouez en même temps.', de: 'Blau sitzt unten, Rot oben. Spielt gleichzeitig.' },
  noteChosen: { en: 'Now tap the tower where the road goes. A road that is there is cut.', nl: 'Tik nu op de toren waar de weg heen gaat. Een bestaande weg wordt geknipt.', fr: 'Touchez la tour où mène la route. Une route existante est coupée.', de: 'Tippe auf den Turm, zu dem der Weg führt. Ein bestehender Weg wird gekappt.' },
  noteStorm: { en: 'Storm! Attackers count for {n}, and roads no longer hold anyone off.', nl: 'Storm! Aanvallers tellen voor {n}, en wegen houden niemand meer tegen.', fr: 'Tempête ! Un attaquant compte pour {n}, et les routes n’arrêtent plus personne.', de: 'Sturm! Angreifer zählen {n}-fach, und Wege halten niemanden mehr auf.' },
  no_pond: { en: 'There is water in between.', nl: 'Er ligt water tussen.', fr: 'Il y a de l’eau entre les deux.', de: 'Dazwischen liegt Wasser.' },
  no_tower: { en: 'Another tower is in the way.', nl: 'Er staat een andere toren in de weg.', fr: 'Une autre tour bloque le passage.', de: 'Ein anderer Turm steht im Weg.' },
  no_cross: { en: 'It would cross another road.', nl: 'Die zou een andere weg kruisen.', fr: 'Elle croiserait une autre route.', de: 'Er würde einen anderen Weg kreuzen.' },

  // The kinds of towers
  theTowers: { en: 'The towers', nl: 'De torens', fr: 'Les tours', de: 'Die Türme' },
  kind_belfry: { en: 'Belfry: an ordinary tower, with room for 60 soldiers.', nl: 'Belfort: een gewone toren, met plaats voor 60 soldaten.', fr: 'Beffroi : une tour ordinaire, pour 60 soldats.', de: 'Belfried: ein normaler Turm mit Platz für 60 Soldaten.' },
  kind_mill: { en: 'Mill: soldiers come faster, but only 40 fit in.', nl: 'Molen: soldaten komen sneller, maar er passen er maar 40 in.', fr: 'Moulin : les soldats arrivent plus vite, mais 40 au maximum.', de: 'Mühle: Soldaten kommen schneller, aber nur 40 passen hinein.' },
  kind_smithy: { en: 'Smithy: sends soldiers in armour. They count for two, but come more slowly.', nl: 'Smidse: stuurt soldaten in harnas. Die tellen voor twee, maar komen trager.', fr: 'Forge : envoie des soldats en armure. Ils comptent double, mais viennent plus lentement.', de: 'Schmiede: schickt Soldaten in Rüstung. Sie zählen doppelt, kommen aber langsamer.' },
  kind_bowmen: { en: 'Bowmen: shoot at enemies on the roads nearby.', nl: 'Boogschutters: schieten op vijanden op de wegen in de buurt.', fr: 'Archers : tirent sur les ennemis des routes voisines.', de: 'Bogenschützen: schießen auf Feinde auf den Wegen in der Nähe.' },

  // The pop-up at the end
  youWon: { en: 'All towers are yours!', nl: 'Alle torens zijn van jou!', fr: 'Toutes les tours sont à vous !', de: 'Alle Türme gehören dir!' },
  youLost: { en: 'Your last tower is gone', nl: 'Je laatste toren is weg', fr: 'Votre dernière tour est perdue', de: 'Dein letzter Turm ist weg' },
  tryAgain: { en: 'Try it another way.', nl: 'Probeer het eens anders.', fr: 'Essayez une autre tactique.', de: 'Versuche es einmal anders.' },
  blueWon: { en: 'Blue wins!', nl: 'Blauw wint!', fr: 'Bleu gagne !', de: 'Blau gewinnt!' },
  redWon: { en: 'Red wins!', nl: 'Rood wint!', fr: 'Rouge gagne !', de: 'Rot gewinnt!' },
  wonIn: { en: 'Won in {time}.', nl: 'Gewonnen in {time}.', fr: 'Gagné en {time}.', de: 'Gewonnen in {time}.' },
  moreStars: { en: 'One more star within {time}.', nl: 'Nog een ster binnen {time}.', fr: 'Une étoile de plus en moins de {time}.', de: 'Noch ein Stern in höchstens {time}.' },

  // The rules
  ruleDaily: { en: 'Everybody gets the same map today. You may try as often as you like.', nl: 'Iedereen krijgt vandaag dezelfde kaart. Je mag zo vaak proberen als je wil.', fr: 'Tout le monde reçoit la même carte aujourd’hui. Vous pouvez essayer autant que vous voulez.', de: 'Alle bekommen heute die gleiche Karte. Du darfst es so oft versuchen, wie du willst.' },
  ruleGoal: { en: 'You are blue. Take all towers of the other colours. Grey towers belong to nobody: they help you grow, but you do not need them to win.', nl: 'Jij bent blauw. Verover alle torens van de andere kleuren. Grijze torens zijn van niemand: ze helpen je groeien, maar je hebt ze niet nodig om te winnen.', fr: 'Vous êtes bleu. Prenez toutes les tours des autres couleurs. Les tours grises ne sont à personne : elles vous aident à grandir, mais ne sont pas nécessaires pour gagner.', de: 'Du bist Blau. Erobere alle Türme der anderen Farben. Graue Türme gehören niemandem: Sie helfen dir zu wachsen, aber du brauchst sie nicht zum Sieg.' },
  ruleTogether: { en: 'Two people play at the same time on one phone, blue at the bottom and red at the top. To cut a road, start your swipe on your own half.', nl: 'Twee mensen spelen tegelijk op één telefoon, blauw onderaan en rood bovenaan. Begin op je eigen helft als je een weg wil doorknippen.', fr: 'Deux personnes jouent en même temps sur un téléphone, bleu en bas et rouge en haut. Pour couper une route, commencez dans votre moitié.', de: 'Zwei Personen spielen gleichzeitig auf einem Handy, Blau unten und Rot oben. Um einen Weg zu kappen, beginne auf deiner Hälfte.' },
  ruleRivals: { en: 'There are four colours, and they also fight each other.', nl: 'Er zijn vier kleuren, en die vechten ook tegen elkaar.', fr: 'Il y a quatre couleurs, qui se battent aussi entre elles.', de: 'Es gibt vier Farben, und sie kämpfen auch gegeneinander.' },
  ruleRoad: { en: 'Drag from your tower to another one to make a road. Soldiers keep walking over it. In a tower of your own they come to help, in another tower each of them takes one soldier away. When none are left, the tower is yours and starts to send soldiers for you.', nl: 'Sleep van je toren naar een andere om een weg te maken. Daar blijven soldaten over lopen. In een eigen toren komen ze helpen, in een andere toren haalt elk van hen één soldaat weg. Zijn er geen meer over, dan is de toren van jou en maakt hij soldaten voor jou.', fr: 'Glissez de votre tour vers une autre pour tracer une route. Des soldats y marchent sans arrêt. Dans une de vos tours, ils viennent en renfort ; dans une autre, chacun enlève un soldat. Quand il n’en reste plus, la tour est à vous et fournit des soldats pour vous.', de: 'Ziehe von deinem Turm zu einem anderen, um einen Weg zu bauen. Darauf laufen ständig Soldaten. In einem eigenen Turm helfen sie, in einem anderen nimmt jeder einen Soldaten weg. Ist keiner mehr übrig, gehört der Turm dir und stellt Soldaten für dich.' },
  ruleCut: { en: 'Swipe across your road to cut it. You can also tap: first your tower, then the other one.', nl: 'Veeg dwars over je weg om hem door te knippen. Tikken kan ook: eerst op je toren, dan op de andere.', fr: 'Balayez en travers de votre route pour la couper. Vous pouvez aussi toucher : d’abord votre tour, puis l’autre.', de: 'Wische quer über deinen Weg, um ihn zu kappen. Tippen geht auch: erst auf deinen Turm, dann auf den anderen.' },
  ruleGrow: { en: 'A tower without a road grows. With a road, its new soldiers all leave, and the number stays the same.', nl: 'Een toren zonder weg groeit. Met een weg vertrekken alle nieuwe soldaten, en blijft het getal gelijk.', fr: 'Une tour sans route grandit. Avec une route, tous ses nouveaux soldats partent, et le nombre reste le même.', de: 'Ein Turm ohne Weg wächst. Mit einem Weg ziehen alle neuen Soldaten los, und die Zahl bleibt gleich.' },
  ruleMore: { en: 'From 10 soldiers a tower may have two roads, from 30 three. The dots show how many. One road too many? Then the oldest one goes.', nl: 'Vanaf 10 soldaten mag een toren twee wegen hebben, vanaf 30 drie. De bolletjes tonen hoeveel. Eén weg te veel? Dan verdwijnt de oudste.', fr: 'Dès 10 soldats, une tour peut avoir deux routes, dès 30, trois. Les points indiquent combien. Une route de trop ? La plus ancienne disparaît.', de: 'Ab 10 Soldaten darf ein Turm zwei Wege haben, ab 30 drei. Die Punkte zeigen, wie viele. Ein Weg zu viel? Dann verschwindet der älteste.' },
  ruleApart: { en: 'Roads are walls here. A new road cannot cross any other road, not even one of the others.', nl: 'Wegen zijn hier muren. Een nieuwe weg kan geen enkele andere weg kruisen, ook niet die van de anderen.', fr: 'Ici, les routes sont des murs. Une nouvelle route ne peut en croiser aucune autre, même celles des adversaires.', de: 'Wege sind hier Mauern. Ein neuer Weg kann keinen anderen kreuzen, auch nicht die der Gegner.' },
  ruleSingle: { en: 'Every tower has only one road, no matter how many soldiers there are.', nl: 'Elke toren heeft maar één weg, hoeveel soldaten er ook zijn.', fr: 'Chaque tour n’a qu’une route, quel que soit le nombre de soldats.', de: 'Jeder Turm hat nur einen Weg, egal wie viele Soldaten da sind.' },
  ruleHidden: { en: 'You only see the numbers of your own towers. A larger tower does have more soldiers.', nl: 'Je ziet alleen de getallen van je eigen torens. Een grotere toren heeft wel meer soldaten.', fr: 'Vous ne voyez que les nombres de vos tours. Une tour plus grande a tout de même plus de soldats.', de: 'Du siehst nur die Zahlen deiner eigenen Türme. Ein größerer Turm hat aber mehr Soldaten.' },
  ruleMeet: { en: 'Two colours on the same road stop each other. No road goes through water or past another tower.', nl: 'Twee kleuren op dezelfde weg houden elkaar tegen. Een weg kan niet door water of voorbij een andere toren.', fr: 'Deux couleurs sur la même route s’arrêtent l’une l’autre. Aucune route ne passe dans l’eau ni par une autre tour.', de: 'Zwei Farben auf demselben Weg halten einander auf. Kein Weg führt durch Wasser oder an einem anderen Turm vorbei.' },
  ruleStorm: { en: 'No tower taken for half a minute? Then a storm begins. Soldiers of two colours pass each other on the road, and in a tower of the enemy each of them counts for two, and later for even more. The storm ends when a tower is taken.', nl: 'Een halve minuut geen toren veroverd? Dan steekt een storm op. Soldaten van twee kleuren lopen elkaar op de weg voorbij, en in een toren van de vijand telt elk van hen voor twee, en later voor nog meer. De storm gaat liggen als er een toren veroverd wordt.', fr: 'Aucune tour prise pendant une demi-minute ? Une tempête se lève. Les soldats de deux couleurs se croisent sur la route sans s’arrêter, et dans une tour ennemie chacun compte double, puis encore plus. La tempête cesse dès qu’une tour est prise.', de: 'Eine halbe Minute lang kein Turm erobert? Dann zieht ein Sturm auf. Soldaten zweier Farben laufen auf dem Weg aneinander vorbei, und in einem feindlichen Turm zählt jeder von ihnen doppelt, später noch mehr. Der Sturm legt sich, sobald ein Turm erobert wird.' },
  ruleStars: { en: 'Win for one star. The faster you are, the more stars: the time for three is at the top right.', nl: 'Winnen is één ster. Hoe sneller, hoe meer sterren: de tijd voor drie staat rechtsboven.', fr: 'Une victoire donne une étoile. Plus vous êtes rapide, plus il y en a : le temps pour trois est en haut à droite.', de: 'Ein Sieg bringt einen Stern. Je schneller, desto mehr: Die Zeit für drei steht oben rechts.' },
  ruleKeys: { en: 'On a keyboard: the arrows go from tower to tower, Enter picks one, and the space bar pauses.', nl: 'Op een toetsenbord: met de pijlen ga je van toren naar toren, Enter kiest er een, en de spatiebalk pauzeert.', fr: 'Au clavier : les flèches vont de tour en tour, Entrée en choisit une, et la barre d’espace met en pause.', de: 'Auf einer Tastatur: Die Pfeile gehen von Turm zu Turm, Enter wählt einen, und die Leertaste macht Pause.' },

  // Statistics
  statTaken: { en: 'Towers taken', nl: 'Torens veroverd', fr: 'Tours prises', de: 'Türme erobert' },
  statStars: { en: 'Stars', nl: 'Sterren', fr: 'Étoiles', de: 'Sterne' }
};

// Battle 1 to 60, see BATTLES in maps.js
for (let n = 1; n <= 60; n++) TEXTS['battle' + n] = { en: 'Battle ' + n, nl: 'Slag ' + n, fr: 'Bataille ' + n, de: 'Schlacht ' + n };
