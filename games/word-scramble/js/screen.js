/*
  Word scramble, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the puzzle itself. The start screen, the pop-ups and the clock are in
  word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let waiting = null;      // the timer that brings the next word, while you look at the one you found

/* ---------- Drawing ---------- */

// Makes sure a box holds this many buttons. Buttons that are there stay, so the keyboard keeps its place.
function buttonsIn(box, amount) {
  while (box.children.length > amount) box.lastChild.remove();
  while (box.children.length < amount) box.append(document.createElement('button'));
  return [...box.children];
}

const colourOf = tile => `tile colour${tile % 5 + 1}`;

function drawGame() {
  const { timed, odd } = MODES[game.mode];
  // Closed the app just after finding a word: go on with the next one
  if (!game.finished && !waiting && isFull() && isRight()) nextWord();

  const { words, at, placed, finished, score } = game, { tiles, theme } = wordNow(), done = isFull() && isRight();
  find('level-text').textContent = t(game.level);
  find('middle-text').textContent = timed ? t('wordsDone', { n: score }) : t('wordOf', { n: at + 1, all: words.length });
  find('done').innerHTML = timed ? '' : words.slice(0, at + (done ? 1 : 0)).map(({ word }) => `<li>${word.toUpperCase()}</li>`).join('');
  find('theme').textContent = theme ? t('theme', { name: t(theme) }) : t('noTheme');

  // The word you are building
  find('places').style.setProperty('--count', placed.length);
  find('places').classList.toggle('done', done);
  buttonsIn(find('places'), placed.length).forEach((button, place) => {
    const tile = placed[place];
    button.textContent = tile === null ? '' : tiles[tile];
    button.className = tile === null ? 'open' : colourOf(tile);
    button.disabled = finished || tile === null;
    button.setAttribute('aria-label', tile === null ? t('empty') : tiles[tile]);
  });

  // The letters. A letter you used leaves an empty place, so the others never move.
  find('tiles').style.setProperty('--columns', tiles.length > 10 ? 6 : tiles.length > 8 ? 5 : tiles.length > 6 ? 4 : tiles.length > 5 ? 3 : tiles.length);
  buttonsIn(find('tiles'), tiles.length).forEach((button, tile) => {
    const used = placed.includes(tile);
    button.textContent = used ? '' : tiles[tile];
    button.className = used ? 'open' : colourOf(tile);
    button.disabled = finished || used;
    button.setAttribute('aria-label', used ? t('usedUp', { letter: tiles[tile] }) : tiles[tile]);
  });

  find('skip-button').hidden = !timed;
  for (const id of ['mix-button', 'skip-button']) find(id).disabled = finished;
  find('clear-button').disabled = finished || placed.every(tile => tile === null);
  if (!finished && !find('message').textContent && at === 0 && !score && placed.every(tile => tile === null)) say(t(odd ? 'startOdd' : 'start'));
}

/* ---------- Actions ---------- */

function afterTile(outcome) {
  if (outcome === 'right') {
    say('');
    if (!game.finished) {
      const next = () => { waiting = null; nextWord(); draw(); };
      waiting = setTimeout(next, MODES[game.mode].timed ? 500 : 900);
    }
  }
  if (outcome === 'wrong') {
    say(t('notIt'));
    find('places').classList.remove('shake');
    void find('places').offsetWidth;              // makes the browser start the animation again
    find('places').classList.add('shake');
  }
  draw();
  if (game.finished) showResult();
}

const isBusy = () => !canPlay() || waiting !== null;

// Typing works too: it takes the first free tile with that letter
function typeKey(key) {
  if (isBusy()) return;
  if (key === 'Backspace') {
    const last = game.placed.findLastIndex(tile => tile !== null);
    if (last !== -1) { takeBack(last); draw(); }
    return;
  }
  const tile = [...wordNow().tiles].findIndex((letter, i) => letter === key && !game.placed.includes(i));
  if (tile !== -1) afterTile(placeTile(tile));
}

const numberOf = (event, box) => [...find(box).children].indexOf(event.target.closest('button'));

find('tiles').addEventListener('click', event => {
  const tile = numberOf(event, 'tiles');
  if (tile !== -1 && !isBusy()) afterTile(placeTile(tile));
});
find('places').addEventListener('click', event => {
  const place = numberOf(event, 'places');
  if (place === -1 || isBusy()) return;
  takeBack(place);
  say('');
  draw();
});

// The buttons at the bottom
const connect = (id, work) => find(id).addEventListener('click', () => { if (!isBusy()) { work(); draw(); } });
connect('mix-button', mixTiles);
connect('clear-button', clearWord);
connect('skip-button', () => {
  say(t('skipped', { word: wordNow().word.toUpperCase() }));
  nextWord();
});
connect('hint-button', () => { say(''); afterTile(giveLetter()); });

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  clearTimeout(waiting);
  waiting = null;
}

function describeSaved({ mode, level, score, seconds, at, words }) {
  const { timed } = MODES[mode];
  return timed ? t('savedTimed', { n: score, time: formatTime(timed - seconds) }) : t('savedAt', { level: t(level), n: at + 1, all: words.length });
}
const hasProgress = saved => saved.at > 0 || saved.score > 0;

function aboutLevel(mode, level) {
  const { letters: [a, b], theme } = MODES[mode].levels[level];
  return t(theme ? 'levelTheme' : 'levelNoTheme', { a, b });
}

function rulesNow() {
  const { timed, odd } = MODES[view];
  return ['ruleBack', odd ? 'ruleOdd' : 'ruleAlso', timed ? 'ruleTimed' : 'hintRule', 'accentRule', 'languageRule'];
}

function resultNow(best) {
  if (MODES[game.mode].timed) return { title: t('timeUp'), text: `${t('timedText', { n: game.score })} ${t('skipped', { word: wordNow().word.toUpperCase() })} ${describeScore(best)}` };
  return { title: t('allFound'), text: describeTimes(best) };
}

startScreen();
