/*
  Untangle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Untangle', nl: 'Ontwarren', fr: 'Démêler', de: 'Entwirren' },
  aboutClassic: { en: 'Drag until no lines cross', nl: 'Sleep tot er geen lijnen meer kruisen', fr: 'Déplacez jusqu’à ce que rien ne se croise', de: 'Ziehe, bis sich keine Linien kreuzen' },
  legend: {
    en: 'Drag a point to another place. Its lines come along.',
    nl: 'Sleep een punt naar een andere plaats. De lijnen gaan mee.',
    fr: 'Faites glisser un point ailleurs. Ses lignes le suivent.',
    de: 'Ziehe einen Punkt an eine andere Stelle. Seine Linien kommen mit.'
  },
  rule1: {
    en: 'Move the points until no two lines cross.',
    nl: 'Verplaats de punten tot geen twee lijnen elkaar kruisen.',
    fr: 'Déplacez les points jusqu’à ce qu’aucune ligne n’en croise une autre.',
    de: 'Verschiebe die Punkte, bis sich keine zwei Linien kreuzen.'
  },
  rule2: {
    en: 'Every point can go anywhere on the board.',
    nl: 'Elk punt mag overal op het bord staan.',
    fr: 'Chaque point peut aller n’importe où sur la grille.',
    de: 'Jeder Punkt darf überall auf dem Feld stehen.'
  },
  rule3: {
    en: 'A line may not run through a point that it does not belong to.',
    nl: 'Een lijn mag niet door een punt lopen waar ze niet bij hoort.',
    fr: 'Une ligne ne peut pas passer par un point qui n’est pas à elle.',
    de: 'Eine Linie darf nicht durch einen Punkt laufen, zu dem sie nicht gehört.'
  },
  touchRule: {
    en: 'While you hold a point, the points tied to it change colour. Points with few lines are the easiest to move away.',
    nl: 'Terwijl je een punt vasthoudt, krijgen de punten die eraan vastzitten een andere kleur. Punten met weinig lijnen zet je het makkelijkst opzij.',
    fr: 'Pendant que vous tenez un point, ceux qui lui sont liés changent de couleur. Les points avec peu de lignes sont les plus faciles à écarter.',
    de: 'Während du einen Punkt hältst, ändern die verbundenen Punkte ihre Farbe. Punkte mit wenigen Linien lassen sich am leichtesten wegziehen.'
  },
  hintRule: {
    en: 'Every tangle can be solved, in many ways. A hint picks a point and moves it to its place in one of those solutions. Tap it again to do that step.',
    nl: 'Elke knoop is op te lossen, op veel manieren. Een hint kiest een punt en zet het op zijn plaats in een van die oplossingen. Tik er nog eens op om die stap te zetten.',
    fr: 'Chaque nœud peut être démêlé, de bien des façons. Un indice choisit un point et le met à sa place dans une de ces solutions. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Knäuel ist lösbar, auf viele Arten. Ein Tipp wählt einen Punkt und setzt ihn an seinen Platz in einer dieser Lösungen. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  hintStep: {
    en: 'This point can go to a better place. Tap again to move it.',
    nl: 'Dit punt kan naar een betere plaats. Tik nog eens om het te verzetten.',
    fr: 'Ce point peut aller à une meilleure place. Touchez encore pour le déplacer.',
    de: 'Dieser Punkt kann an einen besseren Platz. Tippe noch einmal, um ihn zu versetzen.'
  },
  points: { en: '{n} points', nl: '{n} punten', fr: '{n} points', de: '{n} Punkte' },
  crossings: { en: 'Colour the lines that cross', nl: 'Kleur de lijnen die kruisen', fr: 'Colorer les lignes qui se croisent', de: 'Gekreuzte Linien färben' },
  aboutGiantTangle: { en: 'One big tangle', nl: 'Eén grote knoop', fr: 'Un grand nœud', de: 'Ein großes Knäuel' }
};
