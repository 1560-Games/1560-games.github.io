/*
  1560 Games Runaway Cheese, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: turns swipes into rolling, hopping and lying flat, and shows what happens.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here. The drawing is in draw-screen.js.
*/

const SOUNDS = {
  side:   { tone: [300, 380], time: .06, volume: .025, shape: 'triangle' },
  hop:    { tone: [260, 560], time: .16, volume: .05, shape: 'triangle' },
  flat:   { tone: [380, 170], time: .16, volume: .05, shape: 'triangle' },
  dive:   { tone: [520, 200], time: .12, volume: .05, shape: 'triangle' },
  land:   { hiss: 300, time: .06, volume: .12 },
  grape:  { tone: [784, 1175], time: .08, volume: .035 },
  wax:    { tone: [392, 1175], time: .35, volume: .05 },
  peel:   { hiss: 1400, time: .25, volume: .2 },
  bump:   { hiss: 420, time: .3, volume: .35 },
  caught: { tone: [500, 110], time: .6, volume: .07 },
  finish: { tone: [523, 1046], time: .7, volume: .07 }
};

/* ---------- What arcade-screen.js asks ---------- */

const isSprint = () => game.world.rule === 'sprint';

// The board is always 16 high. How wide it is depends on the screen, so a wide screen shows more of the hill.
function boardSize() {
  const { clientWidth, clientHeight } = find('stage');
  return { width: Math.max(8.4, Math.min(30, HIGH * clientWidth / Math.max(1, clientHeight))), height: HIGH };
}
const startText = () => (game.seconds ? 'swipeToGoOn' : 'swipeToStart');
const playStep = seconds => playCheese(game.world, seconds);
function statusTexts() {
  const { world, mode, level } = game, best = bestScore(mode, level);
  if (isSprint()) return [t('metres', { n: Math.max(0, SPRINT - world.far) }), sprintTime(Math.floor(world.time * 10)), t('best', { n: best ? sprintTime(best) : '-' })];
  return [t('metres', { n: world.far }), world.score, t('best', { n: Math.max(best, world.score) })];
}
const describeSaved = ({ mode, level, world }) =>
  (MODES[mode].daily ? '' : t(level) + ', ') + (mode === 'sprint' ? t('metres', { n: world.far }) : t('points', { n: world.score }));
function endTexts() {
  const { world } = game;
  if (isSprint()) return { title: t('over_finish'), big: sprintTime(detailsOf(game).score) };
  return { title: t('over_mice'), big: t('points', { n: world.score }) };
}

function onSwipe(way, goesOn) {
  if (goesOn) return;                              // one long swipe is one lane
  goOn();
  playSound(steerCheese(game.world, way));
}
// The first tap starts the game. After that a tap is a hop.
function onTap() {
  if (isWaiting) return goOn();
  playSound(steerCheese(game.world, 'up'));
}

/* ---------- What you see happen ---------- */

let bits = [], near = 0, shaking = 0;              // near: how close the mice look, from 0 to 1

function onShow() {
  bits = [];
  near = shaking = 0;
}

const THING_COLOURS = { low: ['#ffffff', '#e0434b'], high: ['#3f8fd0', '#ffffff', '#f0c33c'], full: ['#efc65a', '#d9a83a', '#8a5a33'] };

function onEvent({ type, lane, y, z, thing }) {
  const burst = (list, amount, wide, speed) => {
    if (isCalm.matches) return;
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI, fast = speed * (.6 + Math.random() * .7);
      bits.push({ lane, y, z: z + .4 + Math.random(), right: Math.cos(angle) * fast, up: Math.sin(angle) * fast + .8, age: 0, colour: list[i % list.length], wide });
    }
  };
  if (type === 'grape') burst([GRAPE, '#b78ade'], 4, .09, 1.6);
  if (type === 'wax') burst([WAX, '#f0707a'], 8, .12, 2);
  if (type === 'peel') burst([WAX, '#a81f2c'], 14, .2, 2.6);
  if (type === 'bump' || type === 'peel') { burst(THING_COLOURS[thing], 12, .28, 2.6); shaking = .35; }
}

function drawBoard(pen, time) {
  const { world, mode } = game, isOver = world.over === 'mice';
  near += Math.max(-time * 1.2, Math.min(time * 3, (isOver ? 1.6 : world.chase ? .55 + .45 * world.chase / world.mice : 0) - near));
  if (!time && world.chase && !near) near = .55 + .45 * world.chase / world.mice;     // a saved game
  shaking = Math.max(0, shaking - time);
  for (const bit of bits) bit.age += time;
  bits = bits.filter(({ age }) => age < .9);
  drawRun(pen, world, boardSize().width, {
    near, isOver, bits, isFoggy: MODES[mode].isFoggy,
    shake: isCalm.matches ? 0 : Math.sin(shaking * 70) * shaking * .3
  });
}

startArcade();
