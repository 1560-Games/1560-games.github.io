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
  full: { en: 'Best', nl: 'Klaar', fr: 'Au max', de: 'Fertig' },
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
  crashed: { en: '{name} has crashed', nl: '{name} is gecrasht', fr: '{name} est sorti de la piste', de: '{name} hatte einen Unfall' },
  brokeDown: { en: '{name} has engine trouble and stops', nl: '{name} stopt met motorpech', fr: '{name} s’arrête, moteur cassé', de: '{name} muss mit Motorschaden aufgeben' },
  isHot: { en: '{name}: engine too hot! Save for three laps, or it may break.', nl: '{name}: motor te heet! Spaar drie ronden, of hij gaat misschien stuk.', fr: '{name} : moteur trop chaud ! Ménagez-le trois tours, sinon il risque de casser.', de: '{name}: Motor zu heiß! Schone ihn drei Runden, sonst geht er vielleicht kaputt.' },
  isCool: { en: '{name}: the engine is fine again', nl: '{name}: de motor is weer in orde', fr: '{name} : le moteur va mieux', de: '{name}: Der Motor ist wieder in Ordnung' },
  slips: { en: '{name} goes wide and loses time', nl: '{name} gaat te wijd en verliest tijd', fr: '{name} élargit et perd du temps', de: '{name} kommt von der Linie ab und verliert Zeit' },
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
    fr: 'Dans une course sèche, chaque voiture doit utiliser deux types de pneus. Sinon, elle reçoit 30 secondes de pénalité.',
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

  // Statistics
  statRaces: { en: 'Races', nl: 'Races', fr: 'Courses', de: 'Rennen' },
  statWins: { en: 'Wins', nl: 'Zeges', fr: 'Victoires', de: 'Siege' },
  statPodiums: { en: 'Podiums', nl: 'Podiums', fr: 'Podiums', de: 'Podeste' },
  statTitles: { en: 'Titles', nl: 'Titels', fr: 'Titres', de: 'Titel' }
};
