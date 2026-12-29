/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  game.js: the memory of the game: which picture you are painting, what is painted, and everything that is saved.
  It never touches the page itself; after a change, screen.js shows the new situation.
*/

// The start of every name we save under. Do not change it after release: players would lose their pictures.
const STORAGE_NAME = 'paintbynumbers';
const SETTINGS_KEY = STORAGE_NAME + '.settings';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const DAILY_KEY = STORAGE_NAME + '.game.daily';          // the start page of 1560 Games reads `date` and `finished` in it
const PHOTOS_KEY = STORAGE_NAME + '.photos';             // the names of your own photos, the newest first
const photoKey = name => `${STORAGE_NAME}.photo.${name}`;
const PICTURE_START = STORAGE_NAME + '.picture.';        // and then for example drawn/town-12/large
const pictureKey = ({ mode, picture, level }) => PICTURE_START + [mode, picture, level].join('/');

// Where the pictures come from, in the order of the start screen. The words are in texts.js.
const MODES = {
  daily: { levels: { large: LEVELS.large, middle: LEVELS.middle }, daily: true },
  drawn: { about: 'aboutDrawn', levels: LEVELS },
  paintings: { about: 'aboutPaintings', levels: LEVELS },
  photos: { about: 'aboutPhotos', levels: LEVELS }
};

// Three ways to paint. You can change it at any moment, also halfway a picture.
//   numbers:  choose a colour, and tap the areas with that number
//   tap:      tap anywhere, and the right colour comes by itself
//   free:     every colour goes everywhere
const WAYS = ['numbers', 'tap', 'free'];

// Extra colours for painting freely, after those of the picture
const FREE_COLOURS = ['#ffffff', '#2b2a33', '#8a8894', '#d8352f', '#ee8a26', '#f6d03c', '#4f9e4a', '#2f8f8b', '#5fb4e5', '#2f5fb0', '#7b4fa8', '#ec7fa9', '#8a5a34', '#f3cfb0'];

const MOST_PHOTOS = 8;       // the browser gives all our games together about 5 MB

const settings = { way: 'numbers', level: 'large', ...load(SETTINGS_KEY) };
if (!WAYS.includes(settings.way)) settings.way = 'numbers';
const changeSetting = (name, value) => { settings[name] = value; save(SETTINGS_KEY, settings); };

// What you are painting now, null on the other screens:
//   mode, picture, level   which picture it is, such as 'drawn', 'town-12', 'large'
//   order      the numbers of the painted areas, in the order in which you painted them
//   own        for areas that you painted in a colour of your own choice: which one (area: place in the list of colours)
//   areas      how many areas the picture has. If that has changed since, the picture was made anew
//   finished   all areas are painted
//   at         when you last painted, for the order in the album
let game = null;
let drawing = null;          // its areas, outlines and colours, see finishPicture() in areas.js

/* ---------- Pictures ---------- */

// The picture of the day: another kind every day, and the same one for everybody
function dailyPicture(date = today()) {
  const day = Math.round(Date.UTC(Math.floor(date / 10000), Math.floor(date / 100) % 100 - 1, date % 100) / 86400000);
  return `${SCENE_NAMES[day * 3 % SCENE_NAMES.length]}-${10000 + day}`;
}
const dailySize = () => (dailyLevel() === 'easy' ? 'large' : 'middle');

const splitName = picture => { const [, kind, number] = picture.match(/^(\w+)-(\d+)$/) ?? []; return SCENES[kind] ? [kind, Number(number)] : null; };

const isPicture = (mode, picture, level) => Object.hasOwn(MODES, mode) && Object.hasOwn(LEVELS, level) && Boolean(
  mode === 'paintings' ? PAINTINGS.some(({ id }) => id === picture) : mode === 'photos' ? readPhotos().includes(picture) : splitName(picture));

// Makes the areas of a picture. For a painting its file is loaded first, so this gives a promise.
async function makeDrawing({ mode, picture, level }) {
  if (mode === 'paintings') return makeFromMap(textToMap((await loadPainting(picture)).map), level);
  if (mode === 'photos') return makeFromMap(textToMap(load(photoKey(picture)).map), level);
  return makeScene(...splitName(picture), level);
}

// The real painting or photo, to show at the end. Drawings have none.
const originalOf = ({ mode, picture }) => (mode === 'paintings' ? paintingData[picture]?.photo : mode === 'photos' ? load(photoKey(picture))?.photo : null);

/* ---------- Saving ---------- */

function saveGame() {
  if (!game) return;
  if (game.finished) countGame(game, { won: true, areas: game.order.length });
  if (game.order.length) save(pictureKey(game), game);
  else try { localStorage.removeItem(pictureKey(game)); } catch { /* no storage */ }
  if (MODES[game.mode].daily && game.picture === dailyPicture()) save(DAILY_KEY, { mode: 'daily', level: game.level, date: today(), finished: game.finished });
}

// What you painted of a picture earlier, or null
function readPicture(which) {
  const saved = load(pictureKey(which));
  return saved && Array.isArray(saved.order) && saved.order.every(Number.isInteger) ? { own: {}, ...saved } : null;
}

// All pictures you ever painted on, the last one first
function savedPictures() {
  let names = [];
  try { names = Object.keys(localStorage).filter(name => name.startsWith(PICTURE_START)); } catch { /* no storage */ }
  return names.map(name => { const [mode, picture, level] = name.slice(PICTURE_START.length).split('/'); return { mode, picture, level }; })
    .filter(({ mode, picture, level }) => isPicture(mode, picture, level))
    .map(readPicture).filter(Boolean).sort((a, b) => b.at - a.at);
}

function openPicture(which, itsDrawing) {
  const saved = readPicture(which), areas = itsDrawing.areas.length;
  drawing = itsDrawing;
  game = saved?.areas === areas ? saved : { ...which, order: [], own: {}, areas, finished: false, at: Date.now() };
  delete game.colour;
}

function removePicture(which) {
  try { localStorage.removeItem(pictureKey(which)); } catch { /* no storage */ }
}

/* ---------- Painting ---------- */

const toPaint = () => drawing.areas.flatMap(({ given }, area) => (given ? [] : [area]));
const isPainted = area => drawing.areas[area].given || game.order.includes(area);
const allColours = () => [...drawing.palette, ...FREE_COLOURS];
const colourOf = area => allColours()[game.own[area] ?? drawing.areas[area].colour];

// The areas of a colour that still have to be painted
const leftOf = colour => toPaint().filter(area => drawing.areas[area].colour === colour && !isPainted(area));
const areasLeft = () => toPaint().filter(area => !isPainted(area));

// The first colour after this one that is not finished yet, or null
function nextColour(after = -1) {
  const count = drawing.palette.length;
  for (let step = 1; step <= count; step++) {
    const colour = (after + step + count) % count;
    if (leftOf(colour).length) return colour;
  }
  return null;
}

// Paints an area. own: a colour of your own choice, only when you paint freely.
function paintArea(area, own) {
  game.order = game.order.filter(other => other !== area);
  if (!drawing.areas[area].given || own !== undefined) game.order.push(area);
  delete game.own[area];
  if (own !== undefined) game.own[area] = own;
  game.finished = areasLeft().length === 0;
  game.at = Date.now();
  saveGame();
}

function startAgain() {
  Object.assign(game, { order: [], own: {}, finished: false });
  delete game.counted;                                      // painting it once more is a new painting
  saveGame();
}

/* ---------- Your own photos ---------- */

const readPhotos = () => { const list = load(PHOTOS_KEY); return Array.isArray(list) ? list : []; };

// Keeps a photo. Returns its name, or null when there is no room.
function addPhoto(data) {
  const name = 'p' + Date.now().toString(36);
  save(photoKey(name), data);
  if (load(photoKey(name))?.map !== data.map) return null;  // the browser refused: its storage is full
  save(PHOTOS_KEY, [name, ...readPhotos()]);
  return name;
}

function removePhoto(name) {
  save(PHOTOS_KEY, readPhotos().filter(other => other !== name));
  try { localStorage.removeItem(photoKey(name)); } catch { /* no storage */ }
  for (const level of Object.keys(LEVELS)) removePicture({ mode: 'photos', picture: name, level });
}

/* ---------- Statistics ---------- */

function makeStatistics() {
  const pictures = readStatistics();
  return {
    facts: pictures.length ? [[t('statPictures'), pictures.length], [t('statAreas'), sumOf(pictures, 'areas')]] : [],
    tables: modeTables({ columnsOf: () => ['played'], bestOf: () => undefined })
      .filter(({ rows }) => rows.length).map(table => ({ ...table, headings: [t('statPainted')] }))
  };
}
const clearStatistics = () => save(STATISTICS_KEY, []);
