/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, how a race weekend goes, and the statistics.
  The race itself is in race.js, the teams and the money in teams.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'podium';

// strength: how good your team is at the start, the others go from 40 to 70. rivals: how fast the others improve
const LEVELS = {
  easy:   { strength: 58, money: 9, rivals: 1, about: 'aboutEasy' },
  medium: { strength: 49, money: 7, rivals: 1.1, about: 'aboutMedium' },
  hard:   { strength: 38, money: 5, rivals: 1.4, about: 'aboutHard' }
};
const EVEN = { equal: { strength: 50, money: 0, rivals: 0, about: 'aboutEqual' } };

/* All ways to play, in the order of the start screen. See arcade-game.js for daily and variant.
   races: how many races a season has; without it there is one race. laps: how long a race is. */
const MODES = {
  season:  { about: 'aboutSeason', levels: LEVELS, races: 10, laps: 24 },
  race:    { about: 'aboutRace', levels: LEVELS, laps: 24 },
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, laps: 24 },
  sprints: { about: 'aboutSprints', levels: LEVELS, variant: true, races: 6, laps: 10, twoTyres: false },
  showers: { about: 'aboutShowers', levels: LEVELS, variant: true, laps: 24, showers: true },
  long:    { about: 'aboutLong', levels: LEVELS, variant: true, laps: 50 },
  equal:   { about: 'aboutEqual', levels: EVEN, variant: true, laps: 24, isEqual: true }
};

/* The world of a game:
     phase      'base' before a race, 'grid' after qualifying, 'race', and 'result'
     teams, free, money, workshop, bill     see teams.js
     season, round, calendar                only in a season. In winter, round is the length of the calendar
     goals, goal, wing                      for the coming race: the sponsor's goals, which one you chose, your wing
     race                                   see race.js */
function makeWorld(mode, level, anySeed) {
  const seed = MODES[mode].seed ?? anySeed;
  const { races, isEqual } = MODES[mode], { strength, money, rivals } = MODES[mode].levels[level];
  const world = { seed, dice: 0, phase: 'base', money, rivals, workshop: 0, wing: 3, goal: null, goals: null, bill: null, race: null, totals: { wins: 0, podiums: 0, races: 0 } };
  makeTeams(world, { strength, isEqual });
  if (races) {
    Object.assign(world, { season: 1, round: 0 });
    while (world.free.length < 6) world.free.push(makeDriver(world, roll(world, 38, 62), world.free.length > 3));
    makeCalendar(world, races);
  } else world.calendar = [rollWhole(world, 1, 2 ** 30)];
  prepare(world);
  return world;
}

// The first race with the owl, see lesson.js. Not enumerable: so it is not in the lists of ways to play and statistics
Object.defineProperty(MODES, 'lesson', { value: { about: 'aboutLesson', levels: { easy: LEVELS.easy }, laps: 12, isLesson: true, seed: 30 } });

const trackNow = world => world.calendar[Math.min(world.season ? world.round : 0, world.calendar.length - 1)];

// Before a race: the sponsor thinks of three goals
function prepare(world) {
  world.phase = 'base';
  world.race = null;
  world.wing = 3;
  if (!world.season) return;
  const track = trackOf(trackNow(world));
  world.goals = makeGoals(world, makeEntries(world, track, track.wing).map(entry => ({ ...entry, time: pureTime(track, entry) })));
  world.goal = 1;
}

function qualify({ mode, world }) {
  const { laps, showers, twoTyres, isLesson } = MODES[mode], seed = trackNow(world);
  world.race = makeRace({ seed: rollWhole(world, 1, 2 ** 30), track: seed, laps, showers, twoTyres, ...(isLesson && { rainChance: 0 }), entries: makeEntries(world, trackOf(seed), world.wing) });
  if (isLesson) { world.race.isCalm = true; world.race.doubt.phantom = null; }      // no rain expected either
  else for (const car of world.race.cars) if (car.isMine) car.tyre = adviseStart(world.race, car);
  world.phase = 'grid';
}

function begin({ world }) {
  startRace(world.race);
  world.phase = 'race';
}

// One step of the race. After the flag comes the result
function playRace({ mode, world }) {
  const events = tick(world.race);
  if (!world.race.isOver) return events;
  world.phase = 'result';
  settle(world);
  if (!world.season && !MODES[mode].isLesson) events.push({ type: 'over' });      // one race: that was it
  return events;
}

/* ---------- Scores and statistics ---------- */

const myPoints = world => myTeam(world).points;
const detailsOf = ({ world }) => ({ score: myPoints(world), ...world.totals });

// A season counts as one game. The game itself goes on with the next season
function countSeason() {
  game.counted = undefined;
  const { seconds, world } = game;
  countGame(game, { ...detailsOf(game), champion: teamsInOrder(world)[0] === 0, seconds: Math.round(seconds - (world.before ?? 0)) });
  world.before = seconds;
  updateBest();
}

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statRaces'), sumOf(games, 'races')],
      [t('statWins'), sumOf(games, 'wins')],
      [t('statPodiums'), sumOf(games, 'podiums')],
      [t('statTitles'), games.filter(({ champion }) => champion).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestScore })
  };
}
