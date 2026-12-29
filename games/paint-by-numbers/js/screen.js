/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  screen.js: goes from screen to screen, and handles the buttons, the colours and the end of a picture.
  A tap calls a function in game.js, and then the drawing functions bring the screen up to date.
*/

const find = id => document.getElementById(id);

let view = '';                    // what stands after the # in the address, see openView()
let chosen = null;                // the chosen colour: its place in allColours()
let openNumber = 0;               // goes up with every picture that opens, so that a late one can be ignored

/* ---------- Going from screen to screen ----------
   The part of the address after # decides what you see:
     nothing                  the start screen
     drawn, paintings, photos, album     a wall with pictures
     daily                    the picture of the day
     drawn/town-12/large      a picture to paint
   Every link and button changes the address, and the browser then calls openView(). So the phone's Back button works too. */

let stepsBack = 0;                // how many of our own screens lie behind this one
let isOwnStep = false;

function goTo(path) {
  if (path === view) return openView();
  isOwnStep = true;
  location.hash = path;
}

// One screen up. When that screen lies right behind us we really go back, otherwise Back would go in circles.
function goUp() {
  if (stepsBack > 0) return history.back();
  const up = view.includes('/') && !view.startsWith('daily') ? view.split('/')[0] : '';
  history.replaceState(null, '', up ? '#' + up : location.pathname + location.search);
  openView();
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

window.addEventListener('hashchange', () => {
  if (readAddress() === view) return;
  stepsBack = isOwnStep ? stepsBack + 1 : Math.max(0, stepsBack - 1);
  isOwnStep = false;
  openView();
});
document.addEventListener('click', event => { if (event.target.closest('a[href^="#"]')) isOwnStep = true; });

const readAddress = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };

async function openView() {
  view = readAddress();
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  saveGame();
  game = drawing = shapes = replay = photoFade = pointedAt = null;
  filling = [];
  waiting = [];
  openNumber++;
  let [mode, picture, level] = view.split('/');
  if (view === 'daily') [picture, level] = [dailyPicture(), dailySize()];
  const isPainting = isPicture(mode, picture ?? '', level ?? ''), isGallery = !isPainting && ['drawn', 'paintings', 'photos', 'album'].includes(mode);
  find('home').hidden = isPainting || isGallery;
  find('gallery').hidden = !isGallery;
  find('game').hidden = !isPainting;
  scrollTo(0, 0);
  if (isPainting) return startPainting({ mode, picture, level });
  if (isGallery) return drawGallery(mode);
  view = '';
  drawHome();
}

function draw() {
  if (!find('home').hidden) drawHome();
  else if (!find('gallery').hidden) drawGallery(view.split('/')[0]);
  else if (game) drawGame();
}

/* ---------- The start screen ---------- */

function drawHome() {
  const daily = { mode: 'daily', picture: dailyPicture(), level: dailySize() }, today = readPicture(daily), kind = t(splitName(daily.picture)[0]);
  find('mode-list').innerHTML = Object.entries(MODES).map(([mode, { about }]) => {
    const text = mode !== 'daily' ? t(about) : today?.finished ? t('dailyDone') : today ? `${kind}, ${t('isStarted', { n: partDone(today) })}` : `${weekdayName()}: ${kind}`;
    return `<li class="mode"><div><h2>${t(mode)}</h2><p>${text}</p></div>
      <button class="play" data-play="${mode}" aria-label="${t(mode)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button></li>`;
  }).join('');
  find('album-button').hidden = !savedPictures().length;
  drawWays();
}

function drawWays() {
  for (const place of document.querySelectorAll('.ways')) {
    place.innerHTML = WAYS.map(way => `<button data-way="${way}" aria-pressed="${way === settings.way}">${t(way)}</button>`).join('');
    place.nextElementSibling.textContent = t({ numbers: 'aboutNumbers', tap: 'aboutTap', free: 'aboutFree' }[settings.way]);
  }
}

/* ---------- Painting ---------- */

async function startPainting(which) {
  const mine = openNumber;
  find('cover').textContent = t('preparing');
  find('cover').hidden = false;
  find('canvas').hidden = find('palette').hidden = find('end').hidden = true;
  find('picture-title').textContent = nameOf(which);
  say('');
  await new Promise(done => setTimeout(done, 30));          // time for the browser to show that text
  let made;
  try { made = await makeDrawing(which); } catch (error) {
    console.warn(error);
    if (mine === openNumber) find('cover').textContent = t('loadFailed');
    return;
  }
  if (mine !== openNumber) return;                          // the player went on to something else
  openPicture(which, made);
  shapes = makeShapes(made);
  chosen = nextColour() ?? 0;
  find('cover').hidden = true;
  find('canvas').hidden = false;
  look.scale = 0;
  drawGame();
  if (game.finished) showEnd(false);
}

const canPaint = () => Boolean(game) && !game.finished && !filling.some(({ area }) => !isPainted(area));

function drawGame() {
  const { finished } = game, all = toPaint().length, part = all ? Math.floor((all - areasLeft().length) / all * 100) : 100;
  find('picture-title').textContent = nameOf(game);
  find('progress').style.setProperty('--part', part + '%');
  find('canvas').setAttribute('aria-label', t('canvas', { n: part }));
  find('hint-button').hidden = finished;
  find('palette').hidden = finished || settings.way === 'tap';
  find('end').hidden = !finished;
  drawPalette();
  fitCanvas(true);
}

// The colours. A finished one goes away, so there are fewer and fewer left to choose from.
function drawPalette() {
  const place = find('palette');
  if (place.hidden) return;
  const isFree = settings.way === 'free', colours = isFree ? allColours() : drawing.palette;
  if (!isFree && (chosen === null || chosen >= colours.length || !leftOf(chosen).length)) chosen = nextColour(chosen ?? -1);
  place.innerHTML = colours.map((colour, i) => {
    const left = isFree ? 1 : leftOf(i).length;
    if (!left) return '';
    const all = drawing.areas.filter(area => area.colour === i && !area.given).length, [light] = toLab(fromHex(colour));
    return `<button data-colour="${i}" aria-pressed="${i === chosen}" aria-label="${t(isFree ? 'colourNumber' : 'colourLeft', { colour: i + 1, n: left })}"
      style="--colour: ${colour}; --on-colour: ${light > 62 ? '#231744' : '#ffffff'}; --part: ${isFree ? 0 : Math.round((1 - left / all) * 100)}%">${isFree ? '' : `<b>${i + 1}</b>`}</button>`;
  }).join('');
}

function choose(colour) {
  if (chosen === colour) return;
  chosen = colour;
  for (const button of find('palette').children) button.setAttribute('aria-pressed', Number(button.dataset.colour) === colour);
  showColour(colour);
  say('');
  redrawCanvas();
}

// Brings a colour into view in the row at the bottom
const showColour = colour => find('palette').querySelector(`[data-colour="${colour}"]`)
  ?.scrollIntoView({ behavior: wantsCalm.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });

let messageTimer;
function say(text) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (text) messageTimer = setTimeout(() => { find('message').textContent = ''; }, 4000);
}

function tapPicture(x, y) {
  const isGood = settings.way === 'numbers' ? area => !isPainted(area) && drawing.areas[area].colour === chosen
    : settings.way === 'tap' ? area => !isPainted(area) : () => true;
  const area = areaAt(x, y, isGood);
  if (area === null) return;
  if (!isGood(area)) {
    // Another number: nothing happens to the picture. We only say which colour belongs there.
    if (!isPainted(area)) {
      const { colour } = drawing.areas[area];
      say(t('otherNumber', { n: colour + 1 }));
      showColour(colour);
      find('palette').querySelector(`[data-colour="${colour}"]`)?.animate([{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], { duration: 350, iterations: 2 });
    }
    return;
  }
  paint(area, (x - look.x) / look.scale, (y - look.y) / look.scale);
}

function paint(area, x, y) {
  const isFree = settings.way === 'free', before = isPainted(area) ? colourOf(area) : null, { colour } = drawing.areas[area];
  paintArea(area, isFree ? chosen : undefined);
  startFilling(area, x, y, before);
  say('');
  const isLast = !isFree && !leftOf(colour).length && !game.finished, mine = game;
  if (isLast && settings.way === 'numbers') chosen = nextColour(colour);
  if (!game.finished) {
    drawGame();
    if (isLast) showColour(chosen);
    return;
  }
  find('palette').hidden = find('hint-button').hidden = true;
  setTimeout(() => { if (game === mine) { drawGame(); showEnd(true); } }, wantsCalm.matches ? 0 : FILL_TIME + 150);
}

// The lamp shows an area of the chosen colour, the biggest first
function showHint() {
  if (!canPaint()) return;
  const own = settings.way === 'numbers' ? leftOf(chosen) : areasLeft();
  pointAt(own.reduce((a, b) => (drawing.areas[b].radius > drawing.areas[a].radius ? b : a)));
}

connectCanvas({
  canPaint,
  onTap: tapPicture,
  onHold(x, y) {                                            // holding an area chooses its colour
    if (settings.way === 'tap') return tapPicture(x, y);
    const area = areaAt(x, y, () => true);
    if (area === null) return;
    const colour = settings.way === 'free' ? game.own[area] ?? drawing.areas[area].colour : drawing.areas[area].colour;
    if (settings.way === 'free' || leftOf(colour).length) choose(colour);
  }
});

/* ---------- The end ---------- */

const loadImage = async source => { const image = new Image(); image.src = source; await image.decode(); return image; };

// Shows the whole picture, plays how it was painted, and then shows the buttons.
function showEnd(withFilm) {
  const original = originalOf(game), mine = game;
  find('real-button').hidden = !original;
  find('real-button').textContent = t(game.mode === 'photos' ? 'realPhoto' : 'realPainting');
  find('end-text').textContent = game.mode === 'paintings' ? `${nameOf(game)}, ${makerOf(game)}` : '';
  requestAnimationFrame(() => { if (game === mine) { fitCanvas(); if (withFilm) playFilm(); } });
}

function playFilm() {
  photoFade = null;
  find('real-button').textContent = t(game.mode === 'photos' ? 'realPhoto' : 'realPainting');
  showWhole();
  if (wantsCalm.matches) return redrawCanvas();
  const time = Math.min(5000, 1200 + game.order.length * 45);
  replay = { start: performance.now() + 500, step: time / game.order.length, end: () => redrawCanvas() };
  redrawCanvas();
}

async function toggleOriginal() {
  const mine = game, shows = !photoFade?.shown;
  const image = photoFade?.image ?? await loadImage(originalOf(game));
  if (game !== mine) return;
  replay = null;
  photoFade = { image, shown: shows, start: performance.now() };
  find('real-button').textContent = t(shows ? 'myPainting' : game.mode === 'photos' ? 'realPhoto' : 'realPainting');
  redrawCanvas();
}

// Gives the painting to the player as a picture: on a phone with its own list of apps, on a computer as a download.
async function sharePicture() {
  const made = document.createElement('canvas');
  made.width = 1440;
  made.height = Math.round(1440 * drawing.height / drawing.width);
  drawPainted(made, drawing, shapes, colourOf);
  const name = `${nameOf(game)}.png`.replace(/[\\/:*?"<>|]/g, '');
  const blob = await new Promise(done => made.toBlob(done, 'image/png')), file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }); } catch (error) { if (error.name === 'AbortError') return; }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

/* ---------- Buttons ---------- */

find('home').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') openStatistics(draw);           // in statistics-page.js
  else if (button.id === 'album-button') goTo('album');
  else if (button.dataset.play) goTo(button.dataset.play);
});
// The three ways stand on the start screen and in the options
document.addEventListener('click', event => {
  const { way } = event.target.closest('[data-way]')?.dataset ?? {};
  if (!way) return;
  changeSetting('way', way);
  drawWays();
  document.querySelector(`dialog[open] [data-way="${way}"], main:not([hidden]) [data-way="${way}"]`)?.focus();
  if (!game) return;
  chosen = way === 'free' ? chosen ?? 0 : nextColour((chosen ?? 0) - 1);
  drawGame();
});

find('size-choice').addEventListener('click', event => {
  const { size } = event.target.dataset;
  if (!size) return;
  changeSetting('level', size);
  drawGallery(view);
});
find('kind-choice').addEventListener('click', event => {
  const { kind } = event.target.dataset;
  if (kind === undefined) return;
  kindShown = kind || null;
  rowsShown = 1;
  const { scrollLeft } = find('kind-choice');
  drawGallery(view);
  find('kind-choice').scrollLeft = scrollLeft;
});
find('more-button').addEventListener('click', () => {
  const { scrollY: before } = window;
  rowsShown++;
  drawGallery(view);
  scrollTo(0, before);
});

find('photo-file').addEventListener('change', async event => {
  const [file] = event.target.files, tell = text => { find('photo-message').textContent = text; };
  event.target.value = '';                                  // so that the same photo can be chosen once more
  if (!file) return;
  if (readPhotos().length >= MOST_PHOTOS) return tell(t('photosFull', { n: MOST_PHOTOS }));
  tell(t('preparing'));
  await new Promise(done => setTimeout(done, 50));
  try {
    const picture = await readPhotoFile(file);
    tell('');
    goTo(pathOf({ mode: 'photos', picture, level: settings.level }));
  } catch (error) { tell(t(['photoFailed', 'noStorage'].includes(error.message) ? error.message : 'photoFailed')); }
});
find('cards').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  if (button.textContent !== t('removeSure')) { button.textContent = t('removeSure'); return; }     // it cannot be undone, so it asks for a second tap
  removePhoto(button.dataset.remove);
  drawGallery(view);
});

find('palette').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) choose(Number(button.dataset.colour));
});
for (const id of ['gallery-back', 'home-button']) find(id).addEventListener('click', goUp);
find('hint-button').addEventListener('click', showHint);
find('fit-button').addEventListener('click', showWhole);
find('real-button').addEventListener('click', toggleOriginal);
find('film-button').addEventListener('click', playFilm);
find('share-picture').addEventListener('click', sharePicture);
find('again-button').addEventListener('click', () => (stepsBack > 0 && game.mode !== 'daily' ? goUp() : goTo(game.mode === 'daily' ? 'drawn' : game.mode)));

find('menu-button').addEventListener('click', () => {
  drawWays();
  find('restart-button').textContent = t('startOver');
  find('restart-button').disabled = !game?.order.length;
  find('menu-dialog').showModal();
});
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button');
  if (button.textContent !== t('startOverSure')) { button.textContent = t('startOverSure'); return; }
  find('menu-dialog').close();
  photoFade = replay = null;
  startAgain();
  chosen = nextColour() ?? 0;
  drawGame();
});
for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', () => button.closest('dialog').close());

/* ---------- Keyboard, for a computer ---------- */

canvas.addEventListener('keydown', event => {
  if (event.key === '+' || event.key === '-') zoomAt(look.scale * (event.key === '+' ? 1.25 : .8), canvas.clientWidth / 2, canvas.clientHeight / 2);
  if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat || !canPaint()) return;
  event.preventDefault();
  const [area] = settings.way === 'numbers' ? leftOf(chosen) : areasLeft();
  paint(area, drawing.areas[area].x, drawing.areas[area].y);
});

/* ---------- Start ---------- */

new ResizeObserver(() => fitCanvas(true)).observe(find('stage'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame();
  else if (!find('home').hidden) drawHome();                // there may be a new picture of the day
});
useLanguage(draw);      // see language.js; every text is ready after this
openView();
