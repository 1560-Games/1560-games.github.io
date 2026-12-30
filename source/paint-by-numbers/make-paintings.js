/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  make-paintings.js: turns the paintings in js/paintings.js into the files in js/paintings/. Needs Playwright.
  Use:  node tools/make-paintings.js <folder with pictures> [id...]
  The folder holds one jpg per painting, with the number of the museum as its name, such as 45434.jpg.
  The pictures come from the open collection of the Metropolitan Museum of Art:
  https://storage.googleapis.com/gcs-public-data--met/45434/0.jpg
  Check on the page of the museum that it says "Public Domain" before you add one: https://www.metmuseum.org/art/collection/search/45434
  A painting from somewhere else has a "file" instead of a number: the name of its jpg. "part" cuts a detail out of it.

  Making a painting again changes its areas, and players who are painting it start again. So only do that when needed.
*/
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');

const GAME = path.join(__dirname, '..'), [folder, ...only] = process.argv.slice(2);
const read = file => fs.readFileSync(path.join(GAME, 'js', file), 'utf8');
const EDGE = .025;               // so much is cut off on every side, because many pictures show a bit of the frame

// Runs in the browser. Gives the map, the painting itself, and a small preview.
async function convert(source, part) {
  const picture = new Image();
  picture.src = source;
  await picture.decode();
  const { naturalWidth, naturalHeight } = picture;
  const [left, top, right, bottom] = part ?? [EDGE_PART, EDGE_PART, 1 - EDGE_PART, 1 - EDGE_PART];
  const wide = (right - left) * naturalWidth, high = (bottom - top) * naturalHeight;
  const draw = size => {
    const scale = size / Math.max(wide, high), canvas = document.createElement('canvas');
    canvas.width = Math.round(wide * scale);
    canvas.height = Math.round(high * scale);
    const paper = canvas.getContext('2d');
    paper.imageSmoothingQuality = 'high';
    paper.drawImage(picture, left * naturalWidth, top * naturalHeight, wide, high, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
  const small = draw(PHOTO_SIZE), { data } = small.getContext('2d').getImageData(0, 0, small.width, small.height);
  return {
    map: mapToText(photoToMap(data, small.width, small.height, LEVELS.small.parts)),
    photo: draw(760).toDataURL('image/webp', .66),
    preview: draw(200).toDataURL('image/webp', .6)
  };
}

(async () => {
  const PAINTINGS = new Function(read('paintings.js') + '; return PAINTINGS;')();
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.addScriptTag({ content: [read('areas.js'), read('photo.js'), convert.toString().replaceAll('EDGE_PART', EDGE)].join('\n') });
  fs.mkdirSync(path.join(GAME, 'js/paintings'), { recursive: true });
  const previewFile = path.join(GAME, 'js/paintings/previews.js');
  const previews = fs.existsSync(previewFile) ? JSON.parse(fs.readFileSync(previewFile, 'utf8').match(/\{[^]*\}/)[0]) : {};
  for (const { id, museum, file = museum, part } of PAINTINGS) {
    if (only.length && !only.includes(id)) continue;
    const source = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(folder, file + '.jpg')).toString('base64');
    const { map, photo, preview } = await page.evaluate(`convert(${JSON.stringify(source)}, ${JSON.stringify(part)})`);
    fs.writeFileSync(path.join(GAME, 'js/paintings', id + '.js'), `// Made by tools/make-paintings.js\npaintingData['${id}'] = ${JSON.stringify({ map, photo })};\n`);
    previews[id] = preview;
    console.log(id, Math.round((map.length + photo.length) / 1024), 'KB');
  }
  fs.writeFileSync(previewFile, `// Made by tools/make-paintings.js\nconst PAINTING_PREVIEWS = ${JSON.stringify(previews, null, 1)};\n`);
  await browser.close();
})();
