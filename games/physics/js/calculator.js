/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  calculator.js: a calculator for the maths and physics games. It opens over the keys of the game, so the question
  stays readable. This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Check the sums with "node shared/test-calculator.js".

  What a game needs for this:
  - in index.html: calculator.css after common.css, calculator-texts.js after texts.js, and this file just before the
    file with the screen;
  - a main element "game" with a bar .top that holds "menu-button". The button of the calculator comes before that one;
  - for "Use as answer": the keys to type an answer in an element "keys", with data-key 0 to 9, "." and "erase".
    Without visible keys, that button stays away.
  - a game for young children may call simplifyCalculator(true): then only the plain keys are there.
*/

/* ---------- The sum ----------
   A sum is a list of small pieces, one for each key: ['1', '2', '×', 'sin(', '3', '0', ')'].
   Erase takes away one piece. 'E' starts the power of ten in 3×10⁵, '^' starts any other power. With a minus behind
   it, they are 'E−' and '^−'. */

const OPENING = ['(', '√(', '∛(', 'sin(', 'cos(', 'tan(', 'sin⁻¹(', 'cos⁻¹(', 'tan⁻¹('];
const SIGNS = ['+', '−', '×', '÷'];
const LONGEST_SUM = 80;

const isDigit = piece => /^\d$/.test(piece ?? '');
const isNumberPart = piece => /^[\d.]$|^E/.test(piece ?? '');
// Can a sum stop after this piece?
const endsValue = piece => isDigit(piece) || ['.', ')', '²', 'π', 'Ans'].includes(piece);
const stillOpen = sum => sum.filter(piece => OPENING.includes(piece)).length - sum.filter(piece => piece === ')').length;

// Where the value at the end of the sum begins, without the power behind it: { start, hasPower }
function lastValue(sum) {
  let start = sum.length - 1;
  if (sum[start] === '²') return { start: lastValue(sum.slice(0, -1)).start, hasPower: true };
  if (sum[start] === ')') {
    for (let depth = 1; depth > 0;) {
      start--;
      if (sum[start] === ')') depth++;
      else if (OPENING.includes(sum[start])) depth--;
    }
  } else if (isNumberPart(sum[start])) while (isNumberPart(sum[start - 1])) start--;
  return sum[start - 1]?.startsWith('^') ? { start: lastValue(sum.slice(0, start - 1)).start, hasPower: true } : { start, hasPower: false };
}

// The sum after one more piece. A piece that cannot stand there changes nothing.
function addPiece(sum, piece) {
  const last = sum.at(-1), isValue = endsValue(last), afterPower = last === 'E' || last === '^';
  if (sum.length >= LONGEST_SUM) return sum;

  if (isDigit(piece) || piece === '.') {
    if (isValue && !isNumberPart(last)) return [...sum, '×', ...(piece === '.' ? ['0', '.'] : [piece])];
    if (piece !== '.') return [...sum, piece];
    const number = isNumberPart(last) ? sum.slice(lastValue(sum).start) : [];
    if (number.some(part => part === '.' || part.startsWith('E'))) return sum;
    return isDigit(last) ? [...sum, '.'] : [...sum, '0', '.'];
  }
  if (piece === '−') {
    if (afterPower) return [...sum.slice(0, -1), last + '−'];
    if (last === '+') return [...sum.slice(0, -1), '−'];
    if (last === '−' && !endsValue(sum.at(-2))) return sum;        // that one is already a minus sign
    return last === 'E−' || last === '^−' ? sum : [...sum, '−'];
  }
  if (SIGNS.includes(piece)) {
    if (isValue) return [...sum, piece];
    // Another sign takes the place of the last one, also of × and − together
    let end = sum.length;
    while (SIGNS.includes(sum[end - 1])) end--;
    return end < sum.length && endsValue(sum[end - 1]) ? [...sum.slice(0, end), piece] : sum;
  }
  if (piece === ')') return isValue && stillOpen(sum) > 0 ? [...sum, piece] : sum;
  if (piece === 'E') return isNumberPart(last) && isValue && !sum.slice(lastValue(sum).start).some(part => part.startsWith('E')) ? [...sum, piece] : sum;
  if (piece === '²' || piece === '^') {
    if (!isValue) return sum;
    // A power of a power gets brackets, so that you can see what is raised
    const { start, hasPower } = lastValue(sum);
    return hasPower ? [...sum.slice(0, start), '(', ...sum.slice(start), ')', piece] : [...sum, piece];
  }
  // What is left starts a value: a bracket, a function, π or the last result
  if (last?.startsWith('E')) return sum;
  return isValue ? [...sum, '×', piece] : [...sum, piece];
}

function erasePiece(sum) {
  const last = sum.at(-1);
  return last === 'E−' || last === '^−' ? [...sum.slice(0, -1), last[0]] : sum.slice(0, -1);
}

/* ---------- Working it out ---------- */

// Computers store 0.1 and π not quite exactly, so what should be 0 can come out as 0.0000000000000001.
const tidy = (number, size = 1) => (Math.abs(number) < 1e-15 * size ? 0 : number);

// Gives { value }, or { problem } with a key in calculator-texts.js.
// Every function below reads its part of the sum from `place` on: a sum is made of products, a product of powers,
// and a power of values. That is why 2+3×4² does the square first and the plus last.
function workOut(sum, { radians = false, answer = 0 } = {}) {
  const UNFINISHED = {};
  let place = 0;
  const angle = radians ? 1 : Math.PI / 180;
  const turn = number => (radians ? number : number % 360) * angle;
  const exact = (wave, number) => tidy(wave(turn(number)), Math.max(1, Math.abs(turn(number))));
  const functions = {
    '(': number => number,
    '√(': Math.sqrt,
    '∛(': Math.cbrt,
    'sin(': number => exact(Math.sin, number),
    'cos(': number => exact(Math.cos, number),
    'tan(': number => exact(Math.sin, number) / (exact(Math.cos, number) || NaN),
    'sin⁻¹(': number => Math.asin(number) / angle,
    'cos⁻¹(': number => Math.acos(number) / angle,
    'tan⁻¹(': number => Math.atan(number) / angle
  };

  function readSum() {
    let total = readProduct();
    while (sum[place] === '+' || sum[place] === '−') {
      const sign = sum[place++] === '+' ? 1 : -1, next = readProduct();
      total = tidy(total + sign * next, 10 * Math.max(Math.abs(total), Math.abs(next)));
    }
    return total;
  }
  function readProduct() {
    let total = readSigned();
    while (sum[place] === '×' || sum[place] === '÷') {
      if (sum[place++] === '×') total *= readSigned();
      else total /= readSigned() || NaN;
    }
    return total;
  }
  function readSigned() {                                          // −3² is −9, as in maths books
    if (sum[place] !== '−') return readPower();
    place++;
    return -readSigned();
  }
  function readPower() {
    const base = readValue(), sign = sum[place];
    if (sign === '²') { place++; return base ** 2; }
    if (!sign?.startsWith('^')) return base;
    place++;
    const power = readValue();
    return base ** (sign === '^−' ? -power : power);
  }
  function readValue() {
    const piece = sum[place];
    if (piece === 'π') { place++; return Math.PI; }
    if (piece === 'Ans') { place++; return answer; }
    if (Object.hasOwn(functions, piece ?? '')) {
      place++;
      const inside = readSum();
      if (sum[place] === ')') place++;                             // brackets at the very end may be left out
      return functions[piece](inside);
    }
    let digits = '';
    while (isNumberPart(sum[place])) digits += sum[place++].replace('−', '-');
    if (!/\d$|\d\.$/.test(digits)) throw UNFINISHED;
    return Number(digits);
  }

  try {
    const value = readSum();
    if (place < sum.length) throw UNFINISHED;
    return Number.isFinite(value) ? { value: value + 0 } : { problem: 'calculatorImpossible' };
  } catch (error) {
    if (error !== UNFINISHED) throw error;
    return { problem: 'calculatorUnfinished' };
  }
}

// The result as the keys of the game can type it: at most 7 signs, without needless decimals.
// null when that is not possible, as for a number below zero.
function asAnswer(value) {
  if (!(value > 0) || value >= 1e7) return null;
  for (let decimals = value < 1 ? 5 : 3; decimals >= 0; decimals--) {
    const typed = String(Number(value.toFixed(decimals)));
    if (typed.length <= 7 && Number(typed) > 0 && !typed.includes('e')) return typed;
  }
  return null;
}

/* ---------- Showing it ---------- */

const POINT = () => (language === 'en' ? '.' : ',');

// Ten figures are enough. Very large and very small numbers get a power of ten.
function showResult(value) {
  const rounded = Number(value.toPrecision(10)), size = Math.abs(rounded);
  const isLong = size !== 0 && (size >= 1e10 || size < 1e-4);
  const [number, power] = isLong ? rounded.toExponential().split('e') : [String(rounded)];
  return (number.replace('.', POINT()) + (power ? `×10<sup>${Number(power)}</sup>` : '')).replaceAll('-', '−');
}

// The sum as HTML, with powers written small and high
function showSum(sum) {
  let html = '';
  for (let place = 0; place < sum.length; place++) {
    const piece = sum[place];
    if (piece[0] === 'E' || piece[0] === '^') {
      // The power goes on to the end of the number or the bracket behind it
      let end = place + 1;
      if (OPENING.includes(sum[end])) {
        let depth = 0;
        do depth += OPENING.includes(sum[end]) ? 1 : sum[end] === ')' ? -1 : 0; while (++end < sum.length && depth > 0);
      } else if (isNumberPart(sum[end])) while (isNumberPart(sum[end]) && !(piece[0] === 'E' && !isDigit(sum[end]))) end++;
      else if (end < sum.length) end++;
      html += `${piece[0] === 'E' ? '×10' : ''}<sup>${piece.slice(1)}${showSum(sum.slice(place + 1, end)) || '<i></i>'}</sup>`;
      place = end - 1;
    } else if (SIGNS.includes(piece)) html += endsValue(sum[place - 1]) ? ` ${piece} ` : piece;
    else html += piece === '.' ? POINT() : piece === '²' ? '<sup>2</sup>' : piece.replace('⁻¹', '<sup>−1</sup>');
  }
  return html;
}

/* ---------- The panel ---------- */

const CALCULATOR_KEY = 'playfield.calculator';     // the same for all games: { radians }

// Five rows of six keys: what it does, what it shows, its name for screen readers, and what it is with "inv" on.
// The plain keys also stay for young children.
const CALCULATOR_KEYS = [
  { key: 'inverse', show: 'inv', label: 'keyInverse' },
  { key: 'sin(', show: 'sin', inverse: 'sin⁻¹(' },
  { key: 'cos(', show: 'cos', inverse: 'cos⁻¹(' },
  { key: 'tan(', show: 'tan', inverse: 'tan⁻¹(' },
  { key: 'clear', show: 'C', label: 'keyClear', plain: true, look: 'soft first' },
  { key: 'erase', show: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12 9.5l5 5M17 9.5l-5 5"/></svg>', label: 'keyErase', plain: true, look: 'soft first' },
  { key: 'π' }, { key: '7' }, { key: '8' }, { key: '9' }, { key: '÷', label: 'keyDivide' }, { key: '(', look: 'first' },
  { key: '√(', show: '√', label: 'keyRoot', inverse: '∛(', inverseLabel: 'keyCubeRoot' },
  { key: '4' }, { key: '5' }, { key: '6' }, { key: '×', label: 'keyTimes' }, { key: ')', look: 'first' },
  { key: '²', show: 'x<sup>2</sup>', label: 'keySquare' },
  { key: '1' }, { key: '2' }, { key: '3' }, { key: '−', label: 'keyMinus' }, { key: 'Ans', label: 'keyAnswer' },
  { key: '^', show: 'x<sup>y</sup>', label: 'keyPower' },
  { key: '0' }, { key: '.' }, { key: 'E', show: '×10<sup>x</sup>', label: 'keyExponent' }, { key: '+', label: 'keyPlus' }, { key: '=', label: 'keyEquals', look: 'equals' }
];

function connectCalculator() {
  const gameScreen = document.getElementById('game');
  document.getElementById('menu-button').insertAdjacentHTML('beforebegin', `<button id="calculator-button" class="round" data-label="calculator" aria-expanded="false" aria-controls="calculator">
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.500h7M9 12h.01M12 12h.01M15 12h.01M9 16.500h.01M12 16.500h.01M15 16.500h.01"/></svg></button>`);
  gameScreen.insertAdjacentHTML('beforeend', `<section id="calculator" class="calculator" data-label="calculator" tabindex="-1" hidden>
    <div class="calculator-bar">
      <div id="calculator-angle" class="calculator-angle" role="group" data-label="angleUnit">
        <button data-unit="degrees" data-label="inDegrees">deg</button><button data-unit="radians" data-label="inRadians">rad</button>
      </div>
      <button id="calculator-use" class="calculator-use" data-text="calculatorUse"></button>
      <button id="calculator-close" class="calculator-close" data-label="close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div class="calculator-screen"><p id="calculator-sum"></p><output id="calculator-result"></output></div>
    <div id="calculator-keys" class="calculator-keys"></div>
  </section>`);

  const part = name => document.getElementById('calculator' + (name && '-' + name)), panel = part('');
  let sum = [];
  let answer = 0;                                    // the last result, for Ans
  let result = null;                                 // { value } or { problem } after =, and null while typing
  let inverse = false;
  let { radians = false } = load(CALCULATOR_KEY) ?? {};

  function drawKeys() {
    part('keys').innerHTML = CALCULATOR_KEYS.map(({ key, show, label, inverse: other, inverseLabel, look = '', plain }) => {
      const isOther = inverse && other, piece = isOther ? other : key;
      const isPlain = plain || look === 'first' || look === 'equals' || SIGNS.includes(key) || isDigit(key) || key === '.';
      const face = isOther ? other.slice(0, -1).replace('⁻¹', '<sup>−1</sup>') : key === '.' ? POINT() : show ?? key;
      const name = isOther ? inverseLabel : label;
      return `<button data-piece="${piece}" class="${isDigit(key) || key === '.' ? 'digit' : SIGNS.includes(key) ? 'sign' : look}${isPlain ? '' : ' science'}"` +
        `${name ? ` aria-label="${t(name)}"` : ''}${key === 'inverse' ? ` aria-pressed="${inverse}"` : ''}><span>${face}</span></button>`;
    }).join('');
  }

  // Is there an answer to type in the game at this moment?
  const gameKeys = () => (document.getElementById('keys')?.getClientRects().length ? document.getElementById('keys') : null);

  function drawCalculator() {
    const shown = result ?? (sum.length > 1 ? workOut(sum, { radians, answer }) : {});
    part('sum').innerHTML = showSum(sum) || '0';
    part('sum').scrollLeft = part('sum').scrollWidth;            // the end of a long sum stays in sight
    // While you type, only a sum that is right so far shows its result
    part('result').innerHTML = shown.problem ? (result ? t(shown.problem) : '') : shown.value === undefined ? '' : '= ' + showResult(shown.value);
    part('result').classList.toggle('problem', Boolean(result?.problem));
    part('result').classList.toggle('soft', !result);
    part('use').hidden = !gameKeys();
    part('use').disabled = asAnswer(currentValue()) === null;
    for (const button of part('angle').children) button.setAttribute('aria-pressed', (button.dataset.unit === 'radians') === radians);
  }
  const currentValue = () => (result ?? workOut(sum, { radians, answer })).value;

  function press(piece) {
    if (piece === 'inverse') {
      inverse = !inverse;
      drawKeys();
      part('keys').querySelector('[data-piece="inverse"]').focus({ preventScroll: true });
      return;
    }
    if (piece === '=') {
      if (!sum.length) return;
      result = workOut(sum, { radians, answer });
      if (result.value !== undefined) answer = result.value;
    } else if (piece === 'clear') [sum, result] = [[], null];
    else if (piece === 'erase') [sum, result] = [erasePiece(sum), null];
    else {
      // After = a sign goes on with the result, and anything else starts a new sum. A sum with a problem stays.
      const isDone = result?.value !== undefined, goesOn = SIGNS.includes(piece) || ['²', '^'].includes(piece);
      sum = addPiece(!isDone ? sum : goesOn ? ['Ans'] : [], piece);
      result = null;
      if (OPENING.includes(piece) && inverse) { inverse = false; drawKeys(); }
    }
    drawCalculator();
  }

  function open(isOpen) {
    if (isOpen === !panel.hidden) return;
    panel.hidden = !isOpen;
    part('button').setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      drawKeys();
      drawCalculator();
      panel.focus({ preventScroll: true });
    } else if (panel.contains(document.activeElement) || document.activeElement === document.body) part('button').focus({ preventScroll: true });
  }

  // Types the result on the keys of the game, so the game itself decides what it accepts
  function useResult() {
    const typed = asAnswer(currentValue()), keys = gameKeys();
    if (typed === null || !keys) return;
    const tap = key => keys.querySelector(`[data-key="${key}"]`).click();
    for (let count = 0; count < 8; count++) tap('erase');
    for (const key of typed) tap(key);
    open(false);
  }

  part('button').addEventListener('click', () => open(panel.hidden));
  part('close').addEventListener('click', () => open(false));
  part('use').addEventListener('click', useResult);
  part('keys').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) press(button.dataset.piece);
  });
  part('angle').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    radians = button.dataset.unit === 'radians';
    save(CALCULATOR_KEY, { radians });
    if (result) result = workOut(sum, { radians, answer });
    drawCalculator();
  });

  // The game may go on under the calculator: another question can have no answer to type
  new MutationObserver(() => { if (!panel.hidden) drawCalculator(); })
    .observe(document.getElementById('typing') ?? gameScreen, { attributes: true, attributeFilter: ['hidden', 'data-kind'] });
  // Leaving the game puts the calculator away
  window.addEventListener('hashchange', () => open(false));

  // On a computer. An open calculator gets the keys first ("true" at the end), so the game does not see them.
  const KEYBOARD = { ',': '.', '-': '−', '*': '×', x: '×', '/': '÷', ':': '÷', Backspace: 'erase', Delete: 'clear', Enter: '=', p: 'π', e: 'E' };
  window.addEventListener('keydown', event => {
    if (panel.hidden || gameScreen.hidden || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
    const piece = Object.hasOwn(KEYBOARD, event.key) ? KEYBOARD[event.key] : event.key;
    const isOwn = CALCULATOR_KEYS.some(({ key }) => key === piece && key !== 'inverse' && key.length < 6);
    // Enter on a button outside the number keys taps that button, as everywhere
    if (event.key === 'Enter' && event.target.closest?.('button') && !part('keys').contains(event.target)) return;
    if (event.key === 'Escape') open(false);
    else if (isOwn) press(piece);
    else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}

const simplifyCalculator = isSimple => document.getElementById('calculator').classList.toggle('simple', isSimple);

if (typeof document !== 'undefined') connectCalculator();         // test-calculator.js has no page
