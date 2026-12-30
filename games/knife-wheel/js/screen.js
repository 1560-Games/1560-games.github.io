/*
  1560 Games Knife Wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: draws the wheel and the knives, and turns taps into throws.
  The start screen, the pop-ups and the clock are in arcade-screen.js. The top of that file explains
  which functions it expects here.
*/

const SOUNDS = {
  throw:   { hiss: 2600, time: .07, volume: .1 },
  stick:   { tone: [190, 90], time: .09, volume: .12, shape: 'triangle' },
  apple:   { tone: [620, 1240], time: .14, volume: .06 },
  clash:   { tone: [1900, 1500], time: .22, volume: .05 },
  squeak:  { tone: [900, 1700], time: .18, volume: .07, shape: 'triangle' },
  point:   { tone: [523, 1046], time: .3, volume: .06 },
  cleared: { tone: [523, 1046], time: .3, volume: .06 },
  lost:    { tone: [250, 90], time: .35, volume: .08 }
};

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => FIELD;
const isFriend = () => MODES[game.mode].friend;
const isAlone = () => game.world.rule === 'alone';
const startText = () => (game.seconds ? 'tapToGoOn' : 'tapToStart');

function statusTexts() {
  const { score, round } = game.world;
  if (game.place) return [`${shortName(0)}: ${score[0]}`, '', `${shortName(1)}: ${score[1]}`];
  return isAlone() ? [t('wheelNumber', { n: round }), score[0], t('best', { n: Math.max(score[0], bestScore(game.mode, game.level)) })]
    : [t(game.level), '', t('firstTo', { n: GOAL })];
}

function describeSaved({ mode, level, world: { score, rule } }) {
  const text = rule === 'alone' ? t('points', { n: score[0] }) : `${score[0]}\u2013${score[1]}`;
  return MODES[mode].daily ? text : `${t(level)}, ${text}`;
}

function endTexts() {
  const { score, over, clashes } = game.world, hits = clashes[0] + clashes[1];
  if (isAlone()) return { title: t('wellPlayed'), big: t('points', { n: score[0] }) };
  const title = isFriend() ? t(over === 0 ? 'bottomWins' : 'topWins') : t(over === 0 ? 'youWin' : 'computerWins');
  return { title, big: `${score[0]}\u2013${score[1]}`, text: hits ? t('clashes', { n: hits }) : t('noClash') };
}

/* ---------- Throwing ----------
   A knife goes when the finger comes down, not when it lets go: here every moment counts. Every finger counts by
   itself, so two players can throw at the same time. The first tap only starts the game. */

function throwFor(player) {
  if (!canPlay()) return;
  if (game.place) return arcadeOnline.say(`throw ${game.world.waited}`);
  if (isWaiting) goOn();
  else if (throwKnife(game.world, player)) playSound('throw');
}

find('game').addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('button')) return;
  const place = canvas.getBoundingClientRect();
  throwFor(isFriend() && event.clientY < place.top + place.height / 2 ? 1 : 0);
});

window.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || view === 'home') return;
  if (event.key === 'ArrowUp') throwFor(0);
  else if (event.key.toLowerCase() === 'w' && isFriend()) throwFor(1);
});

const onSwipe = () => {};          // fingers and keys are handled above
const onTap = () => {};

// Online the wheel turns while you wait for your throw. For your friend that is only something to look at.
let drift = 0;                     // how far the wheel turned while you look at the turn of your friend

function playStep(seconds) {
  const { world } = game;
  if (!game.place) return playKnives(world, seconds);
  const isIdle = onlineMoves.isResting(world) && world.over === null, isMine = arcadeOnline.canAct();
  drift = isIdle && !isMine ? drift + world.wheel.speed * seconds : 0;
  if (isIdle && isMine) waitForThrow(world, seconds);
  return onlineMoves.step(world, seconds);
}

/* ---------- Small effects ---------- */

let bits = [];                     // what flies away: knives that hit another one, and halves of apples
let squeezed = null;               // the toy that was just hit: { kind, age }
let push = 0;                      // the wheel moves a little when a knife lands. Up is less than 0

function onShow() {
  squeezed = null;
  bits = [];
  push = drift = 0;
}

function onEvent({ type, player, kind }) {
  const down = player === 0 ? 1 : -1, y = FIELD.height / 2 + down * WHEEL;     // away from the wheel, towards the player
  if ((type === 'stick' || type === 'apple') && !isCalm.matches) push = -1.6 * down;
  if (type === 'squeak') squeezed = { kind, age: 0 };
  if (type === 'clash' || type === 'squeak') bits.push({ kind: 'knife', player, x: 50, y, right: Math.random() < .5 ? -26 : 26, down: 62 * down, turn: 9, age: 0 });
  if (type === 'apple') for (const side of [-1, 1]) bits.push({ kind: 'apple', side, x: 50, y, right: 34 * side, down: 30 * down, turn: 6 * side, age: 0 });
  if (type === 'start') bits = [];
}

/* ---------- Drawing ---------- */

// The bottom player is mint, the player at the top pink. The wheel and the apples keep their colours in every theme.
const handleColours = () => (colours.isDark ? ['#4fd6a3', '#f27fae'] : ['#0f9a69', '#d6437f']);
const WHEEL_COLOURS = { light: '#fff3d9', dark: '#8d6be8', rim: '#50319f', hub: '#7ff0c4' };
const KNIFE_LENGTH = 20, DEPTH = 7;      // DEPTH: how far a knife goes into the wheel

// Draws something in its own place, and puts the pen back afterwards
function at(pen, x, y, turn, drawIt) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  drawIt();
  pen.restore();
}

// A knife that points up, with its tip at 0, 0
function drawKnife(pen, colour) {
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.lineTo(1.6, 3.4);
  pen.lineTo(1.6, 10);
  pen.lineTo(-1.6, 10);
  pen.lineTo(-1.6, 3.4);
  pen.closePath();
  pen.fillStyle = '#dfe3ef';
  pen.fill();
  pen.strokeStyle = '#8a90ab';
  pen.lineWidth = .5;
  pen.stroke();
  pen.fillStyle = colour;
  pen.beginPath();
  pen.roundRect(-2, 10.6, 4, KNIFE_LENGTH - 10.6, 2);
  pen.fill();
  pen.fillStyle = colours.ink;
  pen.beginPath();
  pen.roundRect(-2.9, 9.4, 5.8, 1.7, .85);
  pen.fill();
}

// A whole apple with its stalk pointing up, or one half: side is -1 (left) or 1 (right)
function drawApple(pen, side = 0) {
  pen.fillStyle = '#e5484d';
  pen.beginPath();
  if (side) pen.arc(0, 0, 4, -Math.PI / 2, Math.PI / 2, side < 0);
  else pen.arc(0, 0, 4, 0, FULL);
  pen.fill();
  if (side) {
    pen.fillStyle = '#ffe9c9';
    pen.fillRect(side < 0 ? -.9 : 0, -3.8, .9, 7.6);
    return;
  }
  pen.strokeStyle = '#5b8c2a';
  pen.lineWidth = 1.1;
  pen.lineCap = 'round';
  pen.beginPath();
  pen.moveTo(0, -3.6);
  pen.lineTo(1.1, -6);
  pen.stroke();
}

// The toys sit on the rim: their feet at 0, 0 and their head up, about 13 high
function dot(pen, colour, x, y, wide, high = wide) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.ellipse(x, y, wide, high, 0, 0, FULL);
  pen.fill();
}

function drawBear(pen) {
  const brown = '#a8683a', light = '#f0cfa4', dark = '#3a2212';
  for (const side of [-1, 1]) {
    dot(pen, brown, side * 3.1, -1.6, 2.1, 1.8);     // feet
    dot(pen, brown, side * 3.9, -5, 1.4, 2);         // arms
    dot(pen, brown, side * 2.9, -12, 1.6);           // ears
    dot(pen, light, side * 2.9, -12, .8);
  }
  dot(pen, brown, 0, -4, 3.9, 4);
  dot(pen, light, 0, -3.8, 2.3, 2.5);
  dot(pen, brown, 0, -9.4, 4, 3.5);
  dot(pen, light, 0, -8.4, 1.9, 1.5);
  dot(pen, dark, 0, -9, .8, .6);
  for (const side of [-1, 1]) dot(pen, dark, side * 1.7, -10.3, .5);
}

function drawDuck(pen) {
  const yellow = '#ffc926', orange = '#ee7a1a';
  pen.fillStyle = yellow;                            // tail
  pen.beginPath();
  pen.moveTo(-3, -4);
  pen.lineTo(-6.2, -7.4);
  pen.lineTo(-.5, -6.4);
  pen.fill();
  dot(pen, yellow, 0, -3.4, 5.2, 3.6);
  dot(pen, '#eda900', -1, -3.8, 2.6, 1.6);           // wing
  dot(pen, orange, 5, -8.8, 1.9, .9);                // beak
  dot(pen, yellow, 1.8, -9.2, 3.1);
  dot(pen, '#231744', 2.8, -9.9, .55);
}

// Second chance: you still have yours
function drawHeart(pen, colour) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.moveTo(0, 3.6);
  pen.bezierCurveTo(-7, -1, -3, -5.4, 0, -2);
  pen.bezierCurveTo(3, -5.4, 7, -1, 0, 3.6);
  pen.fill();
}

function drawWheel(pen) {
  const { wheel, stuck, apples, toys = [] } = game.world, players = handleColours(), { light, dark, rim, hub } = WHEEL_COLOURS;
  at(pen, FIELD.width / 2, FIELD.height / 2 + push, wheel.angle + drift, () => {
    // The knives and apples first: then the wheel covers their tips, and they are really in it
    for (const { angle, player } of stuck) {
      at(pen, Math.cos(angle) * (WHEEL - DEPTH), Math.sin(angle) * (WHEEL - DEPTH), angle - Math.PI / 2,
        () => drawKnife(pen, player === null ? colours['ink-soft'] : players[player]));
    }
    for (const angle of apples) {
      at(pen, Math.cos(angle) * (WHEEL + 3.4), Math.sin(angle) * (WHEEL + 3.4), angle + Math.PI / 2, () => drawApple(pen));
    }
    for (const { angle, kind } of toys) {
      // A toy that was hit is not hurt: it is squeezed for a moment and springs back
      const flat = squeezed?.kind === kind ? .3 * Math.exp(-squeezed.age * 5) * Math.cos(squeezed.age * 22) : 0;
      at(pen, Math.cos(angle) * (WHEEL - 1), Math.sin(angle) * (WHEEL - 1), angle + Math.PI / 2, () => {
        pen.scale(1 + flat, 1 - flat);
        if (kind === 'bear') drawBear(pen); else drawDuck(pen);
      });
    }
    for (let i = 0; i < 12; i++) {
      pen.fillStyle = i % 2 ? light : dark;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.arc(0, 0, WHEEL - .5, i * FULL / 12, (i + 1) * FULL / 12);
      pen.fill();
    }
    pen.strokeStyle = rim;
    pen.lineWidth = 2.6;
    pen.beginPath();
    pen.arc(0, 0, WHEEL - 1.3, 0, FULL);
    pen.stroke();
    pen.fillStyle = hub;
    pen.lineWidth = 1.8;
    pen.beginPath();
    pen.arc(0, 0, 5.5, 0, FULL);
    pen.fill();
    pen.stroke();
  });
}

// Everything of one player, as the player at the bottom sees it. For the other one we turn the whole drawing around.
function drawSide(pen, player) {
  const { players, turn, throws, chances, clock, rest, winner, score } = game.world, state = players[player];
  const colour = handleColours()[player], middle = FIELD.width / 2, bottom = FIELD.height;
  const takesTurns = inTurns(game.world), isMyTurn = !takesTurns || turn === player;

  if (!isAlone()) {
    pen.globalAlpha = winner === player ? .3 : takesTurns && isMyTurn && rest <= 0 ? .2 : .09;
    pen.fillStyle = colour;
    pen.fillRect(0, bottom / 2, FIELD.width, bottom / 2);
    pen.globalAlpha = 1;
    // The rounds you have won: filled dots, on the right
    pen.strokeStyle = colour;
    pen.lineWidth = .8;
    for (let i = 0; i < GOAL; i++) {
      pen.beginPath();
      pen.arc(FIELD.width - 6 - (GOAL - 1 - i) * 6.5, bottom - 7, 2.2, 0, FULL);
      if (i < score[player]) pen.fill();
      pen.stroke();
    }
  }
  if (state.flying !== null) at(pen, middle, bottom / 2 + state.flying, 0, () => drawKnife(pen, colour));
  if (rest > 0 && winner === player) {
    pen.fillStyle = colour;
    pen.font = `800 15px ${colours.font}`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText('+1', middle, bottom - 17);
  }
  if (rest > 0 || (!takesTurns && state.left === 0)) return;

  // The next knife. While you wait it comes up from below.
  if (state.flying === null) {
    pen.globalAlpha = isMyTurn ? 1 : .3;
    const late = Math.min(1, state.wait / RELOAD) * 5 ;
    at(pen, middle, bottom / 2 + START + late, 0, () => drawKnife(pen, colour));
    pen.globalAlpha = 1;
  }
  if (takesTurns && isMyTurn && !game.world.isUntimed) {                        // the time you have left
    pen.fillStyle = colour;
    pen.beginPath();
    pen.roundRect(5, bottom - 6, 30 * Math.max(0, clock / TURN), 2.4, 1.2);
    pen.fill();
  }
  if (chances?.[player] > 0) at(pen, 9, bottom - 13, 0, () => drawHeart(pen, colour));
  // The other knives you still have to throw, small, on the left. In turns only after the other player cut an apple.
  const more = takesTurns ? (isMyTurn ? throws - 1 : 0) : state.left - 1, low = bottom - (takesTurns ? 19 : 13);
  for (let i = 0; i < more; i++) {
    at(pen, 7 + (i % 6) * 5.2, low - (i < 6 ? 0 : 12), 0, () => { pen.scale(.5, .5); drawKnife(pen, colour); });
  }
}

function drawBoard(pen, time) {
  const { width, height } = FIELD, players = handleColours();
  pen.fillStyle = colours.paper;
  pen.fillRect(0, 0, width, height);
  pen.save();
  // On your own phone you are always at the bottom
  if (game.place?.seat === 1) { pen.translate(width, height); pen.rotate(Math.PI); }
  drawSide(pen, 0);
  if (!isAlone()) at(pen, width, height, Math.PI, () => drawSide(pen, 1));

  if (squeezed) squeezed.age += time;
  push *= Math.max(0, 1 - time * 14);
  drawWheel(pen);
  for (const bit of bits) {
    bit.age += time;
    bit.x += bit.right * time;
    bit.y += bit.down * time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 1.1);
    at(pen, bit.x, bit.y, (bit.player === 1 ? Math.PI : 0) + bit.turn * bit.age, () => {
      if (bit.kind === 'apple') drawApple(pen, bit.side);
      else { pen.translate(0, -KNIFE_LENGTH / 2); drawKnife(pen, players[bit.player]); }     // turns around its middle
    });
  }
  pen.globalAlpha = 1;
  pen.restore();
  bits = bits.filter(({ age }) => age < .9);
}

startArcade();
