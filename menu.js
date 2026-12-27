/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  menu.js: puts the list from games.js on the screen.
*/

// The favourites are a list of ids, such as ['chess', 'sudoku'], in the order you added them.
const FAVOURITES_KEY = 'playfield.favourites';
let favourites = [];
try { favourites = JSON.parse(localStorage.getItem(FAVOURITES_KEY)) ?? []; } catch { /* start without */ }

// The ids of the games you do not want to see, see "My games" below. We keep the hidden ones and
// not the chosen ones, so a new game in an update shows up by itself.
const HIDDEN_KEY = 'playfield.hidden';
const savedHidden = load(HIDDEN_KEY);
let hidden = Array.isArray(savedHidden) ? savedHidden : [];
const shownGames = () => GAMES.filter(game => !hidden.includes(game.id));

// Every link to a game has its id in data-game, for game-info.js. t() gives a text in the player's language.
const gameLink = (game, name, inside, address = '') =>
  `<a class="${name}" href="games/${game.id}/index.html${address}" data-game="${game.id}" draggable="false">${inside}</a>`;
const picture = id => `<img src="pictures/${id}.svg" alt="" draggable="false">`;

// note is an extra line under the text, such as "Played 3 times"
const card = (game, note = '') => {
  const isFavourite = favourites.includes(game.id), name = t(game.name);
  return `
  <li>${gameLink(game, 'card', `${picture(game.id)}
    <h3>${name}</h3>
    <p>${t(game.about)}</p>${note && `
    <small>${note}</small>`}`)}
  <button class="star" data-star="${game.id}" aria-pressed="${isFavourite}" aria-label="${t(isFavourite ? 'removeFavourite' : 'addFavourite', { name })}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 17l-5.5 3 1.2-6.2L3.1 9.5l6.2-.8z"/></svg>
  </button></li>`;
};
const cards = (games, note = () => '') => `<ul class="cards">${games.map(game => card(game, note(game))).join('')}</ul>`;

// A row of small round pictures that you can swipe
const smallRow = games => `
  <ul class="today swipe">${games.map(game => `<li>${gameLink(game, '', `${picture(game.id)}${t(game.name)}`)}</li>`).join('')}</ul>`;

/* ---------- Continue playing and Today ---------- */

// The last game you played, for example { id: 'chess', mode: 'computer' }. all-games.js saves it.
// The address with #mode opens the saved game. Is it gone, then the game shows its start screen.
function continueCard() {
  let last = null;
  try { last = JSON.parse(localStorage.getItem('playfield.last')); } catch { /* nothing to continue */ }
  const game = shownGames().find(game => game.id === last?.id);
  if (!game) return '';
  return gameLink(game, 'continue', `${picture(game.id)}
    <span><small>${t('continuePlaying')}</small> <b>${t(game.name)}</b></span>
    <i class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></i>`, '#' + encodeURIComponent(last.mode));
}

// The ids of the games whose puzzle of today is finished. We remember them, so a tick
// stays when you play the puzzle again. today() is in basics.js, so the games use the same date.
function finishedToday() {
  const DONE_KEY = 'playfield.doneToday';
  let done = { date: today(), ids: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(DONE_KEY));
    if (saved?.date === today()) done = saved;
    for (const { id, daily } of GAMES) {
      const puzzle = daily && JSON.parse(localStorage.getItem(daily));
      if (puzzle?.finished && puzzle.date === today() && !done.ids.includes(id)) done.ids.push(id);
    }
    localStorage.setItem(DONE_KEY, JSON.stringify(done));
  } catch { /* then without the ticks */ }
  return done.ids;
}

// The games with a daily puzzle: first those you still have to do, then the finished ones. In both parts your
// favourites come first, then what you played last (all-games.js remembers that), then what you ever played.
function dailyGames(done) {
  const recent = load('playfield.recent') ?? [], place = (list, id) => (list.includes(id) ? list.indexOf(id) : list.length);
  let played = [];
  try { played = Object.keys(localStorage); } catch { /* then without that */ }
  const order = [game => done.includes(game.id), game => place(favourites, game.id), game => place(recent, game.id), game => !played.includes(game.daily)];
  return shownGames().filter(game => game.daily).sort((a, b) => {
    for (const part of order) if (part(a) !== part(b)) return part(a) - part(b);
    return 0;                                      // the order of games.js
  });
}

// One round button per daily puzzle. ?play=daily starts it, see all-games.js.
const dailyButtons = (games, done) => games.map(game => {
  const isDone = done.includes(game.id);
  return `<li>${gameLink(game, isDone ? 'done' : '', `${picture(game.id)}
      ${t(game.name)}${isDone ? `<span class="for-readers">, ${t('finishedToday')}</span>
      <svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>` : ''}`, '?play=daily')}</li>`;
}).join('');

const doneCount = (games, done) => `<small>${games.filter(game => done.includes(game.id)).length} / ${games.length}</small>`;

// On the start screen: eight puzzles to do, then the ones you finished, and a button to the page with all of them
const MOST_DAILY = 8;
function todayRow() {
  const done = finishedToday(), games = dailyGames(done);
  if (!games.length) return '';
  const toDo = games.filter(game => !done.includes(game.id)).slice(0, MOST_DAILY), finished = games.filter(game => done.includes(game.id));
  const row = [...toDo, ...finished];
  return `
  <h2>${t('todaysPuzzles')} ${doneCount(games, done)}</h2>
  <ul class="today swipe">${dailyButtons(row, done)}${row.length < games.length ? `
    <li><a href="#${TODAY}"><i class="all-daily"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></i>${t('showAllDaily', { n: games.length })}</a></li>` : ''}</ul>`;
}

/* ---------- Featured games ----------
   Five games that change every day. The date chooses them, so nothing has to come from the internet, and everyone who
   hides no games sees the same five. */

const MOST_FEATURED = 5;
const FEATURED_ROUND = 14;                         // in days: within a round no game comes back

// Turns a text into a number that looks random, but is always the same for that text (FNV-1a, with a last stir)
function scramble(text) {
  let number = 2166136261;
  for (const letter of text) number = Math.imul(number ^ letter.codePointAt(0), 16777619);
  number = Math.imul(number ^ (number >>> 15), 2246822507);
  return (number ^ (number >>> 13)) >>> 0;
}

// Each round shuffles the games like a pack of cards, and then deals five a day. A day takes the first games that
// are left, each from another section as long as that is possible.
function featuredGames(date = new Date()) {
  const games = shownGames().filter(game => !game.trial);
  const days = Math.min(FEATURED_ROUND, Math.floor(games.length / MOST_FEATURED));
  if (!days) return [];                            // so few games: you see them all anyway
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;   // counts the days, also when the clock changes
  const round = Math.floor(day / days), place = game => scramble(`${round} ${game.id}`);
  const left = games.sort((a, b) => place(a) - place(b));
  let chosen;
  for (let i = 0; i <= day % days; i++) {
    chosen = [];
    while (chosen.length < MOST_FEATURED) {
      const next = left.find(game => !chosen.some(other => other.group === game.group)) ?? left[0];
      chosen.push(next);
      left.splice(left.indexOf(next), 1);
    }
  }
  return chosen;
}

function featuredRow() {
  const games = featuredGames();
  return games.length ? `<h2>${t('featured')}</h2><ul class="cards featured swipe">${games.map(game => card(game)).join('')}</ul>` : '';
}

/* ---------- Sorting ----------
   Each order gives a function that compares two games, as sort() wants it: below zero when a comes first.
   Games that are equal stay in the order of games.js. The chosen order counts for every list, and is remembered. */

const plays = game => load('playfield.plays')?.[game.id] ?? 0;       // all-games.js counts them
const challenge = game => RATINGS[game.id]?.[0] ?? 2;                // see game-info.js
const nameOf = game => t(game.name).replaceAll('\u00AD', '');
const byName = (a, b) => nameOf(a).localeCompare(nameOf(b), language, { numeric: true });
// The number of its line in ADDED. The games that are not in it yet are the newest.
const addedAt = game => (ADDED.findIndex(line => line.includes(game.id)) + 1) || ADDED.length + 1;
// 0 for the game you played last. all-games.js remembers twenty of them.
const lastPlayed = game => {
  const recent = load('playfield.recent') ?? [];
  return recent.includes(game.id) ? recent.indexOf(game.id) : recent.length;
};

const SORTS = {
  standard: null,                                  // the order of games.js, or the best match when you search
  nameUp: byName,
  nameDown: (a, b) => byName(b, a),
  newest: (a, b) => addedAt(b) - addedAt(a),
  oldest: (a, b) => addedAt(a) - addedAt(b),
  easiest: (a, b) => challenge(a) - challenge(b),
  hardest: (a, b) => challenge(b) - challenge(a),
  mostPlayed: (a, b) => plays(b) - plays(a) || lastPlayed(a) - lastPlayed(b),
  leastPlayed: (a, b) => plays(a) - plays(b) || lastPlayed(b) - lastPlayed(a),
  lastPlayed: (a, b) => lastPlayed(a) - lastPlayed(b)
};
const SORT_KEY = 'playfield.sort';
let sorting = load(SORT_KEY);
if (!Object.hasOwn(SORTS, sorting)) sorting = 'standard';

const sorted = games => (SORTS[sorting] ? [...games].sort(SORTS[sorting]) : games);

// What a card tells extra, so you see why it stands there
const countNote = game => (plays(game) ? t('timesPlayed', { n: plays(game) }) : t('notPlayedYet'));
const challengeNote = game => t(['easy', 'medium', 'hard', 'expert'][challenge(game) - 1]);
const SORT_NOTES = { mostPlayed: countNote, leastPlayed: countNote, easiest: challengeNote, hardest: challengeNote };
const sortedCards = games => (SORT_NOTES[sorting] === countNote ? `<p class="count-about">${t('countAbout')}</p>` : '') +
  cards(sorted(games), SORT_NOTES[sorting]);

const SORT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/></svg>';
const sortChoice = () => (listedGames().length < 2 ? '' : `
  <label class="sort">${SORT_ICON}<select id="sort" aria-label="${t('sortBy')}">${Object.keys(SORTS).map(name =>
    `<option value="${name}" ${name === sorting ? 'selected' : ''}>${t('sort' + name[0].toUpperCase() + name.slice(1))}</option>`).join('')}</select></label>`);

// The two buttons above a list
const listTools = () => `<div class="list-tools">${randomButton()}${sortChoice()}</div>`;

/* ---------- The sections ----------
   Every section has a page of its own in this same file. The part of the address after # says which one, for example
   index.html#logic. So the phone's Back button goes from a section to the start screen, and from a game to its section. */

const TODAY = 'today';                             // the page with all daily puzzles
const ALL = 'all';                                 // the page with all games in one list
const inSection = id => shownGames().filter(game => id === ALL || game.group === id);
function pageNow() {
  const name = location.hash.slice(1);
  return name === TODAY || ((name === ALL || Object.hasOwn(GROUPS, name)) && inSection(name).length) ? name : '';
}

const sectionList = () => `
  <ul class="sections">${Object.keys(GROUPS).filter(id => inSection(id).length).map(id => `
    <li><a href="#${id}">${picture(GROUP_PICTURES[id])}<b>${t(GROUPS[id])}</b><small>${t('gamesCount', { n: inSection(id).length })}</small></a></li>`).join('')}</ul>`;

// Within a section you can choose the short games, or those for two on one phone. The chosen filter, or '' for all.
// sessionStorage keeps it while you play a game.
const FILTERS = ['quick', 'friend'];
const FILTER_KEY = 'playfield.filter';
let filter = '';
try { filter = sessionStorage.getItem(FILTER_KEY) ?? ''; } catch { /* show all games */ }

function setFilter(name) {
  filter = name;
  try { sessionStorage.setItem(FILTER_KEY, filter); } catch { /* lasts until you leave */ }
}

function filterRow(games) {
  const useful = FILTERS.filter(name => games.some(game => game[name]) && !games.every(game => game[name]));
  if (!useful.includes(filter)) filter = '';
  if (!useful.length) return '';
  return `<div class="filters swipe" role="group" aria-label="${t('showOnly')}">${['', ...useful].map(name =>
    `<button data-filter="${name}" aria-pressed="${filter === name}">${t(name || 'allOfThem')}</button>`).join('')}</div>`;
}

const pageTop = title => `
  <a class="back" href="#" aria-label="${t('backToAll')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
  <h1>${title}</h1>`;

// The games in the standard order, under headings: the sections on the page with all games, and the headings of PARTS in
// a section that has them. A heading without games stays away.
function cardsInParts(id, games) {
  const [headings, field] = id === ALL ? [GROUPS, 'group'] : [PARTS, 'part'];
  if (!games.some(game => game[field])) return cards(games);
  return Object.keys(headings).map(name => [name, games.filter(game => game[field] === name)])
    .filter(([, found]) => found.length)
    .map(([name, found]) => `<h2>${t(headings[name])}</h2>${cards(found)}`).join('');
}

function sectionPage(id) {
  const filters = filterRow(inSection(id));        // also forgets a filter that does not fit here
  return pageTop(t(id === ALL ? 'allGames' : GROUPS[id])) + filters + listTools() +
    (SORTS[sorting] ? sortedCards(listedGames()) : cardsInParts(id, listedGames()));
}

function todayPage() {
  const done = finishedToday(), games = dailyGames(done);
  return `${pageTop(`${t('todaysPuzzles')} ${doneCount(games, done)}`)}<ul class="today all">${dailyButtons(games, done)}</ul>`;
}

/* ---------- Searching ---------- */

// Without capitals and accents, so "dames" also finds "Dâmes"
const plain = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00AD]/g, '');
const wanted = () => plain(document.getElementById('search').value).split(/\s+/).filter(Boolean);

// Every word you type must be somewhere in the names, the short description, the section or ALSO in games.js.
// A game whose name starts with what you type comes first.
function findGames(words) {
  const starts = game => plain(t(game.name)).startsWith(words.join(' '));
  return shownGames()
    .filter(game => {
      const text = plain([...Object.values(game.name), t(game.about), t(GROUPS[game.group]), game.part ? t(PARTS[game.part]) : '', ALSO[game.id] ?? ''].join(' '));
      return words.every(word => text.includes(word));
    })
    .sort((a, b) => starts(b) - starts(a));
}

function foundPage() {
  const games = findGames(wanted());
  return games.length ? `<h2 role="status">${t('gamesFound', { n: games.length })}</h2>${sortedCards(games)}` : `<p class="no-games" role="status">${t('nothingFound')}</p>`;
}

/* ---------- A random game ---------- */

// The games it can be: without the ones you hide, and only what you see now: the section with its filter, or what
// the search found. On the start screen that is every game.
function listedGames() {
  const page = pageNow();
  if (page && page !== TODAY) return inSection(page).filter(game => !filter || game[filter]);
  return wanted().length ? findGames(wanted()) : shownGames();
}

const randomButton = () => (listedGames().length < 2 ? '' : `
  <button id="random-button" class="random">
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5v.01M15.5 8.5v.01M12 12v.01M8.5 15.5v.01M15.5 15.5v.01" stroke-width="2.6"/></svg>
    ${t('randomGame')}</button>`);

function openRandomGame() {
  const last = load('playfield.last')?.id;         // not the one you just played
  const games = listedGames().filter(game => game.id !== last);
  location.href = `games/${games[Math.floor(Math.random() * games.length)].id}/index.html`;
}

/* ---------- Drawing ---------- */

const row = (title, games) => (games.length ? `<h2>${title}</h2>${smallRow(games)}` : '');

function startPage() {
  if (!shownGames().length) return `<p class="no-games">${t('noGames')}</p>`;
  const shown = ids => ids.map(id => shownGames().find(game => game.id === id)).filter(Boolean);
  return continueCard() + todayRow() + featuredRow() + row(t('favourites'), shown(favourites)) +
    `<h2>${t('allGames')}</h2>` + sectionList() +
    `<div class="list-tools">${randomButton()}<a class="sort" href="#${ALL}">${SORT_ICON}${t('sortGames')}</a></div>` + row(t('newGames'), shown(NEW_GAMES));
}

function draw() {
  const page = pageNow(), groups = document.getElementById('groups');
  document.getElementById('welcome').hidden = Boolean(page);
  document.getElementById('more').hidden = Boolean(page) || wanted().length > 0;
  // The rows you can swipe stay where they were
  const swiped = [...document.querySelectorAll('.swipe')].map(row => row.scrollLeft);
  groups.innerHTML = page === TODAY ? todayPage() : page ? sectionPage(page) : wanted().length ? listTools() + foundPage() : startPage();
  document.querySelectorAll('.swipe').forEach((row, i) => { row.scrollLeft = swiped[i] ?? 0; });
  document.getElementById('slogan').textContent = t('slogan', { n: GAMES.length });   // also the hidden games
  document.getElementById('search').placeholder = t('search');
  drawLookChoices();
  drawMyGames();
}

document.getElementById('search').addEventListener('input', draw);
document.getElementById('search').addEventListener('keydown', event => {
  if (event.key === 'Enter') event.target.blur();   // puts the phone's keyboard away
});

// Going to a section and back. The start screen comes back at the place where you left it.
// sessionStorage, because a game in between loads this page again.
const SCROLL_KEY = 'playfield.startScroll';
document.getElementById('groups').addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  if (!pageNow()) {
    try { sessionStorage.setItem(SCROLL_KEY, scrollY); } catch { /* then back to the top */ }
    return;
  }
  // The arrow steps back when the start screen is behind us, so the phone's Back button never goes in circles
  if (history.state?.fromStart) { event.preventDefault(); history.back(); }
});
let pageShown = pageNow();
window.addEventListener('hashchange', () => {
  const page = pageNow();
  if (page === pageShown) return;
  if (page && !pageShown) history.replaceState({ fromStart: true }, '');
  pageShown = page;
  setFilter('');
  draw();
  document.querySelectorAll('.swipe').forEach(row => { row.scrollLeft = 0; });
  let place = 0;
  try { place = page ? 0 : Number(sessionStorage.getItem(SCROLL_KEY)); } catch { /* the top */ }
  scrollTo(0, place);
});

document.getElementById('groups').addEventListener('click', event => {
  if (event.target.closest('#random-button')) return openRandomGame();
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  setFilter(button.dataset.filter);
  draw();
  document.querySelector(`[data-filter="${filter}"]`).focus({ preventScroll: true });
});

document.getElementById('groups').addEventListener('change', event => {
  if (event.target.id !== 'sort') return;
  sorting = event.target.value;
  save(SORT_KEY, sorting);
  draw();
  document.getElementById('sort').focus({ preventScroll: true });
});

document.getElementById('groups').addEventListener('click', event => {
  const star = event.target.closest('[data-star]');
  if (!star) return;
  const id = star.dataset.star;
  favourites = favourites.includes(id) ? favourites.filter(other => other !== id) : [...favourites, id];
  try { localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites)); } catch { /* lasts until you leave */ }
  draw();
  document.querySelector(`[data-star="${id}"]`).focus({ preventScroll: true });
});

/* ---------- My games ----------
   A list with a tick for every game you want to see on the start screen. */
function drawMyGames() {
  document.getElementById('my-games-list').innerHTML = Object.keys(GROUPS).map(group => `
    <h3>${t(GROUPS[group])}</h3>
    ${GAMES.filter(game => game.group === group).map(({ id, name }) => `
      <label class="my-game"><img src="pictures/${id}.svg" alt=""> <span>${t(name)}</span>
        <input type="checkbox" value="${id}" ${hidden.includes(id) ? '' : 'checked'}></label>`).join('')}`).join('');
}

const myGamesDialog = document.getElementById('my-games-dialog');
const ticks = () => [...myGamesDialog.querySelectorAll('input')];
document.getElementById('my-games-button').addEventListener('click', () => myGamesDialog.showModal());
document.getElementById('my-games-done').addEventListener('click', () => myGamesDialog.close());

// Every tick is saved at once. The start screen behind the pop-up is drawn when it closes.
function saveMyGames() {
  hidden = ticks().filter(tick => !tick.checked).map(tick => tick.value);
  save(HIDDEN_KEY, hidden);
}
myGamesDialog.addEventListener('change', saveMyGames);
myGamesDialog.addEventListener('click', event => {
  const { tick } = event.target.dataset;
  if (!tick) return;
  for (const box of ticks()) box.checked = tick === 'all';
  saveMyGames();
});
myGamesDialog.addEventListener('close', () => { draw(); scrollTo(0, 0); });

/* ---------- Colours and font ----------
   look.js knows the choices and applies them. Here we only show them in the pop-up. */
function drawLookChoices() {
  const look = readLook();
  for (const [part, names] of Object.entries(LOOK_CHOICES)) {
    document.getElementById(part + '-choice').innerHTML = names.map(name => `
      <label class="${part}-${name}"><input type="radio" name="${part}" value="${name}" ${look[part] === name ? 'checked' : ''}>
        ${part === 'color' ? `<i class="sample"><b>7</b></i>${t(name)}` : `<span>${t(name)}</span>`}</label>`).join('');
  }
  document.getElementById('own-colors').hidden = look.color !== 'own';
  document.getElementById('light-or-dark').hidden = look.color === 'own';
  document.getElementById('own-colors').innerHTML = Object.keys(OWN_PARTS).map(part => `
    <label>${t('own' + part[0].toUpperCase() + part.slice(1))} <input type="color" data-part="${part}" value="${look.own[part]}"></label>`).join('') +
    `<p>${t('ownAbout')}</p>`;
  drawOwnSample(look.own);
}

function drawOwnSample(own) {
  const sample = document.querySelector('.color-own');
  for (const [name, color] of Object.entries(ownVariables(own))) sample.style.setProperty(name, color);
}

// The colours of the page as it is now, as a start for your own
function colorsNow() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  const probe = document.body.appendChild(document.createElement('i')), own = {};
  for (const [part, variable] of Object.entries(OWN_PARTS)) {
    probe.style.color = `var(${variable})`;
    canvas.fillStyle = getComputedStyle(probe).color;
    canvas.fillRect(0, 0, 1, 1);
    own[part] = '#' + [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map(value => value.toString(16).padStart(2, '0')).join('');
  }
  probe.remove();
  return own;
}

const lookDialog = document.getElementById('look-dialog');
document.getElementById('look-button').addEventListener('click', () => lookDialog.showModal());
document.getElementById('look-done').addEventListener('click', () => lookDialog.close());
lookDialog.addEventListener('change', event => {
  if (event.target.dataset.part) return;           // see below
  const look = readLook(), { name, value } = event.target;
  if (value === 'own' && !look.hasOwn) Object.assign(look, { own: colorsNow(), hasOwn: true });
  saveLook({ ...look, [name]: value });
  if (name !== 'color') return;
  drawLookChoices();
  document.querySelector(`#color-choice [value="${value}"]`).focus({ preventScroll: true });
});
// While you choose a colour, the page changes along
lookDialog.addEventListener('input', event => {
  const { part } = event.target.dataset, look = readLook();
  if (!part) return;
  look.own[part] = event.target.value;
  saveLook({ ...look, hasOwn: true });
  drawOwnSample(look.own);
});

// Coming back to this page: there may be a new tick, or a new day
document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
window.addEventListener('pageshow', event => { if (event.persisted) draw(); });

/* ---------- The test mode ----------
   Seven quick taps on the name at the top switch it on. Then you also see the games that are still a
   trial, and a button to comment. Its menu switches it off again, see test-mode.js. */
let nameTaps = [];
document.querySelector('#welcome h1').addEventListener('click', event => {
  nameTaps = [...nameTaps, event.timeStamp].slice(-7);
  if (TEST_MODE || nameTaps.length < 7 || event.timeStamp - nameTaps[0] > 4000) return;
  save(TEST_KEY, {});
  location.reload();
});

useLanguage(draw);   // see language.js
draw();
