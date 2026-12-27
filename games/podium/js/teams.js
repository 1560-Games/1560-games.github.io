/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  teams.js: the teams, the drivers and the money, and what happens between two races.
  All teams and drivers are made up. A new season mixes first names and surnames, so nobody here is a real person.
  A driver: { id, first, last, age, speed, care, rain, fight }. The last four are skills from 0 to 100:
  a fast lap, being gentle on tyres, driving in the rain, and overtaking or defending.
  A team: { name, colour, parts, drivers, points }. Money is in millions of euros, and only the player has it.
*/

const TEAM_NAMES = ['Kestrel', 'Vulcano', 'Nordlys', 'Pampero', 'Meridian', 'Obsidian', 'Falcata'];
const TEAM_COLOURS = ['#e4572e', '#2e86de', '#17a589', '#f2b705', '#b48cf0', '#aab6c2', '#d6589f'];
const MY_COLOUR = '#7ff0c4';
const PARTS = ['engine', 'aero', 'grip', 'sturdy', 'crew'];

const FIRST_NAMES = ['Ada', 'Bram', 'Chiara', 'Dario', 'Elin', 'Farid', 'Greta', 'Hugo', 'Ines', 'Jonas', 'Kaito', 'Leila', 'Mats', 'Noor', 'Oskar', 'Paula',
  'Quinn', 'Rosa', 'Sami', 'Tessa', 'Umar', 'Vera', 'Wout', 'Xenia', 'Yara', 'Zeno', 'Amina', 'Bruno', 'Clara', 'Diego', 'Emeka', 'Freya'];
// No two begin with the same three letters, because those stand on the map
const LAST_NAMES = ['Aldermans', 'Bexley', 'Corvino', 'Dumarchais', 'Eklund', 'Fenwick', 'Grauwels', 'Hollenberg', 'Ibsgaard', 'Janowski', 'Kestemont', 'Lindholm',
  'Morávek', 'Nakahara', 'Okonjo', 'Pereyra', 'Quintela', 'Ravelstein', 'Sorrentini', 'Tamboura', 'Ulriksen', 'Vandorpe', 'Wachtel', 'Yildirim', 'Zoltai',
  'Achterberg', 'Bellacourt', 'Castellano', 'Drosselmann', 'Espinel', 'Fjeldstad', 'Gavrilenko', 'Hakala', 'Imanov', 'Jorissen', 'Kovalenko', 'Laroque', 'Mbeki-Roos',
  'Nyström', 'Ostrander', 'Papadimas', 'Rosenquist', 'Steenackers', 'Takemura', 'Urbanek', 'Verlinden', 'Westergaard', 'Ylönen', 'Zubiri'];

const clamp = (value, low = 0, high = 100) => Math.min(high, Math.max(low, value));
const roll = (world, low, high) => low + seededRandom(world.seed, ++world.dice) * (high - low);
const rollWhole = (world, low, high) => Math.floor(roll(world, low, high + 1));

function makeDriver(world, level, isYoung = false) {
  const taken = new Set([...world.teams.flatMap(({ drivers }) => drivers), ...world.free].map(({ last }) => last));
  const free = LAST_NAMES.filter(name => !taken.has(name));
  const skill = extra => Math.round(clamp(level + extra + roll(world, -12, 12), 15, 97));
  return {
    id: ++world.names, first: FIRST_NAMES[rollWhole(world, 0, FIRST_NAMES.length - 1)], last: free[rollWhole(world, 0, free.length - 1)],
    age: isYoung ? rollWhole(world, 18, 21) : rollWhole(world, 20, 35), speed: skill(0), care: skill(0), rain: skill(0), fight: skill(0)
  };
}
const codeOf = ({ last }) => last.slice(0, 3).toUpperCase();
const nameOf = ({ first, last }) => `${first} ${last}`;
const valueOf = ({ speed, care, rain, fight }) => speed * .55 + care * .18 + rain * .1 + fight * .17;

/* What a driver costs per race. A better one is much more expensive. */
const salaryOf = driver => Math.round((.15 + (clamp(valueOf(driver) - 30) / 60) ** 2 * 1.6) * 10) / 10;

// strength: how good the player's car and drivers are. The other teams go from 40 to 70. isEqual: all cars and drivers the same
function makeTeams(world, { strength, isEqual = false }) {
  world.teams = [];
  world.free = [];
  world.names = 0;
  const parts = level => Object.fromEntries(PARTS.map(part => [part, isEqual ? 50 : Math.round(clamp(level + roll(world, -9, 9)))]));
  const add = (name, colour, level) => {
    const team = { name, colour, parts: parts(level), drivers: [], points: 0 };
    world.teams.push(team);
    for (const extra of [6, -4]) {
      const driver = makeDriver(world, level + extra);
      if (isEqual) Object.assign(driver, { speed: 50, care: 50, rain: 50, fight: 50 });
      team.drivers.push(driver);
    }
  };
  add(null, MY_COLOUR, strength);
  const levels = [70, 65, 60, 55, 50, 45, 40];
  // Which team is good differs every time
  TEAM_NAMES.forEach((name, i) => add(name, TEAM_COLOURS[i], levels.splice(rollWhole(world, 0, levels.length - 1), 1)[0]));
}
const myTeam = world => world.teams[0];

// Everybody who starts in a race, two cars per team
function makeEntries(world, track, wing) {
  return world.teams.flatMap((team, number) => team.drivers.map(({ speed, care, rain, fight, id, last }) => ({
    team: number, code: codeOf({ last }), driver: { id, speed, care, rain, fight }, parts: { ...team.parts },
    wing: number === 0 ? wing : clamp(Math.round((track.wing + roll(world, -.7, .7)) * 2) / 2, 1, 5), ...(number === 0 && { isMine: true })
  })));
}

/* ---------- The workshop ---------- */

const STEP_UP = 4;                              // how much better one improvement makes a part
const upgradeCost = (world, part) => {
  const level = myTeam(world).parts[part];
  return Math.round((1.3 + (level / 50) ** 2 * 1.3) * (1 - world.workshop * .07) * 10) / 10;
};
const WORKSHOP_STEPS = 5;
const workshopCost = world => 3 + world.workshop * 2;
const canUpgrade = (world, part) => myTeam(world).parts[part] < 100 && world.money >= upgradeCost(world, part);

const pay = (world, amount) => { world.money = Math.round((world.money - amount) * 10) / 10; };

function upgrade(world, part) {
  if (!canUpgrade(world, part)) return false;
  pay(world, upgradeCost(world, part));
  myTeam(world).parts[part] = Math.min(100, myTeam(world).parts[part] + STEP_UP);
  return true;
}

function improveWorkshop(world) {
  if (world.workshop >= WORKSHOP_STEPS || world.money < workshopCost(world)) return false;
  pay(world, workshopCost(world));
  world.workshop++;
  return true;
}

/* ---------- Drivers ---------- */

const teamsInOrder = world => world.teams.map((_, i) => i).sort((a, b) => world.teams[b].points - world.teams[a].points || a - b);

/* Who you can hire: drivers without a team at any time, and in winter also those of other teams.
   They only come to a team that did not end far below their own. Gives { driver, team, cost }. */
function driversForHire(world) {
  const list = world.free.map(driver => ({ driver, team: null, cost: Math.round(salaryOf(driver) * 15) / 10 }));
  if (isWinter(world)) {
    const order = teamsInOrder(world), mine = order.indexOf(0);
    world.teams.forEach((team, number) => {
      if (number && mine <= order.indexOf(number) + 2) for (const driver of team.drivers) list.push({ driver, team: number, cost: Math.round(salaryOf(driver) * 40) / 10 });
    });
  }
  return list.sort((a, b) => valueOf(b.driver) - valueOf(a.driver));
}

// The new driver takes seat 0 or 1. Whoever leaves goes to the other team, or waits for one
function hire(world, id, seat) {
  const found = driversForHire(world).find(({ driver }) => driver.id === id);
  if (!found || world.money < found.cost) return false;
  const { drivers } = myTeam(world), leaves = drivers[seat], from = found.team === null ? world.free : world.teams[found.team].drivers;
  pay(world, found.cost);
  from[from.indexOf(found.driver)] = leaves;
  drivers[seat] = found.driver;
  return true;
}

/* ---------- The sponsor ----------
   Before each race you choose one of three goals: a safe one, a fair one and a daring one. */

function makeGoals(world, race) {
  const mine = race.filter(({ isMine }) => isMine), ahead = Math.min(...mine.map(car => race.filter(other => other.time < car.time).length)) + 1;
  const fair = clamp(ahead + 1, 2, 12), daring = clamp(ahead - 3, 1, 8);
  return [
    { kind: 'finish', pays: 1 },
    { kind: 'place', n: fair, pays: 2 },
    world.dice % 3 === 0 ? { kind: 'fastest', pays: 3.5 } : { kind: 'place', n: daring, pays: 3.5 }
  ];
}

function isReached(goal, race) {
  const mine = race.cars.filter(({ isMine }) => isMine);
  if (goal.kind === 'finish') return mine.every(({ out }) => !out);
  if (goal.kind === 'fastest') return Boolean(race.bestLap) && race.cars[race.bestLap.car].isMine === true;
  return mine.some(({ out, place }) => !out && place <= goal.n);
}

/* ---------- The season ---------- */

const isWinter = world => world.season !== undefined && world.round >= world.calendar.length;

function makeCalendar(world, count) {
  const calendar = [], places = new Set();
  while (calendar.length < count) {
    const seed = rollWhole(world, 1, 2 ** 30), { name } = trackOf(seed);
    if (!places.has(name)) { places.add(name); calendar.push(seed); }
  }
  world.calendar = calendar;
}

// After a race: points, prize money, salaries, and what everybody learned
function settle(world) {
  const { race } = world, goal = world.goals?.[world.goal], mine = race.cars.filter(({ isMine }) => isMine);
  for (const car of race.cars) {
    const team = world.teams[car.team], driver = team.drivers.find(({ id }) => id === car.driver.id);
    team.points += car.points;
    driver.points = (driver.points ?? 0) + car.points;
    if (car.place === 1 && !car.out) driver.wins = (driver.wins ?? 0) + 1;
  }
  const points = mine.reduce((sum, car) => sum + car.points, 0), prize = Math.round((1.5 + points * .075) * 10) / 10;
  const reached = Boolean(goal) && isReached(goal, race), salaries = Math.round(myTeam(world).drivers.reduce((sum, driver) => sum + salaryOf(driver), 0) * 10) / 10;
  world.bill = { prize, sponsor: reached ? goal.pays : 0, reached, salaries, total: Math.round((prize + (reached ? goal.pays : 0) - salaries) * 10) / 10 };
  pay(world, -world.bill.total);
  world.totals.wins += mine.filter(({ place, out }) => place === 1 && !out).length;
  world.totals.podiums += mine.filter(({ place, out }) => place <= 3 && !out).length;
  world.totals.races++;
  // The others work on their cars too, and a bit harder every season
  const pace = world.rivals * (1 + ((world.season ?? 1) - 1) * .12);
  world.teams.forEach((team, number) => {
    if (number) for (const part of PARTS) team.parts[part] = clamp(team.parts[part] + roll(world, 0, 1.4) * pace, 0, 98);
    for (const driver of team.drivers) if (driver.age < 27) driver.speed = clamp(driver.speed + roll(world, 0, .6), 0, 97);
  });
  world.round++;
}

// Winter: everybody a year older, new rules for the cars, and a new calendar
function nextSeason(world) {
  world.season++;
  world.round = 0;
  world.totals = { wins: 0, podiums: 0, races: 0 };
  // New rules take away part of every lead, so that no team wins for ever
  for (const part of PARTS) {
    const middle = world.teams.reduce((sum, team) => sum + team.parts[part], 0) / world.teams.length;
    for (const team of world.teams) team.parts[part] = Math.round(clamp(50 + (team.parts[part] - middle) * .6, 20, 90));
  }
  const grow = driver => {
    driver.age++;
    driver.points = driver.wins = 0;
    const way = driver.age < 26 ? 2.5 : driver.age < 32 ? .5 : -2.5;
    for (const skill of ['speed', 'care', 'rain', 'fight']) driver[skill] = Math.round(clamp(driver[skill] + way * (skill === 'speed' ? 1 : .8) + roll(world, -1.5, 1.5), 15, 97));
  };
  world.teams.forEach((team, number) => {
    team.points = 0;
    team.drivers.forEach(grow);
    // Old drivers stop. With your own team you decide that yourself
    if (number) team.drivers.forEach((driver, seat) => { if (driver.age > 37) team.drivers[seat] = makeDriver(world, 58, true); });
  });
  world.free.forEach(grow);
  world.free = world.free.filter(({ age }) => age < 36).slice(0, 4);
  while (world.free.length < 6) world.free.push(makeDriver(world, roll(world, 38, 62), world.free.length > 3));
  makeCalendar(world, world.calendar.length);
}
