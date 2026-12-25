/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  backup.js: saves everything the games remember in one file, and puts it back.
  The file is ordinary text (JSON):
  { "app": "1560 Games", "version": 1, "date": "2026-12-23", "saved": { "playfield.look": "...", ... } }
*/
{
  const find = id => document.getElementById(id);
  const dialog = find('backup-dialog');
  let opened = null;      // the copy from the file you picked, while we ask if you are sure

  // Shows a text in the pop-up, with the two normal buttons or with "Replace"
  function showBackup(text, sure = false) {
    find('backup-text').textContent = text;
    find('save-backup').hidden = find('open-backup').hidden = sure;
    find('replace-button').hidden = !sure;
    if (!sure) opened = null;
  }

  // The date in the player's own calendar, for example 2026-12-23
  function dateForFile() {
    const now = new Date(), two = n => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  }

  /* ---------- Saving ---------- */

  function saveBackup() {
    const copy = { app: APP_NAME, version: 1, date: dateForFile(), saved: { ...localStorage } };
    const name = `1560-games-${copy.date}.json`, text = JSON.stringify(copy);
    // In the app, Android asks where to put the file and then calls backupDone()
    if (window.phone?.saveFile) return window.phone.saveFile(name, text);
    // In a browser it is an ordinary download
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    showBackup(t('backupSaved'));
  }

  // MainActivity.java calls this when the file is written, or when that failed
  window.backupDone = worked => showBackup(t(worked ? 'backupSaved' : 'backupFailed'));

  /* ---------- Putting back ---------- */

  // Reads the file and checks that it is really one of ours, before anything is replaced
  async function readBackup(file) {
    try {
      const copy = JSON.parse(await file.text()), values = Object.values(copy.saved);
      if (copy.version !== 1 || !values.length || !values.every(value => typeof value === 'string')) throw 0;
      const date = new Date(copy.date + 'T12:00');
      showBackup(t('replaceSure', { date: date.toLocaleDateString(document.documentElement.lang) }), true);
      opened = copy;
    } catch {
      showBackup(t('notABackup'));
    }
  }

  function replaceEverything() {
    const before = { ...localStorage };
    const testMode = before['playfield.testMode'];     // belongs to this device, not to the copy
    const fill = saved => {
      localStorage.clear();
      for (const [name, value] of Object.entries(saved)) localStorage.setItem(name, value);
      if (testMode) localStorage.setItem('playfield.testMode', testMode);
    };
    try {
      fill(opened.saved);
      location.reload();
    } catch {              // no room: put back what was there
      fill(before);
      showBackup(t('backupFailed'));
    }
  }

  find('backup-button').addEventListener('click', () => { showBackup(t('backupAbout')); dialog.showModal(); });
  find('backup-close').addEventListener('click', () => dialog.close());
  find('save-backup').addEventListener('click', saveBackup);
  find('open-backup').addEventListener('click', () => find('backup-file').click());
  find('replace-button').addEventListener('click', replaceEverything);
  find('backup-file').addEventListener('change', event => {
    const file = event.target.files[0];
    event.target.value = '';            // so you can pick the same file again
    if (file) readBackup(file);
  });
}
