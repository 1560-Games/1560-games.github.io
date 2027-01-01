/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: every word the player can see, in English, Dutch, French and German. How it works is explained in
  language.js, which also has the words that all games share, such as "Easy" and "Undo". More are in arcade-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Pits and Podiums', nl: 'Pits en podium', fr: 'Stands et podiums', de: 'Box und Podium' },

  // The ways to play
  season: { en: 'Season', nl: 'Seizoen', fr: 'Saison', de: 'Saison' },
  race: { en: 'One race', nl: 'Eén race', fr: 'Une course', de: 'Ein Rennen' },
  sprints: { en: 'Sprint season', nl: 'Sprintseizoen', fr: 'Saison de sprints', de: 'Sprintsaison' },
  showers: { en: 'Showers', nl: 'Buien', fr: 'Averses', de: 'Schauer' },
  long: { en: 'Long haul', nl: 'Lange adem', fr: 'Longue distance', de: 'Langstrecke' },
  equal: { en: 'All equal', nl: 'Gelijke wagens', fr: 'À armes égales', de: 'Gleiche Autos' },
  aboutSeason: { en: 'Build your team through ten races', nl: 'Bouw je team op, tien races lang', fr: 'Développez votre écurie en dix courses', de: 'Baue dein Team auf, zehn Rennen lang' },
  aboutRace: { en: 'A new track, 24 laps', nl: 'Een nieuw circuit, 24 ronden', fr: 'Un nouveau circuit, 24 tours', de: 'Eine neue Strecke, 24 Runden' },
  aboutDaily: { en: 'Today’s race, the same for everyone', nl: 'De race van vandaag, voor iedereen dezelfde', fr: 'La course du jour, la même pour tous', de: 'Das Rennen des Tages, für alle gleich' },
  aboutSprints: { en: 'Six short races, one kind of tyre is fine', nl: 'Zes korte races, één soort banden mag', fr: 'Six courses courtes, un seul type de pneu suffit', de: 'Sechs kurze Rennen, eine Reifensorte genügt' },
  aboutShowers: { en: 'It rains at some point, but when?', nl: 'Het gaat regenen, maar wanneer?', fr: 'Il va pleuvoir, mais quand ?', de: 'Es wird regnen, aber wann?' },
  aboutLong: { en: '50 laps, with several stops', nl: '50 ronden, met meerdere stops', fr: '50 tours et plusieurs arrêts', de: '50 Runden mit mehreren Stopps' },
  aboutEqual: { en: 'Same cars, same drivers: only your choices count', nl: 'Zelfde wagens, zelfde rijders: enkel je keuzes tellen', fr: 'Mêmes voitures, mêmes pilotes : seuls vos choix comptent', de: 'Gleiche Autos, gleiche Fahrer: Nur deine Entscheidungen zählen' },
  aboutEasy: { en: 'You start with a good car', nl: 'Je begint met een goede wagen', fr: 'Vous débutez avec une bonne voiture', de: 'Du beginnst mit einem guten Auto' },
  aboutMedium: { en: 'You start in the middle of the field', nl: 'Je begint in de middenmoot', fr: 'Vous débutez en milieu de peloton', de: 'Du beginnst im Mittelfeld' },
  aboutHard: { en: 'You start at the back, with little money', nl: 'Je begint achteraan, met weinig geld', fr: 'Vous débutez en queue, avec peu d’argent', de: 'Du beginnst ganz hinten, mit wenig Geld' },

  // Tabs and buttons between two races
  tabRace: { en: 'Race', nl: 'Race', fr: 'Course', de: 'Rennen' },
  tabGarage: { en: 'Garage', nl: 'Garage', fr: 'Garage', de: 'Garage' },
  tabDrivers: { en: 'Drivers', nl: 'Rijders', fr: 'Pilotes', de: 'Fahrer' },
  tabTable: { en: 'Standings', nl: 'Stand', fr: 'Classement', de: 'Tabelle' },
  toQualifying: { en: 'To qualifying', nl: 'Naar de kwalificatie', fr: 'Aux qualifications', de: 'Zur Qualifikation' },
  startRace: { en: 'Start the race', nl: 'Start de race', fr: 'Lancer la course', de: 'Rennen starten' },
  goFurther: { en: 'Go on', nl: 'Verder', fr: 'Continuer', de: 'Weiter' },
  nextSeason: { en: 'Start season {n}', nl: 'Begin seizoen {n}', fr: 'Commencer la saison {n}', de: 'Saison {n} beginnen' },
  millions: { en: '€{n}M', nl: '€ {n} mln', fr: '{n} M€', de: '{n} Mio. €' },

  // The coming race
  roundOf: { en: 'Race {n} of {all}', nl: 'Race {n} van {all}', fr: 'Course {n} sur {all}', de: 'Rennen {n} von {all}' },
  winter: { en: 'Winter break', nl: 'Winterstop', fr: 'Trêve hivernale', de: 'Winterpause' },
  savedSeason: { en: '{round}, season {season}', nl: '{round}, seizoen {season}', fr: '{round}, saison {season}', de: '{round}, Saison {season}' },
  trackFacts: { en: '{km} km, {n} laps', nl: '{km} km, {n} ronden', fr: '{km} km, {n} tours', de: '{km} km, {n} Runden' },
  rainOdds: { en: 'Chance of rain {n}%', nl: 'Kans op regen {n}%', fr: 'Risque de pluie {n} %', de: 'Regenrisiko {n} %' },
  asksFor: { en: 'What counts here', nl: 'Wat telt hier', fr: 'Ce qui compte ici', de: 'Was hier zählt' },
  wing: { en: 'Wing', nl: 'Vleugel', fr: 'Aileron', de: 'Flügel' },
  wingAbout: {
    en: 'A small wing is faster on the straights and helps you overtake. A large one is faster in corners.',
    nl: 'Een kleine vleugel is sneller op het rechte stuk en helpt bij het inhalen. Een grote is sneller in bochten.',
    fr: 'Un petit aileron est plus rapide en ligne droite et aide à dépasser. Un grand est plus rapide en virage.',
    de: 'Ein kleiner Flügel ist auf Geraden schneller und hilft beim Überholen. Ein großer ist in Kurven schneller.'
  },
  smaller: { en: 'Smaller wing', nl: 'Kleinere vleugel', fr: 'Aileron plus petit', de: 'Kleinerer Flügel' },
  larger: { en: 'Larger wing', nl: 'Grotere vleugel', fr: 'Aileron plus grand', de: 'Größerer Flügel' },
  lapTime: { en: 'Lap time', nl: 'Rondetijd', fr: 'Temps au tour', de: 'Rundenzeit' },
  topSpeed: { en: 'Top speed', nl: 'Topsnelheid', fr: 'Vitesse maximale', de: 'Höchsttempo' },
  sponsor: { en: 'Pick a goal for the sponsor', nl: 'Kies een doel voor de sponsor', fr: 'Choisissez un objectif pour le sponsor', de: 'Wähle ein Ziel für den Sponsor' },
  goalFinish: { en: 'Both cars finish', nl: 'Beide wagens halen de finish', fr: 'Les deux voitures à l’arrivée', de: 'Beide Autos kommen ins Ziel' },
  goalPlace: { en: 'A car in the top {n}', nl: 'Een wagen in de top {n}', fr: 'Une voiture dans les {n} premiers', de: 'Ein Auto unter den ersten {n}' },
  goalWin: { en: 'Win the race', nl: 'Win de race', fr: 'Gagner la course', de: 'Das Rennen gewinnen' },
  goalFastest: { en: 'Drive the fastest lap', nl: 'Rij de snelste ronde', fr: 'Signer le meilleur tour', de: 'Die schnellste Runde fahren' },

  // The garage
  engine: { en: 'Engine', nl: 'Motor', fr: 'Moteur', de: 'Motor' },
  aero: { en: 'Aerodynamics', nl: 'Aerodynamica', fr: 'Aérodynamique', de: 'Aerodynamik' },
  grip: { en: 'Chassis', nl: 'Chassis', fr: 'Châssis', de: 'Fahrwerk' },
  sturdy: { en: 'Reliability', nl: 'Betrouwbaarheid', fr: 'Fiabilité', de: 'Zuverlässigkeit' },
  crew: { en: 'Pit crew', nl: 'Pitploeg', fr: 'Mécaniciens', de: 'Boxencrew' },
  engineAbout: { en: 'Straights and overtaking', nl: 'Rechte stukken en inhalen', fr: 'Lignes droites et dépassements', de: 'Geraden und Überholen' },
  aeroAbout: { en: 'Fast corners', nl: 'Snelle bochten', fr: 'Virages rapides', de: 'Schnelle Kurven' },
  gripAbout: { en: 'Slow corners, tyres last longer', nl: 'Trage bochten, banden gaan langer mee', fr: 'Virages lents, pneus plus durables', de: 'Langsame Kurven, Reifen halten länger' },
  sturdyAbout: { en: 'Breaks down less often', nl: 'Minder vaak pech', fr: 'Moins de pannes', de: 'Seltener Pannen' },
  crewAbout: { en: 'Faster stops, fewer slips', nl: 'Snellere stops, minder missers', fr: 'Arrêts plus rapides, moins d’erreurs', de: 'Schnellere Stopps, weniger Fehler' },
  barAbout: { en: 'The line shows the best rival.', nl: 'Het streepje toont de beste tegenstander.', fr: 'Le trait indique le meilleur rival.', de: 'Der Strich zeigt den besten Gegner.' },
  improve: { en: 'Improve {name} for {cost}', nl: '{name} verbeteren voor {cost}', fr: 'Améliorer : {name}, pour {cost}', de: '{name} verbessern für {cost}' },
  full: { en: 'Best', nl: 'Klaar', fr: 'Au max', de: 'Maximum' },
  workshop: { en: 'Workshop', nl: 'Werkplaats', fr: 'Atelier', de: 'Werkstatt' },
  workshopAbout: { en: 'Every improvement becomes 7% cheaper, for good', nl: 'Elke verbetering wordt 7% goedkoper, voor altijd', fr: 'Chaque amélioration coûte 7 % de moins, pour toujours', de: 'Jede Verbesserung wird dauerhaft 7 % billiger' },
  teamName: { en: 'Name of your team', nl: 'Naam van je team', fr: 'Nom de votre écurie', de: 'Name deines Teams' },
  myTeamName: { en: 'Owl Racing', nl: 'Team Uil', fr: 'Écurie Hibou', de: 'Team Eule' },

  // Drivers
  speed: { en: 'Speed', nl: 'Snelheid', fr: 'Vitesse', de: 'Tempo' },
  care: { en: 'Tyre care', nl: 'Bandenbeheer', fr: 'Gestion des pneus', de: 'Reifenschonung' },
  rainSkill: { en: 'Rain', nl: 'Regen', fr: 'Pluie', de: 'Regen' },
  fight: { en: 'Duels', nl: 'Duels', fr: 'Duels', de: 'Zweikampf' },
  years: { en: 'age {n}', nl: '{n} jaar', fr: '{n} ans', de: '{n} Jahre' },
  salary: { en: '{n} per race', nl: '{n} per race', fr: '{n} par course', de: '{n} pro Rennen' },
  forHire: { en: 'You can hire', nl: 'Je kan aanwerven', fr: 'Vous pouvez engager', de: 'Du kannst verpflichten' },
  hireAbout: { en: 'Pick whose seat the new driver takes. In winter, drivers of other teams may come too.', nl: 'Kies wiens plaats de nieuwe rijder krijgt. In de winterstop willen ook rijders van andere teams soms komen.', fr: 'Choisissez qui le nouveau pilote remplace. Pendant l’hiver, des pilotes d’autres écuries peuvent aussi venir.', de: 'Wähle, wessen Platz der neue Fahrer bekommt. Im Winter kommen manchmal auch Fahrer anderer Teams.' },
  comparedWith: { en: 'Compared with your drivers', nl: 'Vergeleken met je rijders', fr: 'Par rapport à vos pilotes', de: 'Im Vergleich zu deinen Fahrern' },
  hireFor: { en: '{cost}, replaces', nl: '{cost}, in plaats van', fr: '{cost}, remplace', de: '{cost}, ersetzt' },
  hireInstead: { en: 'Hire {name} instead of {other}, {cost}', nl: '{name} aanwerven in plaats van {other}, {cost}', fr: 'Engager {name} à la place de {other}, {cost}', de: '{name} statt {other} verpflichten, {cost}' },
  noTeam: { en: 'no team', nl: 'zonder team', fr: 'sans écurie', de: 'ohne Team' },

  // Standings and results
  teams: { en: 'Teams', nl: 'Teams', fr: 'Écuries', de: 'Teams' },
  drivers: { en: 'Drivers', nl: 'Rijders', fr: 'Pilotes', de: 'Fahrer' },
  result: { en: 'Result', nl: 'Uitslag', fr: 'Résultat', de: 'Ergebnis' },
  out: { en: 'out', nl: 'uit', fr: 'abandon', de: 'aus' },
  inPit: { en: 'pit', nl: 'pit', fr: 'stand', de: 'Box' },
  lapsBehind: { en: ['+{n} lap', '+{n} laps'], nl: ['+{n} ronde', '+{n} ronden'], fr: ['+{n} tour', '+{n} tours'], de: ['+{n} Runde', '+{n} Runden'] },
  penalty: { en: '+30 s for one kind of tyre', nl: '+30 s voor één soort banden', fr: '+30 s pour un seul type de pneu', de: '+30 s für nur eine Reifensorte' },
  fastestLap: { en: 'Fastest lap: {name}, {time}', nl: 'Snelste ronde: {name}, {time}', fr: 'Meilleur tour : {name}, {time}', de: 'Schnellste Runde: {name}, {time}' },
  prize: { en: 'Prize money', nl: 'Prijzengeld', fr: 'Primes', de: 'Preisgeld' },
  sponsorPays: { en: 'Sponsor, goal reached', nl: 'Sponsor, doel gehaald', fr: 'Sponsor, objectif atteint', de: 'Sponsor, Ziel erreicht' },
  sponsorNot: { en: 'Sponsor, goal missed', nl: 'Sponsor, doel gemist', fr: 'Sponsor, objectif manqué', de: 'Sponsor, Ziel verfehlt' },
  salaries: { en: 'Salaries', nl: 'Lonen', fr: 'Salaires', de: 'Gehälter' },
  together: { en: 'Together', nl: 'Samen', fr: 'Total', de: 'Zusammen' },
  seasonOver: { en: 'Season {n} is over', nl: 'Seizoen {n} zit erop', fr: 'La saison {n} est terminée', de: 'Saison {n} ist vorbei' },
  champion: { en: 'Your team is the champion!', nl: 'Je team is kampioen!', fr: 'Votre écurie est championne !', de: 'Dein Team ist Meister!' },
  finalPlace: { en: 'Your team is number {n}. {name} is the champion.', nl: 'Je team eindigt als {n}e. {name} is kampioen.', fr: 'Votre écurie termine {n}e. {name} est championne.', de: 'Dein Team wird {n}. Meister ist {name}.' },
  winterAbout: {
    en: 'Next season there are new rules for the cars, so everyone loses part of their lead. Now is the time to hire drivers.',
    nl: 'Volgend seizoen gelden nieuwe regels voor de wagens, dus iedereen verliest een deel van zijn voorsprong. Dit is het moment om rijders aan te werven.',
    fr: 'La saison prochaine, le règlement change et chacun perd une partie de son avance. C’est le moment d’engager des pilotes.',
    de: 'In der nächsten Saison gelten neue Regeln für die Autos, und alle verlieren einen Teil ihres Vorsprungs. Jetzt ist die Zeit, Fahrer zu verpflichten.'
  },
  driverPlace: { en: '{name} finished in place {n}', nl: '{name} werd {n}e', fr: '{name} termine {n}e', de: '{name} wurde {n}.' },
  driverOut: { en: '{name} did not finish', nl: '{name} viel uit', fr: '{name} a abandonné', de: '{name} ist ausgeschieden' },
  raceDone: { en: 'The race is over', nl: 'De race zit erop', fr: 'La course est finie', de: 'Das Rennen ist vorbei' },

  // Before the start
  grid: { en: 'Starting grid', nl: 'Startopstelling', fr: 'Grille de départ', de: 'Startaufstellung' },
  weather: { en: 'Expected weather', nl: 'Verwacht weer', fr: 'Météo prévue', de: 'Erwartetes Wetter' },
  weatherStrip: { en: 'Laps from left to right. Light drops are not certain yet.', nl: 'Ronden van links naar rechts. Lichte druppels zijn nog niet zeker.', fr: 'Les tours de gauche à droite. Les gouttes claires sont incertaines.', de: 'Runden von links nach rechts. Helle Tropfen sind noch unsicher.' },
  startTyres: { en: 'Tyres for the start', nl: 'Banden voor de start', fr: 'Pneus pour le départ', de: 'Reifen für den Start' },
  startsAt: { en: 'starts in place {n}', nl: 'start op plaats {n}', fr: 'part {n}e', de: 'startet auf Platz {n}' },
  owlPlan: { en: 'The owl’s plan: {plan}', nl: 'Het plan van de uil: {plan}', fr: 'Le plan du hibou : {plan}', de: 'Der Plan der Eule: {plan}' },
  stint: { en: '{tyre} {n} laps', nl: '{tyre} {n} ronden', fr: '{tyre} {n} tours', de: '{tyre} {n} Runden' },

  tyreSoft: { en: 'Soft', nl: 'Zacht', fr: 'Tendre', de: 'Weich' },
  tyreMedium: { en: 'Medium', nl: 'Medium', fr: 'Médium', de: 'Mittel' },
  tyreHard: { en: 'Hard', nl: 'Hard', fr: 'Dur', de: 'Hart' },
  tyreRain: { en: 'Rain', nl: 'Regen', fr: 'Pluie', de: 'Regen' },

  // During the race
  lapOf: { en: 'Lap {n} of {all}', nl: 'Ronde {n} van {all}', fr: 'Tour {n} sur {all}', de: 'Runde {n} von {all}' },
  dryNow: { en: 'Dry', nl: 'Droog', fr: 'Sec', de: 'Trocken' },
  rainNow: { en: 'Rain, {n} more laps', nl: 'Regen, nog {n} ronden', fr: 'Pluie, encore {n} tours', de: 'Regen, noch {n} Runden' },
  rainSoon: { en: 'Rain in {n} laps', nl: 'Regen over {n} ronden', fr: 'Pluie dans {n} tours', de: 'Regen in {n} Runden' },
  rainMaybe: { en: 'Perhaps rain in {n} laps', nl: 'Misschien regen over {n} ronden', fr: 'Pluie possible dans {n} tours', de: 'Vielleicht Regen in {n} Runden' },
  stillWet: { en: 'Track still wet', nl: 'Baan nog nat', fr: 'Piste encore humide', de: 'Strecke noch nass' },
  save: { en: 'Save', nl: 'Sparen', fr: 'Ménager', de: 'Schonen' },
  normal: { en: 'Normal', nl: 'Gewoon', fr: 'Normal', de: 'Normal' },
  push: { en: 'Push', nl: 'Vol gas', fr: 'Attaquer', de: 'Angriff' },
  toPit: { en: 'Pit stop', nl: 'Pitstop', fr: 'Arrêt', de: 'Stopp' },
  pitWith: { en: 'Stop: {tyre}', nl: 'Stop: {tyre}', fr: 'Arrêt : {tyre}', de: 'Stopp: {tyre}' },
  noStop: { en: 'Cancel the pit stop', nl: 'Pitstop annuleren', fr: 'Annuler l’arrêt', de: 'Stopp abbrechen' },
  standsInPit: { en: 'In the pits', nl: 'In de pits', fr: 'Au stand', de: 'In der Box' },
  tyreAge: { en: 'tyre {n}% worn', nl: 'band {n}% versleten', fr: 'pneu usé à {n} %', de: 'Reifen {n} % abgenutzt' },
  owlNow: { en: 'Stop now: {tyre}', nl: 'Stop nu: {tyre}', fr: 'Arrêt immédiat : {tyre}', de: 'Jetzt stoppen: {tyre}' },
  owlLater: { en: 'In {n} laps: {tyre}', nl: 'Over {n} ronden: {tyre}', fr: 'Dans {n} tours : {tyre}', de: 'In {n} Runden: {tyre}' },
  owlStay: { en: 'On to the finish', nl: 'Zo naar de finish', fr: 'Jusqu’à l’arrivée', de: 'So bis ins Ziel' },
  owlHot: { en: 'Engine too hot: save', nl: 'Motor te heet: spaar', fr: 'Moteur trop chaud : ménagez', de: 'Motor zu heiß: schonen' },
  playPause: { en: 'Pause or go on', nl: 'Pauze of verder', fr: 'Pause ou reprise', de: 'Pause oder weiter' },
  ranking: { en: 'Order in the race', nl: 'Stand in de race', fr: 'Classement de la course', de: 'Reihenfolge im Rennen' },
  showAdvice: { en: 'Advice from the owl', nl: 'Advies van de uil', fr: 'Conseils du hibou', de: 'Ratschläge der Eule' },
  showAdviceInfo: { en: 'When to stop, and for which tyres', nl: 'Wanneer je stopt, en voor welke banden', fr: 'Quand s’arrêter, et pour quels pneus', de: 'Wann du stoppst und für welche Reifen' },

  // The radio
  go: { en: 'Go!', nl: 'Start!', fr: 'Partez !', de: 'Los!' },
  safetyCar: { en: 'Safety car', nl: 'Safetycar', fr: 'Voiture de sécurité', de: 'Safety-Car' },
  safetyTip: { en: 'A stop costs less now', nl: 'Een stop kost nu minder', fr: 'Un arrêt coûte moins maintenant', de: 'Ein Stopp kostet jetzt weniger' },
  green: { en: 'The race goes on', nl: 'De race gaat verder', fr: 'La course reprend', de: 'Das Rennen geht weiter' },
  itRains: { en: 'It starts to rain', nl: 'Het begint te regenen', fr: 'Il commence à pleuvoir', de: 'Es fängt an zu regnen' },
  itDries: { en: 'The rain has stopped', nl: 'Het regent niet meer', fr: 'La pluie a cessé', de: 'Der Regen hat aufgehört' },
  lastLap: { en: 'Last lap', nl: 'Laatste ronde', fr: 'Dernier tour', de: 'Letzte Runde' },
  winner: { en: '{name} wins', nl: '{name} wint', fr: '{name} gagne', de: '{name} gewinnt' },
  passes: { en: '{name} passes {other}', nl: '{name} haalt {other} in', fr: '{name} dépasse {other}', de: '{name} überholt {other}' },
  crashed: { en: '{name} has crashed', nl: '{name} is gecrasht', fr: '{name} sort de la piste', de: '{name} hatte einen Unfall' },
  brokeDown: { en: '{name} has engine trouble and stops', nl: '{name} stopt met motorpech', fr: '{name} s’arrête, moteur cassé', de: '{name} muss mit Motorschaden aufgeben' },
  isHot: { en: '{name}: engine too hot! Save for three laps, or it may break.', nl: '{name}: motor te heet! Spaar drie ronden, of hij gaat misschien stuk.', fr: '{name} : moteur trop chaud ! Ménagez-le trois tours, sinon il risque de casser.', de: '{name}: Motor zu heiß! Schone ihn drei Runden, sonst geht er vielleicht kaputt.' },
  isCool: { en: '{name}: the engine is fine again', nl: '{name}: de motor is weer in orde', fr: '{name} : le moteur va mieux', de: '{name}: Der Motor ist wieder in Ordnung' },
  slips: { en: '{name} goes wide and loses time', nl: '{name} gaat te wijd en verliest tijd', fr: '{name} élargit trop et perd du temps', de: '{name} kommt von der Linie ab und verliert Zeit' },
  isOut: { en: '{name} is back on track, place {n}', nl: '{name} is terug op de baan, plaats {n}', fr: '{name} repart {n}e', de: '{name} ist zurück auf der Strecke, Platz {n}' },

  // How to play
  ruleTeam: {
    en: 'You run a racing team with two cars. The drivers steer by themselves, you decide everything else.',
    nl: 'Je leidt een raceteam met twee wagens. De rijders sturen zelf, jij beslist over al de rest.',
    fr: 'Vous dirigez une écurie avec deux voitures. Les pilotes conduisent, vous décidez de tout le reste.',
    de: 'Du leitest ein Rennteam mit zwei Autos. Die Fahrer lenken selbst, du entscheidest über alles andere.'
  },
  ruleTyres: {
    en: 'Soft tyres are the fastest but wear out quickly, hard ones last the longest. Above about 70% wear a tyre suddenly gets much slower. Then a pit stop pays off.',
    nl: 'Zachte banden zijn het snelst maar slijten vlug, harde gaan het langst mee. Vanaf ongeveer 70% slijtage wordt een band plots veel trager. Dan loont een pitstop.',
    fr: 'Les pneus tendres sont les plus rapides mais s’usent vite, les durs tiennent le plus longtemps. Au-delà de 70 % d’usure environ, un pneu devient soudain bien plus lent. Un arrêt est alors rentable.',
    de: 'Weiche Reifen sind am schnellsten, nutzen sich aber schnell ab, harte halten am längsten. Ab etwa 70 % Abnutzung wird ein Reifen plötzlich viel langsamer. Dann lohnt sich ein Stopp.'
  },
  ruleTwo: {
    en: 'In a dry race every car must use two kinds of tyres. Otherwise it gets 30 seconds extra.',
    nl: 'In een droge race moet elke wagen twee soorten banden gebruiken. Anders krijgt hij 30 seconden straf.',
    fr: 'Dans une course sur piste sèche, chaque voiture doit utiliser deux types de pneus. Sinon, elle reçoit 30 secondes de pénalité.',
    de: 'In einem trockenen Rennen muss jedes Auto zwei Reifensorten verwenden. Sonst gibt es 30 Sekunden Strafe.'
  },
  ruleTempo: {
    en: 'Push is faster, but costs more tyre and brings more trouble. Save spares the tyres and cools a hot engine.',
    nl: 'Vol gas is sneller, maar kost meer band en geeft vaker pech. Sparen ontziet de banden en koelt een hete motor.',
    fr: 'Attaquer est plus rapide, mais use les pneus et augmente les ennuis. Ménager épargne les pneus et refroidit un moteur trop chaud.',
    de: 'Angriff ist schneller, kostet aber mehr Reifen und bringt öfter Pech. Schonen spart Reifen und kühlt einen heißen Motor.'
  },
  rulePass: {
    en: 'Overtaking happens at the orange dots on the map, where cars brake hard after a straight. Stop a lap before a rival, and fresh tyres can bring you past too.',
    nl: 'Inhalen gebeurt bij de oranje stippen op de kaart, waar wagens hard remmen na een recht stuk. Stop een ronde vroeger dan een tegenstander, en je geraakt er met verse banden soms ook voorbij.',
    fr: 'On dépasse aux points orange de la carte, là où l’on freine fort après une ligne droite. En vous arrêtant un tour avant un rival, des pneus neufs peuvent aussi vous faire passer devant.',
    de: 'Überholt wird an den orangen Punkten auf der Karte, wo nach einer Geraden stark gebremst wird. Stoppst du eine Runde vor einem Gegner, kommst du mit frischen Reifen manchmal auch so vorbei.'
  },
  ruleRain: {
    en: 'On a wet track you need rain tyres. On a dry one they are slow and wear out fast. The forecast is certain for the next three laps only.',
    nl: 'Op een natte baan heb je regenbanden nodig. Op een droge zijn ze traag en slijten ze snel. De voorspelling is enkel voor de volgende drie ronden zeker.',
    fr: 'Sur piste mouillée, il faut des pneus pluie. Sur le sec, ils sont lents et s’usent vite. La météo n’est sûre que pour les trois prochains tours.',
    de: 'Auf nasser Strecke brauchst du Regenreifen. Auf trockener sind sie langsam und nutzen sich schnell ab. Die Vorhersage ist nur für die nächsten drei Runden sicher.'
  },
  ruleSafety: {
    en: 'After some crashes the safety car comes out. Everyone drives slowly then, so a stop costs less time.',
    nl: 'Na sommige crashes komt de safetycar op de baan. Dan rijdt iedereen traag en kost een stop minder tijd.',
    fr: 'Après certains accidents, la voiture de sécurité entre en piste. Tout le monde roule lentement, et un arrêt coûte moins de temps.',
    de: 'Nach manchen Unfällen kommt das Safety-Car. Dann fahren alle langsam, und ein Stopp kostet weniger Zeit.'
  },
  ruleMoney: {
    en: 'Between races you spend the prize money on better parts, a workshop and drivers. The other teams improve too.',
    nl: 'Tussen de races geef je het prijzengeld uit aan betere onderdelen, een werkplaats en rijders. De andere teams worden ook beter.',
    fr: 'Entre les courses, vous investissez les primes dans de meilleures pièces, un atelier et des pilotes. Les autres écuries progressent aussi.',
    de: 'Zwischen den Rennen steckst du das Preisgeld in bessere Teile, eine Werkstatt und Fahrer. Die anderen Teams werden auch besser.'
  },
  rulePoints: {
    en: 'The winner gets 30 points, number two 25, and so on down to 1 for number sixteen. A car that does not finish gets nothing. The points of both cars together are your score.',
    nl: 'De winnaar krijgt 30 punten, de tweede 25, en zo verder tot 1 voor de zestiende. Een wagen die uitvalt krijgt niets. De punten van je twee wagens samen zijn je score.',
    fr: 'Le vainqueur reçoit 30 points, le deuxième 25, et ainsi de suite jusqu’à 1 pour le seizième. Une voiture qui abandonne ne reçoit rien. Les points de vos deux voitures forment votre score.',
    de: 'Der Sieger bekommt 30 Punkte, der Zweite 25, und so weiter bis 1 für den Sechzehnten. Wer ausscheidet, bekommt nichts. Die Punkte deiner beiden Autos zusammen sind dein Ergebnis.'
  },
  ruleKeys: {
    en: 'On a keyboard: space pauses, 1 to 3 set the speed. Q, W, E and R are for the first car, A, S, D and F for the second.',
    nl: 'Op een toetsenbord: spatie is pauze, 1 tot 3 kiezen de snelheid. Q, W, E en R zijn voor de eerste wagen, A, S, D en F voor de tweede.',
    fr: 'Au clavier : espace pour la pause, 1 à 3 pour la vitesse. Q, W, E et R pour la première voiture, A, S, D et F pour la seconde.',
    de: 'Auf der Tastatur: Leertaste für Pause, 1 bis 3 für das Tempo. Q, W, E und R für das erste Auto, A, S, D und F für das zweite.'
  },

  /* ---------- Holding a choice, see help.js ----------
     help + the name of the choice, with a capital */
  holdHint: { en: 'Hold any choice to see what it does.', nl: 'Houd een keuze ingedrukt om te zien wat ze doet.', fr: 'Maintenez un choix appuyé pour voir son effet.', de: 'Halte eine Auswahl gedrückt, um zu sehen, was sie bewirkt.' },
  ruleHold: {
    en: 'Hold a button, a bar or the map for a moment to read what it does. The race waits meanwhile. With a mouse you can also use the right button.',
    nl: 'Houd een knop, een balk of de kaart even ingedrukt om te lezen wat ze doet. De race wacht intussen. Met een muis kan ook de rechterknop.',
    fr: 'Maintenez un bouton, une barre ou la carte appuyés un instant pour lire leur effet. La course attend pendant ce temps. Avec une souris, le bouton droit marche aussi.',
    de: 'Halte einen Knopf, einen Balken oder die Karte kurz gedrückt, um zu lesen, was sie bedeuten. Das Rennen wartet so lange. Mit der Maus geht auch die rechte Taste.'
  },
  gameSpeed: { en: 'Speed of the game', nl: 'Snelheid van het spel', fr: 'Vitesse du jeu', de: 'Tempo des Spiels' },
  mapTitle: { en: 'The map', nl: 'De kaart', fr: 'La carte', de: 'Die Karte' },
  tyreWear: { en: 'Tyre wear', nl: 'Slijtage van de banden', fr: 'Usure des pneus', de: 'Reifenabnutzung' },

  helpTyreSoft: {
    en: 'The fastest tyre: about half a second per lap quicker than medium. It wears out first, so you stop earlier. Good for a short stretch or to win places at the start.',
    nl: 'De snelste band: ongeveer een halve seconde per ronde sneller dan medium. Hij is het eerst versleten, dus je stopt vroeger. Goed voor een kort stuk of om bij de start plaatsen te winnen.',
    fr: 'Le pneu le plus rapide : environ une demi-seconde par tour de mieux que le médium. Il s’use le premier, donc vous vous arrêtez plus tôt. Bon pour un relais court ou pour gagner des places au départ.',
    de: 'Der schnellste Reifen: etwa eine halbe Sekunde pro Runde schneller als Mittel. Er ist zuerst abgenutzt, also stoppst du früher. Gut für einen kurzen Abschnitt oder um am Start Plätze zu gewinnen.'
  },
  helpTyreMedium: {
    en: 'In between: half a second per lap slower than soft, half a second quicker than hard. A safe choice if you are not sure.',
    nl: 'Ertussenin: een halve seconde per ronde trager dan zacht, een halve seconde sneller dan hard. Een veilige keuze als je twijfelt.',
    fr: 'Entre les deux : une demi-seconde par tour de moins bien que le tendre, une demi-seconde de mieux que le dur. Un choix sûr en cas de doute.',
    de: 'Dazwischen: eine halbe Sekunde pro Runde langsamer als Weich, eine halbe schneller als Hart. Eine sichere Wahl, wenn du zweifelst.'
  },
  helpTyreHard: {
    en: 'The slowest dry tyre, about one second per lap behind soft, but it lasts the longest. Good for a long stretch without a stop.',
    nl: 'De traagste droogweerband, ongeveer een seconde per ronde trager dan zacht, maar hij gaat het langst mee. Goed voor een lang stuk zonder stop.',
    fr: 'Le pneu sec le plus lent, environ une seconde par tour derrière le tendre, mais il dure le plus longtemps. Bon pour un long relais sans arrêt.',
    de: 'Der langsamste Trockenreifen, etwa eine Sekunde pro Runde hinter Weich, aber er hält am längsten. Gut für einen langen Abschnitt ohne Stopp.'
  },
  helpTyreRain: {
    en: 'Only for a wet track. There the other tyres slide and lose many seconds per lap. On a dry track this one is about five seconds per lap slower and wears out fast.',
    nl: 'Enkel voor een natte baan. Daar glijden de andere banden weg en verliezen ze vele seconden per ronde. Op een droge baan is deze ongeveer vijf seconden per ronde trager en slijt hij snel.',
    fr: 'Seulement pour une piste mouillée. Les autres pneus y glissent et perdent beaucoup de secondes par tour. Sur le sec, celui-ci perd environ cinq secondes par tour et s’use vite.',
    de: 'Nur für eine nasse Strecke. Dort rutschen die anderen Reifen und verlieren viele Sekunden pro Runde. Auf trockener Strecke ist dieser etwa fünf Sekunden pro Runde langsamer und nutzt sich schnell ab.'
  },
  tyreLasts: {
    en: ['Here a new one stays good for about {n} lap.', 'Here a new one stays good for about {n} laps.'], nl: ['Hier blijft een nieuwe ongeveer {n} ronde goed.', 'Hier blijft een nieuwe ongeveer {n} ronden goed.'],
    fr: ['Ici, un pneu neuf reste bon environ {n} tour.', 'Ici, un pneu neuf reste bon environ {n} tours.'], de: ['Hier bleibt ein neuer etwa {n} Runde gut.', 'Hier bleibt ein neuer etwa {n} Runden gut.']
  },
  helpSave: {
    en: 'Drive calmly: about 0.7 seconds per lap slower, but the tyres wear a third less and there is less trouble. Use it to reach the finish on old tyres, or to cool a hot engine.',
    nl: 'Rustig rijden: ongeveer 0,7 seconden per ronde trager, maar de banden slijten een derde minder en er is minder pech. Gebruik het om met oude banden de finish te halen, of om een hete motor te koelen.',
    fr: 'Rouler calmement : environ 0,7 seconde par tour de perdue, mais les pneus s’usent un tiers de moins et il y a moins d’ennuis. Utile pour finir avec des pneus usés ou refroidir un moteur trop chaud.',
    de: 'Ruhig fahren: etwa 0,7 Sekunden pro Runde langsamer, aber die Reifen nutzen sich ein Drittel weniger ab und es gibt weniger Pech. Gut, um mit alten Reifen ins Ziel zu kommen oder einen heißen Motor zu kühlen.'
  },
  helpNormal: {
    en: 'The balance between speed and tyres. Leave it here if there is no reason for something else.',
    nl: 'Het evenwicht tussen snelheid en banden. Laat het hierop staan als er geen reden is voor iets anders.',
    fr: 'L’équilibre entre vitesse et pneus. Restez ici s’il n’y a pas de raison de changer.',
    de: 'Das Gleichgewicht zwischen Tempo und Reifen. Bleib dabei, wenn es keinen Grund für etwas anderes gibt.'
  },
  helpPush: {
    en: 'As fast as possible: about 0.8 seconds per lap quicker, but the tyres wear 40% faster and mistakes come twice as often. Use it to overtake, or in the last laps before a stop.',
    nl: 'Zo snel mogelijk: ongeveer 0,8 seconden per ronde sneller, maar de banden slijten 40% vlugger en er zijn dubbel zoveel fouten. Gebruik het om in te halen, of in de laatste ronden voor een stop.',
    fr: 'Aussi vite que possible : environ 0,8 seconde par tour de gagnée, mais les pneus s’usent 40 % plus vite et les erreurs sont deux fois plus fréquentes. Utile pour dépasser, ou dans les derniers tours avant un arrêt.',
    de: 'So schnell wie möglich: etwa 0,8 Sekunden pro Runde schneller, aber die Reifen nutzen sich 40 % schneller ab und Fehler kommen doppelt so oft. Gut zum Überholen oder in den letzten Runden vor einem Stopp.'
  },
  helpToPit: {
    en: 'Fetch new tyres. You choose which ones first, and the car comes in at the end of this lap. Best around 70% wear, when it starts to rain, or behind the safety car.',
    nl: 'Nieuwe banden halen. Je kiest eerst welke, en de wagen komt binnen op het einde van deze ronde. Het best rond 70% slijtage, als het begint te regenen, of achter de safetycar.',
    fr: 'Chercher des pneus neufs. Vous choisissez d’abord lesquels, puis la voiture rentre à la fin de ce tour. Idéal vers 70 % d’usure, quand la pluie arrive ou derrière la voiture de sécurité.',
    de: 'Neue Reifen holen. Du wählst zuerst, welche, und das Auto kommt am Ende dieser Runde herein. Am besten bei etwa 70 % Abnutzung, wenn es zu regnen beginnt oder hinter dem Safety-Car.'
  },
  stopCosts: { en: 'A stop costs about {n} seconds here.', nl: 'Een stop kost hier ongeveer {n} seconden.', fr: 'Un arrêt coûte ici environ {n} secondes.', de: 'Ein Stopp kostet hier etwa {n} Sekunden.' },
  helpNoStop: { en: 'Back to the other buttons. The car stays on the track.', nl: 'Terug naar de andere knoppen. De wagen blijft op de baan.', fr: 'Retour aux autres boutons. La voiture reste en piste.', de: 'Zurück zu den anderen Knöpfen. Das Auto bleibt auf der Strecke.' },
  helpGameSpeed: { en: 'How fast you watch the race. It changes nothing for the cars. At 1× you have the most time to think.', nl: 'Hoe snel je de race bekijkt. Voor de wagens verandert er niets. Bij 1× heb je de meeste tijd om na te denken.', fr: 'La vitesse à laquelle vous regardez la course. Rien ne change pour les voitures. À 1×, vous avez le plus de temps pour réfléchir.', de: 'Wie schnell du das Rennen siehst. Für die Autos ändert sich nichts. Bei 1× hast du am meisten Zeit zum Nachdenken.' },
  helpPlayPause: { en: 'Stops the race so that you can think. You can also give orders while it stands still.', nl: 'Zet de race stil zodat je kan nadenken. Ook dan kan je opdrachten geven.', fr: 'Arrête la course pour vous laisser réfléchir. Vous pouvez aussi donner des ordres pendant ce temps.', de: 'Hält das Rennen an, damit du nachdenken kannst. Auch dann kannst du Anweisungen geben.' },
  helpWing: {
    en: 'A small wing is faster on the straights and helps you overtake. A large one is faster in corners. Every track has its own best wing: try − and + until the lap time is as low as possible. It counts for both cars.',
    nl: 'Een kleine vleugel is sneller op het rechte stuk en helpt bij het inhalen. Een grote is sneller in bochten. Elk circuit heeft zijn eigen beste vleugel: probeer − en + tot de rondetijd zo laag mogelijk is. Hij telt voor beide wagens.',
    fr: 'Un petit aileron est plus rapide en ligne droite et aide à dépasser. Un grand est plus rapide en virage. Chaque circuit a son meilleur aileron : essayez − et + jusqu’au temps au tour le plus bas. Il vaut pour les deux voitures.',
    de: 'Ein kleiner Flügel ist auf Geraden schneller und hilft beim Überholen. Ein großer ist in Kurven schneller. Jede Strecke hat ihren besten Flügel: Probiere − und +, bis die Rundenzeit so niedrig wie möglich ist. Er gilt für beide Autos.'
  },
  helpSponsor: {
    en: 'You choose one goal. Reach it in this race and the sponsor pays the amount next to it. Miss it and you get nothing, but you lose nothing either. A harder goal pays more.',
    nl: 'Je kiest één doel. Haal je het in deze race, dan betaalt de sponsor het bedrag ernaast. Mis je het, dan krijg je niets, maar je verliest ook niets. Een moeilijker doel levert meer op.',
    fr: 'Vous choisissez un objectif. S’il est atteint dans cette course, le sponsor paie le montant indiqué. Sinon vous ne recevez rien, mais vous ne perdez rien non plus. Un objectif plus difficile rapporte plus.',
    de: 'Du wählst ein Ziel. Erreichst du es in diesem Rennen, zahlt der Sponsor den Betrag daneben. Verfehlst du es, bekommst du nichts, verlierst aber auch nichts. Ein schwereres Ziel bringt mehr.'
  },
  helpEngine: { en: 'Makes both cars faster on the straights and helps with overtaking.', nl: 'Maakt beide wagens sneller op de rechte stukken en helpt bij het inhalen.', fr: 'Rend les deux voitures plus rapides en ligne droite et aide à dépasser.', de: 'Macht beide Autos auf den Geraden schneller und hilft beim Überholen.' },
  helpAero: { en: 'Presses the cars to the road, so both are faster in fast corners.', nl: 'Drukt de wagens tegen de baan, zodat beide sneller zijn in snelle bochten.', fr: 'Plaque les voitures au sol : les deux sont plus rapides dans les virages rapides.', de: 'Drückt die Autos auf die Straße, so sind beide in schnellen Kurven schneller.' },
  helpGrip: { en: 'Makes both cars faster in slow corners, and the tyres last longer.', nl: 'Maakt beide wagens sneller in trage bochten, en de banden gaan langer mee.', fr: 'Rend les deux voitures plus rapides dans les virages lents, et les pneus durent plus longtemps.', de: 'Macht beide Autos in langsamen Kurven schneller, und die Reifen halten länger.' },
  helpSturdy: { en: 'The engine overheats or breaks less often. It does not make the cars faster, but a car that stops earns no points.', nl: 'De motor raakt minder vaak oververhit of stuk. De wagens worden er niet sneller van, maar een wagen die uitvalt, krijgt geen punten.', fr: 'Le moteur surchauffe ou casse moins souvent. Les voitures ne sont pas plus rapides, mais une voiture qui abandonne ne marque pas de points.', de: 'Der Motor wird seltener zu heiß oder geht seltener kaputt. Die Autos werden nicht schneller, aber ein Auto, das ausfällt, holt keine Punkte.' },
  helpCrew: { en: 'The mechanics change tyres a little faster, and a wheel gets stuck less often.', nl: 'De mecaniciens wisselen de banden iets sneller, en er blijft minder vaak een wiel vastzitten.', fr: 'Les mécaniciens changent les pneus un peu plus vite, et une roue se bloque moins souvent.', de: 'Die Mechaniker wechseln die Reifen etwas schneller, und seltener klemmt ein Rad.' },
  partGain: { en: 'One improvement: about {n} s per lap faster on the coming track.', nl: 'Eén verbetering: ongeveer {n} s per ronde sneller op het volgende circuit.', fr: 'Une amélioration : environ {n} s par tour de gagnée sur le prochain circuit.', de: 'Eine Verbesserung: etwa {n} s pro Runde schneller auf der nächsten Strecke.' },
  helpWorkshop: { en: 'Costs money now and makes every later improvement cheaper, also in the next seasons. So it pays off most early in the game.', nl: 'Kost nu geld en maakt elke latere verbetering goedkoper, ook in de volgende seizoenen. Vroeg in het spel levert dat dus het meest op.', fr: 'Coûte de l’argent maintenant et rend chaque amélioration future moins chère, même les saisons suivantes. C’est donc le plus rentable en début de partie.', de: 'Kostet jetzt Geld und macht jede spätere Verbesserung billiger, auch in den nächsten Saisons. Früh im Spiel lohnt es sich also am meisten.' },
  helpSpeed: { en: 'How fast a lap is. This skill counts the most, in every race.', nl: 'Hoe snel een ronde is. Deze vaardigheid telt het zwaarst, in elke race.', fr: 'La vitesse sur un tour. C’est la qualité la plus importante, à chaque course.', de: 'Wie schnell eine Runde ist. Diese Fähigkeit zählt am meisten, in jedem Rennen.' },
  helpCare: { en: 'With a gentle driver the tyres last longer, so the pit stop can come later.', nl: 'Bij een zachte rijder gaan de banden langer mee, dus de pitstop kan later komen.', fr: 'Avec un pilote doux, les pneus durent plus longtemps et l’arrêt peut attendre.', de: 'Bei schonender Fahrweise halten die Reifen länger, also kann der Stopp später kommen.' },
  helpRainSkill: { en: 'Loses less time and makes fewer mistakes on a wet track. In a dry race it does nothing.', nl: 'Verliest minder tijd en maakt minder fouten op een natte baan. In een droge race doet het niets.', fr: 'Perd moins de temps et fait moins d’erreurs sur piste mouillée. Sans effet sur piste sèche.', de: 'Verliert auf nasser Strecke weniger Zeit und macht weniger Fehler. In einem trockenen Rennen ohne Wirkung.' },
  helpFight: { en: 'Overtakes more easily, is harder to overtake, and starts faster.', nl: 'Haalt vlotter in, is moeilijker in te halen en start sneller.', fr: 'Dépasse plus facilement, se laisse moins dépasser et démarre plus vite.', de: 'Überholt leichter, wird schwerer überholt und startet schneller.' },
  helpForHire: {
    en: 'The new driver takes the seat of the driver on the button. You pay the amount once, and the salary after every race. A green + means better than your own driver, a red − worse.',
    nl: 'De nieuwe rijder krijgt de plaats van de rijder op de knop. Je betaalt het bedrag één keer, en het loon na elke race. Een groene + is beter dan je eigen rijder, een rode − slechter.',
    fr: 'Le nouveau pilote prend la place de celui indiqué sur le bouton. Vous payez le montant une fois, et le salaire après chaque course. Un + vert : mieux que votre pilote, un − rouge : moins bien.',
    de: 'Der neue Fahrer bekommt den Platz des Fahrers auf dem Knopf. Du zahlst den Betrag einmal und das Gehalt nach jedem Rennen. Ein grünes + ist besser als dein Fahrer, ein rotes − schlechter.'
  },
  helpTabRace: { en: 'The coming track. Here you set the wing and choose a goal for the sponsor.', nl: 'Het volgende circuit. Hier stel je de vleugel in en kies je een doel voor de sponsor.', fr: 'Le prochain circuit. Ici, vous réglez l’aileron et choisissez un objectif pour le sponsor.', de: 'Die nächste Strecke. Hier stellst du den Flügel ein und wählst ein Ziel für den Sponsor.' },
  helpTabGarage: { en: 'Here you spend money on a better car. Do this before almost every race, because the other teams improve too.', nl: 'Hier geef je geld uit aan een betere wagen. Doe dat voor bijna elke race, want de andere teams worden ook beter.', fr: 'Ici, vous dépensez l’argent pour une meilleure voiture. Faites-le avant presque chaque course, car les autres écuries progressent aussi.', de: 'Hier gibst du Geld für ein besseres Auto aus. Mach das vor fast jedem Rennen, denn die anderen Teams werden auch besser.' },
  helpTabDrivers: { en: 'What your two drivers are good at, and who you can hire in their place.', nl: 'Waar je twee rijders goed in zijn, en wie je in hun plaats kan aanwerven.', fr: 'Les points forts de vos deux pilotes, et qui vous pouvez engager à leur place.', de: 'Was deine beiden Fahrer gut können und wen du an ihrer Stelle verpflichten kannst.' },
  helpTabTable: { en: 'The points of all teams and drivers this season.', nl: 'De punten van alle teams en rijders dit seizoen.', fr: 'Les points de toutes les écuries et de tous les pilotes cette saison.', de: 'Die Punkte aller Teams und Fahrer in dieser Saison.' },
  helpToQualifying: { en: 'Every car drives one fast lap. The fastest one starts in front. After this you can no longer change the wing, the car or the drivers for this race.', nl: 'Elke wagen rijdt één snelle ronde. De snelste start vooraan. Daarna kan je de vleugel, de wagen en de rijders voor deze race niet meer veranderen.', fr: 'Chaque voiture fait un tour rapide. La plus rapide part devant. Ensuite, vous ne pouvez plus changer l’aileron, la voiture ni les pilotes pour cette course.', de: 'Jedes Auto fährt eine schnelle Runde. Das schnellste startet vorne. Danach kannst du Flügel, Auto und Fahrer für dieses Rennen nicht mehr ändern.' },
  helpStartRace: { en: 'The race begins with the tyres you chose. You can still stop for others during the race.', nl: 'De race begint met de banden die je koos. Tijdens de race kan je nog altijd stoppen voor andere.', fr: 'La course commence avec les pneus choisis. Vous pourrez encore vous arrêter pour en changer.', de: 'Das Rennen beginnt mit den gewählten Reifen. Während des Rennens kannst du immer noch für andere stoppen.' },
  helpGoFurther: { en: 'To the next step of the game.', nl: 'Naar de volgende stap van het spel.', fr: 'Vers la prochaine étape du jeu.', de: 'Zum nächsten Schritt des Spiels.' },
  helpNextSeason: { en: 'Everyone gets a year older, the cars move closer together, and all points start from zero. Drivers of other teams can only be hired before this.', nl: 'Iedereen wordt een jaar ouder, de wagens komen dichter bij elkaar en alle punten beginnen weer op nul. Rijders van andere teams kan je enkel hiervoor aanwerven.', fr: 'Tout le monde vieillit d’un an, les voitures se rapprochent et les points repartent de zéro. Les pilotes d’autres écuries ne peuvent être engagés qu’avant.', de: 'Alle werden ein Jahr älter, die Autos rücken näher zusammen und alle Punkte beginnen bei null. Fahrer anderer Teams kannst du nur vorher verpflichten.' },
  helpMapTitle: { en: 'Every dot is a car. Yours are larger and have a name. Cars overtake at the orange dots. The arrow shows which way they drive.', nl: 'Elke stip is een wagen. Die van jou zijn groter en hebben een naam. Inhalen gebeurt bij de oranje stippen. De pijl toont in welke richting ze rijden.', fr: 'Chaque point est une voiture. Les vôtres sont plus grandes et portent un nom. On dépasse aux points orange. La flèche montre le sens de la course.', de: 'Jeder Punkt ist ein Auto. Deine sind größer und haben einen Namen. Überholt wird an den orangen Punkten. Der Pfeil zeigt die Fahrtrichtung.' },
  helpRanking: { en: 'Who is in front right now. The number is how many seconds a car is behind the one above it, and the circle shows its tyres.', nl: 'Wie er nu vooraan rijdt. Het getal is hoeveel seconden een wagen achter die erboven zit, en het rondje toont zijn banden.', fr: 'Qui est devant en ce moment. Le nombre indique l’écart en secondes avec la voiture du dessus, et le rond montre ses pneus.', de: 'Wer gerade vorne liegt. Die Zahl sagt, wie viele Sekunden ein Auto hinter dem darüber liegt, und der Kreis zeigt seine Reifen.' },
  helpTyreWear: { en: 'How far this tyre is worn. Up to about 70% it slows down little by little, after that very quickly. That is the moment for a pit stop.', nl: 'Hoever deze band versleten is. Tot ongeveer 70% wordt hij beetje bij beetje trager, daarna heel snel. Dat is het moment voor een pitstop.', fr: 'L’usure de ce pneu. Jusqu’à 70 % environ, il ralentit peu à peu, ensuite très vite. C’est le moment de s’arrêter.', de: 'Wie weit dieser Reifen abgenutzt ist. Bis etwa 70 % wird er nach und nach langsamer, danach sehr schnell. Das ist der Moment für einen Stopp.' },
  helpShowAdvice: { en: 'The owl works out the fastest tyres and stops, with the weather that is expected. It does not look at the cars around you, so you can sometimes do better. You can switch it off in the menu.', nl: 'De uil berekent de snelste banden en stops, met het weer dat verwacht wordt. Ze kijkt niet naar de wagens rondom je, dus soms kan jij het beter. Uitzetten kan in het menu.', fr: 'Le hibou calcule les pneus et les arrêts les plus rapides, avec la météo prévue. Il ne regarde pas les voitures autour de vous, donc vous pouvez parfois faire mieux. Il se désactive dans le menu.', de: 'Die Eule berechnet die schnellsten Reifen und Stopps mit dem erwarteten Wetter. Sie achtet nicht auf die Autos um dich herum, manchmal kannst du es also besser. Im Menü lässt sie sich abschalten.' },
  helpWeather: { en: 'The laps from left to right: a sun is dry, a drop is rain. The next three laps are certain. A light drop further on may come earlier, later or not at all.', nl: 'De ronden van links naar rechts: een zon is droog, een druppel is regen. De volgende drie ronden zijn zeker. Een lichte druppel verderop kan vroeger, later of helemaal niet komen.', fr: 'Les tours de gauche à droite : un soleil pour le sec, une goutte pour la pluie. Les trois prochains tours sont sûrs. Une goutte claire plus loin peut arriver plus tôt, plus tard ou pas du tout.', de: 'Die Runden von links nach rechts: Sonne heißt trocken, Tropfen heißt Regen. Die nächsten drei Runden sind sicher. Ein heller Tropfen weiter hinten kann früher, später oder gar nicht kommen.' },
  helpGrid: { en: 'The order at the start, with the lap time in qualifying. Your cars are marked.', nl: 'De volgorde bij de start, met de rondetijd in de kwalificatie. Jouw wagens zijn gemarkeerd.', fr: 'L’ordre au départ, avec le temps des qualifications. Vos voitures sont marquées.', de: 'Die Reihenfolge am Start mit der Rundenzeit aus der Qualifikation. Deine Autos sind markiert.' },

  /* ---------- The first race with Tijl, see lesson.js ---------- */
  lesson: { en: 'First race with Tijl', nl: 'Eerste race met Tijl', fr: 'Première course avec Tijl', de: 'Erstes Rennen mit Tijl' },
  aboutLesson: { en: 'New here? The owl shows you how it works', nl: 'Nieuw hier? De uil toont hoe het werkt', fr: 'Nouveau ici ? Le hibou vous montre tout', de: 'Neu hier? Die Eule zeigt, wie es geht' },
  lessonNext: { en: 'Next', nl: 'Verder', fr: 'Suivant', de: 'Weiter' },
  lessonHello: { en: 'Hello, I am Tijl. You lead a team with two cars. They drive by themselves, you make the choices. We do a short race of 12 laps together.', nl: 'Hallo, ik ben Tijl. Je leidt een team met twee wagens. Ze rijden vanzelf, jij maakt de keuzes. Samen doen we een korte race van 12 ronden.', fr: 'Bonjour, je suis Tijl. Vous dirigez une écurie de deux voitures. Elles roulent toutes seules, vous faites les choix. Faisons ensemble une course courte de 12 tours.', de: 'Hallo, ich bin Tijl. Du leitest ein Team mit zwei Autos. Sie fahren von selbst, du triffst die Entscheidungen. Wir fahren zusammen ein kurzes Rennen über 12 Runden.' },
  lessonWing: { en: 'First the wing. Tap − and + and look for the lowest lap time. Then go to qualifying.', nl: 'Eerst de vleugel. Tik op − en + en zoek de laagste rondetijd. Ga dan naar de kwalificatie.', fr: 'D’abord l’aileron. Touchez − et + pour trouver le temps au tour le plus bas. Allez ensuite aux qualifications.', de: 'Zuerst der Flügel. Tippe auf − und + und suche die niedrigste Rundenzeit. Geh dann zur Qualifikation.' },
  lessonTyres: { en: 'You know your places at the start now. Next the tyres: soft is fast but wears out quickly, hard is slow but lasts. Give your first car soft tyres.', nl: 'Je kent nu je startplaatsen. Dan de banden: zacht is snel maar slijt vlug, hard is traag maar gaat lang mee. Geef je eerste wagen zachte banden.', fr: 'Vous connaissez vos places au départ. Maintenant les pneus : le tendre est rapide mais s’use vite, le dur est lent mais dure. Donnez des pneus tendres à votre première voiture.', de: 'Du kennst jetzt deine Startplätze. Nun die Reifen: Weich ist schnell, aber bald abgenutzt, Hart ist langsam, hält aber lange. Gib deinem ersten Auto weiche Reifen.' },
  lessonHold: { en: 'Now hold your finger on one of these tyres. This works on every choice, so you never have to guess.', nl: 'Houd nu je vinger op een van deze banden. Dat werkt bij elke keuze, dus je hoeft nooit te gokken.', fr: 'Maintenant, gardez le doigt sur un de ces pneus. Cela marche pour chaque choix : plus besoin de deviner.', de: 'Halte jetzt deinen Finger auf einem dieser Reifen. Das geht bei jeder Auswahl, du musst also nie raten.' },
  lessonStart: { en: 'Your second car keeps its medium tyres, so you can compare them. Start the race!', nl: 'Je tweede wagen houdt zijn mediumbanden, zo kan je vergelijken. Start de race!', fr: 'Votre deuxième voiture garde ses pneus médium, pour comparer. Lancez la course !', de: 'Dein zweites Auto behält die mittleren Reifen, so kannst du vergleichen. Starte das Rennen!' },
  lessonMap: { en: 'The two large dots with a name are yours. Cars overtake at the orange dots. Next to the map you see who is in front.', nl: 'De twee grote stippen met een naam zijn van jou. Inhalen gebeurt bij de oranje stippen. Naast de kaart zie je wie vooraan rijdt.', fr: 'Les deux gros points avec un nom sont à vous. On dépasse aux points orange. À côté de la carte, vous voyez qui est devant.', de: 'Die zwei großen Punkte mit Namen gehören dir. Überholt wird an den orangen Punkten. Neben der Karte siehst du, wer vorne liegt.' },
  lessonPush: { en: 'This is your first car: its place, the gap to the car ahead, and how worn its tyres are. It will stop soon anyway, so tap Push.', nl: 'Dit is je eerste wagen: zijn plaats, de afstand tot de wagen ervoor en hoe versleten zijn banden zijn. Hij stopt toch gauw, dus tik op Vol gas.', fr: 'Voici votre première voiture : sa place, l’écart avec celle de devant et l’usure des pneus. Elle s’arrêtera bientôt, alors touchez Attaquer.', de: 'Das ist dein erstes Auto: sein Platz, der Abstand zum Auto davor und wie abgenutzt die Reifen sind. Es stoppt ohnehin bald, also tippe auf Angriff.' },
  lessonPit: { en: 'The soft tyres are half worn, and above 70% they get very slow. Tap Pit stop and choose Medium, which lasts to the finish. In a dry race every car must use two kinds.', nl: 'De zachte banden zijn half versleten, en boven 70% worden ze heel traag. Tik op Pitstop en kies Medium, die halen de finish. In een droge race moet elke wagen twee soorten gebruiken.', fr: 'Les pneus tendres sont à moitié usés, et au-delà de 70 % ils deviennent très lents. Touchez Arrêt et choisissez Médium, qui tient jusqu’à l’arrivée. Sur le sec, chaque voiture doit utiliser deux types.', de: 'Die weichen Reifen sind halb abgenutzt, und über 70 % werden sie sehr langsam. Tippe auf Stopp und wähle Mittel, das hält bis ins Ziel. In einem trockenen Rennen braucht jedes Auto zwei Sorten.' },
  lessonBack: { en: 'Back on fresh tyres. The stop cost places, but the others still have to stop too. These tyres must last, so tap Normal. With 3× or 8× below the race goes faster.', nl: 'Terug op verse banden. De stop kostte plaatsen, maar de anderen moeten ook nog stoppen. Deze banden moeten lang mee, dus tik op Gewoon. Met 3× of 8× onderaan gaat de race sneller.', fr: 'De retour avec des pneus neufs. L’arrêt a coûté des places, mais les autres doivent encore s’arrêter. Ces pneus doivent durer : touchez Normal. Avec 3× ou 8× en bas, la course va plus vite.', de: 'Zurück auf frischen Reifen. Der Stopp hat Plätze gekostet, aber die anderen müssen auch noch stoppen. Diese Reifen müssen lange halten, also tippe auf Normal. Mit 3× oder 8× unten läuft das Rennen schneller.' },
  lessonOwl: { en: 'For your second car I say when to stop, next to its tyres. That time is now. Tap Pit stop and choose the tyres I name.', nl: 'Bij je tweede wagen zeg ik wanneer je stopt, naast zijn banden. Dat is nu. Tik op Pitstop en kies de banden die ik noem.', fr: 'Pour votre deuxième voiture, je dis quand s’arrêter, à côté des pneus. C’est maintenant. Touchez Arrêt et choisissez les pneus que j’indique.', de: 'Bei deinem zweiten Auto sage ich neben den Reifen, wann du stoppst. Das ist jetzt. Tippe auf Stopp und wähle die Reifen, die ich nenne.' },
  lessonResult: { en: 'Well done! That was a whole race. In a season you also earn money for a better car and better drivers. And if you are ever unsure: hold the choice.', nl: 'Goed gedaan! Dat was een hele race. In een seizoen verdien je ook geld voor een betere wagen en betere rijders. En twijfel je ooit: houd de keuze ingedrukt.', fr: 'Bravo ! C’était une course complète. Dans une saison, vous gagnez aussi de l’argent pour une meilleure voiture et de meilleurs pilotes. Et en cas de doute, maintenez le choix appuyé.', de: 'Gut gemacht! Das war ein ganzes Rennen. In einer Saison verdienst du auch Geld für ein besseres Auto und bessere Fahrer. Und wenn du unsicher bist: Halte die Auswahl gedrückt.' },

  // Statistics
  statRaces: { en: 'Races', nl: 'Races', fr: 'Courses', de: 'Rennen' },
  statWins: { en: 'Wins', nl: 'Zeges', fr: 'Victoires', de: 'Siege' },
  statPodiums: { en: 'Podiums', nl: 'Podiums', fr: 'Podiums', de: 'Podeste' },
  statTitles: { en: 'Titles', nl: 'Titels', fr: 'Titres', de: 'Titel' }
};
