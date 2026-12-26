/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  word-tools.js: letters, dice and choosing words, for all word games.
  This file is the same in every word game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.
*/

/* ---------- Letters ---------- */

// The keyboards you can choose, with the extra German letters where a German keyboard of that kind has room for them.
const KEYBOARDS = {
  qwerty: ['QWERTYUIOPÜ', 'ASDFGHJKLÖÄ', 'ZXCVBNM'],
  azerty: ['AZERTYUIOPÜ', 'QSDFGHJKLMÖ', 'WXCVBNÄ'],
  qwertz: ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNM']
};

// The letters of each language. The puzzles use capitals without accents, like a
// crossword does: É counts as E, Ç as C, Œ as OE and the Dutch IJ as I and J. Only German Ä, Ö and Ü are letters
// of their own, and ß becomes SS.
const lettersOf = language => [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + (language === 'de' ? 'ÄÖÜ' : '')];

// The keyboard the player chose, for all word games together. Never rename the key, or everyone loses their choice.
const KEYBOARD_KEY = 'playfield.keyboard';

// The name of the keyboard on the screen. Without a choice it is the usual one for the language. Somebody who plays
// in Dutch on a Belgian phone is used to the French keyboard.
function keyboardName(language) {
  const chosen = load(KEYBOARD_KEY);
  if (Object.hasOwn(KEYBOARDS, chosen ?? '')) return chosen;
  if (language === 'fr' || (language === 'nl' && navigator.languages?.includes('nl-BE'))) return 'azerty';
  return language === 'de' ? 'qwertz' : 'qwerty';
}

// Its rows, with only the letters that the language uses
const keyboardOf = language => KEYBOARDS[keyboardName(language)]
  .map(row => [...row].filter(letter => lettersOf(language).includes(letter)).join(''));

// "Pâtes" -> "PATES", "Straße" -> "STRASSE", and in German "Bär" -> "BÄR"
function plainWord(word, language) {
  return [...word.normalize('NFC').toUpperCase()]
    .map(letter => (language === 'de' && 'ÄÖÜ'.includes(letter) ? letter : letter.normalize('NFD').replace(/\p{M}/gu, '')))
    .join('').replaceAll('Œ', 'OE').replaceAll('Æ', 'AE');
}

/* ---------- Dice ---------- */

// Dice that can be repeated: the same seed always gives the same throws. So everybody gets the same puzzle of
// the day. Returns a function that works like Math.random(). (The method is called mulberry32.)
function makeDice(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// Turns a text into a number for the dice, for example "hangman.20261224.nl"
const seedFrom = text => [...text].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) | 0, 7);

const pickFrom = (list, dice) => list[Math.floor(dice() * list.length)];

// A mixed copy of a list
function shuffle(list, dice) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const other = Math.floor(dice() * (i + 1));
    [mixed[i], mixed[other]] = [mixed[other], mixed[i]];
  }
  return mixed;
}
