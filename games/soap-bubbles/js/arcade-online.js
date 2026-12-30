/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-online.js: a friend on another phone, for games with arcade-screen.js where two players take turns in one world.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". The top of online-turns.js says which files index.html loads.

  How it works: a line (see online.js) is a move, such as a shot at an angle. Each phone plays all moves from the start, with
  the same small steps, so both get the same world. The dice of the world come from a number of the server.

  Both phones must show exactly the same shot. But Math.sin() and Math.cos() can differ in the last digit from phone to phone,
  and one ball that is just touched on one phone and just missed on the other changes the rest of the game. So the rules use
  exact.js for that. Then a line only has to say what you did, with rounded numbers: ../pool is the example. (../soap-bubbles
  is older and does it in another way: there a line also says where the bubble ended.) And while the world rests, nothing
  may change that matters for the next move, because how long that takes is different on every phone. What does go on, such as a
  crane or a turning wheel, must have its place or its time in the line: see ../tower and ../knife-wheel.

  game.js has an object onlineMoves:
    game                 the name of the folder
    play(world, text)    does what a line says. Returns a list of events, or null when it is not allowed: a line can hold
                         anything. After that the world moves until it rests
    step(world, seconds) one small step, as playStep() in screen.js
    isResting(world)     is the move over?
  Player 0 and 1 are the seats: world.player is whose turn it is, world.scores are the points, and world.over says that it
  is over. A game where that is different, or that wants more, also has some of these:
    begin(world, starter)     lets this player begin
    playerOf(world), scoresOf(world)
    lowest               true when the fewest points win
    showPoints(points)   how to write a number of points
    about                the key of what the pop-up for a new game says, or '' for nothing
    turnText()           what it says under the board when it is your turn
    endText()            why somebody won, for the pop-up at the end
    goesOn(world)        does the next move belong to the one before? Then there is no pause in between.
    aside(work)          does work(), without touching the world on the screen. Only for a game that remembers something
                         outside its world, as solid.js does
  In screen.js, names come from playerName(player) or shortName(player), a move goes to arcadeOnline.say() if game.place is there, and
  canPlay() already knows whose turn it is.

  An online game is saved like any other one, and has besides that:
    seed, starter    a number from the server, and the seat that begins
    moves    all moves that counted, as text
    turn, scores     how it stands after all of those
    shown    how many of the moves you have seen. The world on the screen is the one after those
    known    the world after all lines, so that a new line does not mean playing everything again:
             { said, last, world }, where said is what the lines were, and last the one that ended the round, or -1
    before   { count, world }: the world after the first `count` moves, those that you have seen
*/

// The name of a player
const playerName = player => (!game.place ? t('player', { n: player + 1 }) : player === game.place.seat ? t('onlineYou') : friendName(game));

// The same where there is little room, such as next to the points
const LONGEST_NAME = 9;
const shortName = player => { const name = playerName(player); return name.length > LONGEST_NAME ? name.slice(0, LONGEST_NAME - 1).trim() + '\u2026' : name; };

const arcadeOnline = (() => {
  const MOST_SHOWN_AGAIN = 4;      // after a long time you only see the last moves
  const LONGEST_MOVE = 120 / STEP; // steps. A move that never rests must not stop the phone
  const TOO_FAR_BEHIND = 8;        // the phone was put away: goes on with the last moves
  const PAUSE = 450;               // milliseconds before a move of your friend

  let isMoving = false;            // does the world move because of moves[shown]?
  let restedAt = 0;                // when the last move was over
  let played = null;               // the world after the move that you say now, if you already played it, see say()

  // What a game does not say itself
  const rules = {
    begin: (world, starter) => { world.player = starter; },
    playerOf: ({ player }) => player,
    scoresOf: ({ scores }) => scores,
    turnText: () => t('onlineYourMove'),
    goesOn: () => false,
    aside: work => work(),
    ...onlineMoves
  };
  const copyOf = world => JSON.parse(JSON.stringify(world));
  const isOver = ({ over }) => (over ?? false) !== false;           // 0 can mean that player 0 won

  /* ---------- From the lines to the world ---------- */

  function begin({ mode, level, seed, starter }) {
    const world = makeWorld(mode, level, seed);
    rules.begin(world, starter);
    return world;
  }

  // Plays a whole move at once
  function playAtOnce(world, text) {
    if (!rules.play(world, text)) return false;
    for (let i = 0; i < LONGEST_MOVE && !rules.isResting(world); i++) rules.step(world, STEP);
    return true;
  }

  function winnerOf(world) {
    const [one, two] = rules.scoresOf(world);
    return one === two ? -1 : (one > two) !== Boolean(rules.lowest) ? 0 : 1;
  }

  // Goes on from the last time, if the lines from then are still the same. Usually only the last one is new.
  const follow = (saved, lines) => rules.aside(() => {
    const said = lines.map(({ seat, text }) => `${seat} ${text}`);
    if (!saved.known?.said.every((line, i) => line === said[i])) Object.assign(saved, { moves: [], ended: null, before: null, known: { said: [], last: -1, world: begin(saved) } });
    const { known } = saved;
    while (known.last < 0 && known.said.length < said.length) {
      const i = known.said.length, { seat, text } = lines[i], { world } = known;
      known.said.push(said[i]);
      if (text === 'resign') saved.ended = { winner: 1 - seat, reason: 'resign' };
      else if (rules.playerOf(world) === seat && (played || playAtOnce(world, text))) {
        if (played) [known.world, played] = [played, null];
        saved.moves.push(text);
        if (isOver(known.world)) saved.ended = { winner: winnerOf(known.world), reason: known.world.over };
      }
      if (saved.ended) known.last = i;
    }
    Object.assign(saved, { turn: rules.playerOf(known.world), scores: rules.scoresOf(known.world) });
    return known.last;
  });

  const inMyOrder = ({ scores, place: { seat } }) => [scores[seat], scores[1 - seat]];
  const isMyTurn = ({ isOver, turn, place }) => !isOver && turn === place.seat;
  const isUpToDate = () => !isMoving && game.shown === game.moves.length;

  /* ---------- The open game ---------- */

  function open(saved) {
    clear();
    game = saved;
    const { moves, known, before } = game;
    game.shown = Math.max(Math.min(game.shown, moves.length), moves.length - MOST_SHOWN_AGAIN);
    if (game.shown === moves.length) game.world = copyOf(known.world);
    else {
      const start = before?.count <= game.shown ? before : { count: 0, world: begin(game) };
      game.world = copyOf(start.world);
      for (const text of moves.slice(start.count, game.shown)) playAtOnce(game.world, text);
    }
    game.finished = Boolean(game.ended) && game.shown === game.moves.length && !onlineGames.hasMissedEnd(game);
    isWaiting = false;
    onShow();
    find('pause-button').hidden = true;
    show('online');
  }

  function clear() {
    isMoving = isEnding = false;
    restedAt = 0;
  }

  // arcade-screen.js calls this before every picture: shows the next move, or the end
  function goOn(now) {
    if (!rules.isResting(game.world)) return;
    if (isMoving) {
      isMoving = false;
      restedAt = now;
      game.shown++;
      game.before = { count: game.shown, world: copyOf(game.world) };
      onlineGames.update(game);
    } else if (game.moves.length - game.shown > TOO_FAR_BEHIND) open(game);
    else if (game.shown < game.moves.length) {
      if (now - restedAt < PAUSE && !rules.goesOn(game.world)) return;
      isMoving = true;
      rules.play(game.world, game.moves[game.shown]).forEach(react);
    } else if (game.ended) {
      const { table, round } = game.place;
      game.finished = isEnding = true;
      onlineGames.update(game);
      setTimeout(() => {
        if (game.place?.table !== table || game.place.round !== round) return;
        isEnding = false;
        draw();
        if (view === 'online' && game.finished && !document.querySelector('dialog[open]')) {
          showEnd();
          if (MODES[game.mode].online.length === 1) find('other-button').hidden = true;      // there is only one way
        }
      }, 1100);
    }
  }

  // Your move. You see it at once, also without internet. isPlayed: the world on the screen already did this,
  // for a game where you see what you do while you do it, such as pinball.
  function say(text, isPlayed = false) {
    restedAt = 0;
    played = isPlayed ? copyOf(game.world) : null;
    onlineScreen.say(text);
    played = null;
    if (isPlayed) Object.assign(game, { shown: game.moves.length, before: { count: game.moves.length, world: copyOf(game.world) } });
  }

  function hearNews({ isNewRound }) {
    if (isNewRound) {
      for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
      return open(game);
    }
    draw();
  }

  // The line under the board
  function messageText() {
    if (game.finished) return onlineTurns.endTitle(game);
    const trouble = onlineScreen.trouble();
    if (trouble) return trouble;
    if (!isUpToDate()) return find('online-message').textContent;
    if (isMyTurn(game)) return rules.turnText();
    return t(game.place.full ? 'onlineTurnFriend' : 'onlineWaiting', { name: friendName(game) });
  }

  // For the pop-up at the end, see endTexts() in arcade-screen.js
  function endTexts() {
    onlineScreen.sawEnd();
    return { title: onlineTurns.endTitle(game), big: onlineTurns.pointsText(inMyOrder(game)), text: [onlineTurns.whyText(game) || rules.endText?.().replace(/\.$/, ''), onlineScreen.score(game)].filter(Boolean).join('. ') };
  }

  /* ---------- Start ---------- */

  function start() {
    document.querySelector('.controls').insertAdjacentHTML('afterbegin', '<p id="online-message" class="online-message" role="status" hidden></p>');
    onlineTurns.start({
      game: rules.game,
      deal: ({ starter }, { luck }) => ([0, 1].includes(starter) ? { starter, seed: luck ?? 0, seconds: 0, finished: false, shown: 0, moves: [], known: null, before: null } : null),
      follow,
      pointsOf: inMyOrder,
      showPoints: rules.showPoints,
      show: open,
      news: hearNews,
      clear,
      // Who invites begins, and after that you take turns
      makeSetup: ({ mode, level }, last) => ({ mode, level, starter: last?.moves ? 1 - last.starter : last?.place.seat ?? 0 }),
      howTo: ({ starter, place }) => t(starter === (place?.seat ?? 1) ? 'onlineYouStart' : 'onlineFriendStarts') + '.',
      aboutMode: mode => { const about = rules.about ?? MODES[mode].about; return about && t(about); },
      aboutLevel: (mode, level) => t(MODES[mode].levels[level].about),
      isMyTurn,
      waitText: saved => t('onlineTurnFriend', { name: friendName(saved) }),
      noteOf: saved => (isMyTurn(saved) ? null : 'turn')
    });
  }

  return { start, say, goOn, messageText, endTexts, canAct: () => isMyTurn(game) && isUpToDate() };
})();
