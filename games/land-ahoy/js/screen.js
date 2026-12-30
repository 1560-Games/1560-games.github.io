/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see and touch of the questions. The map is in map-screen.js. The start screen, the pop-ups and
  the clock are in word-screen.js, which also explains the functions with fixed names, such as drawGame().
*/

let waiting = null;      // the timer that brings the next question, in the game against the clock
let pin = null;          // [latitude, longitude]: where the pin is now, before you say that it is right
let mapQuestion = null;  // the question that the map shows, so that it only glides when something changes

const icon = inside => `<svg viewBox="0 0 24 24" aria-hidden="true">${inside}</svg>`;
const YES = '<path d="M5 13l5 5L20 7"/>', NO = '<path d="M6 6l12 12M18 6L6 18"/>';
const STEP_ICONS = {
  shape: '<path d="M7 4l5 2 5-2 3 5-3 4 1 6-6 1-4-3-4 1-1-6 3-3z"/>',
  flag: '<path d="M5 21V4M5 5c5-3 9 3 14 0v9c-5 3-9-3-14 0"/>',
  place: '<path d="M12 21c-1-4-6-6-6-11a6 6 0 0 1 12 0c0 5-5 7-6 11z"/><circle cx="12" cy="10" r="2"/>'
};
const HEART = '<path d="M12 20s-8-5-8-11a4.300 4.300 0 0 1 8-2 4.300 4.300 0 0 1 8 2c0 6-8 11-8 11z"/>';
const LETTERS = ['A', 'B', 'C', 'D'];

// A flag is a picture of its own, so names inside one drawing never disturb another
const flagAddress = code => 'data:image/svg+xml,' + encodeURIComponent(FLAGS[code].replaceAll('&apos;', "'"));
const flagPicture = (code, label = '') => `<img class="flag" src="${flagAddress(code)}" alt="${label}" draggable="false">`;

function shapePicture(code) {
  const [width, height, outline] = SHAPES[code];
  return `<svg class="shape" viewBox="-8 -8 ${width + 16} ${height + 16}" role="img" aria-label="${t('shapeLabel')}"><path d="${outline}"/></svg>`;
}

/* ---------- Drawing ---------- */

// How an answer looks after you have chosen: { look, spoken }
function looksOf({ picked, country }, code) {
  if (picked === null) return { look: '', spoken: '' };
  if (code === country) return { look: 'right', spoken: t('wasRight') };
  return code === picked ? { look: 'wrong', spoken: t('wasWrong') } : { look: 'rest', spoken: '' };
}

function drawOptions(question) {
  const isFlag = question.step === 'flag', isDone = question.picked !== null;
  const buttons = question.options.map((code, i) => {
    const { look, spoken } = looksOf(question, code), isGone = question.gone.includes(code), name = countryName(code);
    // While you choose, a screen reader must not tell whose flag it is
    const label = [isFlag && !isDone ? t('flagNumber', { n: i + 1 }) : name, spoken].filter(Boolean).join(', ');
    const sign = look === 'right' ? icon(YES) : look === 'wrong' ? icon(NO) : LETTERS[i];
    return `<button data-answer="${code}" class="${look}" aria-label="${label}" ${isDone || isGone ? 'disabled' : ''} ${isGone && !isDone ? 'data-gone' : ''}>
      ${isFlag ? flagPicture(code) + (isDone ? `<span>${name}</span>` : '') : `<i>${sign}</i><span>${name}</span>`}</button>`;
  }).join('');
  find('board').className = 'card';
  find('board').innerHTML = isFlag
    ? `<p class="ask">${t('askFlag')}</p><h2 id="question">${countryName(question.country)}</h2><div class="flags" role="group" aria-label="${t('answers')}">${buttons}</div>`
    : `<h2 id="question" class="ask">${t('askShape')}</h2>${shapePicture(question.country)}<div class="answers" role="group" aria-label="${t('answers')}">${buttons}</div>`;
}

function drawPlace(question) {
  const { country, place, picked, hint } = question, isDone = picked !== null, { at, kind } = placeOf(country, place);
  find('place-name').textContent = placeName(country, place);
  find('place-about').textContent = t(kind === 'sight' ? 'placeIn' : kind + 'Of', { country: countryName(country) });
  showMap({ pin: picked ?? pin, target: isDone ? at : null, name: placeName(country, place), country: isDone || hint ? country : null });
  const now = `${game.at}${isDone}${hint}`;
  if (mapQuestion === now) return;
  mapQuestion = now;
  if (isDone) moveMapTo(areaAround([picked, at]));
  else if (hint) moveMapTo(areaOfCountry(country));
  else wholeWorld();
}

// What came out of one question, for the list at the end
function resultOf(question) {
  const good = isRight(question), { step, country, place, picked, km, points } = question;
  const text = step === 'place' ? `${placeName(country, place)}: ${t('distance', { km: showNumber(km) })}`
    : `${t(step)}${good ? '' : ` (${t('yourAnswer', { answer: countryName(picked) })})`}`;
  return `<li class="${good ? 'good' : 'bad'}">${icon(good ? YES : NO)}<span>${text}</span><b>${points}</b></li>`;
}

const describeRight = ({ right, all }) => t('rightOf', { n: right, all, part: percent(right, all) });

// How many you had right, and after more than one kind of question also of each kind
function drawTotals() {
  const { steps, friends } = MODES[game.mode], total = countRight();
  if (friends || !total.all) return '';
  const lines = steps.length === 1 ? '' : `<ul>${steps.map(step => [step, countRight(step)]).filter(([, { all }]) => all).map(([step, count]) =>
    `<li><span>${t(step)}</span><b>${describeRight(count)}</b></li>`).join('')}</ul>`;
  return `<section class="totals"><div><h2>${describeRight(total)}</h2>${lines}</div></section>`;
}

// After the game: all countries with what you did
function drawReview() {
  const stops = [], { rounds } = MODES[game.mode];
  answered().forEach(question => {
    if (!rounds && stops.at(-1)?.country === question.country) stops.at(-1).questions.push(question);
    else stops.push({ country: question.country, questions: [question], player: playerOf(game.asked.indexOf(question)) });
  });
  find('board').className = 'review';
  find('board').innerHTML = drawTotals() + stops.map(({ country, questions, player }) => `<section>${flagPicture(country)}
    <div><h2>${countryName(country)}${MODES[game.mode].friends ? ` <small>${t('player', { n: player + 1 })}</small>` : ''}</h2>
    <ul>${questions.map(resultOf).join('')}</ul></div></section>`).join('');
}

// A group of dots per country: which answers were right and which wrong. With friends, every player has a score.
function drawProgress() {
  const box = find('progress'), { friends, count, lives } = MODES[game.mode], steps = stepsNow();
  if (friends) {
    box.innerHTML = scoresOfPlayers().map((score, player) => `<div class="player ${!game.finished && player === playerOf(game.at) ? 'turn' : ''}">
      <b>${t('player', { n: player + 1 })}</b><span>${showNumber(score)}</span></div>`).join('');
    box.style.setProperty('--players', playersOf(game));
  } else if (lives) {
    const left = lives - mistakes();
    box.innerHTML = `<p class="hearts" role="img" aria-label="${t('livesLeft', { n: left })}">${Array.from({ length: lives }, (_, i) =>
      `<svg viewBox="0 0 24 24" class="${i < left ? 'full' : ''}">${HEART}</svg>`).join('')}</p>`;
  } else {
    const dot = (question, i) => `<i class="${question.picked === null ? '' : isRight(question) ? 'right' : 'wrong'} ${i === game.at && !game.finished ? 'now' : ''}"></i>`;
    box.innerHTML = count ? Array.from({ length: game.asked.length / steps }, (_, stop) =>
      `<span>${game.asked.slice(stop * steps, (stop + 1) * steps).map((question, i) => dot(question, stop * steps + i)).join('')}</span>`).join('') : '';
  }
  box.className = friends ? 'players' : 'dots';
  box.hidden = !box.innerHTML || (game.finished && Boolean(count) && !friends);
}

function drawGame() {
  const { count, timed, friends, noHints, rounds, steps } = MODES[game.mode], question = askedNow(), isDone = question.picked !== null;
  const isMap = question.step === 'place' && !game.finished, n = Math.floor(stopNow() / playersOf(game)) + 1;
  find('level-text').textContent = game.finished ? t(game.level) : rounds ? t('roundOf', { n: roundOf(game) + 1, all: steps.length }) : count ? t('countryOf', { n, all: count }) : t('countryNumber', { n });
  find('middle-text').textContent = friends ? '' : t('points', { n: showNumber(game.score) });
  drawProgress();
  find('map').hidden = !isMap;
  find('board').hidden = isMap;
  if (game.finished) drawReview();
  else if (isMap) drawPlace(question);
  else drawOptions(question);

  // On the map the same button first says that the pin is right
  const isPinning = isMap && !isDone;
  find('next-button').textContent = t(isPinning ? 'pinIt' : isLast() && isDone ? 'toResult' : 'next');
  find('next-button').disabled = isPinning && !pin;
  find('next-button').toggleAttribute('data-away', game.finished || (!isPinning && (Boolean(timed) || !isDone)));
  find('tools').toggleAttribute('data-away', !game.finished && isDone && !timed);
  find('last').classList.toggle('both', isMap && !noHints && !game.place && (!isDone || Boolean(timed)));
  // Online, the button to send the invitation again has to stay in sight
  const isInviting = Boolean(game.place) && !game.place.full;
  find('last').classList.toggle('stacked', isPinning && isInviting);
  find('tools').hidden = (Boolean(friends) || Boolean(game.place)) && isPinning && !isInviting;
  if (!noHints && !timed) find('hint-button').disabled = !canHint();
  if (!game.finished && !isDone && !find('message').textContent) sayTurn();
}

const sayTurn = () => say((MODES[game.mode].friends ? t('yourTurn', { n: playerOf(game.at) + 1 }) + ' ' : '') + t({ shape: 'startShape', flag: 'startFlag', place: 'startPlace' }[askedNow().step]), true);

/* ---------- Playing ---------- */

function answer(code) {
  if (!canPlay() || waiting) return;
  const good = pickOption(code);
  if (good === null) return;
  if (game.place) wordOnline.say(code);
  const { country } = askedNow();
  say(good ? t('right') : t('wrong', { answer: countryName(country) }), true);
  draw();
  if (MODES[game.mode].timed) waiting = setTimeout(() => { waiting = null; next(); }, good ? 500 : 1500);
  else find('next-button').focus({ preventScroll: true });
}

function confirmPin() {
  if (!canPlay() || !pin) return;
  const good = pinPlace(pin);
  if (good === null) return;
  const { picked, km, points, country } = askedNow(), far = t('distance', { km: showNumber(km) });
  if (game.place) wordOnline.say(`pin ${picked.join(' ')} ${km} ${points}`);
  say(km <= 100 ? t('pinPerfect', { km: far, n: points }) : t(isInCountry(pin, country) ? 'pinCountry' : good ? 'pinGood' : 'pinFar', { km: far, n: points }), true);
  draw();
  // Against the clock, there is just enough time to see where it was
  if (MODES[game.mode].timed) waiting = setTimeout(() => { waiting = null; next(); }, 1800);
}

// Between two rounds the clock stands still, as with every pop-up
function showRound() {
  const { steps } = MODES[game.mode], round = roundOf(game), count = countRight(steps[round - 1]);
  find('round-title').textContent = t('roundOver', { n: round });
  find('round-word').textContent = count.all ? describeRight(count) : '';
  find('round-text').textContent = t('roundNext', { name: t(steps[round]) });
  find('round-dialog').showModal();
}

function next() {
  if (!canPlay() || waiting) return;
  if (askedNow().picked === null) return askedNow().step === 'place' ? confirmPin() : undefined;
  say('');
  pin = null;
  goOn();
  draw();
  find('board').scrollTop = 0;
  if (game.finished) showResult(200);
}

find('board').addEventListener('click', event => {
  const button = event.target.closest('[data-answer]');
  if (button) answer(button.dataset.answer);
});
find('next-button').addEventListener('click', next);
find('hint-button').addEventListener('click', () => {
  if (!canPlay() || !canHint()) return;
  takeHint();
  say(t(askedNow().step === 'place' ? 'hintPlace' : 'hintUsed'), true);
  draw();
});
startMap(place => {
  if (!canPlay() || askedNow().step !== 'place' || askedNow().picked !== null) return;
  pin = place;
  draw();
});

/* ---------- What word-screen.js asks ---------- */

function clearTaps() {
  clearTimeout(waiting);
  waiting = pin = mapQuestion = null;
  say('');
}

function typeKey(key) {
  if (key === 'Enter') return next();
  const code = askedNow().options?.[LETTERS.indexOf(key)];
  if (code) answer(code);
}

function describeSaved(saved) {
  const { mode, level, score, seconds, at } = saved, { timed, count, daily, rounds, steps } = MODES[mode], n = Math.floor(at / steps.length / playersOf({ mode, level })) + 1;
  if (timed) return (rounds ? t('roundOf', { n: roundOf(saved) + 1, all: steps.length }) + ', ' : '') + t('savedTimed', { n: showNumber(score), time: formatTime(timed - seconds) });
  const text = count ? t('countryOf', { n, all: count }) : t('countryNumber', { n });
  return daily ? text : `${t(level)}, ${text}`;
}
const hasProgress = saved => saved.asked[0].picked !== null;

function aboutLevel(mode, level) {
  const { count, friends, levels } = MODES[mode];
  find('new-about').textContent = t('pickOne');
  if (friends) return t('levelEach', { n: count });
  return levels[level].known ? t({ easy: 'levelEasy', medium: 'levelMedium', hard: 'levelHard', expert: 'levelExpert' }[level]) : levels[level].part ? '' : t(MODES[mode].about);
}

function rulesNow() {
  const { steps, daily, friends, timed, rounds, lives, noHints } = MODES[game.mode];
  return [steps.includes('shape') && 'ruleShape', steps.includes('flag') && 'ruleFlag', steps.includes('place') && 'rulePlace', steps.includes('place') && 'ruleMap',
    daily && 'ruleDaily', friends && 'ruleFriends', timed && (rounds ? 'ruleRounds' : 'ruleTimed'), lives && 'ruleLives', !noHints && !timed && !game.place && 'ruleHint',
    steps.includes('flag') && 'ruleKeys', 'ruleCountries'].filter(Boolean);
}

function resultNow(best) {
  const { friends, timed, lives, daily } = MODES[game.mode], count = countRight();
  if (friends) {
    const scores = scoresOfPlayers(), most = Math.max(...scores), winners = scores.flatMap((score, player) => (score === most ? [player + 1] : []));
    return { title: winners.length > 1 ? t('tie') : t('playerWins', { n: winners[0] }), text: scores.map((score, player) => `${t('player', { n: player + 1 })}: ${showNumber(score)}`).join(', ') + '.' };
  }
  const all = game.asked.length * FULL_POINTS, part = game.score / all;
  const title = timed ? 'timeUp' : lives && mistakes() >= lives ? 'threeMistakes' : part === 1 ? 'allRight' : part >= .6 ? 'wellDone' : 'nextTime';
  const texts = [count.all && describeRight(count) + '.', !timed && t('inTime', { time: formatTime(game.seconds) }), !daily && describeScore(best), daily && t('newWordTomorrow')];
  return { title: t(title), word: timed || lives ? t('points', { n: showNumber(game.score) }) : t('scoreOf', { n: showNumber(game.score), all: showNumber(all) }), text: texts.filter(Boolean).join(' ') };
}

startScreen();
