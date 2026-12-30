/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the race on the screen: the clock, the order of the cars, the two cards of your own cars and the radio.
  The map is drawn in draw-screen.js, everything between two races is in base-screen.js. The start screen and the pop-ups are in
  arcade-screen.js. The top of that file explains which functions it expects here.
*/

// The names of events (safety, rain and winner) sound by themselves, see react() in arcade-screen.js. The others are
// played from here, because a crash or a stop only makes a sound when it is one of your cars
const SOUNDS = {
  click:  { tone: [520, 560], time: .05, volume: .05, shape: 'triangle' },
  buy:    { tone: [700, 1050], time: .14, volume: .06, shape: 'triangle' },
  stop:   { hiss: 1800, time: .3, volume: .22 },
  start:  { tone: [440, 880], time: .4, volume: .08, shape: 'triangle' },
  safety: { tone: [660, 440], time: .4, volume: .08, shape: 'triangle' },
  bang:   { hiss: 600, time: .3, volume: .35 },
  alarm:  { tone: [330, 300], time: .3, volume: .08, shape: 'triangle' },
  rain:   { hiss: 3000, time: .5, volume: .18 },
  winner: { tone: [523, 1046], time: .5, volume: .08, shape: 'triangle' }
};

const RATE = 14;                                // seconds of racing in one second, at the slowest speed
const SPEEDS = [1, 3, 8];

/* ---------- What arcade-screen.js asks ---------- */

const startText = () => 'tapToGoOn';
const roundText = world => (isWinter(world) ? t('winter') : t('roundOf', { n: world.round + 1, all: world.calendar.length }));
const describeSaved = ({ mode, world }) => (world.season ? t('savedSeason', { season: world.season, round: roundText(world) }) : world.phase === 'race' ? t('lapOf', { n: Math.min(world.race.lap + 1, world.race.laps), all: world.race.laps }) : trackOf(trackNow(world)).name);

function statusTexts() {
  const { world } = game, { race, phase } = world;
  if (phase === 'race') return [t('lapOf', { n: Math.min(race.lap + 1, race.laps), all: race.laps }), '', weatherText(race)];
  if (!world.season) return [trackOf(trackNow(world)).name, '', ''];
  const done = phase === 'result' ? world.round : world.round + 1;       // after a race the next one is already counted
  return [phase === 'base' ? roundText(world) : t('roundOf', { n: done, all: world.calendar.length }), '', money(world.money)];
}

function weatherText(race) {
  const next = test => { for (let lap = race.lap + 1; lap < race.laps; lap++) if (test(forecast(race, lap).chance)) return lap; return null; };
  if (race.rain[race.lap]) return t('rainNow', { n: (next(odds => odds < .4) ?? race.laps) - race.lap });
  const lap = next(odds => odds >= .4);
  if (lap !== null) return t(forecast(race, lap).chance > .7 ? 'rainSoon' : 'rainMaybe', { n: lap - race.lap });
  return t(race.wet[race.lap] > .15 ? 'stillWet' : 'dryNow');
}

function endTexts() {
  const { race, teams } = game.world, hasLevels = Object.keys(MODES[game.mode].levels).length > 1;
  const lines = race.cars.filter(({ isMine }) => isMine).map((car, i) => t(car.out ? 'driverOut' : 'driverPlace', { name: teams[0].drivers[i].last, n: car.place }));
  return { title: t('raceDone'), big: t('points', { n: myPoints(game.world) }), text: `${lines.map(line => line.replace(/\.$/, '')).join('. ')}. ${hasLevels || MODES[game.mode].daily ? describeResult() : ''}` };
}

const onSwipe = () => {};
const onTap = () => { if (game.world.phase === 'race') goOn(); };

let behind = 0;                                 // seconds of racing that still have to be played
function playStep(seconds) {
  if (game.world.phase !== 'race' || lessonNow) return [];           // the race waits while the owl explains
  behind += seconds * RATE * speedNow();
  const events = [];
  while (behind >= TICK && game.world.phase === 'race') {
    behind -= TICK;
    events.push(...playRace(game));
  }
  if (game.world.phase === 'result') setTimeout(() => { saveGame(); draw(); if (game.world.season || MODES[game.mode].isLesson) isWaiting = true; });
  return events;
}
const speedNow = () => SPEEDS[settings.speed ?? 0];

/* ---------- The radio ----------
   Short messages above the cards. One about your own car wins from one about another. */

let message = { text: '', weight: 0, age: 0 };
function say(text, weight = 1) {
  if (message.age < 2.5 && weight < message.weight) return;
  message = { text, weight, age: 0 };
  setText('note', text);
}

function onEvent({ type, car: id, other }) {
  const { race } = game.world, car = race?.cars[id], name = car?.code, isMine = car?.isMine;
  if (isMine) playSound({ pit: 'stop', crash: 'bang', broken: 'bang', hot: 'alarm' }[type]);
  if (type === 'pass' && (isMine || race.cars[other].isMine)) say(t('passes', { name, other: race.cars[other].code }), 1);
  if (type === 'crash') say(t('crashed', { name }), isMine ? 4 : 2);
  if (type === 'broken') say(t('brokeDown', { name }), isMine ? 4 : 1);
  if (type === 'hot' && isMine) say(t('isHot', { name }), 4);
  if (type === 'cool' && isMine) say(t('isCool', { name }), 2);
  if (type === 'mistake' && isMine) say(t('slips', { name }), 2);
  if (type === 'out' && isMine) say(t('isOut', { name, n: placeOf(race, car) }), 3);
  if (type === 'rain') say(t('itRains'), 3);
  if (type === 'dry') say(t('itDries'), 3);
  if (type === 'green') say(t('green'), 3);
  if (type === 'lastLap') say(t('lastLap'), 3);
  if (type === 'safety') showBanner(t('safetyCar'), t('safetyTip'));
  if (type === 'winner') { showBanner(t('winner', { name: game.world.teams[car.team].drivers.find(({ id: who }) => who === car.driver.id).last })); }
}

/* ---------- The words around the map ---------- */

let sinceRefresh = 1;
// Changing the page is slow, so five times a second is enough. drawBoard() calls this for every picture
function refresh(time) {
  message.age += time;
  sinceRefresh += time;
  if (time && sinceRefresh < .2) return;
  sinceRefresh = 0;
  if (game.world.phase !== 'race') return;
  drawRanking(game.world);
  drawCards(game.world);
  checkLesson();
}

function setHtml(element, html) {
  if (element.dataset.html === html) return;    // nothing new
  element.dataset.html = html;
  element.innerHTML = html;
}

function drawRanking({ race, teams }) {
  setHtml(find('ranking'), race.order.map((id, i) => {
    const car = race.cars[id], gap = gapAhead(race, car);
    const text = car.out ? t('out') : car.pit ? t('inPit') : gap === null ? '' : '+' + number(Math.min(gap, 99));
    return `<li class="${car.isMine ? 'mine' : ''}${car.out ? ' gone' : ''}"><span>${i + 1}</span>${stripe(teams[car.team])}<b>${car.code}</b><small>${text}</small>${badge(car.tyre)}</li>`;
  }).join(''));
}

const choosing = [false, false];                // is this card asking for tyres?
const advice = [{}, {}];                        // the last advice of the owl, and what it was for

function adviceFor(race, car, seat) {
  if (settings.advice === false || !isRacing(car) || car.pit || car.lap < 0) return '';
  if (car.hot && car.tempo !== 'save') return t('owlHot');
  const key = [race.seed, car.lap, race.lap, car.tyre, race.safety, car.tempo].join();
  if (advice[seat].key !== key) advice[seat] = { key, ...adviseStop(race, car) };
  const { tyre, lap } = advice[seat];
  if (lap === null) return t('owlStay');
  return lap <= 1 ? t('owlNow', { tyre: tyreName(tyre).toLowerCase() }) : t('owlLater', { n: lap, tyre: tyreName(tyre).toLowerCase() });
}

function drawCards(world) {
  const { race } = world;
  race.cars.filter(({ isMine }) => isMine).forEach((car, seat) => {
    const gap = gapAhead(race, car), driver = myTeam(world).drivers[seat], worn = Math.min(100, Math.round(car.wear * 100)), wise = adviceFor(race, car, seat);
    const state = car.out ? t('out') : car.pit ? t('standsInPit') : gap === null ? '' : '+' + number(Math.min(gap, 99)) + ' s';
    const isDone = !isRacing(car), isUrgent = !isDone && !car.box && (car.hot && car.tempo !== 'save' || advice[seat].lap !== null && advice[seat].lap <= 1 && wise);
    if (isDone) choosing[seat] = false;
    const buttons = choosing[seat]
      ? Object.keys(TYRES).map(tyre => `<button data-tyre="${tyre}" data-help="${TYRE_NAMES[tyre]}" data-car="${car.id}" aria-label="${t('pitWith', { tyre: tyreName(tyre) })}">${badge(tyre)}<span>${tyreName(tyre)}</span></button>`).join('') + `<button data-tyre="" data-help="noStop" class="stop" aria-label="${t('noStop')}">✕</button>`
      : Object.keys(TEMPOS).map(tempo => `<button data-tempo="${tempo}" data-help="${tempo}" aria-pressed="${car.tempo === tempo}" ${isDone ? 'disabled' : ''}>${t(tempo)}</button>`).join('') +
        `<button data-pit data-help="toPit" data-car="${car.id}" class="pit" aria-pressed="${Boolean(car.box)}" ${isDone || car.pit ? 'disabled' : ''}>${car.box ? t('pitWith', { tyre: tyreName(car.box)[0] }) : t('toPit')}</button>`;
    const card = find('car-' + seat), focused = card.contains(document.activeElement) ? [...card.querySelectorAll('button')].indexOf(document.activeElement) : -1;
    setHtml(card.querySelector('.about'), `<b class="place">${car.out ? '–' : placeOf(race, car)}</b><b class="who">${driver.last}</b><small>${state}</small>`);
    setHtml(card.querySelector('.tyres'), `<span class="wear-box" data-help="tyreWear">${badge(car.tyre)}<span class="wear${worn > WORN * 100 ? ' worn' : ''}" role="img" aria-label="${t('tyreAge', { n: worn })}"><i style="width:${worn}%"></i></span><small>${worn}%</small></span>
      <span class="advice${isUrgent ? ' now' : ''}" data-help="showAdvice">${wise ? OWL + `<span>${wise}</span>` : ''}</span>`);
    setHtml(card.querySelector('.buttons'), buttons);
    card.querySelector('.buttons').classList.toggle('five', choosing[seat]);
    if (focused >= 0) (card.querySelectorAll('button')[focused] ?? card.querySelector('button'))?.focus({ preventScroll: true });
  });
  SPEEDS.forEach((_, i) => find('speeds').querySelector(`[data-speed="${i}"]`).setAttribute('aria-pressed', i === (settings.speed ?? 0)));
  find('play-button').classList.toggle('stands', isWaiting);
}

/* ---------- The buttons ---------- */

const myCar = seat => game.world.race.cars.filter(({ isMine }) => isMine)[seat];

function order(seat, { tempo, tyre, pit }) {
  const car = myCar(seat);
  if (!car || !isRacing(car)) return;
  if (tempo) car.tempo = tempo;
  if (pit !== undefined) { if (car.box && !car.pit) car.box = null; else if (!car.pit) choosing[seat] = !choosing[seat]; }
  if (tyre !== undefined) { choosing[seat] = false; if (!car.pit) car.box = tyre || null; }
  playSound('click');
  saveGame();
  drawCards(game.world);
  checkLesson();
}
[0, 1].forEach(seat => find('car-' + seat).addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button && game.world.phase === 'race') order(seat, { ...button.dataset });
}));

function setSpeed(i) { changeSetting('speed', i); refresh(0); }
const playOrPause = () => { if (isWaiting) goOn(); else pause(); refresh(0); };
find('speeds').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.dataset.speed) setSpeed(Number(button.dataset.speed));
  else if (button) playOrPause();
});

const TYRE_KEYS = Object.keys(TYRES), KEYS = { KeyQ: [0, 'save'], KeyW: [0, 'normal'], KeyE: [0, 'push'], KeyR: [0], KeyA: [1, 'save'], KeyS: [1, 'normal'], KeyD: [1, 'push'], KeyF: [1] };
document.addEventListener('keydown', event => {
  if (view === 'home' || game.world.phase !== 'race' || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  const key = KEYS[event.code], digit = Number(event.key), asks = choosing.indexOf(true);
  if (key) order(key[0], key[1] ? { tempo: key[1] } : { pit: '' });
  else if (asks >= 0 && digit >= 1 && digit <= 4) order(asks, { tyre: TYRE_KEYS[digit - 1] });
  else if (digit >= 1 && digit <= SPEEDS.length) setSpeed(digit - 1);
});

const box = find('advice');
box.checked = settings.advice !== false;
box.addEventListener('change', () => { changeSetting('advice', box.checked); draw(); });

/* ---------- Opening a game ---------- */

// From the starting grid into the race
function openRace() {
  behind = 0;
  message = { text: '', weight: 0, age: 0 };
  setText('note', settings.knowsHold || game.mode === 'lesson' ? '' : t('holdHint'));
  hideBanner();
  playSound('start');
  showBanner(t('go'));
  setTimeout(goOn);
}

function onShow() {
  choosing.fill(false);
  hideBanner();
  behind = 0;
  tab = 'race';
  shownPanel = '';
  message = { text: '', weight: 0, age: 0 };
  setText('note', '');
}

// arcade-screen.js draws the start screen and the bar at the top; this adds the panel
const drawArcade = draw;
draw = () => {
  if (view === 'home') placeLesson(); else drawPanel();
  drawArcade();
};

startArcade();
