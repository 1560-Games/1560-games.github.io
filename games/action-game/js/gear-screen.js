/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  gear-screen.js: the pop-up with your moves and weapons. You open it with a tap on the four places, and it
  opens by itself when you find something new. gear.js knows the rules, this file only shows them.
*/

let placing = null;                // the one you want to use, while you choose which one it replaces

// found: something new that was just in a chest, or that the boss left
function openGear(found = null) {
  letGo();
  placing = found;
  find('gear-title').textContent = found ? t('found', { name: t(found) }) : t('gear');
  drawGear();
  find('gear-dialog').showModal();
  find('gear-dialog').scrollTop = 0;
}

function drawGear() {
  const { gear } = game, others = Object.keys(gear.levels).filter(id => !gear.places.includes(id));
  const button = (action, id, text, label) => `<button data-${action}="${id}" aria-label="${t(label, { name: t(id) })}">${t(text)}</button>`;
  const row = id => {
    const isUsed = gear.places.includes(id), about = 'about' + id[0].toUpperCase() + id.slice(1);
    const buttons = placing ? (isUsed ? button('replace', id, 'replace', 'replaceName') : '')
      : (isUsed ? '' : button('use', id, 'use', 'useName'));
    return `<li${id === placing ? ' class="chosen"' : ''}><svg aria-hidden="true"><use href="#${id}"/></svg>
      <div><b>${t(id)}</b> <small>${t('gearLevel', { level: gear.levels[id] })}</small><p>${t(about)}</p></div>${buttons}</li>`;
  };
  find('gear-text').textContent = placing ? t('foundText') : t('gearText');
  find('gear-list').innerHTML = (placing ? row(placing) : '') + gear.places.map(row).join('') +
    (others.length && !placing ? `<li class="heading">${t('gearOther')}</li>` + others.map(row).join('') : '');
  find('gear-close').textContent = t(placing ? 'notNow' : 'backToGame');
}

find('gear-button').addEventListener('click', () => openGear());
find('gear-list').addEventListener('click', event => {
  const { use, replace } = event.target.closest('button')?.dataset ?? {};
  if (use) placing = use;
  if (replace) { useInstead(game.gear, placing, replace); placing = null; useGear(); }
  if (use || replace) { find('gear-title').textContent = t('gear'); drawGear(); draw(); }
});
