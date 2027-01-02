/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: what the game remembers: your contract, your plan, your battles, and your company in a campaign.
  The battle itself is never saved. It follows from the map and the plan, so playing it again gives the same one.
*/

// The start of every name we save under. Do not change it after release: players would lose their saved games.
const STORAGE_NAME = 'warcompany';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const NEXT_KEY = STORAGE_NAME + '.next';                  // per level the number of the next contract
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;

// In a campaign `game` is the same as in a single contract, plus `company`, see company.js
const MODES = { campaign: { about: 'aboutCampaign', levels: CAMPAIGN_LEVELS }, contract: { about: 'aboutContract', levels: SINGLE_LEVELS } };
const isMode = name => Object.hasOwn(MODES, name);

let game = null;
const settings = { sound: true, speed: 1, ...load(SETTINGS_KEY) };

const saveGame = () => { if (game) save(saveKey(game.mode), game); };

/* ---------- The plan ---------- */

// The squads you begin with the first time. After that you keep your last ones.
const FIRST_SQUADS = [['tank', 'rifle', 'rifle', 'repair'], ['tank', 'rocket', 'rocket', 'rifle'], ['scout', 'hunter', 'rifle'], ['rifle', 'rifle', 'rocket']];
const newPlan = squads => squads.map(({ machines, order = 'attack', leader = null }) => ({ machines: [...machines], order, leader, route: [] }));

const priceOf = machines => machines.reduce((sum, id) => sum + kindOf(id).price, 0);
const budgetOf = ({ level, company }) => LEVELS[level].budget + (company ? sumFor(company, 'supply') : 0);
const moneyLeft = () => budgetOf(game) - game.plan.reduce((sum, { machines }) => sum + priceOf(machines), 0);
const followsRoute = ({ order }) => order !== 'escort' && order !== 'reserve';
const canStart = () => moneyLeft() >= 0 && game.plan.some(squad => squad.machines.length && squad.route.length && followsRoute(squad));

function addMachine(i, id) {
  const { machines } = game.plan[i];
  if (machines.length >= PER_SQUAD || moneyLeft() < kindOf(id).price) return false;
  machines.push(id);
  saveGame();
  return true;
}
function removeMachine(i, id) {
  const { machines } = game.plan[i], place = machines.lastIndexOf(id);
  if (place >= 0) machines.splice(place, 1);
  saveGame();
}

// Gives a squad an order. There is one reserve, and a squad that escorts cannot be escorted itself.
const canEscort = i => game.plan.map((_, other) => other).filter(other => other !== i && followsRoute(game.plan[other]));
function giveOrder(i, order, leader = null) {
  Object.assign(game.plan[i], { order, leader });
  game.plan.forEach((squad, other) => {
    if (other === i) return;
    if (order === 'reserve' && squad.order === 'reserve') squad.order = 'attack';
    if (squad.order === 'escort' && squad.leader === i && !followsRoute(game.plan[i])) Object.assign(squad, { order: 'attack', leader: null });
  });
  saveGame();
}

// Every change of a route can be undone, also after you closed the game
const MANY_STEPS = 30;
function rememberRoute(i, before) {
  if (JSON.stringify(before) === JSON.stringify(game.plan[i].route)) return;
  game.past = [...game.past, { squad: i, route: before }].slice(-MANY_STEPS);
}
function undoRoute() {
  const last = game.past.pop();
  if (!last) return null;
  game.plan[last.squad].route = last.route;
  saveGame();
  return last.squad;
}

/* ---------- Contracts ---------- */

const nextNumber = level => load(NEXT_KEY)?.[level] ?? 1;

function startGame(level, number, mode = 'contract') {
  useArmy(MACHINES);
  const plan = newPlan((game?.mode === mode ? game : readSavedGame(mode))?.plan ?? FIRST_SQUADS.map(machines => ({ machines })));
  game = { mode, level, number, plan, found: [], tries: 0, best: null, report: null, fought: [], past: [], wide: WIDE, finished: false };
  // Does your army cost too much for this level? Then the last machines stay at home
  for (let i = SQUADS - 1; moneyLeft() < 0; i = (i + SQUADS - 1) % SQUADS) game.plan[i].machines.pop();
  save(NEXT_KEY, { ...load(NEXT_KEY), [level]: number % CONTRACTS + 1 });
  saveGame();
}

/* ---------- The campaign ---------- */

// Your designs, your research or the region changed: from now on the battles use the new numbers
const callUpArmy = () => useArmy(game.company ? companyArmy(game.company, strengthIn(game.company, game.region)) : MACHINES);

function startCampaign(level, seed = Math.floor(Math.random() * 1e6)) {
  const company = newCompany(level, seed), ids = Object.keys(MACHINES);
  const plan = newPlan(FIRST_SQUADS.map(machines => ({ machines: machines.map(id => designId(ids.indexOf(id))) })));
  game = { mode: 'campaign', ...company.offers[0], plan, found: [], tries: 0, best: null, report: null, fought: [], past: [], wide: WIDE, finished: false, company };
  callUpArmy();
  saveGame();
}

// Look at a contract. You can still go back and choose another one. Your squads stay, and so do the routes on the same map.
function chooseOffer({ level, number, region, pays }) {
  const { company } = game;
  if (game.level !== level || game.number !== number) {
    Object.assign(game, { level, number, found: [], past: [] });
    for (const squad of game.plan) squad.route = [];
  }
  Object.assign(game, { region, pays });
  callUpArmy();
  // Better computers, or an office on the spot: you know about more groups
  game.found = currentMap().groups.flatMap(({ isKnown }, i) => (isKnown ? [] : [i])).slice(0, scoutsIn(company, region));
  saveGame();
}

// In a campaign there is no second try. The battle cannot end in any other way than it does, so the result is written
// down when it starts. Closing the game halfway changes nothing.
function fightMission() {
  const { company } = game, report = makeReport(playAll(currentMap(), game.plan), { ...dealOf(company), pays: game.pays });
  game.report = report;
  settle(company, report);
  if (!company.isTested) countGame({ mode: 'mission', level: game.level }, lineOf(report));
  saveGame();
}

// There are new contracts on the table: the first one is ready, and the old routes are gone
function planAnew() {
  for (const squad of game.plan) squad.route = [];
  Object.assign(game, { ...game.company.offers[0], found: [], past: [], report: null });
  callUpArmy();
}

function endWeek() {
  const { company } = game, had = company.taken.length;
  closeWeek(company, game.report);
  planAnew();
  if (company.isOver || company.taken.length > had) countCampaign();
  saveGame();
}

// Won or broke: that is one line in the statistics. After you have won you can play on, and that does not count again.
// Nor does a campaign in which you used the test controls, see test-controls.js.
function countCampaign() {
  const { company } = game;
  if (game.finished || company.isTested || !(company.hasWon || company.isOver)) return;
  game.finished = true;
  countGame(game, { level: company.level, won: company.hasWon, weeks: company.week, missions: company.missions, lost: company.lost });
}

// Returns the saved game, or null if there is none or it is damaged
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  const isPlan = plan => Array.isArray(plan) && plan.length === SQUADS && plan.every(({ machines, order, route }) =>
    Array.isArray(machines) && machines.length <= PER_SQUAD && machines.every(id => (mode === 'campaign' ? /^design[0-7]$/.test(id) : Object.hasOwn(MACHINES, id))) && ORDERS.includes(order) &&
    Array.isArray(route) && route.every(({ x, y }) => isInside(x, y)));
  if (mode === 'campaign' && saved?.company?.market && Array.isArray(saved.company.offers) && Array.isArray(saved.company.taken)) {
    addWorld(saved.company);
    if (!saved.region) Object.assign(saved, { region: HOME, pays: 1 });
  }
  const isComplete = saved?.mode === mode && Object.hasOwn(LEVELS, saved.level) && Number.isInteger(saved.number) && saved.number >= 1 && saved.number <= CONTRACTS &&
    isPlan(saved.plan) && [saved.found, saved.fought, saved.past].every(Array.isArray) && (mode !== 'campaign' || isCompany(saved.company));
  // Saved when the maps were smaller: keep the squads, but this contract has a new map now
  if (isComplete && saved.wide !== WIDE) Object.assign(saved, { wide: WIDE, past: [], found: [], fought: [], best: null, report: null, plan: saved.plan.map(squad => ({ ...squad, route: [] })) });
  return isComplete ? saved : null;
}

let mapNow = null;
function currentMap() {
  if (mapNow?.level !== game.level || mapNow.number !== game.number) mapNow = makeMap(game.level, game.number);
  return mapNow;
}

// A battle is over: remember what you found out, and count it. The same plan again gives the same battle, so that
// counts only once. In a campaign all that is already done, see fightMission().
const lineOf = ({ won, profit, lost, beaten, time, targets }) => ({ won, score: Math.max(0, profit), lost, beaten, seconds: time, targets: targets.filter(({ state }) => state === 'done').length });
function endBattle(battle) {
  if (game.company) return game.report;
  const report = makeReport(battle), key = JSON.stringify(game.plan);
  const isNew = !game.fought.includes(key);
  Object.assign(game, { report, found: [...new Set([...game.found, ...report.found])] });
  if (isNew) {
    game.fought.push(key);
    game.tries++;
    delete game.counted;                                          // every battle gets a line of its own
    const { won, profit } = report;
    countGame(game, lineOf(report));
    if (won) game.best = Math.max(game.best ?? -Infinity, profit);
  }
  saveGame();
  return report;
}

/* ---------- Statistics, see statistics-page.js ---------- */

// Three tables: single contracts, the missions of campaigns, and the campaigns themselves
function makeStatistics() {
  const games = readStatistics(), battles = games.filter(({ mode }) => mode !== 'campaign'), headings = [t('statBattles'), t('statWins'), t('statProfit')];
  const rowsOf = (mode, levels, nameOf) => levels.map((level, i) => ({ name: nameOf(level, i), games: games.filter(played => played.mode === mode && played.level === level) }));
  const campaigns = rowsOf('campaign', Object.keys(CAMPAIGN_LEVELS), level => t(level)).map(row => ({ ...row, best: wonOf(row.games).reduce((least, { weeks }) => Math.min(least, weeks), Infinity) }));
  return {
    facts: battles.length ? [[t('statWins'), percent(wonOf(battles).length, battles.length)], [t('statTargets'), sumOf(battles, 'targets')], [t('statBeaten'), sumOf(battles, 'beaten')]] : [],
    tables: [
      { title: t('contract'), columns: ['played', 'won', 'bestScore'], rows: rowsOf('contract', Object.keys(SINGLE_LEVELS), level => t(level)), headings },
      { title: t('missions'), columns: ['played', 'won', 'bestScore'], rows: rowsOf('mission', CONTRACT_LEVELS, (_, i) => t('contractLevel', { n: i + 1 })), headings },
      { title: t('campaign'), columns: ['played', 'won', 'solvedEver'], rows: campaigns.map(row => ({ ...row, best: Number.isFinite(row.best) ? row.best : 0 })), headings: [t('statPlayed'), t('statWins'), t('statWeeks')] }
    ]
  };
}
function clearStatistics() {
  save(STATISTICS_KEY, []);
}
