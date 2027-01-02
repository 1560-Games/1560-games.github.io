/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  test-controls.js: a page at headquarters to set the campaign to what you want to try: skip weeks, change your cash, your
  sites, the rivals and the research. Only for as long as the game is a trial. To take it out: remove this file from
  index.html, together with the button hq-test.

  Nothing here makes up rules of its own. A skipped week is a real one that goes through endWeek(), only without the battle.
  Share prices still follow from the campaign and the week alone, so there is no button for those.
*/

const BEFORE_KEY = STORAGE_NAME + '.beforeTest';                  // your own campaign, as it was before the first change
const SKIPPED = { won: { won: true, profit: 150, lost: 0 }, lost: { won: false, profit: -50, lost: 3 } };

/* ---------- What the buttons do ---------- */

function skipWeek(result = 'won') {
  game.report = SKIPPED[result];
  settle(game.company, game.report);
  endWeek();
}

// Other sites, rivals or research: other contracts too. In the game itself that waits until the end of the week.
function setUpAnew(company) {
  company.scientists = Math.min(company.scientists, mostScientists(company));
  // A machine with a part that is not invented any more becomes the ready-made one again
  company.designs = company.designs.map((design, i) => (canUseFrame(company, design.frame) && Object.keys(PARTS_FOR).every(part => canUsePart(company, part, design[part])) ? design : readyMade()[i]));
  company.offers = makeOffers(company);
  planAnew();
}

function setResearch(company, field, level) {
  company.research[field] = { level: Math.min(TOP_LEVEL, Math.max(0, level)), work: 0 };
  if (!company.focus || hasResearch(company, company.focus, TOP_LEVEL)) company.focus = nextField(company);
}

function giveBack(company, id) {
  company.taken = company.taken.filter(taken => taken !== id);
  company.hasWon = false;
  for (const kind of SITE_KINDS) company.sites[kind] = company.sites[kind].filter(region => region !== RIVAL_HOMES[id]);
}

function setCash(company, cash) {
  company.cash = twoDecimals(cash);
  company.isOver &&= isBroke(company);                            // money again? Then a campaign that was over goes on
}

const CONTROLS = {
  testWeek: (company, result) => skipWeek(result),
  testFive: () => { for (let i = 0; i < 5; i++) skipWeek(); },
  testToMap: company => { while (!hasMap(company)) skipWeek(); },
  testCash: (company, more) => setCash(company, company.cash + Number(more)),
  testEverywhere: company => { for (const kind of SITE_KINDS) company.sites[kind] = [...REGIONS]; setUpAnew(company); },
  testOnlyHome: company => { for (const kind of SITE_KINDS) company.sites[kind] = [HOME]; setUpAnew(company); },
  testSpread: company => {
    const dice = makeDice(company.seed + Object.values(company.rivalSites).flat().length * 7919);
    for (const id of RIVALS) if (!company.taken.includes(id)) growRival(company, id, dice);
    setUpAnew(company);
  },
  testRival: (company, id) => {
    const isTaken = company.taken.includes(id);
    (isTaken ? giveBack : takeOver)(company, id);
    setUpAnew(company);
    if (!isTaken && company.hasWon) showTakeover(id);
  },
  testLower: (company, field) => { setResearch(company, field, company.research[field].level - 1); setUpAnew(company); },
  testHigher: (company, field) => { setResearch(company, field, company.research[field].level + 1); setUpAnew(company); },
  testAll: company => { for (const field of FIELD_NAMES) setResearch(company, field, TOP_LEVEL); setUpAnew(company); }
};

// Before the first change your own campaign is put aside. From then on this one does not count in the statistics.
function beginTest(company) {
  if (company.isTested) return;
  save(BEFORE_KEY, game);
  company.isTested = true;
}
for (const [name, change] of Object.entries(CONTROLS)) ACTIONS[name] = (company, value) => { beginTest(company); change(company, value); };
ACTIONS.testRestore = () => {
  save(saveKey('campaign'), load(BEFORE_KEY));
  game = readSavedGame('campaign') ?? game;
  save(BEFORE_KEY, null);
};

/* ---------- The page ---------- */

PAGES.test = company => {
  const before = company.isTested && load(BEFORE_KEY)?.company, isWide = hasMap(company);
  const button = (action, text, value = '', extra = '') => `<button data-do="${action}" data-value="${value}" ${extra}>${text}</button>`;
  const choices = (...buttons) => `<div class="choices">${buttons.join('')}</div>`;
  const step = (action, field, sign, isOff) => button(action, sign, field, `aria-label="${t(action, { field: t('field_' + field) })}" ${isOff ? 'disabled' : ''}`);
  const levels = FIELD_NAMES.map(field => {
    const { level } = company.research[field];
    return `<div class="stepper">${step('testLower', field, '−', !level)}<output>${level}</output>${step('testHigher', field, '+', level === TOP_LEVEL)}<p>${t('field_' + field)}</p></div>`;
  });
  return `<div class="test-page">
    <section class="panel"><p>${t('testAbout')}</p>${before ? `<button class="wide" data-do="testRestore">${t('testRestore')}</button><p class="soft">${t('testRestoreAbout', { week: before.week })}</p>` : ''}</section>` +
    panel(t('testWeeks'), `<p>${t('testWeeksAbout', { week: company.week, done: company.missions, won: SKIPPED.won.profit, lost: -SKIPPED.lost.profit })}</p>` +
      choices(...(isWide ? [] : [button('testToMap', t('testToMap'))]), button('testFive', t('testFive')), button('testWeek', t('testWon'), 'won'), button('testWeek', t('testLost'), 'lost'))) +
    panel(t('cash'), `<label class="test-cash">${t('testCash')}<input id="test-cash" type="number" step="any" value="${company.cash}"></label>` +
      choices(...[1000, 10000, -1000].map(more => button('testCash', signedWhole(more), more)))) +
    panel(t('testMap'), isWide ? `<p>${t('testMapAbout', { n: workRegions(company).length, all: REGIONS.length })}</p>` +
      choices(...['testEverywhere', 'testOnlyHome', 'testSpread'].map(name => button(name, t(name)))) + `<button class="wide" data-go="offers">${t('testOpenMap')}</button>` : `<p>${t('mapLater', { n: MAP_AFTER, done: company.missions })}</p>`) +
    panel(t('testRivals'), `<p>${t('testRivalsAbout')}</p>` + choices(...RIVALS.map(id => button('testRival', COMPANIES[id].name, id, `aria-pressed="${company.taken.includes(id)}"`)))) +
    panel(t('tab_research'), levels.join('') + choices(button('testAll', t('testAll')))) + '</div>';
};

find('hq-test').addEventListener('click', () => goToPage('test'));
find('hq-page').addEventListener('change', event => {
  const { id, value, valueAsNumber } = event.target;
  if (id !== 'test-cash') return;
  if (value && Number.isFinite(valueAsNumber)) { beginTest(game.company); setCash(game.company, valueAsNumber); }
  changeCompany();
});
