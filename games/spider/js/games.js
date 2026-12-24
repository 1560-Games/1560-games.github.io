/*
  Spider, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  games.js: what makes Spider Spider, and the variants. All choices are explained at the top of
  solitaire-rules.js. The words are in texts.js: a level's name has the same key as the level itself.
  about: the key of the line below its name. help: the keys of its rules, for "How to play".
*/

// The start of every name we save under. Never change it, or players lose their saved games.
const STORAGE_NAME = 'spider';

const SPIDER = {
  decks: 2, deal: [[5, 1], [5, 1], [5, 1], [5, 1], [4, 1], [4, 1], [4, 1], [4, 1], [4, 1], [4, 1]],
  build: 'any', lift: 'suit', goal: 'runs', stock: { rows: true }
};
const help = ['helpGoalRuns', 'helpAnySuit', 'helpLiftSuit', 'helpAnyEmpty', 'helpRowsFull'];

const LEVELS = {
  easy:   makeRules({ ...SPIDER, about: 'aboutEasy', help, suits: 1, weights: { goal: 11.5, stock: 4, hole: 7, down: 6, neat: .5, pair: 0, loose: 2 } }),
  medium: makeRules({ ...SPIDER, about: 'aboutMedium', help, suits: 2, weights: { goal: 18.5, stock: 2, hole: 4, down: 10, neat: 1, pair: 0, loose: 3, buried: 1.5 } }),
  hard:   makeRules({ ...SPIDER, about: 'aboutHard', help, suits: 4, weights: { goal: 4, stock: 3.5, hole: 4, down: 7, neat: 3.75, pair: 0, loose: 5, buried: 3.75 } })
};

const VARIANTS = {
  open:       makeRules({ ...SPIDER, about: 'aboutOpen', help: ['helpOpen', ...help], suits: 2, deal: SPIDER.deal.map(([down, up]) => [0, down + up]), weights: LEVELS.medium.weights }),
  // The same stairs as in Klondike: one card in the first column, seven in the last
  spiderette: makeRules({ ...SPIDER, about: 'aboutSpiderette', help, decks: 1, deal: [0, 1, 2, 3, 4, 5, 6].map(down => [down, 1]), weights: { goal: 3.5, stock: .5, hole: 8, down: 7.5, neat: .5, pair: 0, loose: 1.5, buried: 2 } }),
  simon:      makeRules({ about: 'aboutSimon', help: ['helpGoalRuns', 'helpAnySuit', 'helpLiftSuit', 'helpAnyEmpty', 'helpNoStock'], build: 'any', lift: 'suit', goal: 'runs', deal: [8, 8, 8, 7, 6, 5, 4, 3, 2, 1].map(up => [0, up]), weights: { goal: 8, hole: 8, down: 10, neat: 1.5, loose: .5, buried: .5 } }),
  scorpion:   makeRules({ about: 'aboutScorpion', help: ['helpGoalRuns', 'helpSuit', 'helpAll', 'helpKing', 'helpLast3'], build: 'suit', lift: 'all', goal: 'runs', empty: 'king', deal: [[3, 4], [3, 4], [3, 4], [3, 4], [0, 7], [0, 7], [0, 7]], stock: { rows: true, always: true }, weights: { goal: 8, hole: 3, down: 7, neat: .5, pair: 0, loose: 1.5, buried: 1.5 } })
};

// All ways to play, in the order of the start screen. Each has its own saved game.
// daily: one deal per date; the day of the week decides the level. Spider has no expert, so Sunday is hard too.
const MODES = {
  daily:    { levels: LEVELS, daily: true },
  classic:  { levels: LEVELS, about: 'aboutClassic' },
  ...variantModes(VARIANTS)       // behind the Variants button, see solitaire-rules.js
};
