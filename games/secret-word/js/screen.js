/*
  Secret word, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the puzzle itself. The start screen, the pop-ups, the clock and the letter
  keys are in word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let typed = '';          // the letters you typed for the next guess

/* ---------- Drawing ---------- */

// A letter in a bead. `mark` is right, near, no, typed, given or empty; style.css makes it a disc or a ring.
const bead = (letter, mark) => `<span class="bead ${mark}">${letter}</span>`;

function drawGame() {
  const { answers, guesses, finished } = game, length = lengthNow();
  find('level-text').textContent = t(game.level);
  find('middle-text').textContent = finished ? '' : t('guessesLeft', { n: guessesLeft() });
  find('sheet').style.setProperty('--letters', length);
  find('sheet').classList.toggle('two', answers.length > 1);

  // The row where you type. Letters that a hint gave are there in a soft colour, until you type over them.
  const known = answers.length === 1 ? Object.fromEntries(game.given.map(({ place }) => [place, answers[0].plain[place]])) : {};
  find('entry').hidden = finished;
  find('entry').innerHTML = Array.from({ length }, (_, i) =>
    (typed[i] ? bead(typed[i], 'typed') : known[i] ? bead(known[i], 'given') : bead('', i === typed.length ? 'empty next' : 'empty'))).join('');
  find('entry').setAttribute('aria-label', `${t('yourWord')}: ${typed}`);

  find('columns').innerHTML = answers.map(drawColumn).join('');
  drawKeys(letter => {
    const mark = markOfLetter(letter);
    return mark ? { name: mark, label: t(mark) } : {};
  }, { enter: true });
}

// The guesses for one word, newest first. With two words, a guess after you found the word is left out.
function drawColumn({ plain, word }, column) {
  const foundAt = game.guesses.indexOf(plain), isTwo = game.answers.length > 1;
  const shown = foundAt === -1 ? game.guesses : game.guesses.slice(0, foundAt + 1);
  const rows = shown.map(guess => {
    const marks = marksOf(guess, plain);
    const spoken = [...guess].map((letter, i) => `${letter} ${t(marks[i])}`).join(', ');
    return `<li><span class="row" role="img" aria-label="${spoken}">${[...guess].map((letter, i) => bead(letter, marks[i])).join('')}</span></li>`;
  }).reverse().join('');
  // Above each of the two columns: the letters that hints gave, or the word itself once you know it
  const given = [...plain].map((letter, place) =>
    (foundAt !== -1 || game.given.some(hint => hint.word === column && hint.place === place) ? letter : '·')).join('');
  return `<div>${isTwo ? `<h2>${foundAt === -1 ? given : word.toUpperCase()}</h2>` : ''}<ol aria-label="${t('earlier')}">${rows}</ol></div>`;
}

/* ---------- Actions ---------- */

function typeKey(key) {
  if (key === 'Backspace') typed = typed.slice(0, -1);
  else if (key === 'Enter') return enterWord();
  else if (typed.length < lengthNow()) typed += key;
  say('');
  draw();
}

function enterWord() {
  const reason = whyNot(typed);
  if (reason) {
    say(t(...reason));
    return shake();
  }
  const foundBefore = game.answers.filter(isFound).length;
  playGuess(typed);
  typed = '';
  if (!game.finished && game.answers.filter(isFound).length > foundBefore) say(t('oneFound'));
  draw();
  find('columns').querySelectorAll('li:first-child').forEach(row => row.classList.add('new'));
  if (game.finished) showResult(1200);
}

function shake() {
  find('entry').classList.remove('shake');
  void find('entry').offsetWidth;                 // makes the browser start the animation again
  find('entry').classList.add('shake');
}

find('hint-button').addEventListener('click', () => {
  if (!canPlay()) return;
  const hint = giveLetter();
  if (!hint) return say(t('hintNone'));
  const { word, place, letter } = hint;
  draw();
  say(t(game.answers.length > 1 ? 'hintLetterTwo' : 'hintLetter', { word: word + 1, n: place + 1, letter }));
});

/* ---------- What word-screen.js asks ---------- */

function clearTaps() { typed = ''; }

const describeSaved = saved => t('savedAt', { level: t(saved.level), n: saved.guesses.length });
const hasProgress = saved => saved.guesses.length > 0;
const aboutLevel = mode => t('guessesFor', { n: MODES[mode].guesses });

function rulesNow() {
  const { first, strict, words } = MODES[view];
  return ['ruleRight', 'ruleNear', 'ruleNo', first && 'ruleFirst', strict && 'ruleStrict', words && 'ruleTwo', 'hintRule', 'accentRule', 'languageRule'].filter(Boolean);
}

function resultNow(best) {
  const { won, answers, guesses, seconds, hints, mode } = game;
  let text = won ? t('foundIn', { n: guesses.length, time: formatTime(seconds) }) : t('wasTheWord');
  if (hints) text = text.replace(/\.$/, `, ${t('hints', { n: hints })}.`);
  if (MODES[mode].daily) text += ' ' + t('newWordTomorrow');
  else if (won && best === seconds && !hints) text += ' ' + t('yourBestTime');
  return { title: t(won ? 'found' : 'notFound'), word: answers.map(({ word }) => word.toUpperCase()).join(' '), text };
}

startScreen();
