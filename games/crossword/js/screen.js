/*
  Crossword, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the crossword. The start screen, the pop-ups, the letter keys and the clock are
  in word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let chosen = null;       // the square where you type, as "x,y"
let isDown = false;      // the direction of the word you are in
let marked = [];         // squares that Check found to be wrong

const isFit = () => Boolean(MODES[game.mode].fit);
const keysOf = place => cellsOf(place).map(cellKey);

/* ---------- Which word are you in? ---------- */

// The number of the chosen word in game.places. If the square has only one word, the direction follows.
function wordNow() {
  const both = placesAt(chosen), wanted = both[Number(isDown)];
  return wanted !== -1 ? wanted : both[Number(!isDown)];
}

// Goes to a word: to the first square that is still empty, or else to its first square
function goTo(number) {
  const place = game.places[number], there = lettersNow();
  isDown = place.down;
  chosen = keysOf(place).find(key => !there[key]) ?? cellKey(place);
}

// All words in the order of the list with clues: first across, then down
const listOrder = () => [false, true].flatMap(down => [...game.places.keys()].filter(i => game.places[i].down === down));

function step(by) {
  const order = listOrder();
  goTo(order[(order.indexOf(wordNow()) + by + order.length) % order.length]);
  say('');
  draw();
}

// The next word that is not full yet. Enter goes there, so you can fill the crossword without touching the board.
function nextOpen() {
  const order = listOrder(), from = order.indexOf(wordNow()), there = lettersNow();
  const next = [...order.slice(from + 1), ...order.slice(0, from)].find(i => keysOf(game.places[i]).some(key => !there[key]));
  if (next === undefined) return step(1);
  goTo(next);
  say('');
  draw();
}

/* ---------- Drawing ---------- */

// In Translate the level is a language; its own name is shorter than "From French"
const levelName = ({ mode, level }) => (MODES[mode].translate ? LANGUAGES[level] : t(level));

function drawBoard() {
  const { places, fixed, finished } = game, there = lettersNow(), numbers = numbersOf(places), board = find('board');
  const now = keysOf(places[wordNow()]), { width, height } = sizeOf(places), sure = isFit() ? keysOf(places[game.start]) : fixed;
  // With numbers, all squares with the same number light up
  const same = game.code ? sameCells(chosen) : [];
  board.style.setProperty('--across', width);
  board.style.setProperty('--down', height);
  board.classList.toggle('coded', Boolean(game.code));
  const html = Object.keys(solution()).map(key => {
    const [x, y] = key.split(',').map(Number), letter = there[key] ?? '', corner = game.code ? numberOf(key) : isFit() ? '' : numbers[key] ?? '';
    const looks = [!finished && now.includes(key) && 'now', !finished && same.includes(key) && 'same', !finished && key === chosen && !isFit() && 'chosen',
      sure.includes(key) && 'fixed', marked.includes(key) && 'wrong'].filter(Boolean).join(' ');
    const label = [t('rowColumn', { row: y + 1, column: x + 1 }), letter || t('empty'), game.code && t('number', { n: corner }), marked.includes(key) && t('wrongLetter')].filter(Boolean).join(', ');
    return `<button data-cell="${key}" class="${looks}" style="grid-area: ${y + 1} / ${x + 1}" tabindex="-1" aria-label="${label}">${corner ? `<small>${corner}</small>` : ''}${letter}</button>`;
  }).join('');
  if (board.drawnHtml !== html) board.innerHTML = board.drawnHtml = html;       // nothing changed: leave the page alone
}

const nameOf = (place, numbers) => `${numbers[cellKey(place)]} ${t(place.down ? 'down' : 'across').toLowerCase()}`;

function clueText(number) {
  const place = game.places[number];
  if (isFit()) {
    if (number === game.start) return t('startWord');
    const word = game.put[number];
    return word === null ? t('pickWord', { n: place.word.length }) : t('tapToTake', { word: game.bank[word] });
  }
  return place.clue ? t({ en: place.clue }) : t('noClue');
}

function drawClue() {
  const number = wordNow(), place = game.places[number];
  find('clue-name').textContent = isFit() ? '' : game.code ? t(place.down ? 'down' : 'across') : `${nameOf(place, numbersOf(game.places))} (${place.word.length})`;
  find('clue-text').textContent = clueText(number);
  find('clue-text').lang = MODES[game.mode].translate ? game.level : game.language;
}

// The list of words for the variant without clues, shortest first
function drawBank() {
  const wanted = game.places[wordNow()].word.length;
  find('bank').innerHTML = game.bank.map((word, i) => {
    const isPut = game.put.includes(i), fits = !isPut && word.length === wanted && game.put[wordNow()] === null;
    return `<button data-word="${i}" class="${isPut ? 'put' : fits ? 'fits' : ''}" aria-pressed="${isPut}" ${game.finished || i === game.put[game.start] ? 'disabled' : ''}>${word}</button>`;
  }).join('');
}

function drawGame() {
  const { places, finished } = game;
  // Just opened: start in the first word that is not full
  if (!chosen || placesAt(chosen).every(number => number === -1)) {
    const there = lettersNow();
    goTo(listOrder().find(i => keysOf(places[i]).some(key => !there[key])) ?? 0);
  }
  find('level-text').textContent = levelName(game);
  find('middle-text').textContent = t('wordOf', { n: filledWords(), all: places.length });
  drawBoard();
  drawClue();
  find('keys').hidden = isFit();
  find('bank').hidden = !isFit();
  if (isFit()) drawBank();
  else {
    // With numbers, letters that you already used are lighter
    const used = game.code ? Object.values(game.letters) : [];
    drawKeys(letter => ({ name: used.includes(letter) ? 'used' : '' }), { enter: true });
    find('keys').querySelector('[data-key="Enter"]').textContent = t('goOn');
  }
  find('check-button').hidden = isFit();
  find('check-button').disabled = finished || !Object.keys(game.letters).length;
  find('clues-button').hidden = isFit();
}

function openClues() {
  const numbers = numbersOf(game.places), there = lettersNow(), now = wordNow();
  find('clue-list').innerHTML = [false, true].map(down => `<h3>${t(down ? 'down' : 'across')}</h3><ol>${listOrder()
    .filter(i => game.places[i].down === down && game.places[i].clue).map(i => {
      const place = game.places[i], isFull = keysOf(place).every(key => there[key]);
      return `<li><button data-place="${i}" class="${[isFull && 'full', i === now && 'now'].filter(Boolean).join(' ')}">${
        game.code ? '' : `<b>${numbers[cellKey(place)]}</b>`}<span lang="${MODES[game.mode].translate ? game.level : game.language}">${t({ en: place.clue })}</span><small>${place.word.length}</small></button></li>`;
    }).join('')}</ol>`).join('');
  find('clues-dialog').showModal();
}

/* ---------- Playing ---------- */

function afterMove(outcome) {
  draw();
  if (game.finished) { say(''); showResult(); } else if (outcome === 'full') say(t('notYet'), true);
}

function typeKey(key) {
  if (key === 'Enter') return nextOpen();
  if (isFit()) return;
  const keys = keysOf(game.places[wordNow()]), at = keys.indexOf(chosen), there = lettersNow();
  isDown = game.places[wordNow()].down;
  if (key === 'Backspace') {
    // An empty square, or one that cannot change: go back one square and empty that
    const target = there[chosen] && !game.fixed.includes(chosen) ? chosen : keys[Math.max(0, at - 1)];
    const shared = sameCells(target);
    chosen = target;
    marked = marked.filter(other => !shared.includes(other));
    say('');
    return afterMove(setLetter(target, null));
  }
  const shared = sameCells(chosen), outcome = setLetter(chosen, key);
  if (outcome === 'taken') return say(t('taken', { letter: key }));
  if (outcome !== 'fixed') marked = marked.filter(other => !shared.includes(other));
  // On to the next empty square of this word, or else just the next one
  const now = lettersNow();
  chosen = keys.slice(at + 1).find(other => !now[other]) ?? keys[Math.min(at + 1, keys.length - 1)];
  say('');
  afterMove(outcome);
}

find('board').addEventListener('click', event => {
  const key = event.target.closest('[data-cell]')?.dataset.cell;
  if (!key || !canPlay()) return;
  const both = placesAt(key);
  if (key === chosen && !both.includes(-1)) isDown = !isDown;
  else if (both[Number(isDown)] === -1) isDown = !isDown;
  chosen = key;
  say('');
  draw();
});

find('bank').addEventListener('click', event => {
  const button = event.target.closest('[data-word]');
  if (!button || !canPlay()) return;
  const word = Number(button.dataset.word), old = game.put.indexOf(word), number = wordNow();
  say('');
  if (old !== -1) {
    takeWord(old);
    goTo(old);
    return draw();
  }
  if (!putWord(number, word)) return say(t('doesNotFit', { word: game.bank[word] }));
  // On to the next empty place, nearby in the list
  const open = listOrder().filter(i => game.put[i] === null), order = listOrder();
  if (open.length) goTo(open.find(i => order.indexOf(i) > order.indexOf(number)) ?? open[0]);
  afterMove();
});

const connect = (id, work) => find(id).addEventListener('click', () => { if (canPlay()) work(); });
connect('previous-button', () => step(-1));
connect('next-button', () => step(1));
connect('clues-button', openClues);
connect('check-button', () => {
  marked = wrongCells();
  draw();
  say(marked.length ? t('wrongLetters', { n: marked.length }) : t('allGood'));
});
connect('hint-button', () => {
  say('');
  if (isFit()) goTo(giveWord(wordNow()));
  else {
    const key = giveLetter(chosen, game.places[wordNow()]);
    if (!keysOf(game.places[wordNow()]).includes(key)) isDown = placesAt(key)[1] !== -1;
    chosen = key;
    marked = wrongCells().filter(other => marked.includes(other));
  }
  afterMove();
});
find('clue-list').addEventListener('click', event => {
  const button = event.target.closest('[data-place]');
  if (!button) return;
  find('clues-dialog').close();
  if (!canPlay()) return;
  goTo(Number(button.dataset.place));
  say('');
  draw();
});

// The arrow keys walk over the board
document.addEventListener('keydown', event => {
  const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!move || !canPlay() || document.querySelector('dialog[open]')) return;
  event.preventDefault();
  const right = solution(), [x, y] = chosen.split(',').map(Number);
  // Over a gap to the next square in that direction
  for (let i = 1; i < 14; i++) {
    const key = `${x + move[0] * i},${y + move[1] * i}`;
    if (!right[key]) continue;
    chosen = key;
    if (placesAt(key)[Number(move[1] !== 0)] !== -1) isDown = move[1] !== 0;
    say('');
    return draw();
  }
});

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  chosen = null;
  isDown = false;
  marked = [];
}

const describeSaved = saved => t('savedAt', { level: levelName(saved), n: filledWords(saved), all: saved.places.length });
const hasProgress = saved => (saved.put ? filledWords(saved) > 1 : Object.keys(saved.letters).length > saved.fixed.length || saved.hints > 0);

function aboutLevel(mode, level) {
  const { translate } = MODES[mode];
  find('new-about').textContent = t(translate ? 'pickLanguage' : 'pickLevelNewWords');
  return t('levelWords', { n: MODES[mode].levels[level].words });
}

function rulesNow() {
  const { fit, code, translate } = MODES[view];
  return [fit && 'ruleFit', code && 'ruleCode', translate && 'ruleTranslate', 'ruleTap', fit ? 'ruleHintWord' : 'ruleCheck', 'accentRule', 'languageRule'].filter(Boolean);
}

const resultNow = best => ({ title: t('solved'), text: describeTimes(best) });

startScreen();
