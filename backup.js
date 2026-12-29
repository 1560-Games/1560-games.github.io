/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  backup.js: the part about saving on the page with settings. It does three things:
  1. asks the browser not to clear our data when the device is full;
  2. saves what the games remember in a file: a new one each time, or one fixed file that is renewed by itself;
  3. puts such a file back.
  It is loaded before menu.js, which calls drawCopySettings(), copyByItself() and startSaving().

  The file is ordinary text (JSON):
  { "app": "1560 Games", "version": 1, "date": "2026-12-23", "saved": { "playfield.look": "...", ... } }
  A file with only a part has version 2 and also "parts": ["games"]. Older versions of this page then refuse it,
  and that is good: they would clear the other part.
*/

// These belong to this device, so they never go into a copy or come out of one
const COPY_KEY = 'playfield.copy';
const DEVICE_ONLY = ['playfield.testMode', COPY_KEY];
// The two parts of a copy. Everything that is not in this list belongs to the games.
const SETTING_KEYS = ['playfield.language', 'playfield.look', 'playfield.keyboard', 'playfield.sort', 'playfield.hidden', 'playfield.favourites'];
const COPY_PARTS = { games: 'partGames', settings: 'partSettings' };
const partOf = key => (SETTING_KEYS.includes(key) ? 'settings' : 'games');
const OFTEN = { always: 'oftenAlways', day: 'oftenDay', week: 'oftenWeek', never: 'oftenNever' };

// What the player chose, and when the last copy was made: { parts, often, last, mark }.
// mark is a number that changes with the content, so we see whether there is anything new to save.
function copySettings() {
  const saved = load(COPY_KEY) ?? {};
  const parts = Object.keys(COPY_PARTS).filter(part => saved.parts?.includes(part));
  return { ...saved, parts: parts.length ? parts : Object.keys(COPY_PARTS), often: Object.hasOwn(OFTEN, saved.often) ? saved.often : 'day' };
}
const changeCopySettings = changes => save(COPY_KEY, { ...copySettings(), ...changes });

let copyFile = null;       // the fixed file, if the player chose one. It is a "handle": a permit for that one file.
let copyBusy = false;      // while we write. install.js then waits with a new version.
let copyProblem = '';      // the key of a text: why the automatic copy stands still
let isProtected = null;    // may the browser clear our data by itself? null: it does not say

const canUseFixedFile = 'showSaveFilePicker' in window && !window.phone;
const element = id => document.getElementById(id);
const say = (key = '') => { element('copy-message').textContent = key && t(key); };

/* ---------- The fixed file ----------
   localStorage only holds text. A handle fits in IndexedDB, the browser's larger store. */

function inCopyStore(action, ...values) {
  return new Promise((done, failed) => {
    const question = indexedDB.open('1560-copy', 1);
    question.onupgradeneeded = () => question.result.createObjectStore('file');
    question.onerror = () => failed(question.error);
    question.onsuccess = () => {
      const store = question.result, work = store.transaction('file', 'readwrite');
      const answer = work.objectStore('file')[action](...values);
      work.oncomplete = () => { store.close(); done(answer.result); };
      work.onabort = () => { store.close(); failed(work.error); };
    };
  });
}

async function pickFixedFile() {
  let file;
  try {
    file = await window.showSaveFilePicker({ suggestedName: '1560-games.json', types: [{ accept: { 'application/json': ['.json'] } }] });
  } catch (problem) {
    if (problem.name !== 'AbortError') say('backupFailed');      // AbortError: the player closed the window
    return drawCopySettings();
  }
  copyFile = file;
  try { await inCopyStore('put', file, 'file'); } catch { /* then it lasts until you leave */ }
  await saveBackup();
}

async function forgetFixedFile() {
  copyFile = null;
  copyProblem = '';
  try { await inCopyStore('delete', 'file'); } catch { /* there was nothing to forget */ }
  drawCopySettings();
}

/* ---------- Saving ---------- */

// The date in the player's own calendar, for example 2026-12-23
function dateForFile(now = new Date()) {
  const two = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

// The text of the file, and the mark of what is in it
function makeCopy() {
  const { parts } = copySettings(), isWhole = parts.length === Object.keys(COPY_PARTS).length;
  const saved = Object.fromEntries(Object.entries({ ...localStorage })
    .filter(([key]) => !DEVICE_ONLY.includes(key) && parts.includes(partOf(key))).sort());
  const copy = { app: APP_NAME, version: isWhole ? 1 : 2, date: dateForFile(), ...(isWhole ? {} : { parts }), saved };
  return { text: JSON.stringify(copy), mark: scramble(JSON.stringify(saved)), isEmpty: !Object.keys(saved).length };
}

// Writes the fixed file and reads it again, so we only say "saved" when it is really there
async function writeFixedFile({ text, mark }) {
  copyBusy = true;
  try {
    const stream = await copyFile.createWritable();
    await stream.write(text);
    await stream.close();
    if (await (await copyFile.getFile()).text() !== text) throw new Error('The file is not complete');
    copyProblem = '';
    changeCopySettings({ last: Date.now(), mark });
    return true;
  } catch (problem) {
    console.warn('No copy:', problem);
    copyProblem = 'copyLost';
    return false;
  } finally {
    copyBusy = false;
  }
}

// The button "Save now"
async function saveBackup() {
  const copy = makeCopy();
  if (copyFile) {
    if (copyBusy) return;
    const isAllowed = await copyFile.requestPermission({ mode: 'readwrite' }).catch(() => 'denied') === 'granted';
    if (!isAllowed) copyProblem = 'copyWaits';
    const worked = isAllowed && await writeFixedFile(copy);
    drawCopySettings();
    return say(worked ? 'backupSaved' : 'backupFailed');
  }
  const name = `1560-games-${dateForFile()}.json`;
  // In the app, Android asks where to put the file and then calls backupDone()
  if (window.phone?.saveFile) return window.phone.saveFile(name, copy.text);
  // In a browser it is an ordinary download
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([copy.text], { type: 'application/json' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  window.backupDone(true);
}

// MainActivity.java calls this when the file is written, or when that failed
window.backupDone = worked => {
  if (worked) changeCopySettings({ last: Date.now() });
  drawCopySettings();
  say(worked ? 'backupSaved' : 'backupFailed');
};

// Renews the fixed file when it is time and something has changed. This happens each time the start screen opens or
// comes back into view, so also after every game. The browser may want your permission again. Only a tap can
// ask for that, so then we wait for the button "Save now".
async function copyByItself() {
  const { often, last = 0, mark } = copySettings();
  if (!copyFile || copyBusy || often === 'never') return;
  if (often === 'day' && dateForFile(new Date(last)) === dateForFile()) return;
  if (often === 'week' && Date.now() - last < 7 * 24 * 3600 * 1000) return;
  const copy = makeCopy();
  if (copy.isEmpty || copy.mark === mark) return;
  copyBusy = true;
  const permission = await copyFile.queryPermission({ mode: 'readwrite' }).catch(() => 'denied');
  copyBusy = false;
  if (permission === 'granted') await writeFixedFile(copy);
  else copyProblem = 'copyWaits';
  drawCopySettings();
}

/* ---------- Putting back ---------- */

let opened = null;         // the copy from the file you picked, while we ask if you are sure

// Reads the file and checks that it is really one of ours, before anything is replaced
async function readBackup(file) {
  try {
    const copy = JSON.parse(await file.text()), values = Object.values(copy.saved);
    copy.parts = copy.version === 1 ? Object.keys(COPY_PARTS) : copy.parts.filter(part => Object.hasOwn(COPY_PARTS, part));
    if (![1, 2].includes(copy.version) || !copy.parts.length || !values.length || !values.every(value => typeof value === 'string')) throw 0;
    const date = new Date(copy.date + 'T12:00').toLocaleDateString(language);
    const question = copy.parts.length > 1 ? 'replaceSure' : copy.parts[0] === 'games' ? 'replaceGames' : 'replaceSettings';
    opened = copy;
    say();
    element('replace-text').textContent = t(question, { date });
    element('replace-dialog').showModal();
  } catch {
    say('notABackup');
  }
}

function replaceEverything() {
  const before = { ...localStorage };
  const isInCopy = key => !DEVICE_ONLY.includes(key) && opened.parts.includes(partOf(key));
  try {
    for (const key of Object.keys(before)) if (isInCopy(key)) localStorage.removeItem(key);
    for (const [key, value] of Object.entries(opened.saved)) if (isInCopy(key)) localStorage.setItem(key, value);
    try { sessionStorage.setItem(RESTORED_KEY, 'yes'); } catch { /* then without the message */ }
    location.reload();
  } catch {                // no room: put back what was there
    localStorage.clear();
    for (const [key, value] of Object.entries(before)) localStorage.setItem(key, value);
    element('replace-dialog').close();
    say('backupFailed');
  }
}
const RESTORED_KEY = 'playfield.restored';       // for the message after the page has loaded again

/* ---------- The page ---------- */

function drawCopySettings() {
  const { parts, often, last } = copySettings(), focus = document.activeElement;
  const size = Object.entries({ ...localStorage }).reduce((sum, [key, value]) => sum + key.length + value.length, 0);
  element('saved-now').textContent = t('savedNow', { size: Math.ceil(size / 1000).toLocaleString(language) });
  element('protection').textContent = isProtected === null ? '' : t(isProtected ? 'isProtected' : 'notProtected');
  element('ask-protection').hidden = isProtected !== false;

  element('copy-parts').innerHTML = Object.entries(COPY_PARTS).map(([part, text]) => `
    <label class="part"><span>${t(text)}</span><input type="checkbox" name="part" value="${part}" ${parts.includes(part) ? 'checked' : ''}></label>`).join('');
  element('copy-place').innerHTML = choiceButtons('place', [['new', t('placeNew')], ['fixed', t('placeFixed')]], copyFile ? 'fixed' : 'new');
  element('copy-place').querySelector('[value="fixed"]').disabled = !canUseFixedFile;
  element('place-about').textContent = copyFile ? t('fixedFile', { name: copyFile.name }) : t(canUseFixedFile ? 'placeAbout' : 'noFixedFile');
  element('other-file').hidden = element('how-often').hidden = !copyFile;
  element('copy-often').innerHTML = choiceButtons('often', Object.entries(OFTEN).map(([value, text]) => [value, t(text)]), often);

  const lastCopy = last ? t('lastCopy', { date: new Date(last).toLocaleString(language, { dateStyle: 'long', timeStyle: 'short' }) }) : '';
  element('last-copy').textContent = copyProblem ? t(copyProblem) : lastCopy;
  element('copy-note').textContent = copyProblem ? t(copyProblem) : lastCopy;
  // The buttons are new, so whoever uses a keyboard gets their place back
  if (['part', 'place', 'often'].includes(focus?.name)) document.querySelector(`#saving [name="${focus.name}"][value="${focus.value}"]`).focus({ preventScroll: true });
}

element('saving').addEventListener('change', event => {
  const { name, value, checked } = event.target;
  say();
  if (name === 'part') {
    const others = copySettings().parts.filter(part => part !== value);
    // A copy of nothing makes no sense, so taking away the last tick puts the other one on
    changeCopySettings({ parts: checked ? [...others, value] : others.length ? others : Object.keys(COPY_PARTS).filter(part => part !== value) });
  }
  if (name === 'often') changeCopySettings({ often: value });
  if (name === 'place') return value === 'fixed' ? pickFixedFile() : forgetFixedFile();
  if (name === 'part' || name === 'often') drawCopySettings();
});
element('other-file').addEventListener('click', pickFixedFile);
element('save-backup').addEventListener('click', saveBackup);
element('open-backup').addEventListener('click', () => element('backup-file').click());
element('replace-button').addEventListener('click', replaceEverything);
element('replace-cancel').addEventListener('click', () => element('replace-dialog').close());
element('backup-file').addEventListener('change', event => {
  const file = event.target.files[0];
  event.target.value = '';            // so you can pick the same file again
  if (file) readBackup(file);
});
element('ask-protection').addEventListener('click', async () => {
  isProtected = await navigator.storage.persist().catch(() => false);
  drawCopySettings();
  say(isProtected ? '' : 'protectionRefused');
});

// Once, when the page has been drawn
async function startSaving() {
  try {
    if (sessionStorage.getItem(RESTORED_KEY)) say('backupRestored');
    sessionStorage.removeItem(RESTORED_KEY);
  } catch { /* no storage */ }
  try {
    isProtected = await navigator.storage.persisted();
    // Chrome and its family decide by themselves, without a question on the screen. userAgentData only exists there.
    // Firefox does ask, so there we wait for the button.
    if (!isProtected && navigator.userAgentData) isProtected = await navigator.storage.persist();
  } catch { /* the browser does not say */ }
  if (canUseFixedFile) try { copyFile = await inCopyStore('get', 'file') ?? null; } catch { /* no fixed file */ }
  drawCopySettings();
  copyByItself();
}
