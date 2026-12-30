/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  board-match-group.js: a board game online with three or more players, or with computer players. It joins
  board-match-online.js to online-group.js. A game that loads this file can be played by groups, in every mode.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  To bring a game with board-match-online.js to groups, index.html also loads css/online-group.css after board-match.css, and:
    online-group-texts.js      after online-texts.js
    online-group.js            after online.js
    online-group-screen.js     after online-screen.js
    board-match-group.js       after board-match-online.js, before screen.js
  In screen.js, the board has to look right from every seat: ask me(), and don't think that there are two players.

  A saved round of a group has besides the usual:
    level     the computer players
    group     see online-group.js
    begin     what onlineGroup.begin() needs
  Its setup is { mode, players, level, first, goal, extra, order, people }. `first` is the player who starts, and people is
  null for the first round of a new table: then there is a waiting room. A round for just two has the old setup.
*/

settings.level ??= 1;      // the middle one of the computer players

const seatsOf = ({ place }) => place.seats ?? 2;
const groupModes = (seats = 2) => Object.keys(MODES).filter(mode => Math.max(...MODES[mode].players) >= seats);

// Do players 0 and 2 play together in this mode?
const hasPartners = mode => Boolean(rules.areTogether) && MODES[mode].players.includes(4) && rules.areTogether(
  rules.newRound({ mode, players: 4, round: 0, starter: 0, extra: {}, goal: (MODES[mode].goals ?? [0])[0], rounds: [], online: true }, Math.random), 0, 2);

/* ---------- A new round ---------- */

// Gives null when the setup is wrong, because it comes from another phone
function dealGroup({ mode, players, level, first, goal, extra, order, people }, { luck, at, seats }) {
  const fits = name => extraRules().some(rule => rule.name === name && rule.fits({ mode, players }));
  if (!isMode(mode) || !MODES[mode].players.includes(players) || players < 3 || players < seats || !Object.hasOwn(LEVELS, level)) return null;
  if (!Number.isInteger(first) || first < 0 || first >= players || !(MODES[mode].goals ?? [0]).includes(goal)) return null;
  if (!Array.isArray(extra) || !extra.every(fits)) return null;
  if (!onlineGroup.isOrder(order, players) || (people !== null && !onlineGroup.isSeats(people, seats))) return null;
  return {
    mode, starter: first, goal, extra: Object.fromEntries(extra.map(name => [name, true])), level, players, people: 1,
    luck: luck ?? 0, table: null, past: [], hints: 0, undos: 0, counted: false, shown: 0, seenRounds: 0, stuckAt: -1,
    group: null, begin: { order, people, seats, at }
  };
}

// The setup that the pop-up asks for. `friend` is a saved game with the pair or group, or null for a new table.
function makeGroupSetup(friend) {
  const players = chosen('players'), extra = Object.keys(chosenExtra(players));
  let order = Array.from({ length: players }, (_, seat) => seat), people = null;
  if (friend) {
    people = order.filter(seat => seat < seatsOf(friend) && (seatsOf(friend) === 2 || onlineGroupScreen.isTaken(friend, seat)));
    if (hasPartners(dialogMode)) {
      const mine = friend.place.seat, partner = chosen('partner'), [left, right] = order.filter(seat => seat !== mine && seat !== partner);
      order = [mine, left, partner, right];
    }
  }
  return {
    mode: dialogMode, players, level: Object.keys(LEVELS)[chosen('level')], first: Math.floor(Math.random() * players),
    goal: chosen('goal'), extra, order, people
  };
}

// "Play another": with everybody who took part until the end, and somebody else begins. The others come in when they look.
function nextGroupSetup({ mode, players, level, starter, goal, extra, group, place }) {
  const people = group.state.flatMap((kind, seat) => (kind === 'person' || seat === place.seat ? [seat] : []));
  return { mode, players, level, first: (starter + 1) % players, goal, extra: Object.keys(extra), order: group.order, people };
}

/* ---------- Lines ---------- */

const turnSeat = ({ table, group }) => (table.over ? null : group.order[table.turn]);

// Who does the move of this line? { player, move }, or null when nobody may do it now.
function whoMoves({ seat, text }) {
  const { table, group } = game;
  if (!group.isStarted) return null;
  if (text.startsWith('bot ')) return table.over || onlineGroup.isPerson(group, turnSeat(game)) ? null : { player: table.turn, move: text.slice(4) };
  return onlineGroup.isPerson(group, seat) ? { player: group.order.indexOf(seat), move: text } : null;
}

// Does a line about the group. True, false or null as in onlineGroup.hear().
function hearGroup(line) {
  const { group, table } = game, counts = onlineGroup.hear(group, line, turnSeat(game));
  if (counts && group.isStarted && !onlineGroup.hasPeople(group)) {
    table.over = { winner: -1, resigned: true };
    Object.assign(game, { finished: true, winner: -1 });
  }
  return counts;
}

/* ---------- The computer players ----------
   Every phone can do their moves. The one that spoke last goes first, and the others help when it stays silent. */

// The game after the last line, also while an older table is still on the screen. `line` is one that we could say.
function newestState(saved, line = null) {
  const lines = onlineLines(saved.place).filter(({ setup }) => !setup);
  return playLines(saved, line ? [...lines, { seat: saved.place.seat, text: line, isWaiting: true }] : lines).at(-1).now;
}

const isComputersTurn = ({ table, group, finished }) => group.isStarted && !finished && !table.over && !onlineGroup.isPerson(group, turnSeat({ table, group }));

let busyWith = null;       // the table and the number of lines for which we are looking for a move
async function playComputers() {
  const played = game, { place } = game, count = online.countLines(place), name = `${place.table}/${count}`, state = newestState(game);
  if (busyWith === name || place.queue.length || !isComputersTurn(state)) return;
  busyWith = name;
  const isGone = () => game !== played || view !== 'online' || count !== online.countLines(place);
  const speaker = place.lines.at(-1)?.seat ?? played.askedBy;
  if (speaker !== place.seat) await wait(3000 + 1000 * place.seat);
  if (!isGone()) {
    const moves = rules.allowedMoves(state.table);
    const move = moves.length === 1 ? moves[0] : await askComputer(played.level, Math.floor(Math.random() * 2 ** 32), structuredClone(state.table));
    if (!isGone()) {
      online.trySay(count, 'bot ' + move, noteAfter(newestState(game, 'bot ' + move), place));
      await wait(5000);                                    // no answer: we try again
    }
  }
  if (busyWith !== name) return;
  busyWith = null;
  if (!isGone()) playComputers();
}

// Who gets a notification in this situation? See online.connect().
function noteAfter({ table, group, finished }, { seat }) {
  if (finished) return { note: 'over', to: group.order };
  const next = turnSeat({ table, group });
  return next !== null && next !== seat && onlineGroup.isPerson(group, next) ? { note: 'turn', to: [next] } : null;
}

// The same for the line that we are saying now
function noteOfGroup(saved) {
  const { place, isOver, isAsking, group } = saved, text = place.queue[0]?.replace(/^\d+:/, '') ?? '';
  if (isOver && isAsking) return { note: 'again', to: group.order };
  if (text.startsWith('vote ')) return { note: 'vote', to: [Number(text.slice(5))] };
  return onlineGroup.isLine(text) && !text.startsWith('start') ? null : noteAfter(newestState(saved), place);
}

/* ---------- Results ---------- */

function resultOfGroup(saved) {
  const { group, winner, players, mode, place } = saved;
  const winners = group.order.filter((_, player) => winner >= 0 && withGame(saved, () => areTogether(player, winner)));
  const ends = onlineGroup.outcomes(group, winners), mine = ends[place.seat];
  const result = seatsOf(saved) === 2 ? onlineGroup.between(ends, place.seat) : mine === 'won' ? 1 : mine === 'lost' || mine === 'left' ? -1 : null;
  return { result, mode, players, ends };
}

const didFinish = ({ group, place }) => ['person', 'left'].includes(group.state[place.seat]);

function describeGroup(saved) {
  const { group, mode, finished, place } = saved;
  let what;
  if (!group.isStarted) what = t('groupWaiting', { n: group.order.filter(seat => onlineGroupScreen.isTaken(saved, seat)).length, all: seatsOf(saved) });
  else if (finished) what = withGame(saved, endTitle);
  else what = isTurnInGroup(saved) ? t('onlineYourTurn') : t('hisTurn', { name: withGame(saved, () => nameOf(saved.table.turn)) });
  return `${t(mode)}: ${what}`;
}

const isTurnInGroup = saved => !saved.finished && onlineGroup.isPerson(saved.group, saved.place.seat) && [null, saved.place.seat].includes(turnSeat(saved));

const describeGroupSetup = ({ mode, extra, goal, players, level }) => `${describeRules({ mode, extra, goal })}, ${t('groupPlayers', { n: players })}, ${t('groupComputerLevel', { level: t(level) })}.`;

const describeGroupResult = players => `, ${t('groupPlayers', { n: players })}`;

/* ---------- The pop-up for a new game ---------- */

const groupChoicesHtml = `${choiceHtml('level', 'groupLevel')}${choiceHtml('partner', 'groupPartner')}
  <div id="my-name-option">${onlineGroupScreen.nameField('my-name')}</div>`;

function drawGroupChoices() {
  const legend = find('people-choice').querySelector('legend'), key = dialogOnline ? 'groupPeople' : isForTwo() ? 'against' : 'howManyPeople';
  legend.dataset.text = key;
  legend.textContent = t(key);
  const isGroup = Boolean(dialogOnline) && chosen('players') > 2, friend = dialogOnline?.friend, isNewTable = isGroup && !friend && chosen('people') > 2;
  drawChoice('level', isGroup ? Object.keys(LEVELS).map((level, i) => [i, t(level)]) : [[0, '']]);
  const others = friend && isGroup && hasPartners(dialogMode) ? Array.from({ length: chosen('players') }, (_, seat) => seat).filter(seat => seat !== friend.place.seat) : [];
  // The seats above those of the table are computers, and it doesn't matter which one you take
  const partners = others.filter(seat => seat <= seatsOf(friend));
  drawChoice('partner', partners.length ? partners.map(seat => [seat, asHtml(seat >= seatsOf(friend) ? t('computer') : seatsOf(friend) === 2 ? friendName(friend) : onlineGroupScreen.nameOfSeat(friend.place, seat))]) : [[0, '']]);
  if (find('my-name-option').hidden && isNewTable) find('my-name').value = onlineGroupScreen.readMyName();
  find('my-name-option').hidden = !isNewTable;
}

// What online.open() has to know about a new table
const groupOptions = () => (chosen('people') > 2 ? { seats: chosen('people'), name: onlineGroupScreen.typedName(find('my-name-option')) } : undefined);

function startGroupScreen() {
  const playerOf = (saved, seat) => saved.group.order.indexOf(seat);
  onlineGroupScreen.start({
    say(text) {
      onlineScreen.say(text);
      showNews();
    },
    turnSeat,
    // Colours when the game has them, otherwise the names of the computer players
    labelOf: (saved, seat) => withGame(saved, () => (typeof playerName === 'function' ? playerName(playerOf(saved, seat)) :
      saved.group.state[seat] === 'computer' && saved.group.isStarted ? COMPUTER_NAMES[(seat + 2) % 3] : t('playerNumber', { n: seat + 1 }))),
    markOf: (saved, seat) => withGame(saved, () => (typeof markOf === 'function' ? markOf(playerOf(saved, seat)) : 'p' + playerOf(saved, seat))),
    hasTeams: ({ players, mode }) => players === 4 && hasPartners(mode)
  });
}
