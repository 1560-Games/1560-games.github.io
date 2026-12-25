/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  zoom.js: enlarging a big board. Only the board grows, the buttons around it stay where they are.
  Every game with big boards has the same copy of this file. Change it only in games/shared,
  see the README there.

  What the game needs for this:
  - in index.html an element "stage" with the "board" in it, and a "zoom-button";
  - in style.css a board that gets its size from --cell, the size of one square;
  - settings.zoomed (should big boards be enlarged?) and settings.cellSize (to how many pixels?);
  - a call to connectZoom() when the page starts, and to setCellSize() whenever the board is drawn.
*/

const LARGEST_CELL = 64;     // pixels
const HANDY_CELL = 42;       // the size that the zoom button gives

let cellSize = 0;            // the size of a square now
let fittingSize = 0;         // the size when the whole board is on the screen
let pinchedHere = false;     // did the player enlarge this board, although its squares are big enough?

const isZoomed = () => cellSize > fittingSize;

// Decides how big the squares are, and tells style.css.
// fitting:   the size with which the whole board fits on the screen
// smallest:  squares smaller than this are hard to tap, so then the board starts enlarged
function setCellSize(fitting, smallest) {
  const isSmall = fitting < smallest;
  fittingSize = fitting;
  const zoomed = settings.zoomed && settings.cellSize > fitting && (isSmall || pinchedHere);
  cellSize = zoomed ? settings.cellSize : fitting;
  document.getElementById('zoom-button').hidden = !isSmall && !zoomed;
  document.getElementById('zoom-button').setAttribute('aria-pressed', zoomed);
  document.getElementById('stage').classList.toggle('zoomed', zoomed);
  document.getElementById('board').style.setProperty('--cell', cellSize + 'px');
}

// Moves an enlarged board so that this element is in the middle, as far as that is possible.
function showInMiddle(element) {
  if (isZoomed()) element?.scrollIntoView({ block: 'center', inline: 'center' });
}

// Makes two fingers, the mouse wheel and the zoom button work.
// canZoom:   says if there is a board on the screen
// drawSize:  works out the size again; it must call setCellSize()
// onPinch:   called when a second finger comes down, so that the first one does not count as a tap
// onButton:  called after the zoom button
// handy:     the size that the button gives, if it is not the usual one
function connectZoom({ canZoom, drawSize, onPinch, onButton, handy = HANDY_CELL }) {
  const stage = document.getElementById('stage'), board = document.getElementById('board');
  let pinch = null;          // { distance, size } while two fingers are on the board

  // Gives the squares a new size, and keeps the same spot under the fingers (x and y on the screen).
  const zoomTo = (size, x, y) => {
    const before = board.getBoundingClientRect();
    const partX = (x - before.left) / before.width, partY = (y - before.top) / before.height;
    settings.cellSize = Math.round(Math.max(fittingSize, Math.min(LARGEST_CELL, size)));
    settings.zoomed = pinchedHere = settings.cellSize > fittingSize;
    drawSize();
    const after = board.getBoundingClientRect();
    stage.scrollLeft += after.left + partX * after.width - x;
    stage.scrollTop += after.top + partY * after.height - y;
  };
  const distance = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

  stage.addEventListener('touchstart', event => {
    if (event.touches.length !== 2 || !canZoom()) return;
    if (event.cancelable) event.preventDefault();
    onPinch();
    pinch = { distance: distance(event.touches), size: cellSize };
  }, { passive: false });

  stage.addEventListener('touchmove', event => {
    if (!pinch || event.touches.length !== 2) return;
    if (event.cancelable) event.preventDefault();
    const [a, b] = event.touches;
    zoomTo(pinch.size * distance(event.touches) / pinch.distance, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
  }, { passive: false });

  const endPinch = event => {
    if (!pinch || event.touches.length > 1) return;
    pinch = null;
    save(SETTINGS_KEY, settings);
  };
  window.addEventListener('touchend', endPinch);
  window.addEventListener('touchcancel', endPinch);

  // On a computer: the wheel with the Ctrl key, or two fingers on a touchpad
  stage.addEventListener('wheel', event => {
    if (!event.ctrlKey || !canZoom()) return;
    event.preventDefault();
    zoomTo(cellSize * (event.deltaY < 0 ? 1.1 : .9), event.clientX, event.clientY);
    save(SETTINGS_KEY, settings);
  }, { passive: false });

  document.getElementById('zoom-button').addEventListener('click', () => {
    settings.zoomed = !isZoomed();
    if (settings.zoomed) settings.cellSize = Math.max(settings.cellSize, handy);
    save(SETTINGS_KEY, settings);
    drawSize();
    onButton();
  });

  // When the phone is turned, or a long hint takes some room
  new ResizeObserver(() => { if (canZoom()) drawSize(); }).observe(stage);
}
