/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  setup.js: the ready-made armies, sensible places for the pieces, and picking one of three.
  Nothing here is a rule: you can change it all without breaking a saved game.
*/

/* ---------- Ready-made armies ----------
   One letter per piece, see PIECES in rules.js. The names are keys in texts.js. */
const READY_ARMIES = {
  standard:  { quick: 'CGPEETTTYKKF', full: 'CGOOMMPPPPLLLLSSSSEEEETTTTTTTTYKKKKF' },
  attacking: { quick: 'CGOMSETTTTF', full: 'CGGOOOMMMMPPPPEEEETTTTTTTTTTYKKDWF' },
  defending: { quick: 'COSETTKKKNXF', full: 'CGOOMMPPPLLLLSSSSEEETTTTTYKKKKKKNXF' }
};

// Numbers from 0 to 1 that look random, but are the same every time for the same seed.
// The battle of the day uses it, so everybody gets the same one. (This method is called mulberry32.)
function makeDice(seed) {
  let state = seed >>> 0;
  return () => {
    state = state + 0x6D2B79F5 | 0;
    let mixed = Math.imul(state ^ state >>> 15, 1 | state);
    mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed;
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}

const pick = (list, random) => list[Math.floor(random() * list.length)];

/* ---------- Places for the pieces ---------- */

// Where a kind likes to stand: 0 is the back row, 1 the front row.
const FAVOURITE_ROW = { C: .6, G: .7, O: .7, M: .75, P: .6, L: .6, S: .5, E: .2, T: .6, Y: .4, K: .25, N: .4, U: .1, W: .9, D: .6, B: .8, X: 0 };

// Puts an army on its squares. Returns a setup, see startPosition() in rules.js.
function placeArmy(army, battle, random = Math.random) {
  const { rows, columns } = rules.SIZES[battle.size], places = rows * columns, setup = Array(places).fill('.');
  const board = rules.boardOf(battle), home = rules.homeCells(board, 0);
  const letters = [...army].filter(letter => letter !== 'F');

  // The flag: nearly always in the back row, and a little more often near a corner
  const back = Array.from({ length: columns }, (_, column) => column);
  const flag = random() < .88 ? pick(random() < .5 ? [0, 1, columns - 2, columns - 1] : back, random) : columns + pick(back, random);
  setup[flag] = 'F';

  // Kegs beside the flag, but not always: that would be too easy to guess
  const beside = board.next[home[flag]].map(cell => home.indexOf(cell)).filter(place => place >= 0);
  for (const place of beside) {
    const keg = letters.indexOf('K');
    if (keg >= 0 && random() < .7) { setup[place] = 'K'; letters.splice(keg, 1); }
  }

  // The others one by one, in a random order, each on the free square it likes best
  for (let i = letters.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [letters[i], letters[other]] = [letters[other], letters[i]];
  }
  // First the pieces with a strong wish, so that they still have a choice
  letters.sort((a, b) => (b === 'X') - (a === 'X'));
  for (const letter of letters) {
    let best = -1, lowest = Infinity;
    for (let place = 0; place < places; place++) {
      if (setup[place] !== '.') continue;
      const row = Math.floor(place / columns) / (rows - 1);
      let bad = Math.abs(row - FAVOURITE_ROW[letter]) + random() * .8;
      // Two kegs in front of each other, or a keg that shuts in your own pieces in the front row
      if (letter === 'K' && row === 1) bad += .5;
      // A spy likes to be near the commander, and a drummer near strong pieces
      if (letter === 'Y' || letter === 'D') {
        if (board.next[home[place]].some(cell => 'CGO'.includes(setup[home.indexOf(cell)] ?? '-'))) bad -= .4;
      }
      if (bad < lowest) { lowest = bad; best = place; }
    }
    setup[best] = letter;
  }
  return canLeave(setup, battle) ? setup.join('') : placeArmy(army, battle, random);
}

// Can at least a few pieces move at the start? Otherwise you could lose before you begin.
function canLeave(setup, battle) {
  const board = rules.boardOf(battle), home = rules.homeCells(board, 0);
  return home.some((cell, place) => setup[place] !== '.' && !rules.PIECES[setup[place]].fixed &&
    board.next[cell].some(to => !board.water[to] && !(home.includes(to) && setup[home.indexOf(to)] !== '.')));
}

const armyOf = setup => rules.sortArmy([...setup].filter(letter => letter !== '.').join(''));

/* ---------- Pick one of three ----------
   Your army grows by a group each time: one piece in a quick battle, three in a full one. */
function offerThree(army, battle, random = Math.random) {
  const { points, pieces, moving } = rules.SIZES[battle.size], together = battle.size === 'full' ? 3 : 1;
  const left = points - rules.costOf(army), rounds = Math.ceil((pieces - army.length) / together);
  const offers = [];
  for (let attempt = 0; attempt < 400 && offers.length < 3 && rounds > 0; attempt++) {
    let group = '';
    while (group.length < together && army.length + group.length < pieces) {
      const now = army + group, spend = points - rules.costOf(now);
      const movers = [...now].filter(letter => !rules.PIECES[letter].fixed).length;
      const choice = rules.LETTERS.filter(letter => letter !== 'F' && rules.roomFor(letter, now, battle) && rules.PIECES[letter].cost <= spend &&
        (movers >= moving || !rules.PIECES[letter].fixed) && spend - rules.PIECES[letter].cost >= 2 * Math.max(0, moving - movers - 1));
      if (!choice.length) break;
      group += pick(choice, random);
    }
    if (!group) break;
    group = rules.sortArmy(group);
    // At first, offers near the average cost, so that you do not run out of points or keep many. Later attempts are less strict.
    const average = left / rounds, off = Math.abs(rules.costOf(group) - average);
    if (off <= average * .6 + attempt / 20 && !offers.includes(group)) offers.push(group);
  }
  return offers;
}

// For the computer: it picks too, without thinking much
function draftArmy(battle, random = Math.random) {
  let army = 'F';
  for (;;) {
    const offers = offerThree(army, battle, random);
    if (!offers.length) return rules.sortArmy(army);
    army += pick(offers, random);
  }
}

/* ---------- Sharing an army ----------
   A code such as "Q-F.KEETT.Y.CPGTK." holds the size and the setup. Reading it back checks everything. */
const codeOf = (setup, size) => `${size === 'full' ? 'F' : 'Q'}-${setup}`;

function readCode(code) {
  const [, sign, setup] = code.trim().toUpperCase().match(/^([QF])-([A-Z.]+)$/) ?? [];
  if (!setup) return null;
  const size = sign === 'F' ? 'full' : 'quick', { rows, columns } = rules.SIZES[size];
  if (setup.length !== rows * columns || rules.problemWith(armyOf(setup), { ...rules.NORMAL, size })) return null;
  return { size, setup };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { READY_ARMIES, makeDice, placeArmy, canLeave, armyOf, offerThree, draftArmy, codeOf, readCode };
