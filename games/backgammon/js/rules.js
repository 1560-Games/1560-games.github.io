/*
  Backgammon, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  Every player counts the points from their own side: 24 is the furthest away and 1 the last one before the end.
  So point 24 of one player is point 1 of the other: together they are always 25.
  25 is the bar, where checkers wait that have been hit. 0 means borne off.

  A move is a short text:
    "roll"                         throw the dice
    "double", "take", "drop"       offer the doubling cube, accept it, or give up the game
    "13-5"                         the checker on your point 13 goes 5 forward
    "pass"                         there is nothing you can do

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // start:  the checkers of each player at the start: { point: how many }
  // cube:   is there a doubling cube? Only in a game to more than one point
  // enters: all checkers start outside the board, and you may only hit once one of yours is in your home board
  // pins:   checkers are never hit. A single one is held as long as the other player stands on it
  const VARIANTS = {
    classic: { start: { 24: 2, 13: 5, 8: 3, 6: 5 }, cube: true },
    hyper:   { start: { 24: 1, 23: 1, 22: 1 }, cube: true },
    nack:    { start: { 24: 2, 23: 2, 13: 4, 8: 3, 6: 4 }, cube: true },
    long:    { start: { 24: 15 }, cube: true },
    dutch:   { start: { 25: 15 }, enters: true },
    tapa:    { start: { 24: 15 }, pins: true }
  };
  const BAR = 25;

  /* ---------- A round ----------
     The position: what the computer player also works with
       mode
       count:   count[player][point] is the number of checkers, on points counted by that player
       wait:    how many of the checkers on point 25 were never on the board yet (only with `enters`)
       held:    held[player] is the list of points where a checker of this player is held (only with `pins`)
     The rest:
       turn, phase   'roll', 'move', or 'answer' when the other player offered the cube
       dice     the two dice of this turn, and `left` those that you can still play
       cube     { value, owner, on }. The owner is -1 when both may double. on is false when there is no cube
       hits     how many checkers each player has hit or held, for the statistics */

  function newRound({ mode, goal = 0, rounds = [] }, random) {
    const { start, cube, enters } = VARIANTS[mode];
    const side = () => Array.from({ length: 26 }, (_, point) => start[point] ?? 0);
    const table = {
      mode, count: [side(), side()], wait: enters ? [15, 15] : [0, 0], held: [[], []],
      turn: 0, phase: 'move', dice: [], left: [], hits: [0, 0], last: null, over: null,
      cube: { value: 1, owner: -1, on: Boolean(cube) && goal > 1 && !isCrawford(goal, rounds) },
      goal, scores: scoresOf(rounds)
    };
    // Each player throws one die, and the highest starts with these two dice
    do table.dice = [throwDie(random), throwDie(random)]; while (table.dice[0] === table.dice[1]);
    table.turn = table.dice[0] > table.dice[1] ? 0 : 1;
    table.left = [...table.dice].sort((a, b) => b - a);
    return table;
  }

  const throwDie = random => 1 + Math.floor(random() * 6);
  const scoresOf = rounds => rounds.reduce((sum, points) => sum.map((score, player) => score + points[player]), [0, 0]);
  // In the first round in which somebody needs only one more point, nobody may double. This is the Crawford rule.
  function isCrawford(goal, rounds) {
    const nearly = list => Math.max(...scoresOf(list)) === goal - 1;
    return nearly(rounds) && !nearly(rounds.slice(0, -1));
  }

  const totalOf = mode => Object.values(VARIANTS[mode].start).reduce((sum, n) => sum + n, 0);
  const copyPosition = ({ mode, count, wait, held }) => ({ mode, count: [count[0].slice(), count[1].slice()], wait: wait.slice(), held: [held[0].slice(), held[1].slice()] });

  /* ---------- One checker ---------- */

  function isAllHome(own) {
    for (let point = 7; point <= BAR; point++) if (own[point]) return false;
    return true;
  }

  function mayLand({ mode, count, held }, player, point) {
    const others = count[1 - player][BAR - point], { pins, enters } = VARIANTS[mode];
    if (others > 1) return false;
    if (pins) return !held[player].includes(point);
    if (enters && others) return count[player].slice(1, 7).some(Boolean);
    return true;
  }

  function canStep(position, player, from, die) {
    const own = position.count[player], to = from - die;
    if (!own[from] || position.held[player].includes(from)) return false;
    if (from < BAR && own[BAR] > position.wait[player]) return false;      // first enter what was hit
    if (to > 0) return mayLand(position, player, to);
    if (!isAllHome(own)) return false;
    // With a die that is too high you may only take the furthest checker off
    return to === 0 || !own.slice(from + 1, 7).some(Boolean);
  }

  // Changes the position. Returns true if a checker of the other player was hit or is held from now on.
  function step({ mode, count, wait, held }, player, from, die) {
    const own = count[player], others = count[1 - player], to = Math.max(0, from - die), { pins } = VARIANTS[mode];
    own[from]--;
    own[to]++;
    if (from === BAR) wait[player] = Math.min(wait[player], own[BAR]);
    else if (pins && !own[from]) held[1 - player] = held[1 - player].filter(point => point !== BAR - from);
    if (!to || others[BAR - to] !== 1 || held[1 - player].includes(BAR - to)) return false;
    if (pins) held[1 - player].push(BAR - to);
    else {
      others[BAR - to] = 0;
      others[BAR]++;
    }
    return true;
  }

  const isDone = ({ mode, count }, player) => count[player][0] === totalOf(mode);

  /* ---------- All ways to play the dice ---------- */

  const without = (dice, die) => dice.filter((_, i) => i !== dice.indexOf(die));

  // How many of these dice can you play at most?
  function mostDice(position, player, dice, known = new Map()) {
    if (!dice.length || isDone(position, player)) return 0;
    const key = position.count[player].join() + dice.length + dice[0];
    if (known.has(key)) return known.get(key);
    let most = 0;
    for (const die of new Set(dice)) {
      for (let from = BAR; from > 0 && most < dice.length; from--) {
        if (!canStep(position, player, from, die)) continue;
        const next = copyPosition(position);
        step(next, player, from, die);
        most = Math.max(most, 1 + mostDice(next, player, without(dice, die), known));
      }
    }
    known.set(key, most);
    return most;
  }

  // The steps you may do now, as [from, die]. You must play as many dice as possible,
  // and if you can play only one of two different dice, it must be the highest.
  function listSteps(position, player, dice) {
    const steps = [], known = new Map();
    let most = 1;
    for (const die of new Set(dice)) {
      for (let from = BAR; from > 0; from--) {
        if (!canStep(position, player, from, die)) continue;
        const next = copyPosition(position);
        step(next, player, from, die);
        const used = isDone(next, player) ? dice.length : 1 + mostDice(next, player, without(dice, die), known);
        most = Math.max(most, used);
        steps.push({ from, die, used });
      }
    }
    let best = steps.filter(({ used }) => used === most);
    if (most === 1 && dice.length === 2) {
      const highest = Math.max(...best.map(({ die }) => die));
      best = best.filter(({ die }) => die === highest);
    }
    return best.map(({ from, die }) => [from, die]);
  }

  /* ---------- Moves ---------- */

  // You may double before you throw, if the cube is in the middle or yours, and if more points are of any use to you.
  const mayDouble = ({ cube, turn, scores, goal }) => cube.on && cube.owner !== 1 - turn && scores[turn] + cube.value < goal;

  function allowedMoves(table) {
    if (table.phase === 'answer') return ['take', 'drop'];
    if (table.phase === 'roll') return mayDouble(table) ? ['roll', 'double'] : ['roll'];
    const steps = listSteps(table, table.turn, table.left).map(([from, die]) => `${from}-${die}`);
    return steps.length ? steps : ['pass'];
  }

  function play(table, move, random) {
    const { turn, cube } = table;
    table.last = null;
    if (move === 'roll') {
      table.dice = [throwDie(random), throwDie(random)];
      const [a, b] = table.dice;
      table.left = a === b ? [a, a, a, a] : [Math.max(a, b), Math.min(a, b)];
      table.phase = 'move';
    } else if (move === 'double') {
      table.phase = 'answer';
      table.turn = 1 - turn;
    } else if (move === 'take') {
      cube.value *= 2;
      cube.owner = turn;
      table.turn = 1 - turn;
      table.phase = 'roll';
    } else if (move === 'drop') finish(table, 1 - turn, 1, 'dropped');
    else if (move === 'pass') {
      if (isStuck(table)) table.over = { winner: -1, points: [0, 0], reason: 'stuck' };
      else endTurn(table);
    } else {
      const [from, die] = move.split('-').map(Number);
      const hit = step(table, turn, from, die);
      if (hit) table.hits[turn]++;
      table.last = { player: turn, from, to: Math.max(0, from - die), hit };
      table.left.splice(table.left.indexOf(die), 1);
      if (isDone(table, turn)) finish(table, turn, ...worthOf(table, turn));
      else if (!table.left.length) endTurn(table);
    }
  }

  function endTurn(table) {
    table.turn = 1 - table.turn;
    table.phase = 'roll';
    table.left = [];
  }

  // When checkers hold each other, it can happen that nobody can ever move again. Then it is a draw.
  function isStuck(table) {
    if (!VARIANTS[table.mode].pins) return false;
    return ![0, 1].some(player => [1, 2, 3, 4, 5, 6].some(die => table.count[player].some((_, from) => from && canStep(table, player, from, die))));
  }

  // Twice the points when the other has borne off nothing, three times when a checker is also still far behind
  function worthOf({ mode, count }, winner) {
    const lost = count[1 - winner], { enters, pins } = VARIANTS[mode];
    if (lost[0]) return [1, 'single'];
    return !enters && !pins && lost.slice(19).some(Boolean) ? [3, 'backgammon'] : [2, 'gammon'];
  }

  function finish(table, winner, worth, reason) {
    const points = [0, 0];
    points[winner] = worth * table.cube.value;
    table.over = { winner, points, reason };
  }

  // The distance that all checkers together still have to go
  const pipsOf = ({ count }, player) => count[player].reduce((sum, n, point) => sum + n * point, 0);

  return { VARIANTS, BAR, newRound, allowedMoves, play, copyPosition, canStep, step, listSteps, isDone, worthOf, pipsOf, totalOf, isCrawford };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
