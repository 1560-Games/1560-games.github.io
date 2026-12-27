/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and what the game remembers.
  rules.js knows everything about the fight that is going on now (`world`). This file keeps what must
  last (`game`): the pages, the gear, the night and what you did. It never touches the page itself.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'actiongame';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.times';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game

// All modes, in the order of the start screen. The words are in texts.js: a mode's name
// has the same key as the mode itself, and about holds the key of its description.
// variant:   behind the Variants button instead of on the start screen itself
// options:   what is different in the fight, see makeWorld() in rules.js
// oneLife:   losing ends the game
// isOwn:     plays the map that you made yourself, see own-map.js
// isMade:    the game makes another district for every night, see district.js
// The city has no end. The variants are short: they take place in one night, with the same weapons from start to
// finish, and are won when the boss is beaten.
const ONE_LEVEL = { medium: LEVELS.medium };
const armed = (...ids) => ({ noChests: true, weapons: ids.map(id => ({ id, level: 1 })) });
const MODES = {
  districts: { about: 'aboutDistricts', levels: LEVELS, isEndless: true, isMade: true },
  city:      { about: 'aboutCity', levels: LEVELS, isEndless: true },
  own:       { about: 'aboutOwn', levels: LEVELS, isEndless: true, isOwn: true },
  // From the map maker: strong enough to see everything, and nothing is kept
  tryMap:    { about: 'aboutOwn', levels: ONE_LEVEL, isEndless: true, isOwn: true, isTry: true, options: { pages: { health: 40, damage: 40, recovery: 20, speed: 10 } } },
  bareHands: { about: 'aboutBareHands', levels: ONE_LEVEL, options: { ...armed(...MOVES), noWeapons: true }, variant: true },
  noGun:     { about: 'aboutNoGun', levels: ONE_LEVEL, options: armed('fist', 'palm', 'foot', 'knife'), variant: true },
  noWire:    { about: 'aboutNoWire', levels: ONE_LEVEL, options: { ...armed('fist', 'foot', 'knife', 'pistol'), noWire: true }, variant: true },
  oneLife:   { about: 'aboutOneLife', levels: ONE_LEVEL, options: armed('fist', 'foot', 'knife', 'pistol'), oneLife: true, variant: true },
  clock:     { about: 'aboutClock', levels: ONE_LEVEL, variant: true,
               options: { ...armed('fist', 'foot', 'knife', 'pistol'), fixed: true, pages: { health: 22, damage: 24, recovery: 10, speed: 12 } } }
};
const isMode = name => Object.hasOwn(MODES, name);

let game = null;         // what is saved
let world = null;        // the fight that is going on

const settings = { leftHanded: false, sound: true, ownStreets: true, ...load(SETTINGS_KEY) };

// The map that you made, or null
const MAP_KEY = STORAGE_NAME + '.map';
const readOwnMap = () => readMap(load(MAP_KEY));
const saveOwnMap = file => save(MAP_KEY, JSON.parse(writeMap(file)));

// The map of a saved game. Making a district takes a moment, so the last one is kept.
let made = { key: null, map: null };
function mapOf({ mode, district }) {
  if (MODES[mode].isOwn) return buildMap(readOwnMap());
  if (!MODES[mode].isMade) return OLD_TOWN;
  const key = JSON.stringify(district);
  if (made.key !== key) made = { key, map: makeDistrict(district.number, district.ownMap && readMap(district.ownMap)) };
  return made.map;
}
// Another district for the next night. It keeps its own copy of your map, so changing that does not change this night.
const newDistrict = mode => (MODES[mode].isMade ? { number: newNumber(), ownMap: settings.ownStreets && canPlay('own') ? JSON.parse(writeMap(readOwnMap())) : null } : undefined);

// Is this mode there? Your own map is only there when it is ready to play.
function canPlay(mode) {
  const file = MODES[mode].isOwn && readOwnMap();
  return !MODES[mode].isOwn || (Boolean(file) && !checkMap(file).length);
}

const isEndless = () => Boolean(MODES[game.mode].isEndless);

// 12345 becomes 12K. In a city without an end, the numbers would soon not fit on the screen.
function short(number) {
  const steps = ['', 'K', 'M', 'B', 'T'];
  let step = 0;
  while (number >= 1e4 && step < steps.length - 1) { number /= 1000; step++; }
  return (number < 1e4 ? Math.round(number) : number.toExponential(0).replace('+', '')) + steps[step];
}

/* ---------- Saving ---------- */

// Where everybody stands is not saved. When you come back you start in the safe house with everything you have.
// A finished game goes into the statistics, see countGame() in statistics-page.js. The city never finishes, so there
// the line in the statistics is brought up to date every time.
function saveGame() {
  if (!game || MODES[game.mode].isTry) return;
  if (game.finished || (isEndless() && game.seconds > 0)) {
    const { won, night, strongest, beaten, autoBeaten, pulls, damage, weapons, losses, bossTime } = game;
    countGame(game, { won, seconds: Math.floor(game.seconds), night, strongest: Math.round(strongest), beaten, autoBeaten, pulls, damage, weapons, losses, bossTime });
  }
  save(saveKey(game.mode), game);
}

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  if (!saved || saved.mode !== mode || !MODES[mode].levels[saved.level] || !canPlay(mode)) return null;
  if (MODES[mode].isMade && !(Number.isInteger(saved.district?.number) && saved.district.number > 0)) return null;
  if (saved.pages) saved.pages.recovery ??= 0;                 // games from before there was recovery
  // and from before there were as many kinds of enemies
  for (const list of [saved.beaten, saved.autoBeaten]) for (const kind of Object.keys(ENEMIES)) if (list) list[kind] ??= 0;
  const numbers = [saved.seconds, saved.night, saved.pulls, saved.losses, saved.strongest, ...['health', 'damage', 'recovery', 'speed'].map(page => saved.pages?.[page]),
    ...Object.keys(ENEMIES).flatMap(kind => [saved.beaten?.[kind], saved.autoBeaten?.[kind]]), ...DAMAGE_TYPES.map(type => saved.damage?.[type])];
  const isComplete = numbers.every(Number.isFinite) && isGear(saved.gear) && [saved.cleared, saved.opened].every(Array.isArray) && saved.weapons;
  return isComplete ? bringUpToDate(saved) : null;
}

// Games from an older trial go on in this one
function bringUpToDate(saved) {
  const { gear } = saved, { version, groups } = mapOf(saved);
  for (; gear.parts > 0; gear.parts--) improve(gear);         // upgrade parts used to wait until you used them
  if (saved.mapVersion !== version) {
    // The map is different now, so the streets have to be beaten again. In Old town the boss does not: the number of that
    // group was 8 in the first version and 14 in the second. The second one had the same streets as now.
    const oldBoss = saved.mapVersion === 2 ? 14 : 8, isCity = saved.mode === 'city' || Boolean(MODES[saved.mode].variant);
    const kept = isCity && saved.mapVersion === 2 ? saved.cleared.filter(number => number < oldBoss) : [];
    saved.cleared = isCity && saved.cleared.includes(oldBoss) ? [...kept, groups.length - 1] : kept;
    if (!isCity) Object.assign(saved, { opened: [], station: null });
    saved.mapVersion = version;
  }
  return saved;
}

const canContinue = saved => Boolean(saved) && !saved.finished;

/* ---------- Playing ---------- */

const DAMAGE_TYPES = ['blunt', 'blade', 'bullet'];
const noneOf = names => Object.fromEntries(names.map(name => [name, 0]));

// What the statistics need. It starts from zero with a new game, and when the statistics are cleared.
const emptyCounts = () => ({
  seconds: 0, beaten: noneOf(Object.keys(ENEMIES)), autoBeaten: noneOf(Object.keys(ENEMIES)), pulls: 0, losses: 0,
  damage: noneOf(DAMAGE_TYPES), weapons: {}, bossTime: null, strongest: 0
});

function startGame(mode, level = 'medium') {
  const { options = {} } = MODES[mode], district = newDistrict(mode);
  game = {
    mode, level, night: 1, pages: { health: 0, damage: 0, recovery: 0, speed: 0, ...options.pages },
    gear: newGear(options.weapons?.map(({ id }) => id)), district, mapVersion: mapOf({ mode, district }).version, cleared: [], opened: [], station: null, ...emptyCounts(), finished: false, won: false
  };
  enterCity();
  saveGame();
}

function continueSaved(saved) {
  game = saved;
  enterCity();
}

function enterCity() {
  const { level, night, pages, cleared, opened, station, gear } = game;
  world = makeWorld(mapOf(game), { ...MODES[game.mode].options, level, night, pages, cleared, opened, station, weapons: weaponsOf(gear), seed: Date.now() | 0 });
}

// After the last boss. Everything you have stays, but the streets have to be beaten again.
function startNextNight() {
  Object.assign(game, { night: game.night + 1, cleared: [], opened: [], station: null, district: newDistrict(game.mode) });
  game.mapVersion = mapOf(game).version;
  enterCity();
  saveGame();
}

// After a change of gear
function useGear() {
  giveWeapons(world, weaponsOf(game.gear));
  saveGame();
}

// One step of the fight. Writes down what must be remembered, and gives the events to the screen.
function playStep(input) {
  step(world, input);
  const { events } = world;
  if (game.finished) return events;
  game.seconds += STEP_TIME;
  let isImportant = false;
  for (const event of [...events]) {
    if (event.type === 'damage') {
      game.damage[event.damage] += event.points;
      game.weapons[event.weapon] = (game.weapons[event.weapon] ?? 0) + event.points;
    }
    if (event.type === 'pulled') game.pulls++;
    if (event.type === 'beaten') { (event.isAuto ? game.autoBeaten : game.beaten)[event.kind]++; isImportant = true; }
    if (event.type === 'station') isImportant = true;
    if (event.type === 'down') {
      game.losses++;
      isImportant = true;
      if (MODES[game.mode].oneLife) game.finished = true;
    }
    if (event.type === 'won') {
      game.bossTime = Math.min(game.bossTime ?? Infinity, Math.floor(event.seconds));
      if (!isEndless()) { game.finished = game.won = true; updateBest(); }
    }
    // The screen shows what was in the chest, or what the boss left
    if (isEndless() && (event.type === 'chest' || event.type === 'won')) {
      const reward = takeReward(game.gear, event.type === 'won' ? ENEMIES.collector.gives : event.gives);
      giveWeapons(world, weaponsOf(game.gear));
      events.push({ type: 'reward', ...reward, isBoss: event.type === 'won', x: event.x, y: event.y });
      isImportant = true;
    }
  }
  if (isImportant || game.finished) {
    Object.assign(game, { pages: { ...world.hero.pages }, cleared: [...world.cleared], opened: [...world.opened], station: world.station });
    game.strongest = Math.max(game.strongest, strengthOf(world.hero));
    saveGame();
  }
  return events;
}

// The fastest time per mode and level. bestTimeOf() in statistics-page.js reads it.
function updateBest() {
  const best = load(BEST_KEY) ?? {}, name = `${game.mode}-${game.level}`, seconds = Math.floor(game.seconds);
  game.isBest = best[name] === undefined || seconds < best[name];
  if (game.isBest) save(BEST_KEY, { ...best, [name]: seconds });
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

const most = (games, name) => Math.max(0, ...games.map(played => played[name] ?? 0));
Object.assign(COLUMNS, {
  // A zero becomes a dash on the page, and short() would make a text of it
  amount:     { text: 'statAmount', show: ({ amount }) => amount && short(amount) },
  auto:       { text: 'statAuto', show: ({ auto }) => auto && short(auto) },
  night:      { text: 'statNight', show: ({ games }) => most(games, 'night') },
  strongest:  { text: 'statStrength', show: ({ games }) => most(games, 'strongest') && short(most(games, 'strongest')) },
  bossTime:   { text: 'statBoss', show: ({ games }) => {
    const times = games.map(played => played.bossTime).filter(Number.isFinite);
    return times.length ? formatTime(Math.min(...times)) : null;
  } }
});
const COLUMNS_OF_CITY = ['night', 'strongest', 'bossTime'], COLUMNS_OF_VARIANT = ['played', 'won', 'bestTime'];

function makeStatistics() {
  const games = readStatistics(), sum = (part, name) => games.reduce((all, played) => all + (played[part]?.[name] ?? 0), 0);
  const favourite = Object.keys(WEAPONS).reduce((best, id) => (sum('weapons', id) > sum('weapons', best) ? id : best));
  return {
    facts: games.length ? [
      [t('statFavourite'), sum('weapons', favourite) ? t(favourite) : '-'],
      [t('statPulls'), short(sumOf(games, 'pulls'))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [
      ...modeTables({ columnsOf: mode => (MODES[mode].isEndless ? COLUMNS_OF_CITY : COLUMNS_OF_VARIANT), bestOf: bestTimeOf }),
      { title: t('statBeaten'), columns: ['amount', 'auto'], rows: [
        ...Object.keys(ENEMIES).map(kind => ({ name: t(kind + 'Many'), amount: sum('beaten', kind), auto: sum('autoBeaten', kind) })),
        { name: t('statLosses'), amount: sumOf(games, 'losses'), auto: 0 }
      ] },
      { title: t('statDamage'), columns: ['amount'], rows: DAMAGE_TYPES.map(type => ({ name: t(type), amount: sum('damage', type) })) }
    ]
  };
}

// The games without an end go on after this, but their counting starts again
function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
  for (const mode of ['districts', 'city', 'own']) {
    const saved = readSavedGame(mode);
    if (saved) save(saveKey(mode), { ...saved, ...emptyCounts(), counted: undefined });
  }
}
