/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  gallery-screen.js: the walls with pictures to choose from: the drawings, the paintings, your photos and your album.
  Making a preview takes a moment, so they appear one by one, those on the screen first.
*/

const PREVIEW_WIDTH = 270;        // cells and pixels: enough for a card on a tablet
const previews = new Map();       // drawings that were made already, by picture and size
let kindShown = null;             // only this kind of drawing, or null for all
let rowsShown = 1;                // how many times ten drawings
let waiting = [];                 // cards that still need their picture

const nameOf = ({ mode, picture }) => {
  if (mode === 'paintings') return t(PAINTINGS.find(({ id }) => id === picture).title);
  if (mode === 'photos') return t('photo');
  const [kind, number] = splitName(picture);
  return mode === 'daily' ? t(kind) : `${t(kind)} ${number}`;
};
const makerOf = ({ mode, picture }) => {
  if (mode !== 'paintings') return '';
  const { artist, year } = PAINTINGS.find(({ id }) => id === picture);
  return `${artist}, ${year}`;
};
const pathOf = ({ mode, picture, level }) => [mode, picture, level].join('/');
const partDone = ({ order, areas, finished }) => (finished ? 100 : Math.max(1, Math.min(99, Math.round(order.length / areas * 100))));

function picturesOf(place) {
  const { level } = settings;
  if (place === 'album') return savedPictures();
  if (place === 'paintings') return PAINTINGS.map(({ id }) => ({ mode: place, picture: id, level }));
  if (place === 'photos') return readPhotos().map(picture => ({ mode: place, picture, level }));
  const kinds = kindShown ? [kindShown] : SCENE_NAMES, each = kindShown ? 10 : 1;
  return Array.from({ length: rowsShown * each }, (_, row) => kinds.map(kind => ({ mode: 'drawn', picture: `${kind}-${row + 1}`, level }))).flat();
}

function drawGallery(place) {
  document.getElementById('gallery-title').textContent = t(place);
  document.getElementById('size-choice').hidden = place === 'album';
  for (const button of document.querySelectorAll('[data-size]')) {
    button.textContent = t(button.dataset.size);
    button.setAttribute('aria-pressed', button.dataset.size === settings.level);
  }
  const kinds = document.getElementById('kind-choice');
  kinds.hidden = place !== 'drawn';
  kinds.innerHTML = [null, ...SCENE_NAMES].map(kind =>
    `<button data-kind="${kind ?? ''}" aria-pressed="${kind === kindShown}">${t(kind ?? 'allKinds')}</button>`).join('');
  document.getElementById('photo-part').hidden = place !== 'photos';
  document.getElementById('more-button').hidden = place !== 'drawn';

  const list = picturesOf(place);
  document.getElementById('gallery-empty').hidden = place !== 'album' || list.length > 0;
  document.getElementById('cards').innerHTML = list.map(which => {
    const saved = place === 'album' ? which : readPicture(which), maker = makerOf(which);
    const state = !saved ? '' : saved.finished ? t('isFinished') : t('isStarted', { n: partDone(saved) });
    return `<li><a class="picture-card" href="#${pathOf(which)}">
        <span class="frame"><canvas width="1" height="1" data-preview="${pathOf(which)}"></canvas>${!saved ? '' : saved.finished
    ? '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : `<span class="mark part">${partDone(saved)}%</span>`}</span>
        <b>${nameOf(which)}</b>${maker ? `<small>${maker}</small>` : ''}${state ? `<span class="only-heard">, ${state}</span>` : ''}
      </a>${place === 'photos' ? `<button class="remove-photo" data-remove="${which.picture}">${t('removePhoto')}</button>` : ''}</li>`;
  }).join('');
  waiting = [...document.querySelectorAll('[data-preview]')];
  drawNextPreview();
}

// Draws one preview and plans the next, so that you can scroll and tap in between
let previewTimer;
function drawNextPreview() {
  clearTimeout(previewTimer);
  if (!waiting.length) return;
  previewTimer = setTimeout(async () => {
    const seen = waiting.findIndex(card => { const { top, bottom } = card.getBoundingClientRect(); return bottom > -50 && top < innerHeight + 50; });
    const [card] = waiting.splice(Math.max(0, seen), 1);
    try { await drawPreview(card); } catch (error) { console.warn('No preview of', card.dataset.preview, error); }
    drawNextPreview();
  }, 0);
}

async function drawPreview(card) {
  const [mode, picture, level] = card.dataset.preview.split('/'), which = { mode, picture, level };
  const saved = readPicture(which);
  // Something that you painted is shown as you painted it. That takes a bit longer.
  if (saved) {
    const made = await makeDrawing(which);
    if (made.areas.length === saved.areas) {
      const colours = [...made.palette, ...FREE_COLOURS], painted = new Set(saved.order);
      card.width = PREVIEW_WIDTH;
      card.height = Math.round(PREVIEW_WIDTH * made.height / made.width);
      drawPainted(card, made, makeShapes(made), area => (made.areas[area].given || painted.has(area) ? colours[saved.own[area] ?? made.areas[area].colour] : null));
      return card.classList.add('ready');
    }
  }
  if (mode === 'paintings' || mode === 'photos') {
    const image = new Image();
    image.src = mode === 'paintings' ? PAINTING_PREVIEWS[picture] : load(photoKey(picture)).photo;
    await image.decode();
    const scale = Math.min(1, PREVIEW_WIDTH / image.naturalWidth);
    card.width = image.naturalWidth * scale;
    card.height = image.naturalHeight * scale;
    card.getContext('2d').drawImage(image, 0, 0, card.width, card.height);
  } else {
    const key = picture + level;
    if (!previews.has(key)) previews.set(key, previewOfScene(...splitName(picture), level));
    const ready = previews.get(key);
    card.width = ready.width;
    card.height = ready.height;
    card.getContext('2d').drawImage(ready, 0, 0);
  }
  card.classList.add('ready');
}

// Straight from the map to pixels, without outlines or numbers: ten times as fast as the real picture
function previewOfScene(kind, number, level) {
  const map = drawScene(kind, number, level, PREVIEW_WIDTH), made = document.createElement('canvas');
  made.width = map.width;
  made.height = map.height;
  const onto = made.getContext('2d'), pixels = onto.createImageData(map.width, map.height);
  map.cells.forEach((area, cell) => { const [red, green, blue] = map.colours[area]; pixels.data.set([red, green, blue, 255], cell * 4); });
  onto.putImageData(pixels, 0, 0);
  const lines = new Map();
  for (const { width, points } of map.inks) {
    const key = Math.max(.7, width).toFixed(1), path = lines.get(key) ?? new Path2D();
    points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    lines.set(key, path);
  }
  drawInks(onto, { inks: lines });
  return made;
}

/* ---------- Your own photo ---------- */

// Reads a photo from the device and makes it small. Returns the name under which it is kept.
async function readPhotoFile(file) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('photoFailed'); });
  const draw = size => {
    const scale = size / Math.max(image.width, image.height), made = document.createElement('canvas');
    made.width = Math.max(1, Math.round(image.width * scale));
    made.height = Math.max(1, Math.round(image.height * scale));
    const onto = made.getContext('2d');
    onto.fillStyle = '#ffffff';                             // a picture can have see-through parts
    onto.fillRect(0, 0, made.width, made.height);
    onto.imageSmoothingQuality = 'high';
    onto.drawImage(image, 0, 0, made.width, made.height);
    return made;
  };
  const small = draw(PHOTO_SIZE), { data } = small.getContext('2d').getImageData(0, 0, small.width, small.height);
  const map = mapToText(photoToMap(data, small.width, small.height, LEVELS.small.parts));
  const name = addPhoto({ map, photo: draw(720).toDataURL('image/jpeg', .7) });
  if (!name) throw new Error('noStorage');
  return name;
}
