/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  ages.js: the age picker, for games where the level is an age.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  What a game needs:
  - index.html loads css/ages.css, and loads js/ages.js after basics.js and js/age-texts.js after texts.js.
  - <div data-age-picker></div> stands on the start screen.
  - screen.js calls useAges(draw) once, before the first draw(), and drawAges() in its drawHome().
  - The levels of the game have the ids in AGES. chosenAge() gives the one the player picked.
  - A game may add a level of its own: AGES.grade2 = '' in its exercises.js. The name then comes from
    its texts.js and gets a row of its own.
  The choice is remembered for all these games together. Nobody is asked for a real age: any age
  can be picked at any moment, and it stays on the device.
*/

// The levels, and what stands on the buttons. Never rename the ids: saved games and statistics use them.
const AGES = { age8: '8–9', age10: '10–11', age12: '12–13', age14: '14–15', age16: '16+' };
const AGE_KEY = 'playfield.age';       // the same for all games with ages. Never rename it.
const FIRST_AGE = 'age12';             // until the player picks one

function chosenAge() {
  const age = load(AGE_KEY);
  if (Object.hasOwn(AGES, age ?? '')) return age;
  return age === 'grade2' ? 'age14' : FIRST_AGE;         // the school level of the physics lab, picked there
}

// Shows which age is picked. The words change with the language, so call this on every redraw.
function drawAges() {
  for (const picker of document.querySelectorAll('[data-age-picker]')) {
    picker.querySelector('legend').textContent = t('age');
    picker.querySelector('small').textContent = t('ageInfo');
    for (const input of picker.querySelectorAll('input')) {
      input.checked = input.value === chosenAge();
      input.setAttribute('aria-label', t(input.value));
      if (!AGES[input.value]) input.nextElementSibling.textContent = t(input.value);
    }
  }
}

// Fills the picker with radio buttons. `redraw` is the game's own function that brings the screen up to date.
function useAges(redraw) {
  for (const picker of document.querySelectorAll('[data-age-picker]')) {
    picker.innerHTML = `<fieldset class="ages"><legend></legend><div>${Object.entries(AGES).map(([age, name]) =>
      `<label${name ? '' : ' class="wide"'}><input type="radio" name="age" value="${age}"><span>${name}</span></label>`).join('')}</div><small></small></fieldset>`;
    picker.addEventListener('change', event => {
      save(AGE_KEY, event.target.value);
      redraw();
    });
  }
}
