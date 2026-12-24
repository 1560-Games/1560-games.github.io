/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  statistics-page.js: remembers finished games, and shows the statistics page.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games. Chess, Checkers and Reversi have a page
  of their own, in their js/statistics.js.

  What a game needs:
  - index.html loads this file after basics.js and before game.js, and has a button "statistics-button"
    on the start screen.
  - game.js has a STATISTICS_KEY, calls countGame() when a game is over, and has two functions:
      makeStatistics()    gives { facts, tables }, see drawStatistics() below
      clearStatistics()   forgets everything that is on the page
  - screen.js calls openStatistics(draw) when somebody taps that button.
  Everything stays on the device. There are no daily streaks, on purpose: nobody should feel they have to play.
*/

/* ---------- Remembering finished games ---------- */

// The list of finished games, oldest first. We keep one small line per game and no totals. The totals are
// counted when you look at them, so later we can add other statistics that also work for old games.
// One line has the mode, the level and the date, and whatever the game adds, for example:
//   { mode: 'classic', level: 'easy', won: true, seconds: 312, help: false, date: '2026-12-24T21:30:00.000Z' }
function readStatistics() {
  const list = load(STATISTICS_KEY);
  return Array.isArray(list) ? list : [];
}

// Puts a game in the list. A game that is already in there gets its line replaced, so it never counts twice.
// That happens when you undo the end of a game and play on, or when a finished game is saved again.
// Afterwards the game itself must be saved too, because `counted` tells which line belongs to it.
function countGame(played, details) {
  const list = readStatistics(), line = { mode: played.mode, level: played.level, ...details };
  if (played.counted) {
    const place = list.findLastIndex(({ date }) => date === played.counted);
    if (place === -1) return;                             // the player cleared the statistics after this game
    list[place] = { ...line, date: played.counted };
  } else {
    played.counted = new Date().toISOString();
    list.push({ ...line, date: played.counted });
  }
  save(STATISTICS_KEY, list);
}

/* ---------- Counting ---------- */

const sumOf = (games, name) => games.reduce((sum, played) => sum + (played[name] ?? 0), 0);
const wonOf = games => games.filter(played => played.won);

// The average as a whole number. Below 10 it gets one decimal, or the runs in Sudoku would all look the same.
function averageOf(games, name) {
  if (!games.length) return null;
  const average = sumOf(games, name) / games.length;
  return average < 10 ? Math.round(average * 10) / 10 : Math.round(average);
}

// All columns that a table can have: the key of the heading, and how to work out the number for a row.
// A row is { name, games, best }, or { name, count } if a game only keeps scores.
// Nothing to show is null or 0. The page then has a dash.
const COLUMNS = {
  played:       { text: 'statPlayed',  show: ({ games }) => games.length },
  solved:       { text: 'statSolved',  show: ({ games }) => wonOf(games).length },
  solvedEver:   { text: 'statSolved',  show: ({ best }) => best },      // when the best score is a number of puzzles
  bestTime:     { text: 'statBest',    show: ({ best }) => (best === undefined ? null : formatTime(best)) },
  averageTime:  { text: 'statAverage', show: ({ games }) => (wonOf(games).length ? formatTime(Math.round(averageOf(wonOf(games), 'seconds'))) : null) },
  bestScore:    { text: 'statBest',    show: ({ games, best }) => Math.max(best ?? 0, ...games.map(({ score }) => score)) },
  averageScore: { text: 'statAverage', show: ({ games }) => averageOf(games, 'score') },
  won:          { text: 'statWon',     show: ({ count, games }) => (count ? count.won : wonOf(games).length) },
  drawn:        { text: 'statDrawn',   show: ({ count }) => count.drawn },
  lost:         { text: 'statLost',    show: ({ count }) => count.lost }
};

// A table for every mode, with a row for every level. Modes with a single level share one table, "Variants".
//   columnsOf(mode)       the names of the columns
//   bestOf(mode, level)   the best time or score, or undefined
function modeTables({ columnsOf, bestOf, levelsOf = mode => MODES[mode].levels }) {
  const games = readStatistics(), tables = [], variants = { title: t('variants'), columns: [], rows: [] };
  for (const mode of Object.keys(MODES)) {
    const levels = Object.keys(levelsOf(mode)), columns = columnsOf(mode);
    const rows = levels.map(level => ({
      name: t(level),
      games: games.filter(played => played.mode === mode && played.level === level),
      best: bestOf(mode, level)
    }));
    if (levels.length > 1) tables.push({ title: t(mode), columns, rows });
    else {
      variants.columns = columns;
      variants.rows.push({ ...rows[0], name: t(mode) });
    }
  }
  return [...tables, variants];
}

// For puzzles with a clock: the fastest times that updateBest() in game.js saves
function bestTimeOf(mode, level) {
  return (load(BEST_KEY) ?? {})[`${mode}-${level}`];
}

// For puzzles with a clock: how many you solved, how many of those without help, and how long you played.
// With `canLose` the first one is which part of the games you won.
function puzzleFacts({ helpText = 'statNoHints', canLose = false } = {}) {
  const games = readStatistics(), won = wonOf(games);
  if (!games.length) return [];
  return [
    canLose ? [t('statWon'), percent(won.length, games.length)] : [t('statSolved'), won.length],
    [t(helpText), won.filter(played => !played.help).length],
    [t('statTime'), describeTime(sumOf(games, 'seconds'))]
  ];
}

// For board games that only keep scores: games against the computer, how many of those you won, and games with a friend
function scoreFacts(computer, friends, friendsText) {
  const add = (rows, names) => rows.reduce((sum, { count }) => sum + names.reduce((all, name) => all + count[name], 0), 0);
  const every = ['won', 'drawn', 'lost'], played = add(computer, every);
  return [
    [t('statComputer'), played],
    [t('statWon'), percent(add(computer, ['won']), played)],
    [friendsText, add(friends, every)]
  ];
}

// Hours and minutes. Seconds do not matter in a total.
function describeTime(seconds) {
  const minutes = Math.round(seconds / 60), values = { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
  return t(values.hours ? 'statHours' : 'statMinutes', values);
}

const percent = (part, all) => (all ? Math.round(part / all * 100) + '%' : '-');

/* ---------- The page ---------- */

// Shows what makeStatistics() of the game gives:
//   facts:  a list of [name, value], for the large numbers at the top
//   tables: a list of { title, columns, rows, headings }. The columns are names from COLUMNS.
//           headings is only there if the columns need other words than usual.
// Rows and tables without a single number are left out, so you only see what you have played.
function drawStatistics(dialog) {
  const { facts, tables } = makeStatistics();
  const drawn = tables.map(({ title, columns, rows, headings }) => {
    const filled = rows.map(row => [row.name, ...columns.map(name => COLUMNS[name].show(row))])
      .filter(([, ...values]) => values.some(Boolean));
    if (!filled.length) return '';
    const names = headings ?? columns.map(name => t(COLUMNS[name].text));
    return `<h3>${title}</h3>
      <table class="results">
        <thead><tr><td></td>${names.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead>
        <tbody>${filled.map(([name, ...values]) =>
          `<tr><th scope="row">${name}</th>${values.map(value => `<td>${value || '-'}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
  }).join('');
  dialog.querySelector('.statistics-numbers').innerHTML = !drawn ? `<p>${t('statNone')}</p>` :
    (facts.length ? `<dl class="facts">${facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>` : '') + drawn;
  dialog.querySelector('.statistics-clear').hidden = !drawn;
  dialog.querySelector('.statistics-clear').textContent = t('statClear');
}

// Makes the pop-up the first time it is needed, and opens it. It is an ordinary <dialog>, so the phone's
// Back button closes it. `redraw` is for after clearing: the start screen can show best scores as well.
function openStatistics(redraw) {
  let dialog = document.getElementById('statistics-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'statistics-dialog';
    dialog.setAttribute('aria-labelledby', 'statistics-title');
    // autofocus on the title: otherwise the browser jumps down to the first button
    dialog.innerHTML = `<h2 id="statistics-title" tabindex="-1" autofocus></h2>
      <div class="statistics-numbers"></div>
      <p class="promise"></p>
      <button class="main-button"></button>
      <button class="plain-button statistics-clear"></button>`;
    document.body.append(dialog);
    dialog.querySelector('.main-button').addEventListener('click', () => dialog.close());
    // Clearing cannot be undone, so the button asks for a second tap
    dialog.querySelector('.statistics-clear').addEventListener('click', ({ target }) => {
      if (target.textContent !== t('statClearSure')) { target.textContent = t('statClearSure'); return; }
      clearStatistics();
      drawStatistics(dialog);
      dialog.querySelector('h2').focus();
      redraw();
    });
  }
  dialog.querySelector('h2').textContent = t('statistics');
  dialog.querySelector('.promise').textContent = t('statAbout');
  dialog.querySelector('.main-button').textContent = t('close');
  drawStatistics(dialog);
  dialog.showModal();
  dialog.scrollTop = 0;
}
