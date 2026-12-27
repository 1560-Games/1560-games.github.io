/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-numbers-screen.js: the pop-up in which you choose the number of a level. See arcade-numbers.js.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  The pop-up is built here and not in index.html, so that all games have the same one.
*/

const numberDialog = document.createElement('dialog');
numberDialog.id = 'number-dialog';
numberDialog.setAttribute('aria-labelledby', 'number-title');
numberDialog.innerHTML = `
  <h2 id="number-title"></h2>
  <p id="number-pick"></p>
  <p id="number-warning"></p>
  <div class="number-row">
    <button data-step="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <input id="number-input" type="number" inputmode="numeric" min="1" aria-labelledby="number-pick">
    <button data-step="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  </div>
  <p id="number-stars" class="number-stars"></p>
  <p id="number-about" role="status"></p>
  <button id="number-start" class="main-button"></button>
  <button id="number-cancel" class="plain-button"></button>`;
document.body.append(numberDialog);

let numberMode;                    // the way to play that the pop-up is open for
const numberInput = find('number-input');
const typedNumber = () => Math.max(1, Math.min(MODES[numberMode].numbered, Math.floor(Number(numberInput.value)) || 1));

function askNumber(mode, number = nextNumber(mode)) {
  numberMode = mode;
  find('number-title').textContent = t(mode);
  find('number-pick').textContent = t(mode + 'Pick');
  find('number-warning').textContent = t('replacesGame');
  find('number-warning').hidden = !canContinue(readSavedGame(mode));
  find('number-start').textContent = t('startNumber');
  find('number-cancel').textContent = t('cancel');
  numberInput.max = MODES[mode].numbered;
  numberInput.value = number;
  drawNumber();
  numberDialog.showModal();
  find('number-start').focus();                             // or the keyboard of the phone opens
}

function drawNumber() {
  const number = typedNumber(), stars = starsByNumber(numberMode).get(number);
  find('number-stars').textContent = '★'.repeat(stars ?? 0).padEnd(3, '☆');
  find('number-about').textContent = describeNumber(numberMode, number);
  numberDialog.querySelectorAll('[data-step]').forEach(button => {
    const other = number + Number(button.dataset.step);
    button.disabled = other < 1 || other > MODES[numberMode].numbered;
    button.setAttribute('aria-label', t(numberMode + 'Name', { n: other }));
  });
}

function startNumber() {
  const number = typedNumber();
  numberDialog.close();
  newGame(numberMode, Object.keys(MODES[numberMode].levels)[0], number);
}

numberInput.addEventListener('input', drawNumber);
numberInput.addEventListener('change', () => { numberInput.value = typedNumber(); });
numberInput.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); startNumber(); } });
numberDialog.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.step) { numberInput.value = typedNumber() + Number(button.dataset.step); drawNumber(); }
  else if (button.id === 'number-start') startNumber();
  else numberDialog.close();
});
