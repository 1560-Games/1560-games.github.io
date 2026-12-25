/*
  Inertia, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Inertia', nl: 'Doorglijden', fr: 'Glissade', de: 'Rutschpartie' },
  aboutClassic: { en: 'Slide to all the gems', nl: 'Glijd naar alle edelstenen', fr: 'Glissez vers tous les joyaux', de: 'Rutsche zu allen Edelsteinen' },
  legend: {
    en: 'Swipe in one of eight directions, or tap where to go.',
    nl: 'Veeg in een van de acht richtingen, of tik waar je heen wilt.',
    fr: 'Balayez dans une des huit directions, ou touchez la destination.',
    de: 'Wische in eine der acht Richtungen, oder tippe, wohin du willst.'
  },
  rule1: { en: 'Collect all the gems.', nl: 'Verzamel alle edelstenen.', fr: 'Ramassez tous les joyaux.', de: 'Sammle alle Edelsteine ein.' },
  rule2: {
    en: 'The ball keeps sliding until it reaches a wall or a ring. It picks up every gem on its way.',
    nl: 'De bal glijdt door tot hij bij een muur of een ring komt. Onderweg neemt hij alle edelstenen mee.',
    fr: 'La bille glisse jusqu’à un mur ou un anneau. Elle ramasse tous les joyaux en chemin.',
    de: 'Die Kugel rutscht, bis eine Wand oder ein Ring sie aufhält. Unterwegs nimmt sie alle Edelsteine mit.'
  },
  rule3: {
    en: 'Moves go in eight directions, so also diagonally between two walls.',
    nl: 'Je kunt in acht richtingen, dus ook schuin tussen twee muren door.',
    fr: 'On peut aller dans huit directions, donc aussi en diagonale entre deux murs.',
    de: 'Es geht in acht Richtungen, also auch schräg zwischen zwei Wänden hindurch.'
  },
  rule4: { en: 'Stay away from the mines.', nl: 'Blijf weg van de mijnen.', fr: 'Évitez les mines.', de: 'Halte dich von den Minen fern.' },
  touchRule: {
    en: 'There is no limit to the number of moves. You can always take a move back, also after a mine.',
    nl: 'Er is geen maximum aantal zetten. Je kunt altijd een zet terugnemen, ook na een mijn.',
    fr: 'Le nombre de coups est illimité. Vous pouvez toujours annuler un coup, même après une mine.',
    de: 'Die Zahl der Züge ist nicht begrenzt. Du kannst immer einen Zug zurücknehmen, auch nach einer Mine.'
  },
  hintRule: {
    en: 'Every board can be solved. A hint shows where to slide next. If you can no longer reach all the gems, it takes you back to where you still could.',
    nl: 'Elk bord is op te lossen. Een hint toont waar je heen kunt glijden. Kun je niet meer alle edelstenen bereiken, dan brengt hij je terug naar waar dat nog wel kon.',
    fr: 'Chaque plateau a une solution. Un indice montre la prochaine glissade. Si vous ne pouvez plus atteindre tous les joyaux, il vous ramène là où c’était possible.',
    de: 'Jedes Brett ist lösbar. Ein Tipp zeigt, wohin du rutschen kannst. Sind nicht mehr alle Edelsteine erreichbar, bringt er dich dorthin zurück, wo es noch ging.'
  },
  hintStep: {
    en: 'Slide to the ring. Tap again to do it.',
    nl: 'Glijd naar de ring. Tik nog eens om het te doen.',
    fr: 'Glissez vers le cadre. Touchez encore pour le faire.',
    de: 'Rutsche zum Rahmen. Tippe noch einmal, um es zu tun.'
  },
  pickLevelNewPuzzle: { en: 'Pick a board.', nl: 'Kies een bord.', fr: 'Choisissez un plateau.', de: 'Wähle ein Brett.' },
  gemsLeft: { en: 'Gems: {n}', nl: 'Edelstenen: {n}', fr: 'Joyaux : {n}', de: 'Edelsteine: {n}' },
  yourSlides: {
    en: ['You needed {n} move.', 'You needed {n} moves.'],
    nl: ['Je had {n} zet nodig.', 'Je had {n} zetten nodig.'],
    fr: ['Il vous a fallu {n} coup.', 'Il vous a fallu {n} coups.'],
    de: ['Du hast {n} Zug gebraucht.', 'Du hast {n} Züge gebraucht.']
  },
  stuck: { en: 'You hit a mine', nl: 'Je raakte een mijn', fr: 'Vous avez touché une mine', de: 'Du hast eine Mine getroffen' },
  stuckAbout: {
    en: 'That is no disaster: take the last move back and slide another way.',
    nl: 'Dat is geen ramp: neem de laatste zet terug en glijd een andere kant op.',
    fr: 'Ce n’est pas grave : annulez le dernier coup et glissez ailleurs.',
    de: 'Das ist nicht schlimm: Nimm den letzten Zug zurück und rutsche woandershin.'
  },
  minefield: { en: 'Minefield', nl: 'Mijnenveld', fr: 'Champ de mines', de: 'Minenfeld' },
  aboutMinefield: { en: 'Almost twice as many mines', nl: 'Bijna dubbel zoveel mijnen', fr: 'Presque deux fois plus de mines', de: 'Fast doppelt so viele Minen' },
  noStops: { en: 'No rings', nl: 'Geen ringen', fr: 'Sans anneaux', de: 'Ohne Ringe' },
  aboutNoStops: { en: 'Only walls can stop you', nl: 'Alleen muren houden je tegen', fr: 'Seuls les murs vous arrêtent', de: 'Nur Wände halten dich auf' }
};
