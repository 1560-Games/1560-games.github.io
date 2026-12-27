/*
  Colour the map, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  choose-colours.js: choosing the four colours of the map, in the menu. The ten colours are in logic-colours.js.
  The choice is in settings.colours, as four numbers of that list, so it stays for every next puzzle.
  This file is loaded before logic-screen.js, because the colours must be right before the first map is drawn.
*/

const isColourChoice = list => Array.isArray(list) && new Set(list).size === MAP_COLOURS.length && list.length === MAP_COLOURS.length &&
  list.every(number => COLOURS[number]);

// Puts the choice in the lists that levels.js made. LOOK.colours has the four colours after the land and the borders.
function useMapColours() {
  if (isColourChoice(settings.colours)) MAP_COLOURS.splice(0, MAP_COLOURS.length, ...settings.colours);
  LOOK.colours.splice(2, MAP_COLOURS.length, ...MAP_COLOURS.map(number => COLOURS[number].colour));
}
useMapColours();

let changing = null;     // which of the four is being changed: 0 to 3, or null

function drawColourChoice() {
  const swatch = (number, data, pressed) =>
    `<button ${data} aria-label="${t(COLOURS[number].name)}" aria-pressed="${pressed}">${colourPicture(number)}</button>`;
  find('map-colours').innerHTML = MAP_COLOURS.map((number, place) => swatch(number, `data-place="${place}"`, place === changing)).join('');
  find('all-colours').hidden = changing === null;
  find('all-colours').innerHTML = COLOURS.map((colour, number) => swatch(number, `data-colour="${number}"`, number === MAP_COLOURS[changing])).join('');
}

// A colour that is on the map already changes places with the old one
function changeColour(number) {
  const colours = [...MAP_COLOURS], place = colours.indexOf(number);
  if (place >= 0) colours[place] = colours[changing];
  colours[changing] = number;
  settings.colours = colours;
  save(SETTINGS_KEY, settings);
  useMapColours();
  delete find('numbers').dataset.mode;             // makes drawTools() in logic-screen.js draw the buttons again
  drawTools();
  drawSize();
}

document.getElementById('menu-button').addEventListener('click', () => { changing = null; drawColourChoice(); });
document.getElementById('map-colours').addEventListener('click', event => {
  const place = event.target.closest('button')?.dataset.place;
  if (place === undefined) return;
  changing = changing === Number(place) ? null : Number(place);
  drawColourChoice();
  find('map-colours').children[place].focus();     // the buttons are new
});
document.getElementById('all-colours').addEventListener('click', event => {
  const number = event.target.closest('button')?.dataset.colour;
  if (number === undefined) return;
  const place = changing;
  changeColour(Number(number));
  changing = null;
  drawColourChoice();
  find('map-colours').children[place].focus();
});
