/*
  Hangman, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  balloons.js: the picture. A basket with a cat in it hangs from balloons, instead of the usual drawing.
  The picture is 240 wide and 190 high. The hill at the bottom is much wider,
  so that it also fills a wide screen.
*/

// Where each balloon floats: [x, y], seen from the middle of the basket. The first ones are the last to pop.
const FLOATING = [[0, -92], [-24, -80], [24, -80], [-46, -96], [46, -96], [-16, -116], [16, -116], [-68, -76], [68, -76]];
const LANDED = 158, HIGHEST = 122;       // the height of the bottom of the basket, counted from above

const BASKET = `<g class="cat"><path d="M-9 -25L-8 -35L-3 -30Q0 -31 3 -30L8 -35L9 -25Q9 -16 0 -16T-9 -25Z"/>
    <circle class="eye" cx="-3.5" cy="-25" r="1.2"/><circle class="eye" cx="3.5" cy="-25" r="1.2"/></g>
  <path class="basket" d="M-19 -19H19L15 0H-15Z"/><path class="weave" d="M-18 -13H18M-17 -7H17M-10 -19L-8 0M0 -19V0M10 -19L8 0"/>`;

const balloon = (x, y, i) => `<g class="balloon balloon${i % 4 + 1}"><path class="string" d="M${x} ${y + 15}Q${x / 2} ${y / 2 - 5} ${Math.sign(x) * 12} -19"/>
  <path class="skin" d="M${x} ${y + 15}c-9 -4 -14 -11 -14 -19a14 15 0 0 1 28 0c0 8 -5 15 -14 19zm-3 4l3 -4l3 4z"/><path class="shine" d="M${x - 8} ${y - 5}q1 -7 6 -9"/></g>`;

// Little lines where a balloon just popped
const pop = (x, y) => `<path class="pop" d="${Array.from({ length: 8 }, (_, i) => {
  const angle = i * Math.PI / 4, at = far => `${(x + Math.cos(angle) * far).toFixed(1)} ${(y - 4 + Math.sin(angle) * far).toFixed(1)}`;
  return `M${at(8)}L${at(16)}`;
}).join('')}"/>`;

// left: how many balloons there still are. most: how many there were. popped: did one pop just now?
function drawBalloons(left, most, popped) {
  const height = left ? HIGHEST + (LANDED - 14 - HIGHEST) * (1 - left / most) : LANDED;
  return `<path class="hill" d="M-400 190V166Q-200 176 -60 168Q60 146 120 154T240 160Q420 172 640 158V190Z"/>
    <path class="grass" d="M36 161l-3 -8m3 8l1 -10m-1 10l5 -7M196 160l-3 -8m3 8l1 -10m-1 10l5 -7"/>
    <g class="flying" style="transform: translate(120px, ${height.toFixed(1)}px)">
      <g class="${left ? 'swaying' : ''}">${FLOATING.slice(0, left).map(([x, y], i) => balloon(x, y, i)).reverse().join('')}
      ${popped ? pop(...FLOATING[left]) : ''}${BASKET}</g>
    </g>`;
}
