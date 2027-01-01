/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-group.js: a round with more than two players, each on their own phone, also with computer players. It keeps who
  sits where, who takes part, and the votes about somebody who no longer plays. It never touches the page.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after online.js.

  A seat is a place at the table on our server, and it belongs to one phone for ever. A player is a colour or a place at the
  board. `order` joins the two, so friends can choose their teams. When a round has more players than the table has seats,
  the numbers above those of the seats are always computer players.

  Every phone works out the group from the same lines, as with the moves. So nobody can cheat with a line that is not
  allowed: the others skip it. The time of every line comes from the server. These are the lines about the group:
    order 0,2,1,3   before the start: which seat plays as player 0, 1, 2 and 3. Only seat 0 may say it
    start 0,1       the round starts with the people on these seats. The computer takes the other ones. Only seat 0 may
                    say it, or whoever took the last seat
    here            somebody who opened the invitation later takes over from the computer
    resign          gives up. The computer plays on
    vote 2          asks everybody if the computer must take over seat 2. It counts as the first "yes"
    yes, no         votes. The last answer of a player counts
    time            says nothing by itself, but every line after the end of a vote closes it
    back            somebody who was voted out takes the seat back
    away 3          will not play for three days
  A move of a computer player is "bot " and then the move. A phone that is open works it out and says it.

  The rules of a vote:
    - It can only start when it is that player's turn, and they did not play for a day.
    - It always takes a day. When the player plays, reports being away or gives up, it stops at once.
    - Most votes decide, and whoever does not vote is not counted. With as many "yes" as "no" the player stays. Computers do not vote.
    - The player can take the seat back once in a round.
    - After a vote that failed, the next one about that player can only start a day later.
    - Everybody can report being away once in a round, for a week at most. No vote about them can start in that time.

  A group is:
    { order, seats, state, isStarted, since, vote, quiet, awayUntil, returned }
      seats      how many seats the table has
      state      for every seat: 'person', 'computer', 'out' (voted out) or 'left' (gave up)
      since      when the last move was done, so since when somebody is on turn. In milliseconds, like all times here
      vote       null, or { about, from, votes }. votes is like { 0: true, 3: false }
      quiet      for every seat: before this time no vote can start
      awayUntil  for every seat: 0, or until when this player reported being away
      returned   for every seat: did this player take the seat back already?
*/

const onlineGroup = (() => {
  const DAY = 24 * 3600 * 1000, MOST_DAYS_AWAY = 7;

  // people: the seats that take part, or null when everybody still has to come in
  function begin({ order, people, seats, at }) {
    const list = value => order.map(() => value);
    const group = { order, seats, state: list('computer'), isStarted: false, since: 0, vote: null, quiet: list(0), awayUntil: list(0), returned: list(false) };
    if (people) start(group, people, at ?? 0);
    return group;
  }

  function start(group, people, at) {
    for (const seat of people) group.state[seat] = 'person';
    Object.assign(group, { isStarted: true, since: at });
  }

  const isOrder = (order, count) => Array.isArray(order) && order.length === count && Array.from({ length: count }, (_, seat) => seat).every(seat => order.includes(seat));
  const isSeats = (people, seats) => Array.isArray(people) && people.length > 0 && new Set(people).size === people.length &&
    people.every(seat => Number.isInteger(seat) && seat >= 0 && seat < seats);

  const isPerson = (group, seat) => group.isStarted && group.state[seat] === 'person';
  const hasPeople = ({ state }) => state.includes('person');

  /* ---------- Votes ---------- */

  const voteEnd = ({ vote }) => vote.from + DAY;
  const countVotes = ({ vote }) => {
    const votes = Object.values(vote.votes), yes = votes.filter(Boolean).length;
    return { yes, no: votes.length - yes };
  };

  // From when can the others start a vote about the player who is on turn?
  const voteFrom = ({ since, quiet }, seat) => Math.max(since + DAY, quiet[seat]);

  // A vote ends by itself, at the time of the first line after it
  function closeVote(group, at) {
    if (!group.vote || at < voteEnd(group)) return;
    const { about } = group.vote, { yes, no } = countVotes(group);
    if (yes > no) group.state[about] = 'out';
    else group.quiet[about] = voteEnd(group) + DAY;
    group.vote = null;
  }

  // A move was done. A vote is always about a player who is on turn, so then there is no reason for it any more. Only when
  // more players are on turn at the same time, `seat` is needed: who did the move.
  function moved(group, at, seat = group.vote?.about) {
    group.since = at;
    if (group.vote?.about === seat) group.vote = null;
  }

  // Who gets a notification when `seat` starts a vote? The player it is about, and everybody else who can vote.
  // See online.connect(), and webSocketMessage() in relay/tables.js for `also`. Null when somebody else was faster.
  function noteOfVote(group, seat) {
    const { vote, state } = group;
    if (!vote || Object.keys(vote.votes).join() !== String(seat)) return null;
    const voters = state.flatMap((_, other) => (other !== seat && other !== vote.about && isPerson(group, other) ? [other] : []));
    return { note: 'vote', to: [vote.about], also: { note: 'poll', to: voters } };
  }

  /* ---------- Lines ----------
     Does what a line says. `turn` is the seat that is on turn, or null between two rounds. It returns true when the line
     counts, false when it is not allowed, and null when it is not about the group, such as a move. */

  const WORD = /^(order|start|here|resign|vote|yes|no|time|back|away)(?: ([\d,]+))?$/;
  const isLine = text => WORD.test(text);

  function hear(group, { seat, text, at = online.now() }, turn) {
    closeVote(group, at);
    const [, word, rest = ''] = text.match(WORD) ?? [];
    if (!word) return null;
    const { state, vote, seats, order } = group, numbers = rest.split(',').map(part => (part ? Number(part) : NaN)), [number] = numbers;

    if (!group.isStarted) {
      if (word === 'order' && seat === 0 && isOrder(numbers, order.length)) group.order = numbers;
      else if (word === 'start' && isSeats(numbers, seats) && numbers.includes(seat) && (seat === 0 || numbers.length === seats)) start(group, numbers, at);
      else return false;
      return true;
    }
    if (word === 'here' && state[seat] === 'computer') {
      state[seat] = 'person';
      group.since = at;
      return true;
    }
    if (word === 'back' && state[seat] === 'out' && !group.returned[seat]) {
      state[seat] = 'person';
      group.returned[seat] = true;
      group.since = at;
      return true;
    }
    if (state[seat] !== 'person') return false;
    const stopVote = () => { if (vote?.about === seat) group.vote = null; };
    if (word === 'resign') {
      state[seat] = 'left';
      stopVote();
      return true;
    }
    if (word === 'away' && !group.awayUntil[seat] && number >= 1 && number <= MOST_DAYS_AWAY) {
      group.awayUntil[seat] = at + number * DAY;
      group.quiet[seat] = Math.max(group.quiet[seat], group.awayUntil[seat]);
      stopVote();
      return true;
    }
    if (word === 'vote' && !vote && number !== seat && number === turn && isPerson(group, number) && at >= voteFrom(group, number)) {
      group.vote = { about: number, from: at, votes: { [seat]: true } };
      return true;
    }
    if ((word === 'yes' || word === 'no') && vote && vote.about !== seat) {
      vote.votes[seat] = word === 'yes';
      return true;
    }
    return false;
  }

  /* ---------- Results ----------
     How a round ended for every seat of the table: 'won', 'drawn', 'lost', 'left' (gave up, so lost), 'out' (voted out, so not
     finished) or null for who did not take part. `winners` are the seats that won. */
  const outcomes = ({ state, seats }, winners, isDrawn = false) => state.slice(0, seats).map((kind, seat) =>
    (kind === 'person' ? (winners.includes(seat) ? 'won' : isDrawn ? 'drawn' : 'lost') : kind === 'computer' ? null : kind));

  // For two friends who played with computer players: 1 when only you won, -1 when only your friend did, and 0 when
  // both of you won or lost. Null when one of you did not finish: that is no result between you.
  function between(ends, mine) {
    const [you, friend] = [ends[mine], ends[1 - mine]];
    if (![you, friend].every(end => ['won', 'drawn', 'lost', 'left'].includes(end))) return null;
    return (you === 'won') - (friend === 'won');
  }

  // The ranking of a group: [{ seat, won, played, unfinished, place }], the best one first. Who won as often, shares a place.
  function rank(results, seats) {
    const rows = Array.from({ length: seats }, (_, seat) => {
      const ends = results.map(({ ends }) => ends?.[seat]).filter(Boolean), count = kind => ends.filter(end => end === kind).length;
      return { seat, won: count('won'), played: ends.length - count('out'), unfinished: count('out') };
    });
    rows.sort((one, other) => other.won - one.won || one.played - other.played || one.seat - other.seat);
    return rows.map(row => ({ ...row, place: 1 + rows.filter(({ won }) => won > row.won).length }));
  }

  return { DAY, MOST_DAYS_AWAY, begin, hear, isLine, moved, noteOfVote, isOrder, isSeats, isPerson, hasPeople, voteFrom, voteEnd, countVotes, outcomes, between, rank };
})();
