/*
  1560 Games Guppies and Galaxies, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-fish.js: draws everything that lives in the eight waters, from a water flea to a galaxy.
  Every drawing has a radius of 1 and looks to the right. drawOther() in draw-screen.js puts it in its place.
  Nothing here is a picture file: it is all lines and circles.
*/

const INK = '#1a1430', WHITE = '#ffffff';

// Shorter names for what we do all the time
function shape(pen, look, path, line, thick = .07) {
  if (look) { pen.fillStyle = look; pen.fill(path); }
  if (line) { pen.strokeStyle = line; pen.lineWidth = thick; pen.stroke(path); }
}
const paths = {};                  // a Path2D is made once and then used again
const pathOf = text => (paths[text] ??= new Path2D(text));
const oval = (pen, look, x, y, wide, high = wide, turn = 0) => {
  pen.fillStyle = look;
  pen.beginPath();
  pen.ellipse(x, y, wide, high, turn, 0, 2 * Math.PI);
  pen.fill();
};

/* ---------- Fish ----------
   One function draws every fish. A row in FISH says how it differs:
   back, belly, fin   the colours
   long, high         half the length and half the height of the body
   tail               'fan', 'fork' or 'whale'
   mark               'stripes', 'spots' or 'stars'
   spikes             on its back; sharp: a pointed fin on its back; snout: a long flat mouth; wings */
const FISH = {
  tadpole:     { back: '#4b4a3a', belly: '#6d6b50', fin: '#5b5946', long: .75, high: .6, tail: 'thin' },
  guppy:       { back: '#5f8fb0', belly: '#cfe4ea', fin: '#e0667a', long: 1, high: .5, tail: 'fan' },
  stickleback: { back: '#6d7f3c', belly: '#e27d5a', fin: '#b6c27a', long: 1.1, high: .5, tail: 'fork', spikes: true },
  minnow:      { back: '#8a9c74', belly: '#e6ecd0', fin: '#c7d0a4', long: 1.05, high: .38, tail: 'fork' },
  perch:       { back: '#7c8f34', belly: '#e8dfa0', fin: '#e2653a', long: 1.05, high: .58, tail: 'fork', mark: 'stripes', spikes: true },
  pike:        { back: '#4f7a45', belly: '#d8dfa8', fin: '#9a7a3c', long: 1.3, high: .42, tail: 'fork', mark: 'spots', snout: true },
  herring:     { back: '#4a78a8', belly: '#e3eef5', fin: '#8fb0cc', long: 1.05, high: .36, tail: 'fork' },
  cod:         { back: '#9a7f52', belly: '#efe4c8', fin: '#84693f', long: 1.1, high: .5, tail: 'fork', mark: 'spots' },
  tuna:        { back: '#2c4f8a', belly: '#d5dfec', fin: '#f0c23c', long: 1.1, high: .46, tail: 'fork' },
  shark:       { back: '#6f8196', belly: '#e9eef2', fin: '#5b6c80', long: 1.3, high: .46, tail: 'fork', sharp: true },
  whale:       { back: '#3b4f78', belly: '#c6d2e4', fin: '#31436a', long: 1.25, high: .68, tail: 'whale' },
  flyingfish:  { back: '#c8553d', belly: '#ffe0b0', fin: '#f2a04a', long: 1.15, high: .45, tail: 'fork', wings: true, sharp: true },
  spacepike:   { back: '#3f7f8f', belly: '#a8f0e0', fin: '#62d0c0', long: 1.3, high: .42, tail: 'fork', mark: 'stars', snout: true },
  spaceshark:  { back: '#6a4fb0', belly: '#d8c8ff', fin: '#8f74dc', long: 1.3, high: .48, tail: 'fork', mark: 'stars', sharp: true },
  spacewhale:  { back: '#2f4aa0', belly: '#9fc4ff', fin: '#5878d8', long: 1.25, high: .68, tail: 'whale', mark: 'stars' },
  you:         { back: '#ff9a2e', belly: '#fff0a8', fin: '#ff5f7e', long: 1, high: .6, tail: 'fan' }
};
const TAILS = {
  fan: 'M.1 0C-.3-.2-.55-.75-1-.7C-.85-.3-.85.3-1 .7C-.55.75-.3.2.1 0Z',
  fork: 'M.1 0C-.2-.1-.4-.5-.72-.62Q-.5-.1-.48 0Q-.5.1-.72.62C-.4.5-.2.1.1 0Z',
  whale: 'M.1 0C-.2-.12-.35-.55-.8-.6Q-.72-.2-.5 0Q-.72.2-.8.6C-.35.55-.2.12.1 0Z',
  thin: 'M.2-.18Q-.5-.3-1.3 0Q-.5.3.2.18Z'
};

// mood: '' , 'angry' or 'afraid'. open: how far the mouth is open, 0 to 1. look: a number that is its own
function drawFish(pen, id, time, { mood = '', open = 0, look = 0, water = 0 } = {}) {
  const fish = FISH[id], { long, high } = fish, beat = Math.sin(time * (mood ? 16 : 9) + look);

  pen.save();                                                // the tail moves to and fro: from the side it gets shorter and longer
  pen.translate(-long * .85, 0);
  pen.scale(.82 + beat * .18, 1 + beat * .05);
  shape(pen, fish.fin, pathOf(TAILS[fish.tail]));
  if (id === 'you') for (const [x, y] of [[-.6, -.35], [-.68, 0], [-.6, .35]]) oval(pen, water > 4 ? '#ffe98a' : '#ffd0a0', x, y, .1);
  pen.restore();

  if (fish.sharp) shape(pen, fish.fin, pathOf(`M.25 ${-high * .8}L-.2 ${-high * 1.9}Q-.35 ${-high * 1.2}-.45 ${-high * .7}Z`));
  else if (!fish.spikes && fish.tail !== 'whale' && fish.tail !== 'thin') shape(pen, fish.fin, pathOf(`M.35 ${-high * .8}Q-.1 ${-high * 1.75}-.6 ${-high * 1.3}Q-.5 ${-high * .8}-.5 ${-high * .5}Z`));
  if (fish.spikes) shape(pen, fish.fin, pathOf(`M.35 ${-high * .8}L.25 ${-high * 1.6}L.05 ${-high * .95}L-.1 ${-high * 1.6}L-.25 ${-high * .9}L-.4 ${-high * 1.4}L-.6 ${-high * .5}Z`));
  if (fish.wings) shape(pen, fish.fin, pathOf(beat > 0 ? 'M.2-.1Q-.1-1.3-.9-1.35Q-.55-.6-.4-.05Z' : 'M.2-.1Q-.3-1-1.1-.85Q-.6-.4-.4-.05Z'));

  const nose = fish.snout ? long * 1.12 : long;
  shape(pen, fish.back, pathOf(`M${nose} ${fish.snout ? .02 : 0}C${long * .8} ${-high * (fish.snout ? .6 : 1.1)} ${long * .1} ${-high * 1.35} ${-long} 0C${long * .1} ${high * 1.35} ${long * .8} ${high * (fish.snout ? .6 : 1.1)} ${nose} ${fish.snout ? .02 : 0}Z`));
  shape(pen, fish.belly, pathOf(`M${nose * .97} .06C${long * .7} ${high * .95} ${long * .1} ${high * 1.22} ${-long * .8} .05C${-long * .2} ${high * .5} ${long * .4} ${high * .45} ${nose * .97} .06Z`));

  if (fish.mark === 'stripes') for (const x of [-.45, -.15, .15]) shape(pen, null, pathOf(`M${x} ${-high * .78}Q${x - .08} 0 ${x} ${high * .35}`), 'rgb(30 40 20 / .5)', .1);
  if (fish.mark === 'spots') for (const [x, y] of [[-.5, -.1], [-.25, -.28], [0, -.1], [.2, -.3], [-.1, .1]]) oval(pen, 'rgb(40 40 10 / .35)', x, y * high * 1.8, .08, .06);
  if (fish.mark === 'stars') for (const [x, y, size] of [[-.55, -.05, .05], [-.3, -.35, .07], [0, -.1, .045], [.15, -.42, .06], [-.1, .2, .05]]) oval(pen, 'rgb(255 255 255 / .9)', x, y * high * 1.6, size * (1 + .3 * Math.sin(time * 3 + x * 20)));
  if (id === 'you') {                                        // the older you are, the more there is to see
    if (water > 0) for (const x of [-.45, -.15]) shape(pen, null, pathOf(`M${x} -.4Q${x - .1} -.1 ${x} .2`), 'rgb(200 70 20 / .55)', .09);
    if (water > 5) for (const [x, y] of [[-.6, .05], [-.3, -.3], [.05, -.42], [0, .1]]) oval(pen, WHITE, x, y, .055 * (1 + .4 * Math.sin(time * 4 + x * 9)));
  }
  shape(pen, fish.fin, pathOf(beat > 0 ? 'M.1.12Q-.05.5-.35.42Q-.25.2-.15.1Z' : 'M.1.12Q-.1.38-.4.28Q-.25.15-.15.08Z'));   // the fin on its side

  // The mouth. Teeth only show on a fish that is after you
  if (open > .05 || mood === 'angry') {
    const wide = Math.max(open, mood === 'angry' ? .6 : 0) * high * .62;
    shape(pen, '#5c1630', pathOf(`M${(nose + .03).toFixed(2)} ${(-wide).toFixed(2)}L${(nose * .58).toFixed(2)} .08L${(nose - .02).toFixed(2)} ${(wide + .1).toFixed(2)}Z`));
    if (mood === 'angry') for (const x of [.72, .84, .95]) {
      const at = nose * x, tall = (x - .55) * wide * 2;
      shape(pen, WHITE, pathOf(`M${(at - .07).toFixed(2)} ${(-tall).toFixed(2)}L${at.toFixed(2)} ${(-tall * .15).toFixed(2)}L${(at + .07).toFixed(2)} ${(-tall - .03).toFixed(2)}Z`));
    }
  } else shape(pen, null, pathOf(`M${nose * .93} .1Q${nose * .8} .2 ${nose * .68} .14`), 'rgb(26 20 48 / .55)', .05);

  const eye = id === 'whale' || id === 'spacewhale' ? .1 : id === 'you' ? .2 : .15, x = long * .5, y = -high * .32;
  oval(pen, WHITE, x, y, eye * (mood === 'afraid' ? 1.3 : 1));
  oval(pen, INK, x + eye * .25, y, eye * (mood === 'afraid' ? .4 : .58));
  oval(pen, WHITE, x + eye * .42, y - eye * .25, eye * .18);
  if (mood === 'angry') shape(pen, null, pathOf(`M${x - eye * 1.4} ${y - eye * 1.7}L${x + eye * 1.3} ${y - eye * .5}`), INK, .09);

  if (id === 'you' && water > 4) {                           // in space you wear a bowl full of water
    pen.fillStyle = 'rgb(190 235 255 / .22)';
    pen.strokeStyle = 'rgb(235 250 255 / .85)';
    pen.lineWidth = .06;
    pen.beginPath();
    pen.arc(.42, -.03, .82, -2.35, 2.35);
    pen.closePath();
    pen.fill();
    pen.stroke();
    shape(pen, null, pathOf('M.72-.6Q.98-.45 1.05-.18'), 'rgb(255 255 255 / .9)', .08);
  }
}

/* ---------- Everything else ---------- */

const PLANETS = [['#c9744a', '#e8a576'], ['#4f9ad0', '#9fd4ee'], ['#8fb060', '#cfe09a'], ['#b070c0', '#e0b0e6'], ['#d8b060', '#f4deA0'], ['#58b0a0', '#aae6d6']];

// A ball with light from the top left and bands or spots on it
function drawBall(pen, [dark, light], look) {
  oval(pen, dark, 0, 0, 1);
  pen.save();
  pen.beginPath();
  pen.arc(0, 0, 1, 0, 2 * Math.PI);
  pen.clip();
  if (look % 2) for (const y of [-.62, -.1, .45]) oval(pen, light, .1, y + (look % 5) * .03, 1.3, .13 + (look % 3) * .03, -.12);
  else for (const [x, y, size] of [[-.4, -.3, .32], [.35, .2, .42], [-.25, .55, .2], [.5, -.55, .17]]) oval(pen, light, x, y, size, size * .8, look);
  pen.strokeStyle = 'rgb(10 6 40 / .3)';                     // the dark side
  pen.lineWidth = .7;
  pen.beginPath();
  pen.arc(-.35, -.35, 1.45, 0, 2 * Math.PI);
  pen.stroke();
  pen.restore();
}

function drawRays(pen, colour, amount, from, to, thick, turn) {
  pen.strokeStyle = colour;
  pen.lineWidth = thick;
  pen.lineCap = 'round';
  pen.beginPath();
  for (let i = 0; i < amount; i++) {
    const angle = i * 2 * Math.PI / amount + turn;
    pen.moveTo(Math.cos(angle) * from, Math.sin(angle) * from);
    pen.lineTo(Math.cos(angle) * to, Math.sin(angle) * to);
  }
  pen.stroke();
}

const THINGS = {
  flea(pen, time) {
    oval(pen, '#c98a5a', 0, 0, .8, .65);
    oval(pen, '#e8b98a', -.1, .1, .5, .4);
    oval(pen, INK, .5, -.15, .14);
    shape(pen, null, pathOf(Math.sin(time * 12) > 0 ? 'M.4-.45L.9-1M.2-.55L.3-1.1M-.7.2L-1.1.4' : 'M.4-.45L1.05-.7M.2-.55L.55-1.1M-.7.2L-1.1.3'), '#8a5a38', .12);
  },
  larva(pen, time) {
    const bend = Math.sin(time * 7) * .35;
    pen.lineCap = 'round';
    for (const [colour, thick] of [['#5b6b3a', .42], ['#93a860', .2]]) {
      pen.strokeStyle = colour;
      pen.lineWidth = thick;
      pen.beginPath();
      pen.moveTo(.6, 0);
      pen.quadraticCurveTo(0, bend * 2, -.9, -bend);
      pen.stroke();
    }
    oval(pen, '#5b6b3a', .65, 0, .33);
    oval(pen, WHITE, .75, -.08, .11);
  },
  frog(pen, time) {
    const kick = Math.max(0, Math.sin(time * 4)) * .25;
    pen.lineCap = 'round';
    shape(pen, null, pathOf(kick > .1 ? 'M-.5.1L-1.2.35L-1.5.1M-.5-.1L-1.2-.35L-1.5-.1' : 'M-.5.2L-.95.65L-1.25.3M-.5-.2L-.95-.65L-1.25-.3'), '#4c8a3c', .2);
    oval(pen, '#62a84a', -.05, 0, .8, .52);
    oval(pen, '#a8d880', .1, .18, .5, .24);
    for (const x of [.42, .66]) { oval(pen, '#62a84a', x, -.42, .2); oval(pen, WHITE, x + .03, -.45, .13); oval(pen, INK, x + .06, -.45, .07); }
    shape(pen, null, pathOf('M.3.08Q.55.2.72.02'), '#2f5a28', .06);
  },
  shrimp(pen, time) {
    pen.lineCap = 'round';
    shape(pen, null, pathOf('M.7-.25C.5-.8-.5-.75-.65-.1C-.72.3-.5.55-.15.6'), '#ff9d86', .5);
    shape(pen, null, pathOf('M.6-.3C.4-.65-.4-.6-.5-.1'), '#ffd9cc', .15);
    shape(pen, null, pathOf(Math.sin(time * 14) > 0 ? 'M-.1-.3L0 .1M-.3-.1L-.1.25M.2-.4L.35 0M.75-.3L1.25-.7' : 'M-.1-.3L.15.1M-.3-.1L.05.2M.2-.4L.5-.05M.75-.3L1.3-.55'), '#e07a62', .07);
    oval(pen, INK, .7, -.32, .1);
  },
  jellyfish(pen, time) {
    const pump = 1 + Math.sin(time * 3) * .12;
    pen.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      pen.strokeStyle = 'rgb(240 170 220 / .8)';
      pen.lineWidth = .1;
      pen.beginPath();
      pen.moveTo(i * .28 * pump, 0);
      pen.bezierCurveTo(i * .28 + Math.sin(time * 3 + i) * .2, .4, i * .28 - Math.sin(time * 3 + i) * .2, .7, i * .25, 1.05);
      pen.stroke();
    }
    shape(pen, 'rgb(226 130 200 / .9)', pathOf(`M-.85.1C-.9-1.1.9-1.1.85.1Q.6-.08.42.1Q.2-.08 0 .1Q-.2-.08-.42.1Q-.6-.08-.85.1Z`));
    oval(pen, 'rgb(255 225 245 / .7)', -.3, -.45, .2, .13, -.6);
    for (const x of [.18, .48]) oval(pen, INK, x, -.25, .08);
  },
  boat(pen, time) {                                          // a toy boat of folded paper, so nobody is on board
    pen.rotate(Math.sin(time * 1.6) * .08);
    shape(pen, '#f4efe2', pathOf('M0-1L.5.05H-.5Z'));
    shape(pen, '#dcd3bf', pathOf('M0-1L.5.05H0Z'));
    shape(pen, '#ffffff', pathOf('M-1.1-.15L-.5.05H.5L1.1-.15L.65.6H-.65Z'));
    shape(pen, '#dcd3bf', pathOf('M1.1-.15L.65.6H0L.5.05Z'));
  },
  gull(pen, time) {
    const flap = Math.sin(time * 9) * .5;
    oval(pen, '#f2f4f8', 0, 0, .7, .3);
    oval(pen, '#f2f4f8', .62, -.15, .25);
    shape(pen, '#f0a83c', pathOf('M.84-.2L1.2-.1L.84-.03Z'));
    oval(pen, INK, .68, -.2, .06);
    pen.fillStyle = '#b8c2d0';
    pen.beginPath();
    pen.moveTo(.25, -.1);
    pen.quadraticCurveTo(-.1, -.6 - flap, -.75, -.4 - flap * 1.4);
    pen.quadraticCurveTo(-.3, -.1, -.3, 0);
    pen.fill();
    shape(pen, '#d5dbe5', pathOf('M-.6-.05L-1.1-.2L-1.1.15Z'));
  },
  balloon(pen, time, look) {
    const [dark, light] = PLANETS[look % PLANETS.length];
    shape(pen, null, pathOf('M-.35.25L-.16.75M.35.25L.16.75'), '#6b5a48', .05);
    oval(pen, dark, 0, -.3, .7, .72);
    oval(pen, light, 0, -.3, .32, .72);
    shape(pen, '#8c6236', pathOf('M-.2.72H.2L.16 1H-.16Z'));
  },
  belfry(pen) {                                              // on a piece of grass that came along
    oval(pen, '#7a5a3c', 0, .8, .62, .28);
    oval(pen, '#6fa055', 0, .72, .66, .17);
    shape(pen, '#cfae7c', pathOf('M-.28.75V-.35H.28V.75Z'));
    shape(pen, '#b08c5c', pathOf('M.08.75V-.35H.28V.75ZM-.34-.35H.34V-.45H-.34Z'));
    shape(pen, '#56617a', pathOf('M-.3-.45L-.16-.7H.16L.3-.45ZM-.12-.7L0-1.15L.12-.7Z'));
    oval(pen, WHITE, 0, -.12, .15);
    shape(pen, null, pathOf('M0-.22V-.12L.07-.08'), INK, .035);
    shape(pen, '#5b4630', pathOf('M-.08.75V.5Q0 .38.08.5V.75ZM-.16.28V.12H-.08V.28ZM.08.28V.12H.16V.28Z'));
  },
  cloud(pen) {
    for (const [colour, y] of [['#b9c8e4', .1], ['#f6f9ff', 0]]) for (const [x, up, size] of [[-.6, .1, .38], [-.15, -.15, .52], [.4, 0, .44], [.75, .18, .28], [0, .2, .45]]) oval(pen, colour, x, up + y, size, size * .8);
  },
  island(pen) {
    shape(pen, '#8a6a4a', pathOf('M-1 .05Q-.6.5-.35.6L-.1 1L.15.65Q.7.5 1 .05Z'));
    shape(pen, '#6b5038', pathOf('M.1.1L-.1 1L.15.65Q.7.5 1 .05Z'));
    oval(pen, '#79b25a', 0, .05, 1, .2);
    shape(pen, '#9aa2b4', pathOf('M-.75.02L-.3-.75L.1.02Z'));
    shape(pen, WHITE, pathOf('M-.45-.5L-.3-.75L-.16-.5L-.25-.42L-.33-.5Z'));
    shape(pen, '#4c8a4a', pathOf('M.3.05L.5-.4L.7.05ZM.55.08L.7-.25L.86.08Z'));
  },
  rock(pen, time, look) {
    pen.rotate(time * (look % 2 ? .4 : -.3));
    shape(pen, '#8f8796', pathOf('M-.9-.1L-.55-.75L.15-.85L.85-.4L.9.3L.3.85L-.5.75Z'));
    oval(pen, '#6a6272', -.25, -.2, .24, .2);
    oval(pen, '#6a6272', .35, .25, .18, .15);
    oval(pen, '#b0a8b8', .2, -.5, .2, .1, .3);
  },
  moon(pen) {
    drawBall(pen, ['#b9bccb', '#9a9db0'], 4);
  },
  owlmoon(pen) {                                             // the owl itself, owlPicture, is in draw-screen.js
    oval(pen, '#e9dcae', 0, 0, 1);
    oval(pen, '#d6c68e', -.55, .5, .2, .15);
    oval(pen, '#d6c68e', .62, -.42, .16, .12);
    if (owlPicture.complete) pen.drawImage(owlPicture, -.85, -.85, 1.7, 1.7);
  },
  planet(pen, time, look) { drawBall(pen, PLANETS[look % PLANETS.length], look); },
  ringed(pen, time, look) {
    const ring = (from, to) => {
      for (const [colour, size, thick] of [['#e8d3a0', 1.15, .16], ['#b89a68', .95, .09]]) {
        pen.strokeStyle = colour;
        pen.lineWidth = thick;
        pen.beginPath();
        pen.ellipse(0, 0, size, size * .28, -.35, from, to);
        pen.stroke();
      }
    };
    ring(Math.PI, 2 * Math.PI);                              // behind the planet
    pen.save();
    pen.scale(.68, .68);
    drawBall(pen, PLANETS[(look + 3) % PLANETS.length], look | 1);
    pen.restore();
    ring(0, Math.PI);
  },
  sun(pen, time, look) {
    const [edge, middle, light] = [['#ff8a2a', '#ffc23c', '#fff0a8'], ['#e84a3a', '#ff8060', '#ffd0a8'], ['#5a90ff', '#a8ccff', '#f0f8ff']][look % 3];
    drawRays(pen, edge, 12, .8, 1.05 + Math.sin(time * 3 + look) * .07, .14, time * .2);
    oval(pen, edge, 0, 0, .85);
    oval(pen, middle, 0, 0, .7);
    oval(pen, light, -.15, -.15, .4);
  },
  nebula(pen, time, look) {
    const colours = [['#d05a9a', '#6a5ad0', '#f0a8d0'], ['#3a9ab0', '#5a60c8', '#a8f0e0'], ['#d0803a', '#a04a80', '#ffd8a0']][look % 3];
    pen.globalAlpha *= .6;
    for (let i = 0; i < 9; i++) oval(pen, colours[i % 2], Math.cos(i * 2.4 + look) * .5, Math.sin(i * 2.4 + look) * .38, .42 + (i % 3) * .08, .34, i + time * .1);
    for (let i = 0; i < 4; i++) oval(pen, colours[2], Math.cos(i * 1.9 + look) * .35, Math.sin(i * 1.9 + look) * .25, .2, .14, i);
    pen.globalAlpha /= .6;
    for (let i = 0; i < 6; i++) oval(pen, WHITE, Math.cos(i * 2.1 + look) * .6, Math.sin(i * 3.1 + look) * .45, .035 + .02 * Math.sin(time * 4 + i));
  },
  galaxy(pen, time, look) {
    const colour = ['#a8b8ff', '#ffc8e0', '#b8f0e8'][look % 3];
    pen.rotate(look);
    pen.scale(1, .55);
    pen.rotate(time * .25);
    for (let arm = 0; arm < 2; arm++) for (let i = 2; i < 16; i++) {
      const angle = arm * Math.PI + i * .32, far = i / 16;
      pen.globalAlpha *= .75;
      oval(pen, colour, Math.cos(angle) * far, Math.sin(angle) * far, .2 * (1.2 - far));
      pen.globalAlpha /= .75;
      if (i % 3 === 0) oval(pen, WHITE, Math.cos(angle + .2) * far, Math.sin(angle + .2) * far, .035);
    }
    oval(pen, '#fff4d0', 0, 0, .24);
  },
  blackhole(pen, time) {
    for (const [colour, size, thick] of [['#ff9a3c', .95, .12], ['#ffe08a', .8, .1]]) {
      pen.strokeStyle = colour;
      pen.lineWidth = thick + Math.sin(time * 4) * .015;
      pen.beginPath();
      pen.ellipse(0, 0, size, size * .32, .2, 0, 2 * Math.PI);
      pen.stroke();
    }
    oval(pen, '#ffe9b0', 0, 0, .58);
    oval(pen, '#08040f', 0, 0, .52);
    pen.strokeStyle = '#ff9a3c';
    pen.lineWidth = .12;
    pen.beginPath();
    pen.ellipse(0, 0, .95, .304, .2, .1, Math.PI - .1);
    pen.stroke();
  },
  universe(pen, time) {                                      // everything there is, in one bubble
    drawRays(pen, 'rgb(255 240 190 / .5)', 16, 1.1, 1.3 + Math.sin(time * 4) * .08, .05, time * .3);
    oval(pen, '#1b1244', 0, 0, 1);
    for (let i = 0; i < 26; i++) {
      const far = Math.sqrt(i / 26) * .85, angle = i * 2.4 + time * .2;
      oval(pen, ['#ffe98a', '#a8b8ff', '#ffc8e0', '#b8f0e8'][i % 4], Math.cos(angle) * far, Math.sin(angle) * far, .05 + (i % 3) * .025, .04, angle);
    }
    pen.strokeStyle = 'rgb(220 240 255 / .9)';
    pen.lineWidth = .06;
    pen.beginPath();
    pen.arc(0, 0, 1, 0, 2 * Math.PI);
    pen.stroke();
    shape(pen, null, pathOf('M-.75-.25Q-.62-.6-.3-.74'), WHITE, .09);
  }
};
