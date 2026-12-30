/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-battle.js: a battle against a friend on another phone. Both phones can read every line of an online game, so your
  setup stays on your own phone. That phone has to say which piece you attack with, and which one is under attack.
  It never touches the page. The top of online-mode.js says how lines work.

  The lines of a battle, in this order:
    seal 3f8a... ??.?.. CGPE...    both players set up. The seal of the setup, see online-secrets.js, the squares that are
                                   in use, in the order of homeCells(), and the army, if the other player may know that
    12-20                          a move, see moveToText() in rules.js
    12-20Gd                        an attack: with a general, and with the help of a drummer
    is K                           the answer of the other phone: a powder keg. Only when that was not known yet
    stuck                          this player has no piece left that can move
    army FK.T... 7c1b...           the setup, with the random letters of the seal. In an open battle at the start,
                                   otherwise at the end. Then both phones play the whole battle again with all the
                                   pieces, and see if every answer was right. Whoever cheated loses.

  A state is what follows from those lines:
    stage     'setup', 'show' (an open battle: both armies are told), 'battle' or 'end' (both armies are told now)
    turn      the player who has to say something, 0 or 1
    sealed    per player { seal, squares, army }, or null. The army is null when it is secret
    shown     per player the text behind "army", or null
    asked     the attack, shot or look that waits for an answer: { player, move, drum }, or null
    position  see rules.js. A piece that this phone does not know has the letter "?"
    told      per piece: did a line tell both phones what it is?
    events    what happened in every turn, see makeMove() in rules.js
    log       every turn, for the check at the end: { player, text, letter, drum, answer }
    stuck     the player who said to be stuck, or null
    result    null, or { winner, reason }. The winner is 0, 1 or 'nobody'
*/

const onlineBattle = (() => {
  const { PIECES } = rules, UNKNOWN = '?';

  // battle: see NORMAL in rules.js      first: who begins      host: who chose this battle
  // luck: the number for random armies  secrets: per player the setup, if this phone may use it
  function begin({ battle, first, host, luck }, secrets = [null, null]) {
    const random = makeDice(luck);
    return {
      battle, first, host, secrets, stage: 'setup', turn: host, sealed: [null, null], shown: [null, null], asked: null, position: null,
      told: [], events: [], log: [], stuck: null, result: null,
      random: battle.armies === 'random' ? [rules.randomArmy(battle, random), rules.randomArmy(battle, random)] : null
    };
  }

  // Do both players know which pieces there are?
  const tellsArmy = ({ see, armies }) => see !== 'secret' || armies === 'same' || armies === 'random';
  const squaresOf = setup => setup.replace(/[^.]/g, UNKNOWN);

  // The army that this player must have. Null when it is free to choose
  function givenArmy({ battle, host, sealed, random }, player) {
    if (random) return random[player];
    return battle.armies === 'same' && player !== host ? sealed[host]?.army ?? null : null;
  }

  // Whose turn it is, for one of the players: you can both set up at the same time
  function turnFor({ stage, turn, battle, host, sealed, shown }, player) {
    if (stage === 'setup') return sealed[player] || (battle.armies === 'same' && player !== host && !sealed[host]) ? 1 - player : player;
    if (stage === 'battle') return turn;
    return shown[player] ? 1 - player : player;
  }

  /* ---------- What a line does ----------
     They return false, and change nothing, when a line is not allowed. They may only look at what both phones know. */

  function hear(state, player, text) {
    if (state.result) return false;
    if (state.stage === 'setup') return hearSeal(state, player, text);
    if (state.stage !== 'battle') return hearArmy(state, player, text);
    if (player !== state.turn) return false;
    return state.asked ? hearAnswer(state, player, text) : hearMove(state, player, text);
  }

  function hearSeal(state, player, text) {
    const { battle, sealed } = state, [, seal, squares, army = null] = text.match(/^seal ([0-9a-f]{64}) ([.?]+)(?: ([A-Z]+))?$/) ?? [];
    const { rows, columns } = rules.SIZES[battle.size];
    if (!seal || turnFor(state, player) !== player || squares.length !== rows * columns || Boolean(army) !== tellsArmy(battle)) return false;
    if (army && (rules.problemWith(army, battle) || rules.sortArmy(army) !== army || squares.split(UNKNOWN).length - 1 !== army.length)) return false;
    const given = givenArmy(state, player);
    if (given && given !== army) return false;
    sealed[player] = { seal, squares, army };
    if (sealed[1 - player]) {
      if (battle.see === 'open') state.stage = 'show'; else startBattle(state, sealed.map(({ squares }, i) => state.secrets[i] ?? squares));
    }
    return true;
  }

  function startBattle(state, setups) {
    const { battle, first } = state;
    state.position = rules.startPosition(battle, setups, first);
    state.told = state.position.type.map(() => battle.see === 'open');
    Object.assign(state, { stage: 'battle', turn: first });
  }

  function hearMove(state, player, text) {
    const { position, told } = state, { board, at, type, owner } = position;
    if (text === 'stuck') { state.stuck = player; finish(state); return true; }
    const [, one, sign, two, letter, drum] = text.match(/^(\d{1,3})([-*?+])(\d{1,3})([A-Z]?)(d?)$/) ?? [];
    const from = Number(one), to = Number(two), piece = at[from] ?? -1, other = at[to] ?? -1;
    if (!sign || !(to < board.cells) || piece < 0 || owner[piece] !== player || (other >= 0 && owner[other] === player)) return false;
    const kind = { '-': 'go', '*': 'shoot', '?': 'look', '+': 'heal' }[sign], isFight = kind === 'go' && other >= 0;
    if (Boolean(letter) !== (isFight || kind === 'heal') || (drum && !isFight) || (kind !== 'go' && (other < 0) !== (kind === 'heal'))) return false;
    if (kind === 'heal' ? !rules.lostPieces(position, player).includes(letter) : !board.rays[from].some(line => line.includes(to))) return false;

    // What this tells about the piece. Only a scout runs, and only a bridge builder goes into the water
    const isFar = board.far[from][to] > 1;
    const shown = { shoot: 'N', look: 'W', heal: 'U' }[kind] ?? (letter || (isFar ? 'T' : board.water[to] ? 'B' : null));
    if (shown && (!PIECES[shown] || PIECES[shown].fixed || (told[piece] && type[piece] !== shown))) return false;
    if (shown) tell(state, piece, shown);
    const turn = { player, move: { kind, from, to, ...(kind === 'heal' && { letter }) }, letter: shown, drum: drum ? 1 : 0, answer: null };
    if (other < 0 || told[other]) doTurn(state, turn);
    else Object.assign(state, { asked: turn, turn: 1 - player });
    return true;
  }

  function hearAnswer(state, player, text) {
    const { asked, position } = state, [, letter] = text.match(/^is ([A-Z])$/) ?? [], other = position.at[asked.move.to];
    if (!PIECES[letter] || (position.moved[other] && PIECES[letter].fixed)) return false;
    tell(state, other, letter);
    state.asked = null;
    doTurn(state, { ...asked, answer: letter });
    return true;
  }

  function tell({ position, told }, piece, letter) {
    position.type[piece] = letter;
    told[piece] = true;
  }

  function doTurn(state, turn) {
    const { position, events, log } = state, event = rules.makeMove(position, { ...turn.move, drum: turn.drum });
    rules.note(position, event);
    events.push(event);
    log.push(turn);
    state.turn = 1 - turn.player;
    if ((event.kind === 'go' && event.otherLetter === 'F') || position.quiet >= rules.QUIET_LIMIT) finish(state);
  }

  // Now both armies are told. In an open battle that was done at the start
  function finish(state) {
    state.stage = 'end';
    if (state.shown.every(Boolean)) checkBattle(state);
  }

  function hearArmy(state, player, text) {
    const { shown, stage } = state, [, secret] = text.match(/^army ([A-Z.]+ [0-9a-f]+)$/) ?? [];
    if (!secret || shown[player]) return false;
    shown[player] = secret;
    if (!shown[1 - player]) return true;
    const isRight = shown.map((_, i) => isRightArmy(state, i));
    if (!isRight.every(Boolean)) state.result = caught(isRight);
    else if (stage === 'show') startBattle(state, setupsOf(state));
    else checkBattle(state);
    return true;
  }

  const setupsOf = ({ shown }) => shown.map(secret => secret.split(' ')[0]);

  /* ---------- The check at the end ---------- */

  const caught = isRight => ({ winner: isRight[0] === isRight[1] ? 'nobody' : isRight[0] ? 0 : 1, reason: 'cheated' });

  // Is this the setup of the seal, and may it fight in this battle?
  function isRightArmy({ battle, sealed, shown }, player) {
    const { seal, squares, army } = sealed[player], setup = shown[player].split(' ')[0];
    return sealOf(shown[player]) === seal && squaresOf(setup) === squares && !rules.problemWith(armyOf(setup), battle) &&
      canLeave([...setup], battle) && (!army || armyOf(setup) === army);
  }

  // Plays the battle again with all the pieces
  function checkBattle(state) {
    const { battle, first, log, stuck } = state, position = rules.startPosition(battle, setupsOf(state), first), events = [], isRight = [true, true];
    for (const { player, move, letter, drum, answer } of log) {
      const { at, type } = position, piece = at[move.from], other = at[move.to];
      const isAllowed = rules.textToMove(position, rules.moveToText(move)) && (!letter || type[piece] === letter);
      if (!isAllowed || (move.kind === 'go' && other >= 0 && Math.sign(rules.drumBonus(position, piece)) !== drum)) isRight[player] = false;
      if (answer && type[other] !== answer) isRight[1 - player] = false;
      if (!isRight.every(Boolean)) break;
      const event = rules.makeMove(position, move);
      rules.note(position, event);
      events.push(event);
    }
    if (isRight.every(Boolean) && stuck !== null && position.winner === null) isRight[stuck] = false;
    if (!isRight.every(Boolean)) state.result = caught(isRight);
    else Object.assign(state, { position, events, result: { winner: position.winner, reason: position.reason } });
  }

  /* ---------- What this phone says ---------- */

  // The line for a setup that is ready
  const sealLine = (setup, battle) => `seal ${keepSecret(setup)} ${squaresOf(setup)}${tellsArmy(battle) ? ' ' + armyOf(setup) : ''}`;

  // The line for a move of your own, from moveToText()
  function moveLine({ position }, text) {
    const { kind, from, to } = rules.textToMove(position, text), piece = position.at[from];
    return kind === 'go' && position.at[to] >= 0 ? text + position.type[piece] + (rules.drumBonus(position, piece) ? 'd' : '') : text;
  }

  // What this phone has to say without asking the player, or null
  function answer(state, player) {
    const { stage, turn, asked, position, sealed, shown, result } = state;
    if (result || turnFor(state, player) !== player || !sealed[player]) return null;
    const secret = readSecret(sealed[player].seal);
    if (!secret) return null;                              // the browser forgot it: then you can only give up
    if (stage !== 'battle') return shown[player] ? null : `army ${secret}`;
    if (asked) return `is ${position.type[position.at[asked.move.to]]}`;
    return position.winner !== null && turn === player ? 'stuck' : null;
  }

  // The state after a list of lines [player, text], as this player may see it
  function read(saved, player) {
    const seal = saved.moves.find(([who, text]) => who === player && text.startsWith('seal'))?.[1].split(' ')[1];
    const secret = seal && readSecret(seal), secrets = [null, null];
    if (secret) secrets[player] = secret.split(' ')[0];
    const state = begin(saved, secrets);
    for (const [who, text] of saved.moves) hear(state, who, text);
    return state;
  }

  return { begin, hear, turnFor, givenArmy, sealLine, moveLine, answer, read };
})();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { onlineBattle };
