/*
  Trivia, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the questions. The start screen, the pop-ups and the clock are in
  word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let waiting = null;      // the timer that brings the next question, in the game against the clock

// One drawing per theme, all in lines
const THEME_ICONS = {
  nature: '<path d="M5 20C4 10 10 4 20 4c0 10-5 16-14 14M5 20c2-5 5-8 9-10"/>',
  geography: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  history: '<path d="M4 20h16M5 9h14L12 4zM7 9v8M12 9v8M17 9v8M5 17h14"/>',
  science: '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>',
  culture: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  food: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7h-3c0-6 1-9 3-11z"/>',
  games: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>',
  everyday: '<path d="M12 20s-8-5-8-11a4.300 4.300 0 0 1 8-2 4.300 4.300 0 0 1 8 2c0 6-8 11-8 11z"/>'
};
const icon = inside => `<svg viewBox="0 0 24 24" aria-hidden="true">${inside}</svg>`;
const YES = '<path d="M5 13l5 5L20 7"/>', NO = '<path d="M6 6l12 12M18 6L6 18"/>';
const LETTERS = ['A', 'B', 'C', 'D'];

// French has a space before ? that must not end up at the start of a new line; t() does that for the other texts
const tidy = text => t({ en: text });

/* ---------- Drawing ---------- */

const themeTag = theme => `<p class="theme theme-${theme}">${icon(THEME_ICONS[theme])}<span>${t(theme)}</span></p>`;

// The four answers, or in Right or wrong the two buttons under the answer
function answersOf(question, { answers }) {
  if ('claim' in question) return [t('claimRight'), t('claimWrong')];
  return question.order.map(answer => tidy(answers[answer]));
}

function drawQuestion() {
  const asked = askedNow(), question = questionOf(asked.id, game.language), isDone = asked.picked !== null;
  const claim = 'claim' in asked ? `<p class="claim">${tidy(question.answers[asked.claim])}</p>` : '';
  const buttons = answersOf(asked, question).map((answer, place) => {
    const looks = !isDone ? '' : place === rightPlace(asked) ? 'right' : place === asked.picked ? 'wrong' : 'rest';
    const spoken = looks === 'right' ? t('wasRight') : looks === 'wrong' ? t('wasWrong') : '';
    const sign = looks === 'right' ? icon(YES) : looks === 'wrong' ? icon(NO) : claim ? icon(place ? NO : YES) : LETTERS[place];
    return `<button data-answer="${place}" class="${looks}" ${isDone || asked.gone.includes(place) ? 'disabled' : ''}
      ${asked.gone.includes(place) ? 'data-gone' : ''} ${spoken ? `aria-label="${answer}, ${spoken}"` : ''}><i>${sign}</i><span>${answer}</span></button>`;
  }).join('');
  find('board').className = 'card';
  find('board').innerHTML = `${themeTag(question.theme)}<h2 id="question">${tidy(question.text)}</h2>${claim}
    <div class="answers ${claim ? 'two' : ''}" role="group" aria-label="${t('answers')}">${buttons}</div>`;
}

// After the game: all questions with the right answers
function drawReview() {
  find('board').className = 'review';
  find('board').innerHTML = `<ol>${answered().map(asked => {
    const { theme, text, answers } = questionOf(asked.id, game.language), good = isRight(asked);
    const own = 'claim' in asked ? `${tidy(answers[asked.claim])} (${t(asked.picked ? 'claimWrong' : 'claimRight')})` : tidy(answers[asked.order[asked.picked]]);
    return `<li class="${good ? 'good' : 'bad'}"><i class="theme-${theme}">${icon(good ? YES : NO)}</i>
      <div><p>${tidy(text)}</p><b>${tidy(answers[0])}</b>${good ? '' : `<small>${t('yourAnswer', { answer: own })}</small>`}</div></li>`;
  }).join('')}</ol>`;
}

// A dot per question: which were right and which wrong. With friends, a row per player with a name and a score.
function drawProgress() {
  const box = find('progress'), { friends, count, lives } = MODES[game.mode], players = playersOf(game);
  const dot = (asked, i) => `<i class="${asked?.picked == null ? '' : isRight(asked) ? 'right' : 'wrong'} ${i === game.at && !game.finished ? 'now' : ''}"></i>`;
  if (friends) {
    const scores = scoresOfPlayers();
    box.innerHTML = scores.map((score, player) => `<div class="player ${!game.finished && player === playerNow() ? 'turn' : ''}">
      <b>${t('player', { n: player + 1 })}</b><span>${score}</span></div>`).join('');
  } else if (lives) {
    const left = lives - mistakes();
    box.innerHTML = `<p class="hearts" role="img" aria-label="${t('livesLeft', { n: left })}">${Array.from({ length: lives }, (_, i) =>
      `<svg viewBox="0 0 24 24" class="${i < left ? 'full' : ''}">${THEME_ICONS.everyday}</svg>`).join('')}</p>`;
  } else box.innerHTML = count ? game.asked.map(dot).join('') : '';
  box.className = friends ? 'players' : 'dots';
  box.hidden = !box.innerHTML;
  box.style.setProperty('--players', players);
}

function drawGame() {
  const { count, noHints, timed, friends } = MODES[game.mode], isDone = askedNow().picked !== null;
  const number = Math.floor(game.at / playersOf(game)) + 1;
  find('level-text').textContent = game.finished ? t(game.level) : count ? t('questionOf', { n: number, all: count }) : t('questionNumber', { n: number });
  find('middle-text').textContent = friends ? '' : t('rightCount', { n: game.score });
  drawProgress();
  if (game.finished) drawReview();
  else drawQuestion();
  find('next-button').textContent = t(isLast() && isDone ? 'toResult' : 'next');
  find('next-button').toggleAttribute('data-away', game.finished || Boolean(timed) || !isDone);
  find('tools').toggleAttribute('data-away', !game.finished && isDone && !timed);
  if (!noHints && !timed) find('hint-button').disabled = !canHint();
  if (!game.finished && !isDone && !find('message').textContent) sayTurn();
}

const sayTurn = () => say(MODES[game.mode].friends ? t('yourTurn', { n: playerNow() + 1 }) : t(MODES[game.mode].claims ? 'startClaims' : 'start'), true);

/* ---------- Playing ---------- */

function answer(place) {
  if (!canPlay() || waiting) return;
  const good = pickAnswer(place);
  if (good === null) return;
  if (game.place) wordOnline.say(String(place));
  const { answers } = questionOf(askedNow().id, game.language);
  say(good ? t('right') : t('wrong', { answer: tidy(answers[0]) }), true);
  draw();
  if (MODES[game.mode].timed) waiting = setTimeout(() => { waiting = null; next(); }, good ? 600 : 1500);
  else find('next-button').focus({ preventScroll: true });
}

function next() {
  if (!canPlay() || waiting || askedNow().picked === null) return;
  say('');
  goOn();
  draw();
  find('board').scrollTop = 0;
  if (game.finished) showResult(200);
}

find('board').addEventListener('click', event => {
  const button = event.target.closest('[data-answer]');
  if (button) answer(Number(button.dataset.answer));
});
find('next-button').addEventListener('click', next);
find('hint-button').addEventListener('click', () => {
  if (!canPlay() || !canHint()) return;
  takeHint();
  say(t('hintUsed', { n: HINTS - game.hints }), true);
  draw();
});

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  clearTimeout(waiting);
  waiting = null;
}

function typeKey(key) {
  if (key === 'Enter') return next();
  const place = LETTERS.indexOf(key);
  if (place !== -1 && place < answersOf(askedNow(), questionOf(askedNow().id, game.language)).length) answer(place);
}

function describeSaved({ mode, level, score, seconds, at }) {
  const { timed, count, daily } = MODES[mode], n = Math.floor(at / playersOf({ mode, level })) + 1;
  if (timed) return t('savedTimed', { n: score, time: formatTime(timed - seconds) });
  const text = count ? t('questionOf', { n, all: count }) : t('questionNumber', { n });
  return daily ? text : `${t(level)}, ${text}`;
}
const hasProgress = saved => saved.asked[0].picked !== null;

function aboutLevel(mode, level) {
  const { count, friends } = MODES[mode];
  find('new-about').textContent = t('pickOne');
  if (friends) return t('levelEach', { n: count });
  return count ? t(MODES[mode].levels[level].difficulty ? 'levelQuestions' : 'levelRising', { n: count }) : t(MODES[mode].about);
}

function rulesNow() {
  const { daily, friends, claims, timed, lives, noHints } = MODES[game.mode];
  const hasHints = !noHints && !timed && !game.place;
  return [daily && 'ruleDaily', friends && 'ruleFriends', claims && 'ruleClaims', timed && 'ruleTimed', lives && 'ruleLives',
    hasHints && 'ruleHint', !claims && 'ruleKeys', 'ruleMistake'].filter(Boolean);
}

function resultNow(best) {
  const { friends, timed, lives, daily } = MODES[game.mode], all = answered().length;
  if (friends) {
    const scores = scoresOfPlayers(), most = Math.max(...scores), winners = scores.flatMap((score, player) => (score === most ? [player + 1] : []));
    return { title: winners.length > 1 ? t('tie') : t('playerWins', { n: winners[0] }), text: scores.map((score, player) => `${t('player', { n: player + 1 })}: ${score}`).join(', ') + '.' };
  }
  const part = game.score / all, title = timed ? 'timeUp' : lives ? 'threeMistakes' : part === 1 ? 'allRight' : part >= .6 ? 'wellDone' : 'nextTime';
  const texts = [!timed && t('inTime', { time: formatTime(game.seconds) }), !daily && describeScore(best), daily && t('newWordTomorrow')];
  return { title: t(title), word: t('scoreOf', { n: game.score, all }), text: texts.filter(Boolean).join(' ') };
}

startScreen();
