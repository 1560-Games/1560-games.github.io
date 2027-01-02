/*
  1560 Games Fries to Rockets, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the list of shops, the ideas, the rocket, and everything you tap.
  The town on the canvas is drawn in draw-screen.js. The start screen, the clock and most pop-ups are in
  arcade-screen.js. The top of that file explains which functions it expects here.

  The panel is made once, when you open it, by make...(). After that refresh() only touches what is different:
  the bars move in every picture, the words and prices ten times per second.
*/

const SOUNDS = {
  serve: { tone: [420, 560], time: .06, volume: .05, shape: 'triangle' },
  buy:   { tone: [620, 880], time: .09, volume: .06, shape: 'triangle' },
  hire:  { tone: [440, 880], time: .2, volume: .06, shape: 'triangle' },
  idea:  { tone: [700, 1400], time: .22, volume: .05, shape: 'sine' },
  shine: { tone: [1200, 1800], time: .15, volume: .04, shape: 'sine' },
  better: { tone: [660, 1320], time: .3, volume: .07, shape: 'triangle' },
  part:  { tone: [220, 660], time: .4, volume: .08, shape: 'triangle' },
  over:  { hiss: 380, time: 1, volume: .9 },
  no:    { tone: [200, 160], time: .1, volume: .05, shape: 'triangle' }
};

const AMOUNTS = ['1', '10', 'next', 'max'];
const LONG_AWAY = 300;               // seconds. After this long the owl tells what you earned
const FLIGHT = 1.9;                  // seconds until the rocket is out of sight

/* ---------- What arcade-screen.js asks ---------- */

const boardSize = () => ({ width: WIDE, height: Math.max(30, WIDE * find('stage').clientHeight / Math.max(1, find('stage').clientWidth)) });
const startText = () => 'tapToGoOn';
const statusTexts = () => [
  '+' + t('perSecond', { n: money(totalPerSecond(game.world)) }),
  money(game.world.money),
  isLong() ? game.world.stars + ' ★' : formatTime(Math.floor(game.seconds))
];
const describeSaved = ({ mode, level, world, seconds }) => (isLong({ mode }) ? t('savedLong', { n: world.number, stars: world.stars })
  : `${t(level)}, ${t('timePlayed', { time: formatTime(Math.floor(seconds)) })}`);
const endTexts = () => ({ title: t('noteReady'), big: formatTime(game.seconds) });

const onSwipe = () => {};
const onTap = () => goOn();
function onEvent({ type }) { if (type === 'over') { flight = 0; showBanner(t('liftOff')); } }

// The sprints go by the time you play. The long game goes by the real clock, so it does not matter
// whether the page was open, closed or behind a pop-up.
let drawnAt = 0;
function playStep(seconds) {
  if (isLong()) catchUp(); else work(game.world, seconds);
  return [];
}
// arcade-screen.js calls this before every new picture
const drawArcadeAround = drawAround;
drawAround = () => {
  drawArcadeAround();
  if (view === 'home') return;
  moveBars();
  const now = performance.now();
  if (now - drawnAt > 100) { drawnAt = now; refresh(); }
};

/* ---------- The panel ---------- */

let tab = 'shops';
let rows = [];                       // the parts of the page that change: one object per row
let madeFor = '';                    // what the panel was made for. Something else? Then it is made again
let isAiming = false;                // the next tap on a shop moves the light of the mirror

// Only touches the page when something is really different
function set(element, text) { if (element.textContent !== text) element.textContent = text; }
function enable(button, can) { if (button.disabled === can) button.disabled = !can; }

const nameOf = i => t(SHOPS[i].id);
const ideaOf = i => t(`${SHOPS[i].id}Idea${game.world.shops[i].ideas + 1}`);
const PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21q0-8 8-8t8 8"/></svg>';

// You see the shops you have and the next kind
const shownShops = world => world.shops.filter((shop, i) => shop.count || !i || world.shops[i - 1].count).length;
// The ideas, cheapest first
const openIdeas = world => world.shops.map((shop, i) => i).filter(i => hasIdea(world, i)).sort((a, b) => ideaPrice(world, a) - ideaPrice(world, b));

const describeTrait = ({ kind, shop }) => t(kind, shop === undefined ? {} : { name: nameOf(shop) });
const traitList = world => (world.traits.length ? world.traits.map(trait => `<li class="${Object.hasOwn(TRAITS.good, trait.kind) ? 'good' : 'bad'}">${describeTrait(trait)}</li>`).join('') : `<li>${t('ordinary')}</li>`);

const PANELS = {
  shops: {
    key: world => shownShops(world) + world.shops.map(({ count }) => (count ? 1 : 0)).join(''),
    make: world => `<ul class="shops">${world.shops.slice(0, shownShops(world)).map((shop, i) => `<li class="shop ${shop.count ? '' : 'closed'}" data-shop="${i}">
      <button class="serve" data-do="serve">${shopPicture(SHOPS[i].id)}<b class="count"></b></button>
      <div class="about">
        <p class="name"><b>${nameOf(i)}</b><small class="next"></small></p>
        <p class="bar"><i></i><span class="pays"></span><span class="left"></span></p>
        <div class="buttons"><button class="buy" data-do="buy"><span></span><b></b></button><button class="hire" data-do="hire">${PERSON}<b></b></button></div>
      </div></li>`).join('')}</ul>`,
    find: () => [...find('panel').querySelectorAll('.shop')].map(row => ({
      row, serve: row.querySelector('.serve'), count: row.querySelector('.count'), next: row.querySelector('.next'), fill: row.querySelector('.bar i'),
      pays: row.querySelector('.pays'), left: row.querySelector('.left'), buy: row.querySelector('.buy'), amount: row.querySelector('.buy span'), price: row.querySelector('.buy b'),
      hire: row.querySelector('.hire'), wage: row.querySelector('.hire b')
    })),
    refresh: refreshShop
  },
  ideas: {
    key: world => openIdeas(world).map(i => i + '-' + world.shops[i].ideas).join(),
    make: world => `<ul class="cards">${openIdeas(world).map(i => `<li data-shop="${i}">${shopPicture(SHOPS[i].id)}
      <div><b>${ideaOf(i)}</b><small>${t('ideaPays', { name: nameOf(i), times: IDEA_TIMES })}</small></div>
      <button class="buy" data-do="idea">${price(ideaPrice(world, i))}</button></li>`).join('') || `<li><p>${t('noIdeas')}</p></li>`}</ul>`,
    find: () => [...find('panel').querySelectorAll('[data-do]')],
    refresh: (button, world) => enable(button, world.money >= ideaPrice(world, button.closest('li').dataset.shop))
  },
  rocket: {
    key: world => world.parts,
    make: world => `<ul class="cards">
      ${isLong() && isReady(world) ? `<li class="text"><p id="stars-now"></p><button class="main-button" data-do="launch">${t('launch')}</button></li>` : `<li class="text"><p>${t('partsAbout')}</p></li>`}
      ${PARTS.map((part, n) => `<li class="${n < world.parts ? 'done' : ''}"><svg viewBox="${ROCKET_CORNERS[part]}" aria-hidden="true"><g ${ROCKET_LINE}>${ROCKET_PICTURES[part]}</g></svg><div><b>${t(part)}</b></div>${n < world.parts ? '<b class="check">✓</b>'
        : `<button class="buy" ${n === world.parts ? 'data-do="part"' : 'disabled'}>${price(world.rocket * PART_GROWTH ** n)}</button>`}</li>`).join('')}
      ${world.traits.length || isLong() ? `<li class="text"><h2>${t('special')}</h2><ul class="traits">${traitList(world)}</ul>
        ${isLong() ? `<p>${t('starsHave', { n: world.stars, percent: Math.round(world.stars * STAR_GAIN * 100) })}</p><p id="earned"></p>` : ''}</li>` : ''}</ul>`,
    find: () => [find('panel')],
    refresh: (panel, world) => {
      const button = panel.querySelector('[data-do="part"]');
      if (button) enable(button, world.money >= partPrice(world));
      if (find('earned')) set(find('earned'), t('earnedHere', { n: money(world.earned) }));
      if (find('stars-now')) set(find('stars-now'), t('starsNow', { n: starsNow(world), more: Math.round(STARS * world.bonus) }));
    }
  }
};

const amountFor = (world, i) => ({ 1: 1, 10: 10, next: toMilestone(world, i), max: Math.max(1, mostFor(world, i)) })[settings.amount ?? '1'];

function refreshShop(parts, world, i) {
  const shop = world.shops[i], amount = amountFor(world, i), time = roundTime(world, i), step = milestonesAt(shop.count);
  set(parts.amount, '×\u00A0' + amount);
  set(parts.price, price(priceOf(world, i, amount)));
  enable(parts.buy, world.money >= priceOf(world, i, amount));
  parts.row.classList.toggle('lit', world.mirror === i && shop.count > 0 && mirrorTimes(world) > 1);
  parts.row.classList.toggle('waits', shop.count > 0 && !shop.helper && !shop.runs);
  if (!shop.count) return;
  set(parts.count, String(shop.count));
  set(parts.next, t(isFaster(step) ? 'nextFaster' : 'nextDouble', { n: milestone(step) }));
  // So fast that you can't follow it: then the amount per second says more
  const isBlur = time < .5 && shop.helper;
  set(parts.pays, isBlur ? t('perSecond', { n: money(perSecond(world, i)) }) : money(roundPay(world, i)));
  set(parts.left, isBlur ? '' : t('seconds', { n: time < 10 ? writeNumber(time, 1) : writeNumber(Math.ceil(time - shop.progress), 0) }));
  parts.hire.classList.toggle('hired', shop.helper);
  set(parts.wage, shop.helper ? '' : world.helpersMax ? t('free') : price(helperPrice(world, i)));
  enable(parts.hire, world.helpersMax ? true : !shop.helper && world.money >= helperPrice(world, i));
  const label = t('serveLabel', { name: nameOf(i), n: shop.count });
  if (parts.serve.ariaLabel !== label) { parts.serve.ariaLabel = label; parts.hire.ariaLabel = t('hireLabel', { name: nameOf(i) }); }
}

function moveBars() {
  if (!madeFor.startsWith('shops')) return;       // the panel shows something else, or has yet to be made
  rows.forEach(({ fill }, i) => {
    const shop = game.world.shops[i], time = roundTime(game.world, i);
    const part = shop.helper && time < .5 ? 1 : shop.progress / time;
    fill.style.transform = `scaleX(${Math.min(1, part)})`;
  });
}

function refresh() {
  const { world } = game, panel = PANELS[tab], key = [tab, language, game.mode, world.seed, panel.key(world)].join('|');
  if (key !== madeFor) {
    madeFor = key;
    const had = find('panel').contains(document.activeElement) && document.activeElement.dataset.do, shop = document.activeElement?.closest('[data-shop]')?.dataset.shop;
    find('panel').innerHTML = panel.make(world);
    rows = panel.find();
    // The list is new, so the focus of the keyboard has to find its way back
    if (had) (find('panel').querySelector(`[data-shop="${shop}"] [data-do="${had}"]`) ?? find('panel').querySelector('[data-do]'))?.focus({ preventScroll: true });
  }
  rows.forEach((parts, i) => panel.refresh(parts, world, i));
  for (const button of document.querySelectorAll('[data-tab]')) {
    const isOpen = String(button.dataset.tab === tab);
    if (button.ariaPressed !== isOpen) button.ariaPressed = isOpen;
  }
  // How many ideas you can pay right now, and how far the rocket is
  set(find('ideas-count'), String(openIdeas(world).filter(i => world.money >= ideaPrice(world, i)).length || ''));
  set(find('rocket-count'), `${world.parts}/${PARTS.length}`);
  find('rocket-count').classList.toggle('can', isLong() && isReady(world) || !isReady(world) && world.money >= partPrice(world));
  const amount = settings.amount ?? '1';
  set(find('amount-text'), amount === 'next' ? t('upToNext') : amount === 'max' ? t('max') : '× ' + amount);
  if (find('mirror-button').ariaPressed !== String(isAiming)) find('mirror-button').ariaPressed = String(isAiming);
  find('panel').classList.toggle('aiming', isAiming);
  setText('note', note());
}

/* ---------- The note ----------
   What you did last, or for a beginner what comes next. */

let said = { text: '', until: 0 };
const say = text => { said = { text, until: performance.now() + 4000 }; };

function note() {
  const { world } = game, [fries] = world.shops;
  if (game.finished) return '';
  if (isAiming) return t('noteMirror');
  if (performance.now() < said.until) return said.text;
  if (isReady(world) && isLong()) return t('noteReady');
  if (world.shops.some(({ helper }) => helper) || world.number > 1) return '';
  if (fries.count === 1) return t(world.money < priceOf(world, 0, 1) ? 'noteTap' : 'noteBuy');
  return fries.count >= 10 || world.money >= helperPrice(world, 0) ? t('noteHelper') : '';
}

/* ---------- Doing things ---------- */

// Every tap on the town goes through here
function act(action) {
  if (!canPlay() || flight !== null) return;
  goOn();
  if (isLong()) catchUp();           // first the money up to now, then what you do
  action();
  refresh();
}
const no = key => { playSound('no'); if (key) say(t(key)); };

const ACTIONS = {
  serve(world, i) {
    if (!serve(world, i)) return;
    playSound('serve');
    floatMoney(i, '+' + money(roundPay(world, i)));
  },
  buy(world, i) {
    const before = milestonesAt(world.shops[i].count);
    if (!buyShops(world, i, amountFor(world, i))) return no();
    const isBetter = milestonesAt(world.shops[i].count) > before;
    playSound(isBetter ? 'better' : 'buy');
    if (isBetter) say(`${nameOf(i)} ${t(isFaster(milestonesAt(world.shops[i].count) - 1) ? 'nextFaster' : 'nextDouble', { n: milestone(milestonesAt(world.shops[i].count) - 1) })}`);
  },
  hire(world, i) { if (hire(world, i)) playSound('hire'); else no(world.helpersMax && 'noteNoHelper'); },
  idea(world, i) { if (useIdea(world, i)) playSound('idea'); else no(); },
  part(world) {
    if (!buyPart(world)) return no();
    if (isReady(world) && !isLong()) return react({ type: 'over' });      // the clock stops here
    playSound('part');
  },
  launch: openWorlds
};

function aim(world, i) {
  isAiming = false;
  if (shine(world, i)) { playSound('shine'); say(t('noteShines', { name: nameOf(i), times: mirrorTimes(world) })); }
}

find('panel').addEventListener('click', event => {
  const button = event.target.closest('[data-do]'), shop = event.target.closest('[data-shop]')?.dataset.shop, i = Number(shop);
  if (isAiming && shop !== undefined) act(() => aim(game.world, i));
  else if (button) act(() => ACTIONS[button.dataset.do](game.world, i));
  // The bar is a large and easy place to tap as well
  else if (event.target.closest('.bar')) act(() => ACTIONS.serve(game.world, i));
});

const openTab = name => act(() => { tab = name; isAiming = false; find('panel').scrollTop = 0; });
for (const button of document.querySelectorAll('[data-tab]')) button.addEventListener('click', () => openTab(button.dataset.tab));
find('mirror-button').addEventListener('click', () => act(() => {
  if (mirrorTimes(game.world) === 1) return no('noteFog');
  isAiming = !isAiming;
  tab = 'shops';
}));
find('amount-button').addEventListener('click', () => act(() => changeSetting('amount', AMOUNTS[(AMOUNTS.indexOf(settings.amount ?? '1') + 1) % AMOUNTS.length])));

// arcade-screen.js stops the page from scrolling under a finger. The panel is the exception.
find('panel').addEventListener('touchmove', event => event.stopPropagation(), { passive: true });

// 1 to 9 serve, M is for the mirror and B changes how many you buy
document.addEventListener('keydown', event => {
  if (view === 'home' || event.ctrlKey || event.metaKey || event.altKey || event.repeat || !canPlay()) return;
  const i = Number(event.key) - 1, key = event.key.toLowerCase();
  if (game.world.shops[i]) act(() => (isAiming ? aim : ACTIONS.serve)(game.world, i));
  if (key === 'm') find('mirror-button').click();
  if (key === 'b') find('amount-button').click();
});

/* ---------- To the next world ---------- */

let offers = [];
function openWorlds() {
  offers = nextWorlds(game.world);
  find('worlds-text').textContent = t('worldsText', { n: offers[0].stars });
  find('world-list').innerHTML = offers.map((world, i) => `<button data-world="${i}">
    <span class="planet" style="--planet: ${skyOf(world).edge}; --sky: ${skyOf(world).low}"></span>
    <span><b>${worldName(world.seed)}</b><small>${t('worldGain', { n: writeNumber(world.bonus, world.bonus % 1 ? 1 : 0) })}</small></span>
    <span class="traits">${world.traits.map(trait => `<span class="${Object.hasOwn(TRAITS.good, trait.kind) ? 'good' : 'bad'}">${describeTrait(trait)}</span>`).join('')}</span></button>`).join('');
  find('worlds-dialog').showModal();
}

find('world-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const next = offers[button.dataset.world], left = game;
  find('worlds-dialog').close();
  flight = 0;
  showBanner(t('liftOff'));
  playSound('over');
  setTimeout(() => {
    flight = null;
    if (game !== left) return;                              // another game was opened meanwhile: the rocket waits here
    flyTo(next);
    if (view !== game.mode) return;
    tab = 'shops';
    find('panel').scrollTop = 0;
    draw();
    showBanner(titleOfWorld(), t('savedLong', { n: game.world.number, stars: game.world.stars }));
  }, FLIGHT * 1000);
});

const titleOfWorld = () => t('worldTitle', { n: game.world.number, name: game.world.number === 1 ? t('earth') : worldName(game.world.seed) });

/* ---------- Opening a game, and coming back to it ---------- */

function describeAway(seconds) {
  const days = Math.floor(seconds / 86400);
  return days ? t('days', { n: days }) : describeTime(seconds);
}

// The long game has worked on. After a while away the owl tells what came in.
function comeBack() {
  if (view === 'home' || !isLong() || flight !== null) return;
  const { seconds, got } = catchUp();
  saveGame();
  if (seconds > LONG_AWAY && got && !document.querySelector('dialog[open]')) {
    find('away-text').textContent = t('awayText', { time: describeAway(seconds) });
    find('away-money').textContent = money(got);
    find('away-dialog').showModal();
  } else goOn();
}

function onShow() {
  flight = null;
  coins = [];
  isAiming = false;
  tab = 'shops';
  madeFor = '';
  said.until = 0;
  hideBanner();
  find('pause-button').hidden = isLong();
  // After the page is shown
  setTimeout(() => {
    if (view === 'home') return;
    if (isLong()) return comeBack();
    if (game.seconds) return;                               // an old game waits for a tap
    goOn();
    if (game.world.traits.length) showBanner(...game.world.traits.map(describeTrait));
  });
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) comeBack(); });
// A pop-up stops the clock of a sprint. Closing it starts the clock again.
for (const id of ['menu-dialog', 'away-dialog', 'worlds-dialog']) find(id).addEventListener('close', () => setTimeout(goOn));

/* ---------- Small changes to arcade-screen.js ---------- */

const drawArcade = draw;
draw = () => {
  drawArcade();
  if (view === 'home') return;
  if (isLong()) find('mode-title').textContent = titleOfWorld();
  refresh();
  moveBars();
};

// The level of the Daily world follows from the day, so there is nothing to ask
const askArcade = askLevel;
askLevel = mode => (MODES[mode].daily ? newGame(mode, dailyLevel()) : askArcade(mode));
const showArcadeEnd = showEnd;
showEnd = () => {
  showArcadeEnd();
  if (MODES[game.mode].daily) find('other-button').hidden = true;
};

startArcade();
