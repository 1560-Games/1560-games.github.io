/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  base-screen.js: everything between two races: the coming race, the garage, the drivers, the standings,
  the starting grid and the result. Each of these is a function that gives HTML. drawPanel() puts it on the page, and
  one click handler at the end does what the buttons ask with their data-do.
*/

let tab = 'race';                               // which of the four tabs is open in a season

const number = (value, digits = 1) => value.toLocaleString(language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
const money = amount => (amount < 0 ? '−' : '') + t('millions', { n: number(Math.abs(amount)) }).replace(/ /g, '\u00A0');
const lapText = seconds => `${Math.floor(seconds / 60)}:${number(seconds % 60).padStart(4, '0')}`;
// Names that a player typed may hold a < or &, so they must not be read as HTML
const safe = text => text.replace(/[&<>"]/g, sign => `&#${sign.charCodeAt()};`);
const teamName = team => safe(team.name || t('myTeamName'));

const TYRE_NAMES = { soft: 'tyreSoft', medium: 'tyreMedium', hard: 'tyreHard', rain: 'tyreRain' };
const tyreName = tyre => t(TYRE_NAMES[tyre]);
const badge = tyre => `<i class="tyre ${tyre}" aria-hidden="true">${tyreName(tyre)[0]}</i>`;
const bar = (value, best) => `<span class="bar"><i style="width:${Math.round(value)}%"></i>${best === undefined ? '' : `<b style="left:${Math.round(best)}%"></b>`}</span>`;
const stripe = team => `<i class="stripe" style="background:${team.colour}"></i>`;
const OWL = '<svg class="owl-sign" viewBox="12 60 140 190" aria-hidden="true">' + owl(false) + '</svg>';

/* ---------- The coming race ---------- */

function raceTab(world) {
  if (isWinter(world)) return winterTab(world);
  const track = trackOf(trackNow(world)), { laps, showers, isLesson } = MODES[game.mode], [car] = makeEntriesOfMine(world);
  const { engine, aero, grip } = track.weights, most = Math.max(engine, aero, grip);
  return `<section class="card">
      <div class="track-row">${smallMap(track)}<div>
        <h2>${track.name}</h2>
        <p>${t('trackFacts', { km: number(track.metres / 1000), n: laps })}</p>
        <p>${t('rainOdds', { n: showers ? 100 : isLesson ? 0 : Math.round(track.rainChance * 100) })}</p></div></div>
      <h3>${t('asksFor')}</h3>
      <dl class="bars">${[['engine', engine], ['aero', aero], ['grip', grip]].map(([part, value]) => `<div data-help="${part}"><dt>${t(part)}</dt><dd>${bar(value / most * 100)}</dd></div>`).join('')}</dl>
    </section>
    <section class="card" data-help="wing">
      <h3>${t('wing')}</h3>
      <div class="stepper"><button data-do="wing" data-by="-.5" aria-label="${t('smaller')}" ${world.wing <= 1 ? 'disabled' : ''}>−</button>${bar((world.wing - 1) * 25)}<button data-do="wing" data-by=".5" aria-label="${t('larger')}" ${world.wing >= 5 ? 'disabled' : ''}>+</button></div>
      <p class="pair" role="status"><span>${t('lapTime')} <b>${lapText(pureTime(track, car))}</b></span><span>${t('topSpeed')} <b>${Math.round(topSpeedOf(track, world.wing) * 3.6)} km/h</b></span></p>
      <p class="small">${t('wingAbout')}</p>
    </section>
    ${world.goals ? `<section class="card"><h3>${t('sponsor')}</h3><div class="choices" role="group">${world.goals.map((goal, i) =>
      `<button data-do="goal" data-help="sponsor" data-title="${goalText(goal)}" data-goal="${i}" aria-pressed="${i === world.goal}"><span>${goalText(goal)}</span><b>${money(goal.pays)}</b></button>`).join('')}</div></section>` : ''}`;
}
const goalText = ({ kind, n }) => (kind === 'finish' ? t('goalFinish') : kind === 'fastest' ? t('goalFastest') : n === 1 ? t('goalWin') : t('goalPlace', { n }));
const makeEntriesOfMine = world => myTeam(world).drivers.map(driver => ({ driver, parts: myTeam(world).parts, wing: world.wing }));

function winterTab(world) {
  const order = teamsInOrder(world), place = order.indexOf(0) + 1;
  return `<section class="card middle">${place === 1 ? `<svg class="big-owl" viewBox="12 4 256 256" aria-hidden="true">${owl()}</svg>` : ''}
      <h2>${t('seasonOver', { n: world.season })}</h2>
      <p>${place === 1 ? t('champion') : t('finalPlace', { n: place, name: teamName(world.teams[order[0]]) })}</p>
      <p>${t('winterAbout')}</p></section>${teamsTable(world)}`;
}

/* ---------- The garage ---------- */

function garageTab(world) {
  const team = myTeam(world), best = part => Math.max(...world.teams.slice(1).map(({ parts }) => parts[part]));
  const isFull = world.workshop >= WORKSHOP_STEPS;
  return `<section class="card"><ul class="rows">${PARTS.map(part => { const cost = money(upgradeCost(world, part)), level = team.parts[part]; return `<li data-help="${part}">
      <div><b>${t(part)}</b><small>${t(part + 'About')}</small>${bar(level, best(part))}</div>
      <button data-do="upgrade" data-part="${part}" ${canUpgrade(world, part) ? '' : 'disabled'} aria-label="${t('improve', { name: t(part), cost })}">${level >= 100 ? t('full') : cost}</button></li>`; }).join('')}</ul>
      <p class="small">${t('barAbout')}</p></section>
    <section class="card"><ul class="rows"><li data-help="workshop"><div><b>${t('workshop')} ${world.workshop}/${WORKSHOP_STEPS}</b><small>${t('workshopAbout')}</small></div>
      <button data-do="workshop" ${isFull || world.money < workshopCost(world) ? 'disabled' : ''} aria-label="${t('improve', { name: t('workshop'), cost: money(workshopCost(world)) })}">${isFull ? t('full') : money(workshopCost(world))}</button></li></ul></section>
    <section class="card"><label class="name-field"><b>${t('teamName')}</b><input id="team-name" maxlength="18" autocomplete="off" placeholder="${t('myTeamName')}" value="${safe(team.name ?? '')}"></label></section>`;
}

/* ---------- The drivers ---------- */

// The word and the name in the driver of every skill
const SKILLS = [['speed', 'speed'], ['care', 'care'], ['rainSkill', 'rain'], ['fight', 'fight']];
const skills = driver => `<dl class="bars">${SKILLS.map(([word, skill]) =>
  `<div data-help="${word}"><dt>${t(word)}</dt><dd>${bar(driver[skill])}<span class="value">${Math.round(driver[skill])}</span></dd></div>`).join('')}</dl>`;

// How much better or worse a candidate is than your own driver, from the rounded numbers that are on the screen
function difference(candidate, mine) {
  const more = Math.round(candidate) - Math.round(mine);
  return `<td class="${more > 0 ? 'better' : more < 0 ? 'worse' : ''}">${more > 0 ? '+' : more < 0 ? '−' : '='}${Math.abs(more) || ''}</td>`;
}

// The skills of a candidate, with a column for each of your drivers. The button below it hires in that place.
const compareTable = (driver, mine, cost, canPay) => `<table class="compare">
  <thead><tr><td>${t('comparedWith')}</td>${mine.map(own => `<th scope="col" aria-label="${nameOf(own)}">${codeOf(own)}</th>`).join('')}</tr></thead>
  <tbody>${SKILLS.map(([word, skill]) => `<tr data-help="${word}"><th scope="row"><span>${t(word)} <b>${Math.round(driver[skill])}</b></span>${bar(driver[skill])}</th>${
    mine.map(own => difference(driver[skill], own[skill])).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr data-help="forHire" data-title="${nameOf(driver)}"><td>${t('hireFor', { cost })}</td>${mine.map((own, seat) => `<td><button data-do="hire" data-id="${driver.id}" data-seat="${seat}" ${canPay ? '' : 'disabled'}
    aria-label="${t('hireInstead', { name: nameOf(driver), other: nameOf(own), cost })}">${codeOf(own)}</button></td>`).join('')}</tr></tfoot></table>`;

function driversTab(world) {
  const { drivers } = myTeam(world);
  const head = (driver, extra) => `<h3>${nameOf(driver)}</h3><p class="small">${[t('years', { n: driver.age }), t('salary', { n: money(salaryOf(driver)) }), extra].filter(Boolean).join(', ')}</p>`;
  return drivers.map(driver => `<section class="card">${head(driver)}${skills(driver)}</section>`).join('') +
    `<h2 class="between">${t('forHire')}</h2><p class="between small">${t('hireAbout')}</p>` +
    driversForHire(world).slice(0, 14).map(({ driver, team, cost }) => `<section class="card">${head(driver, team === null ? t('noTeam') : teamName(world.teams[team]))}${compareTable(driver, drivers, money(cost), world.money >= cost)}</section>`).join('');
}

/* ---------- Standings ---------- */

const row = ({ place, team, name, value, isMine }) => `<tr${isMine ? ' class="mine"' : ''}><td>${place}</td><th scope="row">${stripe(team)}${name}</th><td>${value}</td></tr>`;

function teamsTable(world) {
  return `<section class="card"><h3>${t('teams')}</h3><table class="table"><tbody>${teamsInOrder(world).map((id, i) => {
    const team = world.teams[id];
    return row({ place: i + 1, team, name: teamName(team), value: team.points, isMine: id === 0 });
  }).join('')}</tbody></table></section>`;
}
function tableTab(world) {
  const all = world.teams.flatMap((team, id) => team.drivers.map(driver => ({ team, driver, isMine: id === 0 }))).sort((a, b) => (b.driver.points ?? 0) - (a.driver.points ?? 0));
  return teamsTable(world) + `<section class="card"><h3>${t('drivers')}</h3><table class="table"><tbody>${all.map(({ team, driver, isMine }, i) =>
    row({ place: i + 1, team, name: nameOf(driver), value: driver.points ?? 0, isMine })).join('')}</tbody></table></section>`;
}

/* ---------- After qualifying ---------- */

function weatherStrip(race) {
  // One picture for every few laps, so that a long race fits as well
  const each = Math.ceil(race.laps / 12), parts = [];
  for (let lap = 0; lap < race.laps; lap += each) parts.push(Math.max(...Array.from({ length: Math.min(each, race.laps - lap) }, (_, i) => forecast(race, lap + i).chance)));
  return `<div class="weather" aria-hidden="true">${parts.map(odds => (odds >= .4
    ? `<svg viewBox="0 0 24 24" style="opacity:${odds}"><path class="drop" d="M12 3c4 6 6 8.500 6 12a6 6 0 0 1-12 0c0-3.500 2-6 6-12z"/></svg>`
    : '<svg viewBox="0 0 24 24"><circle class="sun" cx="12" cy="12" r="5"/></svg>')).join('')}</div>`;
}

function gridPanel(world) {
  const { race } = world, mine = race.cars.filter(({ isMine }) => isMine);
  return `<section class="card"><h3>${t('startTyres')}</h3>${mine.map(car => {
      const plan = bestPlan(race, car, true).stints.map(({ tyre, laps }) => t('stint', { tyre: tyreName(tyre).toLowerCase(), n: laps })).join(', ');
      return `<div class="start-car"><p><b>${nameOf(myTeam(world).drivers.find(({ id }) => id === car.driver.id))}</b> ${t('startsAt', { n: car.grid })}</p>
        <div class="tyre-choice" role="group">${Object.keys(TYRES).map(tyre => `<button data-do="tyre" data-help="${TYRE_NAMES[tyre]}" data-car="${car.id}" data-tyre="${tyre}" aria-pressed="${car.tyre === tyre}">${badge(tyre)}<span>${tyreName(tyre)}</span></button>`).join('')}</div>
        ${settings.advice === false ? '' : `<p class="advice" data-help="showAdvice">${OWL}<span>${t('owlPlan', { plan })}</span></p>`}</div>`;
    }).join('')}</section>
    <section class="card" data-help="weather"><h3>${t('weather')}</h3>${weatherStrip(race)}<p class="small">${t('weatherStrip')}</p></section>
    <section class="card" data-help="grid"><h3>${t('grid')}</h3><ol class="grid-list">${race.order.map((id, i) => { const car = race.cars[id]; return `<li${car.isMine ? ' class="mine"' : ''}><span>${i + 1}</span>${stripe(world.teams[car.team])}<b>${car.code}</b><small>${lapText(car.qualified)}</small></li>`; }).join('')}</ol></section>`;
}

/* ---------- The result ---------- */

function resultPanel(world) {
  const { race, bill } = world, nameOfCar = car => { const driver = world.teams[car.team].drivers.find(({ id }) => id === car.driver.id); return driver ? nameOf(driver) : car.code; };
  const winner = race.cars[race.order[0]], best = race.bestLap;
  const behind = car => (car.out ? t('out') : car === winner ? '' : car.lap < race.laps ? t('lapsBehind', { n: race.laps - car.lap }) : '+' + number(car.finished + (isPunished(race, car) ? PENALTY : 0) - winner.finished - (isPunished(race, winner) ? PENALTY : 0)));
  const lines = bill && world.season ? [[t('prize'), bill.prize], [t(bill.reached ? 'sponsorPays' : 'sponsorNot'), bill.sponsor], [t('salaries'), -bill.salaries], [t('together'), bill.total]] : [];
  const penalties = race.cars.some(car => isPunished(race, car));
  return (lines.length ? `<section class="card"><dl class="bill">${lines.map(([name, amount]) => `<div><dt>${name}</dt><dd>${money(amount)}</dd></div>`).join('')}</dl></section>` : '') +
    `<section class="card"><h3>${t('result')}: ${trackOf(race.track).name}</h3><table class="table"><tbody>${race.order.map((id, i) => {
      const car = race.cars[id];
      return `<tr${car.isMine ? ' class="mine"' : ''}><td>${car.out ? '' : i + 1}</td><th scope="row">${stripe(world.teams[car.team])}${nameOfCar(car)}${isPunished(race, car) ? ' *' : ''}</th><td>${behind(car)}</td><td><b>${car.points}</b></td></tr>`;
    }).join('')}</tbody></table>${penalties ? `<p class="small">* ${t('penalty')}</p>` : ''}
    ${best ? `<p class="small">${t('fastestLap', { name: nameOfCar(race.cars[best.car]), time: lapText(best.time) })}</p>` : ''}</section>`;
}

/* ---------- On the page ---------- */

const TABS = { race: ['tabRace', raceTab], garage: ['tabGarage', garageTab], drivers: ['tabDrivers', driversTab], table: ['tabTable', tableTab] };

// The key of its words, which help.js needs too, and the words
function mainButton(world) {
  const say = (key, holes) => [key, t(key, holes)];
  if (world.phase === 'grid') return say('startRace');
  if (world.phase === 'result') return say('goFurther');
  return isWinter(world) ? say('nextSeason', { n: world.season + 1 }) : say('toQualifying');
}

let shownPanel = '';                            // so that a new panel starts at the top, and the same one stays where it was
function drawPanel() {
  const { world } = game, { phase } = world, isBase = phase === 'base', hasTabs = isBase && Boolean(world.season);
  find('game').dataset.phase = phase;
  if (phase === 'race') return;
  const html = phase === 'grid' ? gridPanel(world) : phase === 'result' ? resultPanel(world) : TABS[hasTabs ? tab : 'race'][1](world);
  find('tabs').hidden = !hasTabs;
  find('tabs').innerHTML = hasTabs ? Object.entries(TABS).map(([name, [word]]) => `<button data-do="tab" data-help="${word}" data-tab="${name}" aria-pressed="${name === tab}">${t(word)}</button>`).join('') : '';
  find('panel').innerHTML = (settings.knowsHold || game.mode === 'lesson' ? '' : `<p class="hold-hint">${OWL}<span>${t('holdHint')}</span></p>`) + html;
  const [word, title] = mainButton(world);
  setText('main-button', title);
  Object.assign(find('main-button').dataset, { help: word, title });
  const key = [phase, hasTabs && tab, world.round, world.season].join();
  if (key !== shownPanel) find('panel').scrollTop = 0;
  shownPanel = key;
  checkLesson();
}

const DEEDS = {
  tab: ({ tab: name }) => { tab = name; },
  wing: ({ by }, world) => { world.wing = clamp(world.wing + Number(by), 1, 5); return 'click'; },
  goal: ({ goal }, world) => { world.goal = Number(goal); return 'click'; },
  tyre: ({ car, tyre }, world) => { world.race.cars[car].tyre = tyre; return 'click'; },
  upgrade: ({ part }, world) => upgrade(world, part) && 'buy',
  workshop: (_, world) => improveWorkshop(world) && 'buy',
  hire: ({ id, seat }, world) => { if (!hire(world, Number(id), Number(seat))) return ''; prepareAgain(world); return 'buy'; }
};
// Another driver means another chance, so the sponsor thinks again
const prepareAgain = world => { if (world.goals && !isWinter(world)) { const { goal, wing } = world; prepare(world); Object.assign(world, { goal, wing }); } };

find('game').addEventListener('click', event => {
  const button = event.target.closest('[data-do]');
  if (!button || game.world.phase === 'race') return;
  const { do: deed, ...data } = button.dataset, sound = DEEDS[deed](data, game.world);
  if (sound) playSound(sound);
  game.seconds = Math.max(1, game.seconds);     // from now on this game is worth keeping
  saveGame();
  drawPanel();
  drawAround();
  // The buttons are new, so the focus of the keyboard has to find its way back
  const same = [...document.querySelectorAll(`[data-do="${deed}"]`)].find(other => Object.entries(data).every(([name, value]) => other.dataset[name] === value));
  (same && !same.disabled ? same : find('main-button')).focus({ preventScroll: true });
});
find('panel').addEventListener('input', event => {
  if (event.target.id !== 'team-name') return;
  myTeam(game.world).name = event.target.value.trim() || null;
  saveGame();
});
// While somebody types or scrolls here, the keys and fingers of the race stay out of it
find('panel').addEventListener('keydown', event => { if (event.key !== 'Escape' && !event.target.closest('button')) event.stopPropagation(); });
find('panel').addEventListener('touchmove', event => event.stopPropagation(), { passive: true });

find('main-button').addEventListener('click', () => {
  const { world } = game;
  game.seconds = Math.max(1, game.seconds);
  if (world.phase === 'base') { if (isWinter(world)) { nextSeason(world); prepare(world); tab = 'race'; } else qualify(game); }
  else if (world.phase === 'grid') { begin(game); openRace(); }
  else if (MODES[game.mode].isLesson) return endLesson();
  else if (world.phase === 'result' && !world.season) return showEnd();
  else if (world.phase === 'result') { prepare(world); tab = 'race'; if (isWinter(world)) countSeason(); }
  playSound('click');
  saveGame();
  draw();
});
