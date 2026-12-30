/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-secrets.js: hiding something from your friend in an online game, without being able to cheat with it.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to the games that load it. Load it after basics.js and modes.js.

  Both phones can read every line of an online game. So first you only say the "seal" of your secret: a number that is
  worked out from it. Nobody can work back from the seal to the secret, but every other secret has another seal. At the end
  you say the secret itself, and the other phone checks that it fits the seal. So nobody can change it in between.

    keepSecret(text)    remembers a secret on this phone, with random letters behind it, and gives its seal. Without those
                        letters somebody could try out the seals of all possible secrets.
    readSecret(seal)    gives it back, with those letters. null when this phone does not know it
    sealOf(text)        the seal of a secret that somebody told: SHA-256, as 64 letters and digits
*/

// Do not change this after release: games that are going on would lose their secrets.
const SECRETS_KEY = STORAGE_NAME + '.secrets';
const MOST_SECRETS = 200;                                  // the oldest ones are of games that are long over

function keepSecret(text) {
  const random = [...crypto.getRandomValues(new Uint8Array(16))].map(byte => byte.toString(16).padStart(2, '0')).join('');
  const secret = `${text} ${random}`, seal = sealOf(secret);
  save(SECRETS_KEY, [...(load(SECRETS_KEY) ?? []), [seal, secret]].slice(-MOST_SECRETS));
  return seal;
}

const readSecret = seal => (load(SECRETS_KEY) ?? []).find(([known]) => known === seal)?.[1] ?? null;

// The browser has this built in too, but there you have to wait for the answer, and online games work out all
// lines in one go. This is SHA-256 as the standard describes it (FIPS 180-4).
const sealOf = (() => {
  // The first 32 bits behind the point of the square and cube roots of the first primes
  const primes = [];
  for (let n = 2; primes.length < 64; n++) if (primes.every(prime => n % prime)) primes.push(n);
  const bitsOf = root => ((root % 1) * 2 ** 32) | 0;
  const START = primes.slice(0, 8).map(prime => bitsOf(Math.sqrt(prime))), STEPS = primes.map(prime => bitsOf(Math.cbrt(prime)));
  const turn = (word, by) => (word >>> by) | (word << (32 - by));

  return text => {
    const bytes = new TextEncoder().encode(text), size = Math.ceil((bytes.length + 9) / 64) * 64;
    const data = new DataView(new ArrayBuffer(size));
    bytes.forEach((byte, i) => data.setUint8(i, byte));
    data.setUint8(bytes.length, 0x80);
    data.setUint32(size - 4, bytes.length * 8);
    const sum = [...START];
    for (let block = 0; block < size; block += 64) {
      const words = Array.from({ length: 16 }, (_, i) => data.getInt32(block + i * 4));
      let [a, b, c, d, e, f, g, h] = sum;
      for (let i = 0; i < 64; i++) {
        if (i >= 16) {
          const x = words[i - 15], y = words[i - 2];
          words[i] = (words[i - 16] + (turn(x, 7) ^ turn(x, 18) ^ (x >>> 3)) + words[i - 7] + (turn(y, 17) ^ turn(y, 19) ^ (y >>> 10))) | 0;
        }
        const one = (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + STEPS[i] + words[i]) | 0;
        const two = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        [h, g, f, e, d, c, b, a] = [g, f, e, (d + one) | 0, c, b, a, (one + two) | 0];
      }
      [a, b, c, d, e, f, g, h].forEach((word, i) => { sum[i] = (sum[i] + word) | 0; });
    }
    return sum.map(word => (word >>> 0).toString(16).padStart(8, '0')).join('');
  };
})();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { sealOf };
