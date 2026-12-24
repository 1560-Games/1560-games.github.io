/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  pieces.js: the drawings of the pieces and the maps. All of them are made for this game.
*/

// One drawing per kind, on a sheet of 24 by 24. The letters are those of PIECES in rules.js.
const ICONS = {
  C: '<path d="M4 19h16M4 15.5L2.5 6.5l5 3.5L12 4l4.5 6 5-3.5L20 15.5z"/>',
  G: '<path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/>',
  O: '<path d="M6 2v20M6 3.5h14l-4 4.5 4 4.5H6"/>',
  M: '<path d="M4 3l13 13M20 3L7 16M3.5 14.5l6 6M20.5 14.5l-6 6M5 19l-2 2M19 19l2 2"/>',
  P: '<path d="M4 15a8 8 0 0 1 16 0zM2 19h20M12 7c0-4 4-5 7-3"/>',
  L: '<path d="M12 2l2 3v11h-4V5zM6.5 16h11M12 16v6"/>',
  S: '<path d="M9 1.5v21M9 4c6-2 10 1 10 5s-4 6-10 3zM9 6L5 8l4 2"/>',
  E: '<path d="M12 2v11M8.5 2h7M7.5 13h9v3c0 3-2 5-4.5 6-2.5-1-4.5-3-4.5-6z"/>',
  T: '<path d="M5 21C1.5 11 4 3 12 3s10.5 8 7 18h-3.5c2.5-7 1.5-13-3.5-13s-6 6-3.5 13z"/>',
  Y: '<path d="M2 8c6-3 14-3 20 0 0 6-3 9-6 9-2 0-2.5-2-4-2s-2 2-4 2c-3 0-6-3-6-9z"/><path d="M6.5 11h3M14.5 11h3"/>',
  K: '<path d="M7 3h10c2.5 5 2.5 13 0 18H7C4.5 16 4.5 8 7 3zM5.5 8h13M5.5 16h13"/>',
  F: '<path d="M6 2v20M6 3.5c5-2 8 2.5 14 0v9c-6 2.5-9-2-14 0"/>',
  N: '<path d="M2 9l17-5 1.5 5.5L6 15z"/><circle cx="10" cy="17" r="4"/>',
  U: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  W: '<path d="M1.5 12c5-8 16-8 21 0-5 8-16 8-21 0z"/><circle cx="12" cy="12" r="3"/>',
  D: '<path d="M4 10v8c0 4 16 4 16 0v-8"/><ellipse cx="12" cy="10" rx="8" ry="3"/><path d="M3 2l7 7M21 2l-7 7"/>',
  B: '<path d="M1.5 8h21M3 8v11h3.5a5.5 5.5 0 0 1 11 0H21V8"/>',
  X: '<path d="M6 2v20M6 3.5h14v9H6M10 5.5l6 5M16 5.5l-6 5"/>'
};

const iconPicture = letter => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[letter]}</svg>`;

// Two shapes, so that you can tell the armies apart without seeing colours: gold has shields, turquoise has banners.
const SHAPES = [
  'M3 4.5Q12 5 20 2q8 3 17 2.5V21q0 11-17 17Q3 32 3 21z',
  'M4 3h32v34l-8-4-8 4-8-4-8 4z'
];

// A piece on a sheet of 40 by 40. `letter` is null for a piece you do not know, and then `note` can be a letter.
function piecePicture(player, letter, { note = null, seen = false, moved = false } = {}) {
  const { rank } = letter ? rules.PIECES[letter] : {};
  const icon = (which, x, y, size, extra = '') => `<g class="icon ${extra}" transform="translate(${x} ${y}) scale(${size / 24})">${ICONS[which]}</g>`;
  let inside;
  if (letter) inside = rank ? icon(letter, 11.5, 4.5, 17) + `<text x="20" y="33.5">${rank}</text>` : icon(letter, 9, 7.5, 22);
  else if (note) inside = icon(note, 10, 7, 20, 'guess') + '<text class="question" x="33" y="13">?</text>';
  else inside = '<path class="back" d="M12 12l16 14M28 12L12 26M20 8v22"/>';
  return `<svg class="piece side${player}${letter ? '' : ' unknown'}" viewBox="0 0 40 40" aria-hidden="true"><path class="shape" d="${SHAPES[player]}"/>${inside}
    ${seen ? '<circle class="seen" cx="33" cy="7" r="5"/><circle class="seen-dot" cx="33" cy="7" r="2"/>' : ''}${moved && !letter ? '<circle class="moved" cx="20" cy="33" r="1.8"/>' : ''}</svg>`;
}

/* ---------- The board ----------
   One square is 1 by 1. On a hexagonal map every second row is half a square to the right, and the rows
   are closer together. */

const HEX_STEP = Math.sqrt(3) / 2, HEX_HEIGHT = 2 / Math.sqrt(3);

const boardWidth = ({ columns, hex }) => columns + (hex ? .5 : 0);
const boardHeight = ({ rows, hex }) => (hex ? (rows - 1) * HEX_STEP + HEX_HEIGHT : rows);

// The middle of a square. `turned` is for player 1, who sees the board from the other side.
function middleOf(board, cell, turned = false) {
  const place = turned ? board.cells - 1 - cell : cell;
  const row = Math.floor(place / board.columns), column = place % board.columns;
  if (!board.hex) return [column + .5, row + .5];
  return [column + .5 + (row % 2) / 2, row * HEX_STEP + HEX_HEIGHT / 2];
}

const TERRAIN = {
  '~': '<path class="wave" d="M-.3 -.1q.1 -.1 .2 0t.2 0 .2 0M-.3 .13q.1 -.1 .2 0t.2 0 .2 0"/>',
  't': '<path class="tree" d="M-.16 -.3l.18 .32h-.36zM-.16 .02v.12M.17 -.12l.18 .32h-.36zM.17 .2v.12"/>',
  '^': '<path class="slope" d="M-.32 .2q.32 -.7 .64 0M-.18 .2q.18 -.4 .36 0"/>'
};
const NAMES = { '.': 'open', '~': 'water', t: 'wood', '^': 'hill' };

// The squares and what is on them, as the inside of an svg. `small` leaves out the details, for the list of maps.
function mapPicture(board, small = false) {
  const { ground, hex, home, columns, cells } = board, shapes = [];
  for (let cell = 0; cell < cells; cell++) {
    const [x, y] = middleOf(board, cell), kind = ground[cell], inHome = cell < home * columns || cell >= cells - home * columns;
    const gap = .03, r = HEX_HEIGHT / 2 - gap, w = .5 - gap;
    const shape = hex ? `M${x} ${y - r}l${w} ${r / 2}v${r}l${-w} ${r / 2}l${-w} ${-r / 2}v${-r}z` : `M${x - w} ${y - w}h${2 * w}v${2 * w}h${-2 * w}z`;
    shapes.push(`<path class="ground ${NAMES[kind]}${inHome ? ' home-ground' : ''}" d="${shape}"/>`);
    if (!small && TERRAIN[kind]) shapes.push(`<g transform="translate(${x} ${y})">${TERRAIN[kind]}</g>`);
  }
  return shapes.join('');
}

const mapThumbnail = (map, size) => {
  const board = rules.boardOf({ map, size });
  return `<svg class="map-picture" viewBox="0 0 ${boardWidth(board)} ${boardHeight(board)}" aria-hidden="true">${mapPicture(board, true)}</svg>`;
};
