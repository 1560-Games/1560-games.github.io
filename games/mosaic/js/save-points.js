/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  save-points.js: save the board, try something out, and go back when it turns out wrong.
  This file is the same in every game that has save points. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to those games.

  The points are in game.points, so they are saved with the game. The game takes them out when the puzzle is finished.
  One point is { number, moves, seconds, picture, board }: the board as a text and a tiny picture of it. The point
  without a number is where you were just before you went back.

  A game calls connectSavePoints() once, and drawSavePoints() whenever it draws the screen. It gives:
    canPlay()             can the player do something now?
    readBoard()           the board as a text, with everything that Undo needs
    countMoves()          the number of moves so far
    drawTiny()            a tiny picture of the board, as the address of an image
    openBoard(text, done) puts such a text back on the board, calls done() to save it, and draws the screen.
                          The clock and the number of hints go on, so it is no trick for a best time
*/

const MOST_POINTS = 12;                            // each takes a few kilobytes of the browser's storage

let pointsOf = null;                               // what the game gave to connectSavePoints()

function connectSavePoints(functions) {
  pointsOf = functions;
  find('undo-button').insertAdjacentHTML('afterend', `<button id="points-button">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h12l-3 4 3 4H6"/></svg>
    <span data-text="savePoint"></span><b id="points-count"></b></button>`);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="points-dialog" aria-labelledby="points-title">
    <h2 id="points-title" data-text="savePoints"></h2>
    <p data-text="savePointsAbout"></p>
    <button id="add-point" class="main-button" data-text="addPoint"></button>
    <ul id="point-list" class="point-list"></ul>
    <button id="points-close" class="plain-button" data-text="backToGame"></button>
  </dialog>`);
  find('points-button').addEventListener('click', openPoints);
  find('points-close').addEventListener('click', () => find('points-dialog').close());
  find('add-point').addEventListener('click', addPoint);
  find('point-list').addEventListener('click', event => {
    const { point, remove } = event.target.closest('button')?.dataset ?? {};
    if (remove !== undefined) removePoint(game.points[remove]);
    if (point !== undefined) goToPoint(game.points[point]);
  });
}

function drawSavePoints() {
  find('points-button').disabled = !pointsOf.canPlay();
  find('points-count').textContent = game?.points?.length || '';
}

function openPoints() {
  if (!pointsOf.canPlay()) return;
  drawPointList();
  find('points-dialog').showModal();
  find('points-dialog').scrollTop = 0;
}

function drawPointList() {
  const points = game.points ?? [];
  find('add-point').disabled = points.length >= MOST_POINTS;
  find('point-list').innerHTML = points.map(({ number, moves, seconds, picture }, i) => {
    const name = number ? t('pointNumber', { n: number }) : t('pointBefore');
    return `<li>
      <button class="go" data-point="${i}"><img src="${picture}" alt=""><span><b>${name}</b><small>${t('pointMoves', { n: moves })}, ${formatTime(seconds)}</small></span></button>
      <button class="round" data-remove="${i}" aria-label="${t('removePoint', { name })}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </li>`;
  }).reverse().join('');                            // the newest first
}

// The board as it is now, as a point
const pointNow = number => ({
  number, moves: pointsOf.countMoves(), seconds: game.seconds, picture: pointsOf.drawTiny(), board: pointsOf.readBoard()
});

function addPoint() {
  const points = game.points ??= [];
  const number = Math.max(0, ...points.map(point => point.number ?? 0)) + 1;
  points.push(pointNow(number));
  saveGame();
  find('points-dialog').close();
  drawSavePoints();
  say(t('pointSaved', { n: number }));
}

function goToPoint(point) {
  const now = pointNow(), points = game.points.filter(({ number }) => number);
  if (!points.some(({ board }) => board === now.board)) points.push(now);
  find('points-dialog').close();
  pointsOf.openBoard(point.board, () => {
    game.points = points;
    saveGame();
  });
}

function removePoint(point) {
  game.points = game.points.filter(other => other !== point);
  saveGame();
  drawPointList();
  drawSavePoints();
}

// Makes an empty canvas of the size of a tiny picture, for a board of this shape
function tinyCanvas(width, height) {
  const size = 120 / Math.max(width, height);
  return Object.assign(document.createElement('canvas'), { width: Math.ceil(width * size), height: Math.ceil(height * size) });
}
const tinyAddress = canvas => canvas.toDataURL('image/webp', .7);
