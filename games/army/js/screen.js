/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);
const { PIECES } = rules;

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let chosen = null;       // the square of the piece you tapped, or the first of two during the setup
let healing = null;      // the letter of the piece that the surgeon is bringing back
let hint = null;         // the suggested move, see legalMoves() in rules.js
let notice = null;       // a short message, such as "Saved", until the next tap
let busy = null;         // null, 'thinking' (the computer's move) or 'hint'
let questionNumber = 0;  // goes up when we stop waiting, so a late answer can be ignored
let endTimer = 0;        // waits a moment before the pop-up at the end
let cursor = 0;          // the square for the keyboard

// With two players the phone goes from hand to hand:
//   'covered' nobody's pieces are visible; 'open' the player can move; 'moved' the player sees what happened
let handover = 'open';

const twoPlayers = () => !againstComputer() && !game.place;
const isCovered = () => twoPlayers() && handover === 'covered' && !resultNow();

// The player who has the phone, or gets it next
function looker() {
  if (!twoPlayers()) return game.place ? game.player : 0;
  if (game.phase !== 'battle') return game.player;
  return handover === 'moved' ? enemyOf(position.turn) : position.turn;
}

// Can the person tap a piece to move it now?
const canPlay = () => isHumanTurn() && !game.finished && !busy && (!twoPlayers() || handover === 'open');

const escapeText = text => text.replace(/[&<>"]/g, sign => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[sign]);
const nameOf = letter => t(PIECES[letter].name);
const nameAndRank = letter => (PIECES[letter].rank ? `${nameOf(letter)} ${PIECES[letter].rank}` : nameOf(letter));
const colorName = player => t(player ? 'turquoise' : 'gold');
function playerName(player) {
  if (twoPlayers()) return colorName(player);
  if (player === looker()) return t('you');
  return game.place ? friendName(game) : t('againstComputer');
}

/* ---------- Building the board ---------- */

let builtFor = '';       // the board and the side for which the buttons are there now

function buildBoard() {
  const { board } = position, turned = looker() === 1, name = [board.size, board.map, turned].join();
  if (builtFor === name) return;
  builtFor = name;
  const wide = boardWidth(board), high = boardHeight(board);
  find('board').style.setProperty('--wide', wide);
  find('board').style.setProperty('--high', high);
  find('ground').setAttribute('viewBox', `0 0 ${wide} ${high}`);
  // A map looks the same from both sides, so only the buttons turn
  find('ground').innerHTML = mapPicture(board);
  // In the order of the screen, so that a screen reader goes from top to bottom
  find('cells').innerHTML = Array.from({ length: board.cells }, (_, i) => {
    const cell = turned ? board.cells - 1 - i : i, [x, y] = middleOf(board, i);
    return `<button data-cell="${cell}" style="--x:${x};--y:${y}"></button>`;
  }).join('');
  cursor = rules.homeCells(board, looker())[Math.floor(board.columns / 2)];
}

/* ---------- Drawing ---------- */

// The letter of a piece if the player with the phone may see it, otherwise null
function letterFor(piece) {
  const { type, owner, known, spied } = position, player = looker();
  if (type[piece] === '?') return null;                    // online, a piece of the friend
  if (game.finished) return type[piece];
  if (isCovered()) return null;
  if (owner[piece] === player || game.battle.see === 'open') return type[piece];
  if (!known[piece] && !spied[piece]) return null;
  const justNow = events.slice(-2).some(event => event.piece === piece || event.other === piece);
  return settings.remember || justNow ? type[piece] : null;
}

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  buildBoard();
  seenEvents = events.length;
  const { board, at, owner, known, moved } = position, player = looker(), covered = isCovered();
  const setupPhase = game.phase !== 'battle', open = game.battle.see === 'open';
  find('title').innerHTML = t(isClassic(game.battle) ? 'classic' : board.map) + (game.level ? `<small>${t(game.level)}</small>` : game.place && titleOf(game) ? `<small>${escapeText(titleOf(game))}</small>` : '');

  const targets = new Map(movesFromChosen().map(move => [move.to, move])), last = events.at(-1);
  const asked = game.place && onlineState.asked?.move;      // online, an attack that waits for the phone of the friend
  // In your first turns the pieces that can move light up
  const starts = new Set(canPlay() && chosen === null && !hint && events.length < 6 ? rules.legalMoves(position).map(({ from }) => from) : []);
  for (const button of find('cells').children) {
    const cell = Number(button.dataset.cell), piece = at[cell], letter = piece >= 0 ? letterFor(piece) : null;
    const own = piece >= 0 && owner[piece] === player;
    const picture = piece < 0 ? '' : piecePicture(owner[piece], letter, {
      note: !own && !covered ? game.notes[player][piece] : null,
      seen: own && !covered && !open && !setupPhase && Boolean(known[piece]),
      moved: !own && !covered && settings.remember && Boolean(moved[piece])
    });
    // Only change what is different: that is faster
    if (button.dataset.shown !== picture) { button.dataset.shown = picture; button.innerHTML = picture; }
    const target = targets.get(cell);
    const classes = {
      movable: starts.has(cell),
      chosen: chosen === cell,
      'can-go': target && piece < 0,
      'can-fight': target && piece >= 0,
      hinted: hint && (hint.from === cell || hint.to === cell),
      from: !setupPhase && !covered && (asked ? asked.from === cell : last?.from === cell && last.kind === 'go'),
      to: !setupPhase && !covered && (asked ? asked.to === cell : last?.to === cell && !(last.kind === 'look' && last.player !== player))
    };
    button.className = Object.keys(classes).filter(name => classes[name]).join(' ');
    button.tabIndex = cell === cursor ? 0 : -1;
    button.setAttribute('aria-label', describeCell(cell, piece, letter));
  }

  drawPlayer('player-far', enemyOf(player));
  drawPlayer('player-near', player);
  find('message').innerHTML = messageNow();
  drawControls();
}

function describeCell(cell, piece, letter) {
  const { board, owner } = position, place = looker() ? board.cells - 1 - cell : cell;
  const words = [t('rowColumn', { row: Math.floor(place / board.columns) + 1, column: place % board.columns + 1 })];
  const ground = NAMES[board.ground[cell]];
  if (ground !== 'open') words.push(t(ground));
  words.push(piece < 0 ? t('empty') : `${playerName(owner[piece])}, ${letter ? nameAndRank(letter) : t('unknownPiece')}`);
  return words.join(', ');
}

function drawPlayer(id, player) {
  const { cell, owner, turn } = position, battle = game.phase === 'battle';
  const left = cell.filter((place, piece) => place >= 0 && owner[piece] === player).length;
  const isPreparing = game.place ? !game.finished && !onlineState.sealed[player] : player === game.player;
  const small = battle ? t('piecesLeft', { n: left }) : game.level && player === 1 ? t(game.level) : isPreparing ? t('preparing') : '';
  const isHere = game.place && player !== looker() && online.status.here;
  find(id).innerHTML = `${piecePicture(player, 'F')}<span>${escapeText(playerName(player))}${isHere ? `<small>${t('onlineNow')}</small>` : ''}<small>${small}</small></span>`;
  find(id).classList.toggle('on-turn', game.place ? !game.finished && game.turn === player + 1 : battle ? !game.finished && turn === player : isPreparing);
}

// The large button and the row of small ones below it
function drawControls() {
  const covered = isCovered(), battle = game.phase === 'battle', name = colorName(looker());
  let big = null;
  if (covered) big = t('showBoard', { name });
  else if (game.phase === 'draft') big = t('draftTitle');
  else if (game.phase === 'setup') big = t(game.place || (twoPlayers() && game.player === 0) ? 'setupDone' : 'startBattle');
  else if (twoPlayers() && handover === 'moved' && !game.finished) big = t('coverBoard');
  else if (canHealNow()) big = t('bringBack');
  find('big-button').hidden = !big;
  find('big-button').textContent = big ?? '';
  find('setup-tools').hidden = covered || game.phase !== 'setup';
  find('army-button').hidden = game.phase !== 'setup' || !choosesArmy();
  find('save-button').hidden = game.phase !== 'setup' || Boolean(rules.problemWith(game.armies[game.player] ?? '', { ...rules.NORMAL, size: game.battle.size }));
  find('battle-tools').hidden = !(battle || game.phase === 'wait') || Boolean(big);
  find('lost-button').hidden = !battle;
  onlineScreen.drawButtons();
  find('hint-button').hidden = !againstComputer();              // no secret help against a friend
  find('hint-button').disabled = !canPlay();
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  find('new-button').hidden = game.mode === 'daily' || (Boolean(game.place) && !game.finished);      // online: first finish this one, or give up
}

// May this player pick an army? Not when both get the same or a random one.
const choosesArmy = () => game.battle.armies === 'own' || (game.battle.armies === 'same' && game.player === (game.place ? game.host : 0));

/* ---------- The message below the board ---------- */

function messageNow() {
  if (isCovered()) return `<b>${t('passPhone', { name: colorName(looker()) })}</b>`;
  if (notice) return `<b>${escapeText(notice)}</b>`;
  if (game.phase === 'draft') return `<b>${t('draftTitle')}</b>`;
  if (game.phase === 'setup') {
    if (!canStart()) return `<b>${t('setupBlocked')}</b>`;
    const adapted = game.names[game.player] && wasAdapted();
    const again = game.place?.round > 0 && game.isTheirs && !game.moves.length ? `<span>${escapeText(t('onlineAgain', { name: friendName(game) }))}</span>` : '';
    return `${again}${adapted ? `<span>${t('setupAdapted')}</span>` : ''}<b>${t(chosen === null ? 'setupHint' : 'setupSecond')}</b>`;
  }
  if (game.finished) return `<b>${escapeText(endTitle())}</b>`;
  if (busy === 'hint') return `<b>${t('searchingHint')}</b>`;
  if (hint) return `<b>${t('hintReady')}: ${nameAndRank(position.type[position.at[hint.from]])}</b>`;
  if (healing) return `<b>${t('bringWhere')}</b>`;
  if (chosen !== null) {
    const letter = position.type[position.at[chosen]];
    return `<b>${t(movesFromChosen().length || canHealNow() ? 'selected' : 'cannotMove', { name: nameAndRank(letter) })}</b>`;
  }
  // What happened in the last two turns, if it was more than a step
  const lines = events.slice(-2).filter(({ kind, result, from, to }) => kind !== 'go' || result !== null || position.board.far[from][to] > 1)
    .map(event => `<span>${describeEvent(event)}</span>`);
  if (game.place && !isHumanTurn()) lines.push(`<b>${escapeText(tellWaiting())}</b>`);
  else if (busy === 'thinking') lines.push(`<b>${t('thinking')}</b>`);
  else if (twoPlayers() && handover === 'moved') lines.push(`<b>${t('passPhone', { name: colorName(position.turn) })}</b>`);
  else if (events.length < 2) lines.push(`<b>${t('firstTurn')}</b>`);
  else lines.push(`<b>${twoPlayers() ? colorName(position.turn) + ': ' : ''}${t('yourTurn')}</b>`);
  return lines.join('');
}

// Online: what you are waiting for
function tellWaiting() {
  const { stage, sealed, asked } = onlineState, problem = onlineMode.problem(), name = friendName(game);
  if (problem) return problem;
  if (stage === 'setup') return t(sealed[game.player] ? 'onlinePrepares' : 'onlineChooses', { name });
  if (stage === 'end') return t('onlineShows', { name });
  return asked ? t('onlineAsks', { name }) : onlineMode.turnText();
}

// Did this battle forbid pieces of the chosen army?
function wasAdapted() {
  const found = findArmy(game.names[game.player], game.battle.size);
  return Boolean(found && rules.problemWith(found.army, game.battle));
}

function describeEvent({ kind, player, letter, otherLetter, result, drum, hill }) {
  const who = escapeText(playerName(player)), a = nameAndRank(letter), b = otherLetter && nameAndRank(otherLetter), own = player === looker();
  if (kind === 'look') return own ? t('didLook', { who, b }) : t('didLookSecret', { who });
  if (kind === 'heal') return own ? t('didHeal', { who, b }) : t('didHealSecret', { who });
  if (kind === 'shoot') return t(result > 0 ? 'didHit' : 'didMiss', { who, b }) + (hill ? t('withHill') : '');
  if (result === null) return t(letter === 'T' ? 'didRun' : 'didMove', { who });
  if (otherLetter === 'F') return t('didFlag', { who, a });
  if (otherLetter === 'X') return t('didFalse', { who, a });
  if (otherLetter === 'K') return t(result > 0 ? 'didClear' : 'didBlow', { who, a });
  const extra = (drum ? t('withDrum') : '') + (hill ? t('withHill') : '');
  return t(result > 0 ? 'didWin' : result < 0 ? 'didLose' : 'didBoth', { who, a, b }) + extra;
}

function endTitle() {
  const { winner } = resultNow();
  if (winner === 'nobody') return t('draw');
  if (game.place) return onlineMode.endTitle();
  if (twoPlayers()) return t('playerWins', { name: colorName(winner) });
  return t(winner === 0 ? 'youWin' : 'computerWins');
}

/* ---------- The start screen ----------
   One row per mode, with a play button that continues or starts.
   "New" is only there when a saved game would be replaced. */

function drawHome() {
  const savedVariant = readSavedGame('variants');
  find('variants-text').textContent = isUnfinished(savedVariant) ? describeSaved(savedVariant) : t(MODES.variants.about);
  find('mode-list').innerHTML = Object.entries(MODES).filter(([, { variant }]) => !variant).map(([mode, { name, about }]) => {
    const saved = readSavedGame(mode), goesOn = isUnfinished(saved), label = { name: t(name) };
    let line = mode === 'online' ? onlineScreen.describeAll() : t(about);
    if (goesOn) line = describeSaved(saved);
    else if (mode === 'daily' && saved) line = t(wonDaily(saved) ? 'dailyWon' : 'dailyLost');
    return `<li class="mode">
      <div><h2>${t(name)}</h2><p>${line}</p></div>
      ${goesOn && mode !== 'daily' ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', label)}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
}

const wonDaily = ({ counted }) => readStatistics().some(({ date, won }) => date === counted && won);

// For example "Medium, turn 12" or, for a variant, "Medium, Quick, River, turn 12"
function describeSaved({ level, battle, phase, moves, place }) {
  const turn = place ? Math.max(1, turnsOf(moves)) : Math.floor(moves.length / 2) + 1;
  const parts = [...(isClassic(battle) ? [] : [t(battle.size), t(battle.map)]), phase === 'battle' ? t('savedTurns', { n: turn }) : t('preparing')];
  return [...(level ? [t(level)] : []), ...parts].join(', ');
}

/* ---------- Moving ---------- */

// Where the chosen piece can go. For the surgeon also the places for a piece that comes back.
function movesFromChosen() {
  if (chosen === null || game.phase !== 'battle' || !canPlay()) return [];
  return rules.legalMoves(position).filter(({ kind, from, letter }) => from === chosen && (healing ? kind === 'heal' && letter === healing : kind !== 'heal'));
}

const canHealNow = () => !healing && chosen !== null && canPlay() && rules.legalMoves(position).some(({ kind, from }) => kind === 'heal' && from === chosen);

// Forgets the chosen piece, the hint, the pop-up that is about to come, and an answer that we no longer need
function clearPlans() {
  chosen = healing = hint = notice = null;
  if (busy) stopComputer();
  busy = null;
  questionNumber++;
  clearTimeout(endTimer);
}

let lastMoveAt = -Infinity;
let seenEvents = 0;      // how many events the screen shows now

// Draws, and lets you see how the last move goes. Returns if there was one
function drawMove() {
  const seen = seenEvents;
  draw();
  if (events.length <= seen) return false;
  animate(events.at(-1));
  return true;
}

// Every move goes through here, of a person and of the computer.
function play(text) {
  clearPlans();
  if (!playMove(text)) return draw();
  lastMoveAt = performance.now();
  if (twoPlayers()) handover = 'moved';
  drawMove();
  // First show what happened, then the pop-up
  if (game.finished) endTimer = setTimeout(showEnd, 1600);
  else letComputerPlay();
}

// Slides the piece to its new square, or lets the square of a fight light up
function animate({ kind, player, from, to, result }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (kind === 'look' && player !== looker())) return;
  const buttonOf = cell => find('cells').querySelector(`[data-cell="${cell}"]`), target = buttonOf(to), start = buttonOf(from);
  if (kind === 'go' && position.at[from] < 0 && target.firstElementChild && (result ?? 1) > 0) {
    const x = start.offsetLeft - target.offsetLeft, y = start.offsetTop - target.offsetTop;
    target.firstElementChild.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }
  if (result !== null) target.animate([{ backgroundColor: '#ff5f6d' }, { backgroundColor: 'transparent' }], { duration: 900, easing: 'ease-in' });
}

// Asks the computer for a move. Returns null when nobody waits for the answer any more.
async function ask(what, computerSettings, wait) {
  const myNumber = ++questionNumber;
  busy = what;
  draw();
  const question = rules.viewFor(position, position.turn, game.battle);
  // A short wait gives you time to see your own move first
  const [answer] = await Promise.all([askComputer(question, computerSettings), new Promise(resolve => setTimeout(resolve, wait))]);
  if (myNumber !== questionNumber) return null;
  busy = null;
  return answer;
}

// Does nothing when it is a person's turn.
async function letComputerPlay() {
  if (!againstComputer() || game.finished || game.phase !== 'battle' || position.turn === 0) return;
  const last = events.at(-1);
  const answer = await ask('thinking', COMPUTER_LEVELS[game.level], last && (last.result !== null || last.kind !== 'go') ? 1700 : 600);
  if (answer) play(answer);
}

// The first tap shows a good move, the second tap plays it. The hint knows no more than you do.
async function askHint() {
  if (!canPlay() || !againstComputer()) return;
  if (hint) return play(rules.moveToText(hint));
  chosen = healing = notice = null;
  const answer = await ask('hint', { ...COMPUTER_LEVELS.expert, seconds: 1 }, 300);
  if (!answer) return;
  hint = rules.textToMove(position, answer);
  game.help = true;
  saveGame();
  draw();
}

function tapCell(cell) {
  if (view === 'home' || isCovered() || game.phase === 'draft' || game.phase === 'wait') return;
  cursor = cell;
  notice = null;
  if (game.phase === 'setup') return tapSetup(cell);
  const piece = position.at[cell], moves = movesFromChosen().filter(({ to }) => to === cell);
  hint = null;
  if (moves.length) {
    // A double tap must not also make a move
    if (performance.now() - lastMoveAt < 300) return;
    if (moves.length === 1) return play(rules.moveToText(moves[0]));
    return openPick(t('attackOrLook'), moves.map(move => ({ value: rules.moveToText(move), text: t(move.kind === 'look' ? 'lookAt' : 'attack') })), play, { wide: true });
  }
  const own = piece >= 0 && position.owner[piece] === looker();
  healing = null;
  chosen = own && canPlay() && !PIECES[position.type[piece]].fixed && chosen !== cell ? cell : null;
  draw();
  if (piece >= 0 && !own && !game.finished && !letterFor(piece)) askNote(piece);
}

function tapSetup(cell) {
  const home = rules.homeCells(position.board, game.player);
  if (!home.includes(cell)) chosen = null;
  else if (chosen === null) chosen = cell;
  else {
    if (chosen !== cell) swapPlaces(home.indexOf(chosen), home.indexOf(cell));
    chosen = null;
  }
  draw();
}

/* ---------- Small choices ---------- */

let picked;              // what to do with the choice

// Shows a list of { value, text, letter, player }. `none` is the text of the button below it.
function openPick(title, choices, action, { wide = false, none = t('cancel'), noneAction, now } = {}) {
  picked = action;
  find('pick-title').textContent = title;
  find('pick-list').classList.toggle('wide', wide);
  find('pick-list').innerHTML = choices.map(({ value, text, letter, player }) =>
    `<button data-pick="${value}" ${value === now ? 'aria-current="true"' : ''}>${letter ? piecePicture(player, letter) : ''}${text}</button>`).join('');
  find('pick-none').textContent = none;
  find('pick-none').onclick = () => { find('pick-dialog').close(); noneAction?.(); };
  find('pick-dialog').showModal();
}

// Your guess about an enemy piece. A piece that moved is no keg or flag.
function askNote(piece) {
  const player = looker(), enemy = enemyOf(player);
  const letters = rules.LETTERS.filter(letter => (!position.moved[piece] || !PIECES[letter].fixed) && rules.isAllowed(letter, game.battle) &&
    (game.battle.see === 'secret' || game.armies[enemy].includes(letter)));
  openPick(t('noteTitle'), letters.map(letter => ({ value: letter, text: nameOf(letter), letter, player: enemy })),
    letter => { writeNote(player, piece, letter); draw(); },
    { none: t('noNote'), noneAction: () => { writeNote(player, piece, null); draw(); }, now: game.notes[player][piece] });
}

function askHeal() {
  const letters = [...new Set(rules.legalMoves(position).filter(({ kind, from }) => kind === 'heal' && from === chosen).map(({ letter }) => letter))];
  openPick(t('bringBack'), letters.map(letter => ({ value: letter, text: nameAndRank(letter), letter, player: position.turn })), letter => { healing = letter; draw(); });
}

/* ---------- The large button ---------- */

function pressBigButton() {
  if (isCovered()) handover = 'open';
  else if (game.phase === 'draft') return openDraft();
  else if (game.phase === 'setup') {
    if (!canStart()) return;
    clearPlans();
    finishSetup();
    if (twoPlayers()) handover = 'covered';
    draw();
    if (game.phase === 'draft' && !twoPlayers()) openDraft();
    return letComputerPlay();
  } else if (canHealNow()) return askHeal();
  else handover = 'covered';
  chosen = null;
  draw();
  if (!isCovered() && game.phase === 'draft') openDraft();
}

/* ---------- Pick one of three ---------- */

const countLetters = army => rules.LETTERS.map(letter => [letter, rules.count(army, letter)]).filter(([, n]) => n);

// Small pieces with a number, for example three scouts and two sappers
const armyLine = (army, player = 0) => countLetters(army).map(([letter, n]) => `<span title="${nameOf(letter)}">${piecePicture(player, letter)}${n > 1 ? n : ''}</span>`).join('');

function openDraft() {
  const { size } = game.battle, { pieces, points } = rules.SIZES[size], army = game.armies[game.player];
  find('draft-now').textContent = t('draftNow', { pieces: army.length, most: pieces, points: points - rules.costOf(army) });
  // One piece gets its name and what it can do, a group of three only the names
  const describe = group => {
    const cost = t('pieceCost', { n: rules.costOf(group) }), about = PIECES[group]?.name + 'About';
    const names = countLetters(group).map(([letter, n]) => (n > 1 ? n + ' × ' : '') + nameOf(letter)).join(', ');
    return `<span class="names">${names}<small>${cost}${TEXTS[about] ? '. ' + t(about) : ''}</small></span>`;
  };
  find('draft-list').innerHTML = game.offers.map(group =>
    `<button data-group="${group}" class="${group.length > 1 ? 'group' : ''}"><span class="pieces">${[...group].map(letter => piecePicture(game.player, letter)).join('')}</span>${describe(group)}</button>`).join('');
  find('draft-army').innerHTML = armyLine(army, game.player);
  if (!find('draft-dialog').open) find('draft-dialog').showModal();
}

function pickGroup(group) {
  takeOffer(group);
  draw();
  if (game.phase === 'draft') openDraft(); else find('draft-dialog').close();
}

/* ---------- A new battle ---------- */

// What the pop-up is going to start. `friend` is true for two players.
let wanted = { mode: 'computer', friend: false, battle: CLASSIC };

function wantBattle(mode) {
  const friend = mode === 'variants' ? settings.opponent === 'friend' : mode !== 'computer';
  wanted = { mode, friend, battle: { variants: settings.battle, online: settings.onlineBattle }[mode] ?? CLASSIC };
}

let dialogFriend = null; // the saved game with the friend that the pop-up is open for, only online

function openNewDialog(mode, friend = null) {
  wantBattle(mode);
  dialogFriend = friend;
  // A classic battle with a friend leaves nothing to choose
  if (mode === 'friend' && !losesBattle()) return startNew();
  find('variants').open = false;
  drawNewDialog();
  find('new-dialog').showModal();
  find('new-dialog').scrollTop = 0;
}

// Would a new battle replace one that you are fighting?
function losesBattle() {
  const saved = readSavedGame(wanted.mode);
  return isUnfinished(saved) && saved.phase === 'battle';
}

// For example "No kegs, Secret armies"
function describeVariants({ no, see, armies }) {
  const names = no.map(kind => t({ kegs: 'noKegs', sappers: 'noSappers', specials: 'noSpecials' }[kind]));
  if (see !== 'pieces') names.push(t(see === 'secret' ? 'secretArmies' : 'openBattle'));
  if (armies !== 'own') names.push(t({ same: 'sameArmy', random: 'randomArmy', draft: 'armiesDraft' }[armies]));
  return names.join(', ');
}

function drawNewDialog() {
  const { mode, friend, battle } = wanted, isOnline = mode === 'online', variants = mode === 'variants' || isOnline;
  onlineMode.drawNew(mode, dialogFriend);
  if (!isOnline) {
    find('new-title').textContent = t(MODES[mode].name);
    find('start-button').textContent = t('toSetup');
  }
  find('opponent-choice').hidden = isOnline;
  find('new-warning').hidden = !losesBattle();
  find('continue-button').hidden = !variants || view !== 'home' || !isUnfinished(readSavedGame(mode));
  find('variant-choices').hidden = !variants;
  find('classic-intro').hidden = variants;
  for (const input of find('new-dialog').querySelectorAll('.choice input')) {
    const now = input.name === 'opponent' ? settings.opponent : battle[input.name];
    input.checked = Array.isArray(now) ? now.includes(input.value) : now === input.value;
  }
  find('size-about').textContent = t('sizeAbout', rules.SIZES[battle.size]);
  find('map-button').innerHTML = `${mapThumbnail(battle.map, battle.size)}<span><small>${t('mapTitle')}</small><b>${t(battle.map)}</b></span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
  find('variants-now').textContent = describeVariants(battle) || t('variantsNone');
  find('level-list').hidden = friend;
  find('start-button').hidden = !friend;
  find('level-list').innerHTML = Object.keys(COMPUTER_LEVELS).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'About')}</small></button>`).join('');
}

// Only the variants have something to change
function changeWanted(name, value) {
  if (name === 'opponent') changeSetting('opponent', value);
  else changeSetting(wanted.mode === 'online' ? 'onlineBattle' : 'battle', { ...wanted.battle, [name]: value });
  wantBattle(wanted.mode);
  drawNewDialog();
}

function openMaps() {
  find('map-list').innerHTML = Object.keys(rules.MAPS).map(map =>
    `<button data-map="${map}" ${map === wanted.battle.map ? 'aria-current="true"' : ''}>${mapThumbnail(map, wanted.battle.size)}${t(map)}</button>`).join('');
  find('map-dialog').showModal();
}

// The other player begins every next time, and you both keep your colour
function startOnline() {
  const first = dialogFriend?.battle ? enemyOf(dialogFriend.first) : Math.random() < .5 ? 0 : 1;
  onlineMode.startRound({ battle: wanted.battle, first, side: dialogFriend?.human ?? 1 });
}

function startNew(level = null) {
  const { mode, battle } = wanted;
  clearPlans();
  startGame(mode, battle, level);
  handover = 'open';
  show(mode);
  if (game.phase === 'draft') openDraft();
}

/* ---------- Your armies ---------- */

let armiesFor = 'editing';     // 'editing' from the start screen, or 'battle' to use one
let armiesSize = 'full';
let edited = null;             // the army in the builder: { id, name, size, army, setup }

function openArmies(purpose) {
  armiesFor = purpose;
  armiesSize = purpose === 'battle' ? game.battle.size : 'full';
  find('code-input').value = '';
  find('code-problem').textContent = '';
  drawArmies();
  find('armies-dialog').showModal();
}

function drawArmies() {
  const forBattle = armiesFor === 'battle', player = forBattle ? game.player : 0;
  find('armies-title').textContent = t(forBattle ? 'pickArmy' : 'myArmies');
  find('armies-size').hidden = forBattle;
  find('armies-size').querySelector(`[value="${armiesSize}"]`).checked = true;
  const all = [...Object.keys(READY_ARMIES).map(id => ({ id, name: t(id), army: READY_ARMIES[id][armiesSize] })),
    ...readArmies().filter(({ size }) => size === armiesSize).map(({ id, name, setup }) => ({ id, name, army: armyOf(setup) }))];
  find('army-list').innerHTML = all.map(({ id, name, army }) => `<li>
    <button class="use" data-use="${id}" ${forBattle && game.names[game.player] === id ? 'aria-current="true"' : ''}><b>${escapeText(name)}</b><span class="army-line">${armyLine(army, player)}</span></button>
    ${forBattle ? `<button class="edit" data-edit="${id}" aria-label="${escapeText(t('change', { name }))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/></svg></button>` : ''}</li>`).join('');
}

function useChosenArmy(id) {
  if (armiesFor === 'editing') return openEditor(id);
  find('armies-dialog').close();
  chosen = null;
  takeArmy(id);
  replay();
  saveGame();
  draw();
}

// A ready-made army cannot be changed, so then you get a copy with a new name
function openEditor(id) {
  const found = id && findArmy(id, armiesSize), own = found && !found.ready;
  edited = {
    id: own ? id : null, size: armiesSize,
    name: own ? found.name : freeName(found ? t(found.ready) : t('myArmy')),
    army: found ? found.army : 'F', setup: found?.setup ?? null
  };
  find('editor-name').value = edited.name;
  find('delete-button').hidden = !own;
  find('delete-button').textContent = t('deleteArmy');
  find('copy-button').textContent = t('copyCode');
  drawEditor();
  find('editor-dialog').showModal();
  find('editor-dialog').scrollTop = 0;
}

// "Attack 2" when there is already an "Attack"
function freeName(name) {
  const used = [...Object.keys(READY_ARMIES).map(id => t(id)), ...readArmies().map(army => army.name)];
  let free = name;
  for (let n = 2; used.includes(free); n++) free = `${name} ${n}`;
  return free;
}

const editorBattle = () => ({ ...rules.NORMAL, size: edited.size });

function drawEditor() {
  const { army, size } = edited, { points, pieces, specials, moving } = rules.SIZES[size], cost = rules.costOf(army);
  const meter = (name, now, most) => `<div class="${now > most ? 'over' : ''}">${name} ${now} / ${most}<i><b style="width:${Math.min(100, now / most * 100)}%"></b></i></div>`;
  find('meters').innerHTML = meter(t('pointsUsed'), cost, points) + meter(t('piecesUsed'), army.length, pieces);
  const row = letter => {
    const { name, cost: price, special, fixed, rank } = PIECES[letter], now = rules.count(army, letter), text = { name: nameOf(letter) };
    const about = TEXTS[name + 'About'] && (special || fixed || rank < 4) ? t(name + 'About') : '';
    if (letter === 'F') return '';
    return `<div class="piece-row">${piecePicture(0, letter)}
      <div class="about"><b>${nameOf(letter)}</b><small>${t('pieceCost', { n: price })}</small></div>
      <button data-less="${letter}" aria-label="${t('oneLess', text)}" ${now ? '' : 'disabled'}>−</button>
      <span class="count">${now}<small>/ ${PIECES[letter].most[size]}</small></span>
      <button data-more="${letter}" aria-label="${t('oneMore', text)}" ${rules.roomFor(letter, army, editorBattle()) && cost + price <= points ? '' : 'disabled'}>+</button>
      ${about ? `<small class="more">${about}</small>` : ''}</div>`;
  };
  const part = isSpecial => rules.LETTERS.filter(letter => Boolean(PIECES[letter].special) === isSpecial).map(row).join('');
  find('piece-list').innerHTML = `<h3>${t('basicPieces')}</h3>${part(false)}<h3>${t('specialPieces', { n: specials })}</h3>${part(true)}`;
  const problem = rules.problemWith(army, editorBattle());
  find('editor-problem').textContent = problem ? t(problem, { n: moving }) : '';
  find('editor-save').disabled = find('copy-button').disabled = Boolean(problem);
  find('editor-save').style.opacity = problem ? .5 : '';
  find('fill-button').disabled = points === cost || army.length === pieces;
}

function changeEdited(army) {
  edited.army = rules.sortArmy(army);
  edited.setup = null;                                     // other pieces, so they need other places
  drawEditor();
}

const setupOfEdited = () => edited.setup ??= placeArmy(edited.army, editorBattle());

function saveEdited() {
  const name = find('editor-name').value.trim() || edited.name;
  const id = saveArmy({ id: edited.id, name, size: edited.size, setup: setupOfEdited() });
  find('editor-dialog').close();
  if (armiesFor === 'battle') return useChosenArmy(id);
  drawArmies();
}

async function copyEdited() {
  const code = codeOf(setupOfEdited(), edited.size);
  try { await navigator.clipboard.writeText(code); } catch {
    // An older way, for browsers that do not allow the new one
    const field = document.createElement('textarea');
    field.value = code;
    find('editor-dialog').append(field);
    field.select();
    document.execCommand('copy');
    field.remove();
  }
  find('copy-button').textContent = t('codeCopied');
}

function addCode() {
  const read = readCode(find('code-input').value), wrong = !read || (armiesFor === 'battle' && read.size !== armiesSize);
  find('code-problem').textContent = wrong ? t('codeWrong') : '';
  if (wrong) return;
  saveArmy({ id: null, name: freeName(t('fromFriend')), ...read });
  armiesSize = read.size;
  find('code-input').value = '';
  drawArmies();
}

// Saves how the pieces stand now: in your own army, or as a new one if this was a ready-made army
function saveCurrentSetup() {
  const { player, battle: { size }, setups, names } = game, own = names[player] && findArmy(names[player], size);
  // An army that was adapted to this battle must not replace the original
  const same = own && !own.ready && own.army === armyOf(setups[player]);
  const name = same ? own.name : freeName(own ? own.name ?? t(own.ready) : t('myArmy'));
  names[player] = saveArmy({ id: same ? names[player] : null, name, size, setup: setups[player] });
  if (!twoPlayers() || player === 0) changeSetting('army', { ...settings.army, [size]: names[player] });
  saveGame();
  notice = t('savedAs', { name });
  draw();
}

/* ---------- Other pop-ups ---------- */

function openLost() {
  const { type, owner, cell } = position, { armies } = game, near = looker(), secret = game.battle.see === 'secret' && !game.finished;
  const part = player => {
    const hidden = secret && player !== near;
    const letters = rules.LETTERS.map(letter => {
      const lost = type.filter((other, piece) => other === letter && owner[piece] === player && cell[piece] < 0).length;
      const all = armies[player] ? rules.count(armies[player], letter) : lost;                 // online, a secret army is not known
      return { letter, all, left: all - lost };
    }).filter(({ all, left }) => all && (!hidden || left < all));
    return `<h3>${escapeText(playerName(player))}</h3>${hidden ? `<p class="promise">${t('lostSecret')}</p>` : ''}
      <div class="army-line">${letters.map(({ letter, all, left }) =>
        `<span class="${left || hidden ? '' : 'gone'}" title="${nameOf(letter)}">${piecePicture(player, letter)}${hidden ? '−' + (all - left) : `${left}/${all}`}</span>`).join('') || t('nothingLost')}</div>`;
  };
  find('lost-about').textContent = t('lostAbout');
  find('lost-list').innerHTML = part(enemyOf(near)) + part(near);
  find('lost-dialog').showModal();
}

// The options and the rules, also from the start screen: then there is no battle, and these are the classic rules.
function openMenu() {
  const inBattle = view !== 'home', { board, weakKegs } = inBattle ? position : { board: {} }, battle = inBattle ? game.battle : CLASSIC;
  find('menu-title').textContent = t(inBattle ? 'optionsAndRules' : 'howToPlay');
  find('menu-options').hidden = !inBattle;
  find('menu-close').textContent = t(inBattle ? 'backToGame' : 'close');
  if (inBattle) {
    find('remember-option').checked = settings.remember;
    find('surrender-button').hidden = Boolean(game.place) || game.phase !== 'battle' || game.finished || isCovered();
    find('surrender-button').textContent = t('giveUp');
    onlineMode.drawMenu();
  }
  const lines = ['ruleGoal', 'ruleSetup', ...(inBattle && game.place && battle.see !== 'open' ? ['ruleOnline'] : []), board.hex ? 'ruleMoveHex' : 'ruleMove', 'ruleFight', 'ruleTerrain', ...(weakKegs ? ['ruleWeakKegs'] : []), 'ruleRepeat', 'ruleMarks'];
  find('rules').innerHTML = lines.map(key => `<p>${t(key)}</p>`).join('');
  find('piece-rules').innerHTML = rules.LETTERS.filter(letter => rules.isAllowed(letter, battle)).map(letter =>
    `<div>${piecePicture(0, letter)}<dt>${nameOf(letter)}</dt><dd>${TEXTS[PIECES[letter].name + 'About'] ? t(PIECES[letter].name + 'About') : ''}</dd></div>`).join('');
  find('menu-dialog').showModal();
  find('menu-dialog').scrollTop = 0;
}

// Why a battle is over
function tellEnd({ reason, turns, isDraw, isWon }) {
  return {
    flag: () => t('endFlag', { n: turns }),
    stuck: () => t(isDraw ? 'endStuckBoth' : isWon ? 'endStuck' : 'cannotMoveAny'),
    quiet: () => t('endQuiet'),
    gaveUp: () => t(isWon ? 'endGaveUp' : 'endYouGaveUp'),
    resign: () => onlineMode.gaveUpText(!isWon),
    cheated: () => t('endCheated')
  }[reason]();
}

function showEnd() {
  if (view === 'home' || !game.finished || document.querySelector('dialog[open]')) return;
  const { winner, reason } = resultNow(), turns = Math.ceil(position.plies / 2);
  find('end-title').textContent = endTitle();
  const text = tellEnd({ reason, turns, isDraw: winner === 'nobody', isWon: twoPlayers() || winner === looker() });
  find('end-text').textContent = game.mode === 'daily' ? `${text} ${t('newBattleTomorrow')}` : text;
  find('end-picture').innerHTML = winner === 'nobody' ? piecePicture(0, 'F') + piecePicture(1, 'F') : piecePicture(winner, 'C');
  find('again-button').hidden = game.mode === 'daily';
  find('end-online').hidden = !game.place;
  find('end-dialog').showModal();
  if (game.place) {
    onlineScreen.sawEnd();
    drawScore();
  }
}

const drawScore = () => { find('end-online').textContent = onlineScreen.score(game); };

// For buttons that cannot be undone: they ask for a second tap.
function connectTwoTaps(id, question, action) {
  find(id).addEventListener('click', () => {
    if (find(id).textContent !== t(question)) { find(id).textContent = t(question); return; }
    action();
  });
}

/* ---------- Going from screen to screen ----------
   show() and openAddress() are in online-mode.js, because the address can also be that of an online game. */

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved && mode !== 'daily') return show('home');
  clearPlans();
  if (saved) openGame(saved); else startDaily();
  handover = twoPlayers() ? 'covered' : 'open';            // you never know who opens it
  show(mode);
  if (game.phase === 'draft' && !isCovered()) openDraft();
  letComputerPlay();
}

// Somebody puts the phone away during a game with a friend: cover the board
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || view === 'home' || !twoPlayers() || game.finished || handover === 'moved') return;
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  chosen = healing = null;
  handover = 'covered';
  draw();
});

/* ---------- Buttons ---------- */

// Calls action(value) for a tap on a button with this data attribute, also one that is made later
function connectList(id, name, action) {
  find(id).addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.dataset[name] !== undefined) action(button.dataset[name]);
  });
}

connectList('cells', 'cell', cell => tapCell(Number(cell)));
find('big-button').addEventListener('click', pressBigButton);
find('hint-button').addEventListener('click', askHint);
find('lost-button').addEventListener('click', openLost);
find('new-button').addEventListener('click', () => openNewDialog(game.mode, game.place ? game : null));
find('army-button').addEventListener('click', () => openArmies('battle'));
find('shuffle-button').addEventListener('click', () => { chosen = notice = null; shuffleSetup(); draw(); });
find('save-button').addEventListener('click', saveCurrentSetup);
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', openMenu);
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

// The start screen
connectList('mode-list', 'play', mode => {
  if (mode === 'online') onlineScreen.openList();
  else if (mode === 'daily' || isUnfinished(readSavedGame(mode))) continueGame(mode);
  else openNewDialog(mode);
});
connectList('mode-list', 'new', mode => openNewDialog(mode));
find('variants-button').addEventListener('click', () => openNewDialog('variants'));
find('continue-button').addEventListener('click', () => { find('new-dialog').close(); continueGame('variants'); });
find('home-rules-button').addEventListener('click', openMenu);
find('armies-button').addEventListener('click', () => openArmies('editing'));
find('statistics-button').addEventListener('click', () => openStatistics(draw));     // in statistics-page.js

// The pop-ups
find('new-dialog').addEventListener('change', ({ target: { name, value, checked } }) => {
  if (name === 'no') changeWanted('no', Object.keys(rules.FORBIDS).filter(kind => (kind === value ? checked : wanted.battle.no.includes(kind))));
  else changeWanted(name, value);
});
find('map-button').addEventListener('click', openMaps);
connectList('map-list', 'map', map => { find('map-dialog').close(); changeWanted('map', map); });
connectList('level-list', 'level', level => { find('new-dialog').close(); startNew(level); });
find('start-button').addEventListener('click', () => {
  if (wanted.mode === 'online') return startOnline();
  find('new-dialog').close();
  startNew();
});
connectList('draft-list', 'group', pickGroup);
connectList('pick-list', 'pick', value => { find('pick-dialog').close(); picked(value); });

find('armies-size').addEventListener('change', event => { armiesSize = event.target.value; drawArmies(); });
connectList('army-list', 'use', useChosenArmy);
connectList('army-list', 'edit', openEditor);
find('build-button').addEventListener('click', () => openEditor(null));
find('code-form').addEventListener('submit', event => { event.preventDefault(); addCode(); });
connectList('piece-list', 'more', letter => changeEdited(edited.army + letter));
connectList('piece-list', 'less', letter => changeEdited(edited.army.replace(letter, '')));
find('fill-button').addEventListener('click', () => changeEdited(rules.fillArmy(edited.army, editorBattle(), Math.random)));
find('editor-save').addEventListener('click', saveEdited);
find('copy-button').addEventListener('click', copyEdited);
connectTwoTaps('delete-button', 'deleteSure', () => { deleteArmy(edited.id); find('editor-dialog').close(); drawArmies(); });

find('remember-option').addEventListener('change', event => { changeSetting('remember', event.target.checked); draw(); });
connectTwoTaps('surrender-button', 'giveUpSure', () => {
  find('menu-dialog').close();
  if (game.finished) return;                               // the computer just finished the battle
  clearPlans();
  giveUp();
  draw();
  showEnd();
});
find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.place) return find('rematch-button').click();
  wantBattle(game.mode);
  if (game.mode === 'variants') Object.assign(wanted, { friend: twoPlayers(), battle: game.battle });
  startNew(game.level);
});

/* ---------- Keyboard, for playing on a computer ----------
   The arrows walk over the board, Enter or the space bar is a tap, Escape lets go of a piece. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  if (event.key === 'Escape') { chosen = healing = hint = null; return draw(); }
  const [right, down] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key] ?? [];
  if (right === undefined) return;
  event.preventDefault();                                  // stops the page from scrolling
  const { columns, rows, cells } = position.board, turned = looker() === 1, place = turned ? cells - 1 - cursor : cursor;
  const row = Math.min(rows - 1, Math.max(0, Math.floor(place / columns) + down)), column = Math.min(columns - 1, Math.max(0, place % columns + right));
  cursor = turned ? cells - 1 - (row * columns + column) : row * columns + column;
  draw();
  find('cells').querySelector(`[data-cell="${cursor}"]`).focus();
});

/* ---------- Start ---------- */

// The picture on the start screen: unknown banners behind, and your shields in front.
{
  const place = (player, letter, x, y, size, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 40})">${piecePicture(player, letter).replace(/<svg class="([^"]*)"[^>]*>/, '<g class="$1">').replace('</svg>', '</g>')}</g>`;
  find('picture').innerHTML = [[14, 8, -8], [50, 2, -3], [86, 0, 0], [122, 2, 4], [156, 8, 9]].map(([x, y, turn]) => place(1, null, x, y, 32, turn)).join('') +
    place(0, 'T', 22, 46, 42, -9) + place(0, 'E', 134, 42, 42, 9) + place(0, 'C', 74, 34, 56, 0) +
    `<g class="owl" transform="translate(94 -24.4) scale(.1)">${owl()}</g>`;
}

const describeBattle = battle => (isClassic(battle) ? t('classic') : [t(battle.size), t(battle.map), describeVariants(battle)].filter(Boolean).join(', '));

onlineMode.start({
  drawMove: () => (drawMove() ? 1200 : 0),
  showEnd(time) { endTimer = setTimeout(showEnd, time); },
  drawEnd: drawScore,
  openNew: friend => openNewDialog('online', friend),
  nextSetup: ({ battle, first, human }) => ({ battle, first: enemyOf(first), side: human }),              // the other player begins
  isFirst: ({ first, side }) => first === side - 1,
  describeRules: ({ battle }) => describeBattle(battle),
  describeSaved,
  describeResult: ({ battle, reason, turns, result }) => `${describeBattle(battle)}. ${tellEnd({ reason, turns, isDraw: !result, isWon: result > 0 })}`
});
useLanguage(draw);

// Normally the start screen, or straight into a game when the address says so
openAddress();
