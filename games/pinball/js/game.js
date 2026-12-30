/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the stars and the statistics.
  The rules are in rules.js, the tables in makers.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'pinball';

// 12345 -> "12 345", "12,345" or "12.345", as people write it in the language of the player
const writePoints = score => score.toLocaleString(language);

// What easy, medium and hard change is in PHYSICS in rules.js
const LEVELS = {
  easy:   { about: 'aboutEasy' },
  medium: { about: 'aboutMedium' },
  hard:   { about: 'aboutHard' }
};
const PLAYER_LEVELS = {
  two:   { players: 2, about: 'aboutPlayers' },
  three: { players: 3, about: 'aboutPlayers' },
  four:  { players: 4, about: 'aboutPlayers' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, numbered and noScore,
// and online-turns.js for online.
// rules: goes to makePinballWorld() in rules.js. isMirrored and isDark only change what you see, see screen.js.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, showScore: writePoints },
  classic: { about: 'aboutClassic', levels: LEVELS, showScore: writePoints },
  tables:  { about: 'aboutTables', levels: { tables: {} }, numbered: MOST_TABLES, noScore: true },
  friends: { about: 'aboutFriends', levels: PLAYER_LEVELS, noScore: true, asksPlayers: true, online: ['two'] },
  clock:   { about: 'aboutClock', levels: LEVELS, variant: true, showScore: writePoints, rules: { seconds: 120 } },
  single:  { about: 'aboutSingle', levels: LEVELS, variant: true, showScore: writePoints, rules: { balls: 1, save: false } },
  twin:    { about: 'aboutTwin', levels: LEVELS, variant: true, showScore: writePoints, rules: { isTwin: true } },
  mirror:  { about: 'aboutMirror', levels: LEVELS, variant: true, showScore: writePoints, isMirrored: true },
  night:   { about: 'aboutNight', levels: LEVELS, variant: true, showScore: writePoints, isDark: true }
};

function makeWorld(mode, level, seed) {
  const { daily, numbered, rules, levels } = MODES[mode], number = daily ? numberOfDay(seed) : numbered ? seed : 0;
  return makePinballWorld({
    plan: number ? makePlan(number) : OWL_TABLE,
    level: numbered ? levelOfNumber(number) : Object.hasOwn(PHYSICS, level) ? level : 'medium',
    players: levels[level].players, ...rules
  });
}

/* ---------- Stars ----------
   For a numbered table. GOALS in goals.js has what a computer player usually gets there, in hundreds of points. */

const goalsOf = number => {
  const usual = parseInt(GOALS.split(' ')[number - 1], 36) * 100;
  return [.3, .8, 1.8].map(times => Math.round(usual * times / 500) * 500);
};
const starsFor = (number, score) => goalsOf(number).filter(goal => score >= goal).length;

// What the statistics keep of a finished game
function detailsOf({ number, world: { players } }) {
  const [{ score, allLights }] = players;
  if (players.length > 1) return { top: Math.max(...players.map(player => player.score)) };
  if (!number) return { score, allLights };
  const stars = starsFor(number, score);
  return { score, allLights, number, stars, won: stars > 0 };
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

COLUMNS.highest = { text: 'statBest', show: ({ games, best }) => writePoints(Math.max(best ?? 0, ...games.map(({ score }) => score ?? 0))).replace(/^0$/, '') };
COLUMNS.usual = { text: 'statAverage', show: ({ games }) => (games.length ? writePoints(Math.round(sumOf(games, 'score') / games.length)) : null) };

function makeStatistics() {
  const games = onlineTurns.otherGames();
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statAllLights'), sumOf(games, 'allLights')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...withNumberTable(modeTables({
      columnsOf: mode => (MODES[mode].asksPlayers ? ['played'] : ['played', 'highest', 'usual']),
      bestOf: (mode, level) => (MODES[mode].noScore ? 0 : bestScore(mode, level))
    }), 'tables'), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What arcade-online.js has to know. Here you see what you do while you do it, so a line is not
   one move but the last few seconds of play: which flippers you held, and when. With exactly the same steps the ball of your friend
   does exactly the same. "play 0B1kA9x" says: after 0 steps B, after 1k steps A, and then 9x more steps. Numbers count in 36
   digits (0-9, a-z). The letters A to H say what is held: 1 for left, 2 for right and 4 for the plunger, added up. I is a nudge.
   While such a line is played, world.tape is { events: [{ steps, what }], left, turn }. */

const MOST_STEPS = 480, LONGEST_TAPE = 150;        // of a line: four seconds, and letters
const NUDGE = 8;

const heldNow = ({ pressed: [left, right], pulls }) => left + 2 * right + 4 * pulls;
const hold = (world, what) => Object.assign(world, { pressed: [Boolean(what & 1), Boolean(what & 2)], pulls: Boolean(what & 4) });

const onlineMoves = {
  game: 'pinball',
  about: 'aboutPlayers',
  begin: (world, starter) => { world.turn = starter; },
  play(world, text) {
    const [, pieces, rest] = text.match(/^play ((?:[0-9a-z]{1,2}[A-I])*)([0-9a-z]{1,2})$/) ?? [];
    if (!rest || world.tape || world.over) return null;
    const events = [...pieces.matchAll(/([0-9a-z]+)([A-I])/g)].map(([, steps, letter]) => ({ steps: parseInt(steps, 36), what: letter.charCodeAt(0) - 65 }));
    const left = parseInt(rest, 36);
    if (!left || left + sumOf(events, 'steps') > MOST_STEPS) return null;
    world.tape = { events, left, turn: world.turn };
    return [];
  },
  step(world, seconds) {
    const { tape } = world, happened = [];
    if (!tape) return happened;
    while (tape.events[0]?.steps === 0) {
      const { what } = tape.events.shift();
      if (what === NUDGE) happened.push(...nudge(world)); else hold(world, what);
    }
    if (tape.events.length) tape.events[0].steps--; else tape.left--;
    happened.push(...playPinball(world, seconds));
    if (!tape.left || world.turn !== tape.turn || world.over) delete world.tape;
    return happened;
  },
  isResting: ({ tape }) => !tape,
  playerOf: ({ turn }) => turn,
  scoresOf: ({ players }) => players.map(({ score }) => score),
  showPoints: writePoints,
  // In the middle of a ball
  goesOn: ({ balls }) => balls.some(ball => !ball.inLane),
  turnText: () => turnText()
};

// Writes down what you do, and says it every few seconds and at the end of a ball
const recorder = {
  text: '', since: 0, steps: 0,                    // since: steps since the last thing that was written down
  clear() { Object.assign(this, { text: '', since: 0, steps: 0 }); },
  write(what) {
    this.text += this.since.toString(36) + String.fromCharCode(65 + what);
    this.since = 0;
  },
  send() {
    if (!this.steps) return;
    const line = `play ${this.text}${this.since.toString(36)}`;
    this.clear();
    arcadeOnline.say(line, true);
  },
  // One step with this in your hands. Returns the events, as playPinball() does.
  step(world, held, seconds) {
    const { turn } = world;
    if (held !== heldNow(world)) { this.write(held); hold(world, held); }
    this.since++;
    this.steps++;
    const events = playPinball(world, seconds);
    if (this.steps === MOST_STEPS || this.text.length > LONGEST_TAPE || world.turn !== turn || world.over) this.send();
    return events;
  },
  nudge(world) {
    this.write(NUDGE);
    return nudge(world);
  }
};
