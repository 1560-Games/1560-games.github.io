/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-games.js: the saved online games, your friends and groups, and the results between you. It never touches the page.
  This file is the same in every game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it.

  A game calls onlineGames.start({ ... }) once, with:
    game           its name, such as 'chess': the name of its folder
    key            where to save, such as 'playfield.chess.online'. Do not change it after release.
    mostSeats      for how many people the game can be, 2 if you leave it out. Groups that are too big are not in its list.
    deal(setup, { seat, mySeat, seats, luck, at })
                   begins a round: gives everything that the game wants to save, such as { human, moves: [] }. `seat` is
                   who asked for this round, `luck` is explained in online.js (undefined for tables from before 31 December
                   2026, and when we only ask if a setup is right), and so is `at`. `seats`: how many the table has. It must give null when the setup is wrong, because
                   that comes from another phone.
    follow(saved, lines)
                   works out the round from the lines { seat, text, luck, at, isWaiting }, always from the first one, and
                   keeps it in `saved`. It skips what is not allowed at that moment. It gives the index of the line that
                   ended the round, or -1.
    resultOf(saved)   of a round that is over: { result, ... }. The result is 1 when you won, 0 for a draw and -1 when
                   your friend won. Null does not count between the two of you. Other things in it are for you, such as the
                   number of moves. For a group it also has `ends`, see outcomes() in online-group.js.
    onResult(saved)   may be left out. For the statistics of the game itself; called once for every round.

  A saved game is what deal() and follow() made, and besides that:
    place      what online.js needs. place.round is -1 when the two of you did not play this game yet.
    isOver     is this round over?
    isAsking   we asked for a new round, but the server does not know it yet
    isTheirs   a friend asked for this round
    askedBy    the seat of who did
    seen       the number of the last round of which you saw the end, -1 at first
*/

/* ---------- Your friends ----------
   One pair is you and one friend at one table. All games share this list, so that you invite somebody only once:
     { table, key, seat, title, friend, results }
       title, friend   the names that you gave. They stay on this device.
       results         every round that is over, in every game, the oldest first: { game, round, result, date, ... }
   A group of three or more is the same, but has no friend. Instead it has:
       seats           for how many people it is
       names           the name that everybody gave, or null for a seat that is still free
   Groups have a list of their own, because most games are only for two. */

const PAIRS_KEY = 'playfield.online', GROUPS_KEY = 'playfield.online.groups';        // do not change after release

const isGroupTable = ({ seats = 2 }) => seats > 2;
const readPairs = () => [...(load(PAIRS_KEY) ?? []), ...(load(GROUPS_KEY) ?? [])];
const findPair = table => readPairs().find(pair => pair.table === table) ?? null;

const writePairs = pairs => {
  save(PAIRS_KEY, pairs.filter(pair => !isGroupTable(pair)));
  if (pairs.some(isGroupTable) || load(GROUPS_KEY)) save(GROUPS_KEY, pairs.filter(isGroupTable));
};

// Adds a pair or changes it, the last changed one first
function savePair(table, changes) {
  const pair = findPair(table) ?? { table, title: '', friend: '', results: [] };
  writePairs([{ ...pair, ...changes }, ...readPairs().filter(one => one.table !== table)]);
}

// Keeps the names of a group. That is no reason to put it first.
function keepNames({ table, names = [] }) {
  const pair = findPair(table);
  if (!pair || !isGroupTable(pair) || !names.length || names.join('\n') === pair.names?.join('\n')) return;
  writePairs(readPairs().map(one => (one.table === table ? { ...one, names } : one)));
}

// Also forgets their results. The games of this pair then disappear from every list, see read() below.
const removePair = table => writePairs(readPairs().filter(pair => pair.table !== table));

const titleOf = ({ place }) => findPair(place.table)?.title || '';

// The name of your friend, or of the whole group
const friendName = ({ place }) => (isGroupTable(place) ? onlineGroupScreen.nameOfGroup(place) : findPair(place.table)?.friend || t('onlineFriend'));

// Counts a list of results, seen from you
function countTogether(all) {
  const results = all.filter(({ result }) => result !== null);
  const count = { played: results.length, won: 0, drawn: 0, lost: 0, streak: 0, bestStreak: 0 };
  for (const { result } of results) {
    count[result > 0 ? 'won' : result < 0 ? 'lost' : 'drawn']++;
    count.streak = result > 0 ? count.streak + 1 : 0;      // wins in a row
    count.bestStreak = Math.max(count.bestStreak, count.streak);
  }
  return count;
}

/* ---------- The saved games ---------- */

const onlineGames = (() => {
  let rules = null;                                        // what the game gave to start()

  const start = given => { rules = given; };

  const readSaved = () => load(rules.key) ?? [];

  // One game for every pair, the last played one first. A pair that did not play this game yet comes last.
  function read() {
    const pairs = readPairs().filter(({ seats = 2 }) => seats <= (rules.mostSeats ?? 2)), saved = readSaved().filter(({ place }) => pairs.some(({ table }) => table === place.table));
    const others = pairs.filter(({ table }) => !saved.some(({ place }) => place.table === table));
    return [...saved, ...others.map(({ table, key, seat, seats = 2, names = [] }) =>
      blank(makePlace({ table, key, seat, seats, names, game: rules.game, round: -1 })))];
  }
  const blank = place => ({ place, isOver: true, isAsking: false, seen: -1 });

  const find = table => read().find(({ place }) => place.table === table) ?? null;

  function keep(changed) {
    save(rules.key, [changed, ...readSaved().filter(({ place }) => place.table !== changed.place.table)]);
  }

  // Keeps the order of the list, for news about a game that you are not looking at
  function update(changed) {
    const saved = readSaved(), i = saved.findIndex(({ place }) => place.table === changed.place.table);
    if (i < 0) saved.push(changed); else saved[i] = changed;
    save(rules.key, saved);
  }

  function remove({ place }) {
    save(rules.key, readSaved().filter(one => one.place.table !== place.table));
    removePair(place.table);
  }

  // The first round at a new table
  function create(place, setup) {
    const { table, key, seat, seats, names } = place, saved = blank(place);
    savePair(table, { key, seat, ...(isGroupTable(place) && { seats, names }) });
    deal(saved, { seat: 0, setup, luck: place.luck });
    catchUp(saved);
    return saved;
  }

  const dealt = ({ place }, { setup, seat, luck, at }) => rules.deal(setup, { seat, mySeat: place.seat, seats: place.seats ?? 2, luck, at });

  function deal(saved, line) {
    Object.assign(saved, dealt(saved, line), { isTheirs: line.seat !== saved.place.seat, askedBy: line.seat });
  }

  // Brings a saved game up to date with its lines: keeps the results, and goes on to the newest round.
  // Call this after every change in the lines.
  function catchUp(saved) {
    const { place } = saved, lines = onlineLines(place);
    let end = null;                                        // the line that ended this round
    if (place.round >= 0) {
      const said = lines.filter(({ setup }) => !setup);
      end = said[rules.follow(saved, said)] ?? null;
      saved.isOver = Boolean(end);
      // A line of our own that is still waiting can come too late, so only then it is sure
      if (end && !end.isWaiting) keepResult(saved);
    }
    // A new round can only start when the last one is over. Both phones skip a line that comes too early.
    const next = saved.isOver && lines.slice(lines.indexOf(end) + 1).find(line => line.setup && dealt(saved, line));
    saved.isAsking = Boolean(next?.isWaiting);
    if (next && !next.isWaiting) {
      enterRound(place, next);
      deal(saved, next);
      return catchUp(saved);
    }
    dropLines(place, Math.min(...lines.filter(({ isWaiting }) => !isWaiting).map(({ before }) => before), place.skipped + place.lines.length));
  }

  function keepResult(saved) {
    const { table, round } = saved.place, { results } = findPair(table) ?? {}, { game } = rules;
    if (!results || results.some(one => one.game === game && one.round === round)) return;
    savePair(table, { results: [...results, { game, round, date: new Date().toISOString(), ...rules.resultOf(saved) }] });
    rules.onResult?.(saved);
  }

  const resultsOf = ({ place }) => (findPair(place.table)?.results ?? []).filter(({ game }) => game === rules.game);

  // Did a round end while you were not looking?
  const hasMissedEnd = saved => (resultsOf(saved).at(-1)?.round ?? -1) > saved.seen;

  const isRight = (setup, seats = 2) => seats <= (rules.mostSeats ?? 2) && Boolean(rules.deal(setup, { seat: 0, mySeat: 1, seats }));

  return { start, get name() { return rules.game; }, isRight, read, find, keep, update, remove, create, catchUp, resultsOf, hasMissedEnd };
})();
