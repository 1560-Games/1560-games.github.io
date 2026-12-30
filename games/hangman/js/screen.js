/*
  Hangman, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the puzzle itself. The start screen, the pop-ups, the clock and the letter
  keys are in word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let popped = false;      // did a balloon pop just now?
let landing = null;      // the timer that brings the next word

/* ---------- Drawing ---------- */

function drawGame() {
  const { flight, online: count } = MODES[game.mode];
  find('give-button').hidden = game.given !== null;
  find('keys').hidden = game.plain === null;
  if (game.plain === null) return drawWaiting();
  // Closed the app just after a word: go on with the next one
  if (!game.finished && !landing && isWordOver() && hasNextWord()) nextWord();

  const { plain, word, guessed, balloons, theme, clue, won, score, past } = game, left = balloonsLeft();
  const isEnd = game.finished || isWordOver();
  find('level-text').textContent = past && count > 1 && !flight ? t('wordOf', { n: game.at + 1, all: count }) : flight ? t('wordsDone', { n: score }) : MODES[game.mode].friend ? '' : t(game.level);
  find('middle-text').textContent = t('balloons', { n: left });
  find('scene').innerHTML = drawBalloons(left, balloons, popped);
  // A clue is typed by somebody, so it goes in as text and never as HTML
  find('clue').textContent = clue ? t('clueIs', { name: clue }) : theme ? t('theme', { name: t(theme) }) : MODES[game.mode].friend ? '' : t('noTheme');

  // Every word of the answer stays together on one line. At the end you see the letters you missed.
  find('word').innerHTML = plain.split(' ').filter(Boolean).map(part => `<span class="part">${[...part].map(sign =>
    !lettersOf(game.language).includes(sign) ? `<span class="sign">${sign}</span>`
      : isShown(sign) ? `<span class="letter ${isGiven(sign) ? 'given' : ''}">${sign}</span>`
        : `<span class="letter ${isEnd ? 'missed' : ''}">${isEnd ? sign : ''}</span>`).join('')}</span>`).join('');
  const longest = Math.max(...plain.split(' ').map(part => part.length));
  find('word').style.setProperty('--longest', longest);
  find('word').setAttribute('aria-label', `${t('theWord')}: ${isEnd ? word : [...plain].map(sign => (isShown(sign) ? sign : t('hidden'))).join(' ')}`);
  find('word').classList.toggle('done', won || isComplete());

  drawKeys(letter => {
    if (guessed.includes(letter)) {
      const name = plain.includes(letter) ? 'right' : 'wrong';
      return { name, label: t(name), disabled: true };
    }
    return isShown(letter) ? { name: 'unused', disabled: true } : {};
  });
}

// Online with a friend: the word for you is not there yet
function drawWaiting() {
  const { balloons, given } = game;
  find('level-text').textContent = find('middle-text').textContent = '';
  find('scene').innerHTML = drawBalloons(balloons, balloons, false);
  find('clue').textContent = t(given ? 'waitForWord' : 'giveFirst', { name: friendName(game) });
  find('word').innerHTML = '';
  find('word').removeAttribute('aria-label');
}

/* ---------- Actions ---------- */

function typeKey(letter) {
  if (landing || letter.length > 1 || game.plain === null) return;
  const outcome = guessLetter(letter);
  if (!outcome) return;
  if (game.place) wordOnline.say(letter);
  popped = outcome === 'wrong';
  say(!popped ? '' : balloonsLeft() === 1 ? t('lastBalloon') : t('popped', { letter }));
  afterLetter();
}

function afterLetter() {
  if (isWordOver() && hasNextWord()) {
    if (MODES[game.mode].flight && !wrongLetters().length && balloonsLeft() < MOST_BALLOONS) say(t('extraBalloon'));
    landing = setTimeout(() => { landing = null; nextWord(); popped = false; say(''); draw(); }, isComplete() ? 1300 : 2600);
  }
  draw();
  if (game.finished) showResult(game.won ? 900 : 1600);
}

find('hint-button').addEventListener('click', () => {
  if (!canPlay()) return;
  popped = false;
  say(t('hintLetter', { letter: giveLetter() }));
  afterLetter();
});

/* ---------- A word from a friend ---------- */

// Called before a new game starts. Returns true if it opened its own pop-up.
function askFirst(mode) {
  if (!MODES[mode].friend) return false;
  const old = readSavedGame(mode);
  openFriendDialog(Boolean(old) && !old.finished && hasProgress(old));
  return true;
}

function openFriendDialog(losesGame) {
  const isOnline = view === 'online';
  find('friend-warning').hidden = !losesGame;
  find('friend-about').textContent = isOnline ? t('friendAboutOnline', { name: friendName(game) }) : t('friendAbout');
  find('friend-start').textContent = t(isOnline ? 'friendSend' : 'friendStart');
  find('friend-word').value = find('friend-clue').value = find('friend-problem').textContent = '';
  find('friend-dialog').showModal();
}
find('give-button').addEventListener('click', () => openFriendDialog(false));

find('friend-form').addEventListener('submit', event => {
  event.preventDefault();
  const word = find('friend-word').value.trim().replace(/\s+/g, ' '), problem = whyNotThisWord(word, language);
  find('friend-problem').textContent = problem ? t(problem) : '';
  if (problem) return find('friend-word').focus();
  find('friend-dialog').close();
  const clue = find('friend-clue').value.trim();
  if (view === 'online') {
    wordOnline.say('word ' + JSON.stringify({ language, word, clue }));
    draw();
  } else startNew('friend', 'friend', { word, clue });
  find('friend-word').value = '';                 // nobody can look it up in the pop-up later
});

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  popped = false;
  clearTimeout(landing);
  landing = null;
}

function describeSaved(saved) {
  if (MODES[saved.mode].flight) return t('savedFlight', { n: saved.score });
  const n = saved.balloons - [...saved.guessed].filter(letter => !saved.plain.includes(letter)).length;
  return t('savedAt', { level: t(saved.level), n });
}
const hasProgress = saved => saved.guessed.length > 0 || saved.score > 0;

function aboutLevel(mode, level) {
  const { balloons, theme } = MODES[mode].levels[level];
  return t(theme ? 'levelTheme' : 'levelNoTheme', { n: balloons });
}

function rulesNow() {
  const { vowels, flight, noHints } = MODES[game.mode];
  return ['ruleAllPlaces', vowels && 'ruleVowels', flight && 'ruleFlight', !noHints && !game.place && 'hintRule', 'accentRule', 'languageRule'].filter(Boolean);
}

function resultNow(best) {
  const { mode, won, word, score, seconds } = game, shown = word.toUpperCase();
  if (MODES[mode].flight) return { title: t('lost'), word: shown, text: `${t('flightText', { n: score, time: formatTime(seconds) })} ${describeScore(best)}` };
  if (!won) return { title: t('lost'), word: shown, text: t('lostText') + (MODES[mode].daily ? ' ' + t('newWordTomorrow') : '') };
  if (MODES[mode].friend) return { title: t('won'), word: shown, text: t('savedAt', { level: formatTime(seconds), n: balloonsLeft() }) + '.' };
  return { title: t('won'), word: shown, text: describeTimes(best) };
}

startScreen();
