/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-numbers.js: for ways to play with endless levels that the game makes itself: level 1, 2, 3 and so on.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  The number is the seed of the level: the same number gives the same level to everybody, and nothing has to be kept
  but the number. All numbers are open. The pop-up starts at the first one that you have not finished yet.

  A game that wants this loads this file after arcade-game.js, and arcade-numbers-screen.js after arcade-screen.js. It needs:
  - in MODES a way to play with `numbered: 999` (the highest number) and one level. startGame() then sets game.number, and gives that number
    as the seed to makeWorld()
  - detailsOf()                     also gives { number, won, stars } for this way to play
  - describeNumber(mode, number)    what kind of level it is, for the pop-up
  - in texts.js the key `<mode>Pick` (the question in the pop-up), `<mode>Other` (the button at the end) and
    `<mode>Name` (such as "Street {n}")
*/

// The most stars for every number that you finished: a Map of number -> stars
const starsByNumber = mode => readStatistics().reduce(
  (all, played) => (played.mode === mode && played.won ? all.set(played.number, Math.max(all.get(played.number) ?? 0, played.stars)) : all), new Map());

// The one after the highest that you finished
const nextNumber = mode => Math.min(MODES[mode].numbered, Math.max(0, ...starsByNumber(mode).keys()) + 1);

/* ---------- The statistics ---------- */

// A table with a row for every ten numbers. Put it between those of modeTables(), without the row that modeTables() makes.
function withNumberTable(tables, mode) {
  const games = readStatistics().filter(played => played.mode === mode), rows = {};
  for (const played of games) (rows[Math.floor((played.number - 1) / 10)] ??= []).push(played);
  const own = {
    title: t(mode), columns: ['played', 'won'],
    rows: Object.keys(rows).map(Number).sort((a, b) => a - b).map(ten => ({ name: `${ten * 10 + 1}–${ten * 10 + 10}`, games: rows[ten] }))
  };
  const others = tables.map(table => ({ ...table, rows: table.rows.filter(({ name }) => name !== t(mode)) }));
  return [own, ...others];
}
