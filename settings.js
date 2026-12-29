/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  settings.js: the page index.html#settings, except the part about saving, which is in backup.js.
  Every choice is saved at once, and counts for the start screen and for all games.
  It is loaded before menu.js, which calls drawSettings() whenever it draws the page.
*/

/* ---------- One choice out of a few ---------- */

// The buttons for one choice. options is a list such as [['day', 'Every day'], ['week', 'Every week']].
const choiceButtons = (name, options, chosen) => options.map(([value, text, more = '']) => `
  <label${more}><input type="radio" name="${name}" value="${value}" ${value === chosen ? 'checked' : ''}><span>${text}</span></label>`).join('');

function drawSettings() {
  document.getElementById('language-choice').innerHTML =
    choiceButtons('language', Object.entries(LANGUAGES).map(([code, name]) => [code, name, ` lang="${code}"`]), language);
  drawLookChoices();
}

/* ---------- Language ----------
   language.js saves and applies the language when you pick one in the list of the round button at the top.
   So we pick it there. */
function pickLanguage(code) {
  const list = document.querySelector('[data-language-picker] select');
  list.value = code;
  list.dispatchEvent(new Event('change'));
  document.querySelector(`#language-choice [value="${code}"]`).focus({ preventScroll: true });
}

/* ---------- Colours and font ----------
   look.js knows the choices and applies them. Here we only show them. */
function drawLookChoices() {
  const look = readLook();
  for (const [part, names] of Object.entries(LOOK_CHOICES)) {
    document.getElementById(part + '-choice').innerHTML = names.map(name => `
      <label class="${part}-${name}"><input type="radio" name="${part}" value="${name}" ${look[part] === name ? 'checked' : ''}>
        ${part === 'color' ? `<i class="sample"><b>7</b></i>${t(name)}` : `<span>${t(name)}</span>`}</label>`).join('');
  }
  document.getElementById('own-colors').hidden = look.color !== 'own';
  document.getElementById('light-or-dark').hidden = look.color === 'own';
  document.getElementById('own-colors').innerHTML = Object.keys(OWN_PARTS).map(part => `
    <label>${t('own' + part[0].toUpperCase() + part.slice(1))} <input type="color" data-part="${part}" value="${look.own[part]}"></label>`).join('') +
    `<p>${t('ownAbout')}</p>`;
  drawOwnSample(look.own);
}

function drawOwnSample(own) {
  const sample = document.querySelector('.color-own');
  for (const [name, color] of Object.entries(ownVariables(own))) sample.style.setProperty(name, color);
}

// The colours of the page as it is now, as a start for your own
function colorsNow() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  const probe = document.body.appendChild(document.createElement('i')), own = {};
  for (const [part, variable] of Object.entries(OWN_PARTS)) {
    probe.style.color = `var(${variable})`;
    canvas.fillStyle = getComputedStyle(probe).color;
    canvas.fillRect(0, 0, 1, 1);
    own[part] = '#' + [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map(value => value.toString(16).padStart(2, '0')).join('');
  }
  probe.remove();
  return own;
}

const settingsPage = document.getElementById('settings');
settingsPage.addEventListener('change', event => {
  const look = readLook(), { name, value } = event.target;
  if (name === 'language') return pickLanguage(value);
  if (!Object.hasOwn(LOOK_CHOICES, name)) return;  // a colour of your own, see below, or a setting of backup.js
  if (value === 'own' && !look.hasOwn) Object.assign(look, { own: colorsNow(), hasOwn: true });
  saveLook({ ...look, [name]: value });
  if (name !== 'color') return;
  drawLookChoices();
  document.querySelector(`#color-choice [value="${value}"]`).focus({ preventScroll: true });
});
// While you choose a colour, the page changes along
settingsPage.addEventListener('input', event => {
  const { part } = event.target.dataset, look = readLook();
  if (!part) return;
  look.own[part] = event.target.value;
  saveLook({ ...look, hasOwn: true });
  drawOwnSample(look.own);
});
