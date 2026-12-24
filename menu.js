/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  menu.js: puts the list from games.js on the screen.
*/

// The favourites are a list of ids, such as ['chess', 'sudoku'], in the order you added them.
const FAVOURITES_KEY = 'playfield.favourites';
let favourites = [];
try { favourites = JSON.parse(localStorage.getItem(FAVOURITES_KEY)) ?? []; } catch { /* start without */ }

// A card is an ordinary link to the game's own page. t() gives a text in the player's language.
const card = game => {
  const isFavourite = favourites.includes(game.id), name = t(game.name);
  return `
  <li><a class="card" href="games/${game.id}/index.html">
    <img src="pictures/${game.id}.svg" alt="">
    <h3>${name}</h3>
    <p>${t(game.about)}</p>
  </a>
  <button class="star" data-star="${game.id}" aria-pressed="${isFavourite}" aria-label="${t(isFavourite ? 'removeFavourite' : 'addFavourite', { name })}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 17l-5.5 3 1.2-6.2L3.1 9.5l6.2-.8z"/></svg>
  </button></li>`;
};

const section = (title, games) => `
  <h2>${title}</h2>
  <ul class="cards">${games.map(card).join('')}</ul>`;

/* ---------- Continue playing and Today ---------- */

// The last game you played, for example { id: 'chess', mode: 'computer' }. all-games.js saves it.
// The address with #mode opens the saved game. Is it gone, then the game shows its start screen.
function continueCard() {
  let last = null;
  try { last = JSON.parse(localStorage.getItem('playfield.last')); } catch { /* nothing to continue */ }
  const game = GAMES.find(game => game.id === last?.id);
  if (!game) return '';
  return `
  <a class="continue" href="games/${game.id}/index.html#${encodeURIComponent(last.mode)}">
    <img src="pictures/${game.id}.svg" alt="">
    <span><small>${t('continuePlaying')}</small> <b>${t(game.name)}</b></span>
    <i class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></i>
  </a>`;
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

// One round button per game with a daily puzzle. ?play=daily starts it, see all-games.js.
function todayRow() {
  const done = finishedToday(), games = GAMES.filter(game => game.daily);
  return `
  <h2>${t('todaysPuzzles')} <small>${done.length} / ${games.length}</small></h2>
  <ul class="today swipe">${games.map(game => `
    <li><a href="games/${game.id}/index.html?play=daily" class="${done.includes(game.id) ? 'done' : ''}">
      <img src="pictures/${game.id}.svg" alt="">
      ${t(game.name)}${done.includes(game.id) ? `<span class="for-readers">, ${t('finishedToday')}</span>
      <svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>` : ''}
    </a></li>`).join('')}</ul>`;
}

/* ---------- The list ---------- */

// The filters: one per group, and then the ones that go across the groups
const FILTERS = [...Object.keys(GROUPS), 'quick', 'friend'];
const fits = (game, filter) => game.group === filter || Boolean(game[filter]);

// The chosen filter, or '' for all games. sessionStorage keeps it when you come back from a
// game, but forgets it when you close the app, so you never wonder where your games went.
const FILTER_KEY = 'playfield.filter';
let filter = '';
try { filter = sessionStorage.getItem(FILTER_KEY) ?? ''; } catch { /* show all games */ }
if (!FILTERS.includes(filter)) filter = '';

function filterRow() {
  const button = (name, text) =>
    `<button data-filter="${name}" aria-pressed="${filter === name}">${text}</button>`;
  return `<div class="filters swipe" role="group" aria-label="${t('showOnly')}">
    ${button('', t('allOfThem'))}${FILTERS.map(name => button(name, t(GROUPS[name] ?? name))).join('')}</div>`;
}

// The favourites first, then one heading per group. A favourite also stays in its own group,
// so every game has a fixed place. Headings without games stay away.
// With a filter on, there is only the list of games that fit.
function gameList() {
  if (filter) return section(t(GROUPS[filter] ?? filter), GAMES.filter(game => fits(game, filter)));
  const starred = favourites.map(id => GAMES.find(game => game.id === id)).filter(Boolean);
  return (starred.length ? section(t('favourites'), starred) : '') +
    Object.keys(GROUPS)
      .map(group => [group, GAMES.filter(game => game.group === group)])
      .filter(([, games]) => games.length)
      .map(([group, games]) => section(t(GROUPS[group]), games)).join('');
}

function draw() {
  // The rows you can swipe stay where they were
  const swiped = [...document.querySelectorAll('.swipe')].map(row => row.scrollLeft);
  document.getElementById('groups').innerHTML = continueCard() + todayRow() + filterRow() + gameList();
  document.querySelectorAll('.swipe').forEach((row, i) => { row.scrollLeft = swiped[i] ?? 0; });
  drawLookChoices();
}

document.getElementById('groups').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  try { sessionStorage.setItem(FILTER_KEY, filter); } catch { /* lasts until you leave */ }
  draw();
  document.querySelector(`[data-filter="${filter}"]`).focus({ preventScroll: true });
});

document.getElementById('groups').addEventListener('click', event => {
  const star = event.target.closest('[data-star]');
  if (!star) return;
  const id = star.dataset.star, before = star.getBoundingClientRect().top;
  // The last star of a game is the one in its own group, an earlier one is among the favourites
  const lastStar = () => [...document.querySelectorAll(`[data-star="${id}"]`)].at(-1);
  const inOwnGroup = star === lastStar();
  favourites = favourites.includes(id) ? favourites.filter(other => other !== id) : [...favourites, id];
  try { localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites)); } catch { /* lasts until you leave */ }
  draw();

  // The list above got longer or shorter. Scroll along, so the card stays under your finger.
  lastStar().focus({ preventScroll: true });
  if (inOwnGroup) scrollBy(0, lastStar().getBoundingClientRect().top - before);
});

/* ---------- Colours and font ----------
   look.js knows the choices and applies them. Here we only show them in the pop-up. */
function drawLookChoices() {
  const look = readLook();
  for (const [part, names] of Object.entries(LOOKS)) {
    document.getElementById(part + '-choice').innerHTML = names.map(name => `
      <label class="${part}-${name}"><input type="radio" name="${part}" value="${name}" ${look[part] === name ? 'checked' : ''}>
        ${part === 'color' ? `<i></i>${t(name)}` : `<span>${t(name)}</span>`}</label>`).join('');
  }
}

const lookDialog = document.getElementById('look-dialog');
document.getElementById('look-button').addEventListener('click', () => lookDialog.showModal());
document.getElementById('look-done').addEventListener('click', () => lookDialog.close());
lookDialog.addEventListener('change', event => saveLook({ ...readLook(), [event.target.name]: event.target.value }));

// Coming back to this page: there may be a new tick, or a new day
document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
window.addEventListener('pageshow', event => { if (event.persisted) draw(); });

useLanguage(draw);   // see language.js
draw();
