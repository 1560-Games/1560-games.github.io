/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  markets.js: the markets with a number, that the game makes itself.

  The same number always gives the same market, on every phone. So nothing has to be kept but the number.
  How hard the animals are to scare is not a guess: a computer player played every market, again and again with braver
  animals, until it lost. STRENGTHS at the bottom remembers how brave they can be. So every market can be won.
  Careful: after a change to this file, to maps.js or to the numbers in rules.js, run "node tests/find-strengths.js".
*/

const ALL_TOWERS = ['water', 'drum', 'catapult', 'syrup', 'sling'];       // in the order in which you get to know them
const ALL_KINDS = ['goose', 'mouse', 'goat', 'gull', 'hen', 'boar'];
const FAIR = 10;                   // every so many markets it is a long one, with bears

// The coins to begin with: two roads and an open square ask for more towers
const SHAPES = {
  winding: { rule: 'road', coins: 1 },
  double:  { rule: 'road', coins: 1.5 },
  open:    { rule: 'open', coins: 1.4 }
};

// Nobody could hold these markets, not even against the softest animals. They get another throw of the dice.
const TOO_HARD = [351, 937];

// dice() gives a number from 0 up to 1, always the same row of them for the same number and part
function diceOf(number, part) {
  const seed = (TOO_HARD.includes(number) ? number + 1000 : number) * 7 + part;
  let step = 0;
  return () => seededRandom(seed, 2000000 + step++);
}

const shuffled = (dice, list) => list.map(one => [dice(), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one);

// Everything but the map
function planMarket(number) {
  const dice = diceOf(number, 1), isFair = number % FAIR === 0;
  const shape = number > 5 && number % 6 === 0 ? 'open' : number > 8 && number % 4 === 3 ? 'double' : 'winding';
  const look = isFair ? 'night' : ['village', 'town', 'harbour', 'snow'][Math.floor(dice() * 4)];
  const waves = isFair ? 15 : Math.min(12, 5 + Math.floor(number / 4)) + Math.floor(dice() * 3);
  // First they come one by one, and later a few stay away: then you have to do without
  const known = (all, always) => {
    if (number < 12) return all.slice(0, 2 + Math.floor(number / 2));
    const away = shuffled(dice, all.slice(always)).slice(0, Math.floor(dice() * 3));
    return all.filter(one => !away.includes(one));
  };
  // Turnips and syrup do not reach a gull, so either the drum or the sling is always there
  const towers = known(ALL_TOWERS, 1);
  if (!towers.includes('drum') && !towers.includes('sling')) towers.push('sling');
  return { shape, look, waves, towers, kinds: [...known(ALL_KINDS, 1), ...(isFair ? ['bear'] : [])] };
}

// Houses, trees or water, in small groups. Next to the road too, so you cannot build everywhere.
const SCENERY = { village: 'TTTW', town: 'HHHT', harbour: 'WWWT', snow: 'TTWH', night: 'HHTT' };
function addScenery(rows, look, dice) {
  const cells = rows.map(row => [...row].map(letter => ('TWH'.includes(letter) ? '.' : letter)));
  const size = 2 + Math.floor(dice() * 3);
  for (let group = 0; group < 5; group++) {
    const letter = SCENERY[look][Math.floor(dice() * 4)];
    let x = Math.floor(dice() * COLUMNS_WIDE), y = 1 + Math.floor(dice() * (ROWS_HIGH - 2));
    for (let i = 0; i < size; i++) {
      if (cells[y]?.[x] === '.') cells[y][x] = letter;
      const [right, down] = NEXT_TO[Math.floor(dice() * 4)];
      x += right;
      y += down;
    }
  }
  return cells.map(row => row.join(''));
}

function makeMarket(number) {
  const { shape, look, ...plan } = planMarket(number), dice = diceOf(number, 2), { rule, coins } = SHAPES[shape];
  // An open square gets no scenery in groups: that could close the way
  const rows = shape === 'open' ? makeOpenMap(dice) : addScenery(shape === 'double' ? makeDoubleMap(dice) : makeWindingMap(dice), look, dice);
  return {
    ...plan, rows, rule, look, seed: number * 7, growth: 1.08,
    coins: Math.round((170 + Math.min(60, number * 3)) * coins / 10) * 10,
    strength: strengthOf(number)
  };
}

// STRENGTHS has a letter for every market: a is .3, and every next letter is 10% more. The first markets stay far below
// what is possible, and from the thirtieth on you need nine tenths of what the computer player can do.
const strengthOfLetter = letter => .3 * 1.1 ** (letter.charCodeAt(0) - 97);
const partOf = number => (number % 5 === 1 ? .7 : Math.min(.9, .6 + number * .01));
const strengthOf = number => Math.round(strengthOfLetter(STRENGTHS[number - 1]) * partOf(number) * 100) / 100;

const STRENGTHS = 'zuxswrttupsrvtirtqpqrtptqvswwrstvrusrruxxtqwvxotwxqyprqvxsssuwvzwvtzzwrqrrtxsrmsvxtsuvtrxrvstwtpvvsttrruwzuplwpuvtsxsurojvrvtttwnxruvruuwsmuzustyouqvttwxsvquxvtxptvxvtvwqvvwmtvnstswvorurwtvtrututwxpuxfxsqwtvtwrusxsutzyntvtvvvvpuwtuzuuqwvwurwwrswqquluusuvqqtsstytsuuuxyzsuvwztroxutvsszvvtrsyruyrsyuvmttwhtxtstyxtsyusttsvvzvtruztwtqksxvttwutsvsssxzopturuvtpqlwtsuxuiyttyxvfpqvswsrsxswtszvtvumxxvzpsssrwxrrwvvtrxzttyttupwsuppwqsrtwwwrtxwowtqsqnossttvpzsusvutssysuppvswvtsrvwuwstlsttuwtsomtsquvuuwwsrvsptuxvtwtvuvmqvtzuryxqsqtsxvqutssqwpsswrwtrottvvulrxursrvruvwqwytsrrwtqvrpuyvqtzvwlxkoyxxtsvpqqsrqwytsnwqswtrbwtxrsyxuuwsnvtzsszplxtrrpvwqswnqtxstppvtswsruutuzxvsrtsmvvsrjvuttwxusvqvxyyvorusvvquqvzrtzuowrtuxyveqsvuuvtpyxvrpuwruvtuvuququvuxvsxrxvlsskqwsttvvxuryttvutswxrphvupwwkrssqppwuswpvuttxutsyvqqttvwstsmwuxtsqxvwrpwwqrwsprwvtjwtqpypovuvpstwqwxorvrvntxusvusuzyuuoxvrxvstvstssxwuvrqsyvvotvvoyxrsuxquonvrvtruqwupswvswvsrpuzsrvvsuvqpwvvvuxyovytssssvtxlvwytovpwsswvvpurtxsutuvyvruqsqutnpwqtvxqvuupurtop';
