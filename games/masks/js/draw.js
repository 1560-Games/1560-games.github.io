/*
  Masks and Gables, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw.js: draws the houses and the masks as SVG. There are no pictures in this game.
  Every colour of house also has its own kind of roof, for who sees colours differently.
*/

/* ---------- Houses ----------
   A house stands on the line y = 60 and is 44 wide. The more it costs, the higher it is. */

const ROOFS = {
  // steps with a flag
  council: y => `<path class="front" d="M4 60V${y}H9V${y - 5}H14V${y - 10}H18V${y - 14}H26V${y - 10}H30V${y - 5}H35V${y}H40V60Z"/><path class="line" d="M22 ${y - 14}V${y - 22}"/><path class="flagcloth" d="M22 ${y - 22}h8l-2.5 2.5 2.5 2.5h-8z"/>`,
  // a pointed roof with a cross
  faith: y => `<path class="front" d="M5 60V${y}H39V60Z"/><path class="top" d="M3 ${y}L22 ${y - 16}L41 ${y}Z"/><path class="line" d="M22 ${y - 16}V${y - 24}M19 ${y - 21}H25"/>`,
  // a round gable with a beam to lift goods
  trade: y => `<path class="front" d="M4 60V${y}Q11 ${y} 11 ${y - 6}Q12 ${y - 14} 22 ${y - 15}Q32 ${y - 14} 33 ${y - 6}Q33 ${y} 40 ${y}V60Z"/><path class="line" d="M22 ${y - 9}H36V${y - 3}"/><circle class="top" cx="36" cy="${y - 1}" r="2.5"/>`,
  // battlements
  guard: y => `<path class="front" d="M4 60V${y - 8}H11V${y - 3}H18.5V${y - 8}H25.5V${y - 3}H33V${y - 8}H40V60Z"/>`,
  // a dome with a star
  wonder: y => `<path class="front" d="M4 60V${y}H40V60Z"/><path class="top" d="M7 ${y}Q8 ${y - 15} 22 ${y - 16}Q36 ${y - 15} 37 ${y}Z"/><path class="star" d="M22 ${y - 27}l1.8 4 4.2.4-3.2 2.9 1 4.2-3.8-2.2-3.8 2.2 1-4.2-3.2-2.9 4.2-.4z"/>`
};

function houseSvg(house, name = '') {
  const { colour, cost } = rules.HOUSES[house], y = 44 - cost * 3;
  let windows = '';
  for (let row = y + 4; row < 39; row += 8) windows += [9, 18.5, 28].map(x => `<path class="pane" d="M${x} ${row}h6v5h-6z"/>`).join('');
  return `<svg class="house ${colour} ${name}" viewBox="0 0 44 62" aria-hidden="true">${ROOFS[colour](y)}${windows}<circle class="price" cx="22" cy="51" r="8.5"/><text x="22" y="55">${cost}</text></svg>`;
}

/* ---------- Masks ----------
   A mask is a face in a box of 48 by 48, with two eyes and something of its own */

const EYES = '<path class="eye" d="M12 23q5-5 10 0q-5 4-10 0zM26 23q5-5 10 0q-5 4-10 0z"/>';
const FACE = 'M9 14Q24 8 39 14Q41 32 24 43Q7 32 9 14Z';
const face = fill => `<path d="${FACE}" fill="${fill}"/>`;
const drawn = (path, fill) => `<path d="${path}" fill="${fill}"/>`;
const strokes = (path, colour, width = 2) => `<path d="${path}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`;

const MASK_DRAWINGS = {
  // a flat hat and a big moustache
  bailiff: face('#5d79a8') + drawn('M4 13Q24 5 44 13L40 16Q24 10 8 16Z', '#22304d') + drawn('M13 9Q24 1 35 9V12Q24 7 13 12Z', '#22304d') + EYES + drawn('M24 30Q16 27 10 33Q18 36 24 32Q30 36 38 33Q32 27 24 30Z', '#22304d'),
  // only the eyes, with a knot at the side
  cutpurse: drawn('M5 20Q14 12 24 18Q34 12 43 20Q42 32 32 31Q26 30 24 26Q22 30 16 31Q6 32 5 20Z', '#3a3344') + drawn('M43 20L47 15L46 23L47 29Z', '#3a3344') + EYES,
  // two halves, with diamonds
  conjurer: face('#f6efe0') + drawn('M24 10.5Q32 10.5 39 14Q41 32 24 43Z', '#d8433a') + drawn('M17 11L20 16L17 21L14 16Z', '#d8433a') + drawn('M31 11L34 16L31 21L28 16Z', '#f6efe0') + EYES + strokes('M17 32Q24 37 31 32', '#2a1d33'),
  // a golden face with a chain
  burgomaster: face('#eebc3a') + drawn('M10 13L8 3L16 8L24 2L32 8L40 3L38 13Q24 8 10 13Z', '#b9811a') + EYES + strokes('M19 33H29', '#6d4408') + strokes('M12 34Q24 50 36 34', '#b9811a', 3),
  // a white cloth around the face
  abbess: drawn('M24 2Q45 4 43 30L45 45H3L5 30Q3 4 24 2Z', '#3f67ad') + drawn('M24 7Q39 9 38 26Q36 42 24 43Q12 42 10 26Q9 9 24 7Z', '#ffffff') + drawn('M24 13Q34 14 35 25Q33 37 24 38Q15 37 13 25Q14 14 24 13Z', '#f0c9a8') + EYES + strokes('M20 32Q24 34 28 32', '#8b4a3a'),
  // a green beret with a feather
  merchant: face('#7cc08e') + drawn('M6 15Q4 5 24 5Q46 4 41 14Q24 8 6 15Z', '#1f6b41') + strokes('M36 7Q44 4 45 -1', '#f2c23c', 3) + EYES + strokes('M17 32Q24 38 31 31', '#143f27'),
  // a cap, and a beard like a trowel
  builder: face('#e79a4c') + drawn('M8 15Q10 4 24 4Q38 4 40 15Z', '#8a4a1c') + drawn('M8 13H40V17H8Z', '#f6e3bd') + EYES + drawn('M14 30Q24 26 34 30L24 45Z', '#8a4a1c'),
  // a helmet with a plume
  captain: face('#d6594c') + drawn('M8 20Q7 4 24 4Q41 4 40 20L35 17H13Z', '#8d99ab') + strokes('M24 5Q28 -3 38 1', '#f2c23c', 4) + EYES + drawn('M22 18H26V30H22Z', '#8d99ab') + strokes('M18 34H30', '#4d120c'),
  // a long beak
  spy: face('#8f8a99') + EYES + drawn('M20 26L24 47L29 26Q24 22 20 26Z', '#4b4656') + strokes('M12 16L20 19M36 16L28 19', '#33303c'),
  // patches
  beggar: face('#a98a68') + drawn('M10 13L22 11L21 18L11 19Z', '#6d5138') + strokes('M12 17L21 16M15 13L16 20', '#e6cfab', 1.5) + EYES + drawn('M28 30L36 28L33 35L27 37Z', '#6d5138') + strokes('M17 34Q21 31 25 33', '#33220f'),
  // splashes of paint
  painter: face('#f3ead8') + EYES + '<circle cx="15" cy="15" r="3.5" fill="#d8433a"/><circle cx="33" cy="14.5" r="3" fill="#3f67ad"/><circle cx="24" cy="12.5" r="2.2" fill="#eebc3a"/><circle cx="15" cy="31" r="2.5" fill="#3f9a62"/><circle cx="33" cy="32" r="3.2" fill="#8d4fc9"/>' + strokes('M20 34Q24 37 28 34', '#2a1d33')
};

const maskSvg = name => `<svg class="mask" viewBox="0 -3 48 51" aria-hidden="true">${MASK_DRAWINGS[name]}</svg>`;
// A mask that you may not see yet: the back
const HIDDEN_MASK = `<svg class="mask" viewBox="0 -3 48 51" aria-hidden="true"><path d="${FACE}" fill="#efe6fb" stroke="#8d7bb8" stroke-width="2"/><path d="M19 20a5 5 0 1 1 6 5v3M25 33v.5" transform="translate(-1 -2)" fill="none" stroke="#5a4690" stroke-width="3" stroke-linecap="round"/></svg>`;

const COIN = '<svg class="coin" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><circle class="in" cx="8" cy="8" r="4"/></svg>';
const CARD = '<svg class="card-icon" viewBox="0 0 14 16" aria-hidden="true"><rect x="1" y="1" width="12" height="14" rx="2.5"/></svg>';
