/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  duel.js: what our first games for two share: Chess, Checkers, Reversi, Four in a Row, Tic-tac-toe and Pike and Powder.
  The other board games have shared/board-match.js instead. Change it only in games/shared/.
  index.html loads it after statistics-page.js and before computer.js.
*/

/* ---------- Asking the computer ----------
   Thinking can take seconds. On the page itself, everything would freeze meanwhile. A Worker runs beside the page.
   Normally you give it the address of a file, but browsers refuse that when index.html is opened by double-click.
   So the game makes its code from the functions it already has: writing a function between ${ } gives its source text.

   What the game has for this in computer.js:
     workerCode()       that source text. The worker gets a question and posts the answer.
     answerHere(question)   gives the same answer without a worker */

let worker = null;

// Use it with await: the answer is a move.
function askWorker(question) {
  return new Promise(resolve => {
    // Without a worker the game still works, but the page freezes while the computer thinks
    const withoutWorker = () => setTimeout(() => resolve(answerHere(question)), 50);
    try {
      worker ??= new Worker(URL.createObjectURL(new Blob([workerCode()], { type: 'text/javascript' })));
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = withoutWorker;
      worker.postMessage(question);
    } catch { withoutWorker(); }
  });
}

// Ends the thinking at once. The answer never comes, and the next question starts a new worker.
function stopComputer() {
  worker?.terminate();
  worker = null;
}

/* ---------- Buttons ---------- */

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

// Connects a checkbox to a setting.
function connectOption(id, name) {
  const box = document.getElementById(id);
  box.checked = settings[name];
  box.addEventListener('change', () => {
    settings[name] = box.checked;
    save(SETTINGS_KEY, settings);
    draw();
  });
}

// A button that throws something away asks for a second tap
function connectTwoTaps(id, question, action) {
  const button = document.getElementById(id);
  button.addEventListener('click', () => {
    if (button.textContent !== t(question)) { button.textContent = t(question); return; }
    action();
  });
}

/* ---------- Statistics ---------- */

// How many of these games did you win, draw and lose? sideOf tells which side to count for.
function countResults(games, sideOf = finished => finished.human) {
  const count = { won: 0, drawn: 0, lost: 0 };
  for (const finished of games) {
    if (!finished.winner) count.drawn++;
    else if (finished.winner === sideOf(finished)) count.won++;
    else count.lost++;
  }
  return count;
}

if (typeof module !== 'undefined') module.exports = { countResults };
