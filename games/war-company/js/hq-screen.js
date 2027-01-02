/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  hq-screen.js: everything you see and touch at headquarters. The rules are in company.js, market.js and designs.js.
  You look into your office (draw-office.js). What you tap there opens a page close by. Each page has a function that
  gives its HTML.
*/

const PAGES = { overview: overviewPage, offers: offersPage, research: researchPage, design: designPage, shares: sharesPage };
const titlesOf = () => ({ overview: t('overview'), offers: t(hasMap(game.company) ? 'worldMap' : 'tab_office'), research: t('tab_research'), design: t('tab_design'), shares: t('tab_shares'), test: t('testControls') });
let openPage = null;               // the name of the page you are looking at, or null in the office

/* ---------- Small helpers ---------- */

// Only the name of a design is typed in by the player. It goes through here before it becomes HTML.
const safe = text => text.replace(/[&<>"']/g, sign => `&#${sign.charCodeAt(0)};`);
const whole = amount => Math.round(amount).toLocaleString(language);
const price = amount => amount.toLocaleString(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const signedWhole = amount => (Math.round(amount) > 0 ? '+' : Math.round(amount) < 0 ? '−' : '') + whole(Math.abs(amount));
const percentOf = part => (part * 100).toLocaleString(language, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + (language === 'fr' || language === 'de' ? '\u00a0%' : '%');
const changeText = change => `<span class="${change >= .0005 ? 'up' : change <= -.0005 ? 'down' : ''}">${change >= .0005 ? '▲' : change <= -.0005 ? '▼' : '='} ${percentOf(Math.abs(change))}</span>`;
const panel = (title, inside, extra = '') => `<section class="panel ${extra}"><h2>${title}</h2>${inside}</section>`;
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>';

// A design has the name you gave it, or the name of its frame. A + says that it is not ready-made any more.
const nameOfDesign = design => design.name || t(design.frame) + (isPlain(design) ? '' : ' +');
const nameOf = id => (id.startsWith('design') && game?.company ? nameOfDesign(game.company.designs[id.slice(6)]) : t(id));

/* ---------- The whole headquarters ---------- */

const isLockedPage = name => !isOpen(game.company) && (name === 'research' || name === 'shares');
function drawPage() {
  const { company } = game, page = find('hq-page');
  if (!openPage) return;
  find('page-title').textContent = titlesOf()[openPage];
  const mapAt = page.querySelector('.world-scroll')?.scrollLeft;
  page.innerHTML = isLockedPage(openPage) ? `<section class="panel"><div class="closed">${LOCK}<p>${t('locked', { n: OPENS_AFTER, done: company.missions })}</p></div></section>` : PAGES[openPage](company);
  for (const place of page.querySelectorAll('[data-icon]')) place.replaceWith(makeIcon(place.dataset.icon));
  for (const place of page.querySelectorAll('[data-map]')) place.replaceWith(offerPictures(company)[place.dataset.map]);
  moveWorld(mapAt);
}
function drawHq() {
  const { company } = game;
  find('hq-week').textContent = String(company.week).padStart(2, '0');
  find('hq-cash').textContent = whole(company.cash);
  find('hq-cash').classList.toggle('red', isInTheRed(company));
  find('hq-advice').textContent = adviceNow(company);
  find('office').innerHTML = drawOffice(company, titlesOf());
  drawPage();
  paintCity();
}

// After a change: remember it, and show it
function changeCompany() {
  callUpArmy();
  saveGame();
  const at = find('hq-page').scrollTop;
  drawHq();
  find('hq-page').scrollTop = at;
}

/* ---------- The view from the window ---------- */

const wantsStill = matchMedia('(prefers-reduced-motion: reduce)');
let cityTime = 40, cityDrawn = 0;
const paintCity = () => drawCity(find('city'), cityTime, game.company.taken);
// Called for every picture of the screen. The rain needs no more than 30 of them per second.
function moveCity(time) {
  if (view !== 'campaign' || wantsStill.matches || document.hidden || time - cityDrawn < 32 || document.querySelector('dialog[open]')) return;
  cityTime += Math.min(.1, (time - cityDrawn) / 1000);
  cityDrawn = time;
  paintCity();
}

/* ---------- From the office to a page and back ---------- */

function goToPage(name) {
  openPage = name;
  chosenRegion = null;
  drawPage();
  if (!find('page-dialog').open) find('page-dialog').showModal();
  moveWorld();                               // only now the map has a width
  find('hq-page').scrollTop = 0;
  find('page-title').focus({ preventScroll: true });
}
// You step up to the thing you tapped: the office grows around it, then its page opens
function stepUpTo(thing) {
  const { go } = thing.dataset, office = find('office');
  if (wantsStill.matches) return goToPage(go);
  const { left, top, width, height } = (thing.querySelector('[data-middle]') ?? thing).getBoundingClientRect(), room = office.getBoundingClientRect(), scale = 2.2;
  office.style.transform = `translate(${room.width / 2 - (left + width / 2 - room.left) * scale}px, ${room.height / 2 - (top + height / 2 - room.top) * scale}px) scale(${scale})`;
  setTimeout(() => { if (view === 'campaign' && !document.querySelector('dialog[open]')) goToPage(go); else office.style.transform = ''; }, 320);
}
find('office').addEventListener('click', event => { const thing = event.target.closest('[data-go]'); if (thing) stepUpTo(thing); });
find('office').addEventListener('keydown', event => {
  const thing = event.target.closest('[data-go]');
  if (thing && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); stepUpTo(thing); }
});
find('step-back').addEventListener('click', () => find('page-dialog').close());
// Also after the Back button or Escape
find('page-dialog').addEventListener('close', () => {
  const from = openPage;
  openPage = null;
  find('office').style.transform = '';
  if (view !== 'campaign') return;
  drawHq();
  find('office').querySelector(`[data-go="${from}"]`)?.focus({ preventScroll: true });
});

/* ---------- The main computer: how things stand, and the money ---------- */

function overviewPage(company) {
  const { last, focus } = company, { loans } = CAMPAIGN_LEVELS[company.level], values = { loan: LOAN, interest: WEEKLY.interest, owed: whole(company.loans * LOAN) };
  const lines = last && Object.entries(last.lines).filter(([name, amount]) => amount || name === 'mission');
  const row = (go, text) => `<button data-go="${go}"><b>${titlesOf()[go]}</b><span>${text}</span></button>`;
  const closed = t('opensAfter', { n: OPENS_AFTER, done: company.missions }), debts = moneyPanel(company, loans, values);
  return (isInTheRed(company) ? debts : '') + `<section class="panel"><div class="overview">
      ${row('offers', t('overOffers', { n: company.offers.length, most: whole(Math.max(...company.offers.map(feeOf))) }))}
      ${row('research', !isOpen(company) ? closed : focus ? `${t('field_' + focus)}. ${workText(company, focus)}` : t('complete'))}
      ${row('shares', isOpen(company) ? `${t('yourShares', { n: whole(wealthOf(company)) })} ${t('overRivals', { n: company.taken.length, all: RIVALS.length })}` : closed)}</div></section>` +
    (last ? panel(t('lastWeek'), `<table class="money"><tbody>${lines.map(([name, amount]) => `<tr><td>${t('line_' + name)}</td><td>${signedWhole(amount)}</td></tr>`).join('')}
      <tr class="sum"><td>${t('total')}</td><td>${signedWhole(lines.reduce((sum, [, amount]) => sum + amount, 0))}</td></tr></tbody></table>`) : '') +
    panel(t('news'), newsList(company.market.news.slice(0, 2)), 'news-panel') + (isInTheRed(company) ? '' : debts);
}

/* ---------- The map table: contracts ---------- */

// The owl says what matters most now
function adviceNow(company) {
  const { last } = company;
  if (isInTheRed(company)) return t('owl_red');
  if (!last) return t('owl_first');
  if (company.hasWon && company.taken.length === RIVALS.length) return t('owl_lender');
  if (last.hasOpened) return t('owl_open');
  if (last.taken && company.taken.includes(last.taken)) return t('owl_taken', { company: COMPANIES[last.taken].name });
  if (last.hasMapNow) return t('owl_map');
  const blocked = hasMap(company) && RIVALS.find(id => sharesOf(company, id) === 50 && !canTakeOver(company, id));
  if (blocked) return t('owl_blocked', { company: COMPANIES[blocked].name, region: regionName(RIVAL_HOMES[blocked]) });
  if (last.learned.length) return t('owl_learned', { what: last.learned.map(({ field, level }) => levelText(field, level)).join(', ') });
  if (company.missions === 1) return t('owl_design');
  if (hasMap(company) && last.grown?.length) return t('owl_grown', { company: COMPANIES[last.grown[0].id].name, region: regionName(last.grown[0].region) });
  return t(last.won ? 'owl_won' : 'owl_lost');
}

const mapsOfWeek = { key: null };
function offerMaps({ seed, week, offers }) {
  const key = [seed, week, offers.map(({ level, number }) => level + number)].join();
  if (mapsOfWeek.key !== key) Object.assign(mapsOfWeek, { key, maps: offers.map(({ level, number }) => makeMap(level, number)) });
  return mapsOfWeek.maps;
}

// Small pictures of the three maps, drawn once a week
const pictures = { maps: null };
function offerPictures(company) {
  const maps = offerMaps(company), scale = 6;
  if (pictures.maps !== maps) Object.assign(pictures, { maps, list: maps.map(map => {
    const canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
    Object.assign(canvas, { width: WIDE * scale, height: HIGH * scale, className: 'offer-map' });
    canvas.setAttribute('aria-hidden', 'true');
    pen.scale(scale, scale);
    drawGround(pen, map);
    // The targets, large enough for such a small map
    map.targets.forEach(({ x, y }, i) => { pen.fillStyle = i ? '#ffb347' : '#ff3d4e'; pen.strokeStyle = '#05080f'; pen.lineWidth = .5; circle(pen, x, y, i ? 1.2 : 1.7); pen.fill(); pen.stroke(); });
    return canvas;
  }) });
  return pictures.list;
}

function offersPage(company) {
  const maps = offerMaps(company), isStuck = isInTheRed(company) || company.isOver, isWide = hasMap(company);
  const offers = company.offers.map((offer, i) => {
    const { level, region } = offer, map = maps[i], scouting = scoutsIn(company, region), known = Math.min(map.groups.length, map.groups.filter(({ isKnown }) => isKnown).length + scouting);
    return `<button class="offer ${isWide && region === chosenRegion ? 'here' : ''}" data-offer="${i}" ${isStuck ? 'disabled' : ''}><span data-map="${i}"></span>
      <b>${isWide ? i + 1 : '★'} ${t(map.targets[0].kind)}</b><span class="offer-fee"><small>${t('fee')}</small>${whole(feeOf(offer))}</span>${isWide ? `<small class="where">${regionName(region)} · ${strengthText(company, region)}</small>` : ''}
      <small>${t('contractLevel', { n: CONTRACT_LEVELS.indexOf(level) + 1 })} · ${t('land_' + (map.barrier ?? 'open'))} · ${map.targets.slice(1).map(({ kind }) => t(kind)).join(', ')}</small>
      <small>${t('offerFacts', { budget: LEVELS[level].budget + sumFor(company, 'supply'), known, all: map.groups.length })}</small>
    </button>`;
  }).join('');
  const world = isWide ? worldPanel(company) : `<section class="panel"><p class="soft">${t('mapLater', { n: MAP_AFTER, done: company.missions })}</p></section>`;
  return (isStuck ? `<section class="panel"><p>${t('owl_red')}</p></section>` : '') + (isWide ? world + regionPanel(company) : '') + `<div class="offers">${offers}</div>` + (isWide ? '' : world);
}

/* ---------- The world on the map table ---------- */

let chosenRegion = null;           // the region you tapped
const regionName = region => t('region_' + region);
const strengthText = (company, region) => t('atStrength', { n: Math.round(strengthIn(company, region) * 100) });
const payText = pays => (pays === 1 ? t('paysNormal') : t(pays > 1 ? 'paysMore' : 'paysLess', { n: Math.round(Math.abs(pays - 1) * 100) }));
const signIcon = name => `<svg viewBox="-6 -6 12 12" aria-hidden="true">${SIGNS[name]}</svg>`;

// The same as the signs on the map, for who listens to the page instead of looking at it
function regionAloud(company, region) {
  const own = SITE_KINDS.filter(kind => ownsSite(company, kind, region)).map(kind => t('site_' + kind)), rivals = rivalsIn(company, region).map(id => COMPANIES[id].name);
  return [regionName(region), t('stand_' + standIn(company, region)), ...own, ...rivals].join(', ');
}
function worldPanel(company) {
  const key = Object.entries({ both: 'site_both', office: 'site_office', centre: 'site_centre', rivalHome: 'rivalHome', rival: 'rivalBranch', unrest: 'unrest', contract: 'contractHere' });
  return `<section class="panel world-panel ${isWholeWorld ? 'whole' : ''}"><div class="world-scroll">${drawWorld(company, chosenRegion, Object.fromEntries(REGIONS.map(region => [region, regionAloud(company, region)])))}</div>
    <button class="world-size" data-do="worldSize">${t(isWholeWorld ? 'closeBy' : 'wholeWorld')}</button>
    <details><summary>${t('signsMean')}</summary><ul class="world-key">${key.map(([name, text]) => `<li>${signIcon(name)}${t(text)}</li>`).join('')}</ul></details></section>`;
}
// On a phone you see half of the world at a time. It stays where you left it, but the region you chose is always in sight.
let isWholeWorld = false;
function moveWorld(before) {
  const scroller = find('hq-page').querySelector('.world-scroll');
  if (!scroller) return;
  const { clientWidth: seen, scrollWidth: all } = scroller, at = WORLD_SHAPES[chosenRegion ?? HOME].mark[0] / WORLD_SIZE.wide * all, edge = seen * .15;
  scroller.scrollLeft = before ?? at - seen / 2;
  if (chosenRegion && (at < scroller.scrollLeft + edge || at > scroller.scrollLeft + seen - edge)) scroller.scrollLeft = at - seen / 2;
}

// What there is in a region, and what you can do there
function regionPanel(company) {
  const region = chosenRegion;
  if (!region) return `<section class="panel"><p>${t('tapRegion', { n: workRegions(company).length, all: REGIONS.length })}</p></section>`;
  const weeks = unrestIn(company)[region], lines = [t('stand_' + standIn(company, region))];
  if (canWorkIn(company, region)) lines[0] += ` ${strengthText(company, region)}. ${payText(paysIn(company, region))}`;
  if (weeks) lines.push(t('unrestHere', { n: weeks }));
  for (const id of rivalsIn(company, region)) lines.push(t(RIVAL_HOMES[id] === region ? 'homeOf' : 'branchOf', { company: COMPANIES[id].name }));
  const site = kind => {
    const { price: cost, weekly } = SITES[kind], isOwn = ownsSite(company, kind, region), values = { price: cost, weekly, back: SOLD_FOR };
    const button = isOwn ? (region === HOME ? '' : `<button data-sell="${kind}">${t('sellSite', values)}</button>`) : `<button class="buy" data-open="${kind}" ${canOpenSite(company, kind, region) ? '' : 'disabled'}>${t('openSite', values)}</button>`;
    return `<li class="${isOwn ? 'own' : ''}">${signIcon(kind)}<span><b>${t('site_' + kind)}</b><small>${isOwn ? t(region === HOME ? 'inHeadquarters' : 'costsWeekly', values) : t('about_' + kind)}</small></span>${button}</li>`;
  };
  return panel(regionName(region), `${lines.map(line => `<p>${line}</p>`).join('')}<ul class="sites">${SITE_KINDS.map(site).join('')}</ul>
    <p class="soft">${t('nextTo')}</p><div class="choices">${NEIGHBOURS[region].map(other => `<button data-region="${other}">${regionName(other)}</button>`).join('')}</div>`, 'chosen region-panel');
}
function chooseRegion(region) {
  chosenRegion = region;
  drawPage();
  find('hq-page').querySelector(`.world [data-region="${region}"]`)?.focus({ preventScroll: true });
}

const moneyPanel = (company, loans, values) => panel(t('loans'), loans ? `<p>${t('loansNow', values)}</p><div class="pair">
    <button data-do="borrow" ${canBorrow(company) ? '' : 'disabled'}>${t('borrow', values)}</button>
    <button data-do="payBack" ${company.loans && company.cash >= LOAN ? '' : 'disabled'}>${t('payBack', values)}</button></div>` : `<p>${t('noLoans')}</p>`);

const newsText = ({ id, kind }) => t('news_' + kind, { company: COMPANIES[id].name });
const weekLabel = (company, week) => (week < 1 ? '' : `${t('week')} ${week}`);
// The market counts from 0, your weeks from 1
const newsList = list => `<ul class="news">${list.map(item => `<li><button data-company="${item.id}" ${!isOpen(game.company) || game.company.taken.includes(item.id) ? 'disabled' : ''}>${newsText(item)}</button><small>${weekLabel(game.company, item.week + 1)}</small></li>`).join('')}</ul>`;

/* ---------- Research ---------- */

function levelText(field, level) {
  const [[what, value]] = Object.entries(FIELDS[field][level - 1]);
  if (what === 'part') { const part = Object.keys(PARTS_FOR).find(name => PARTS_FOR[name].choices[value]); return t('next_part', { part: partName(part, value) }); }
  if (what === 'frames') return t('next_frames', { list: Object.keys(FRAMES).filter(frame => FRAMES[frame].research === value).map(frame => t(frame)).join(', ') });
  return t('next_' + what, { n: value < 1 ? Math.round(value * 100) : value });
}
const partName = (part, choice) => t('partWith', { kind: t('part_' + part), name: t(part + '_' + choice) });

function workText(company, field) {
  const { level, work } = company.research[field], weeks = Math.ceil((WORK[level] - work) / paceOf(company, field));
  return !company.scientists ? t('nobodyWorks') : weeks > 1 ? t('workedOn', { n: weeks }) : t('lastWeekOfWork');
}

function researchPage(company) {
  const most = mostScientists(company);
  const staff = panel(t('scientists'), `<div class="stepper"><button data-do="fewer" aria-label="${t('fewerScientists')}" ${company.scientists ? '' : 'disabled'}>−</button><output>${company.scientists}</output><button data-do="more" aria-label="${t('moreScientists')}" ${company.scientists < most ? '' : 'disabled'}>+</button>
    <p>${t('aboutScientists', { cost: WEEKLY.scientist, most })}</p></div>
    <label class="option"><input type="checkbox" data-auto="research" ${company.auto.research ? 'checked' : ''}><span>${t('autoResearch')}</span></label>`);
  return `<section class="panel prototype"><svg viewBox="0 0 64 91" aria-hidden="true">${prototype(company)}</svg><p>${t('aboutPrototype')}</p></section>` + staff + FIELD_NAMES.map(field => {
    const { level, work } = company.research[field], isBusy = company.focus === field, isDone = level === TOP_LEVEL;
    const pips = Array.from({ length: TOP_LEVEL }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('');
    return panel(`${t('field_' + field)}<span class="pips" role="img" aria-label="${level} / ${TOP_LEVEL}">${pips}</span>`, isDone ? `<p>${t('complete')}</p>` : `
      <p>${levelText(field, level + 1)}</p>
      <div class="progress"><i style="width: ${Math.round(work / WORK[level] * 100)}%"></i></div>
      ${hasSupplier(company, field) ? `<p class="soft">${t('supplierHelps', { company: COMPANIES[supplierOf(field)].name })}</p>` : ''}
      ${isBusy ? `<p class="busy">${workText(company, field)}</p>` : `<button data-field="${field}" class="wide" ${company.auto.research ? 'disabled' : ''}>${t('researchThis')}</button>`}`, isBusy ? 'chosen' : '');
  }).join('');
}

/* ---------- Machines: the designer ---------- */

// What the weapon of a frame is called. A truck has a tool instead.
const weaponName = frame => t(FRAMES[frame].weapon ? 'weapon_' + FRAMES[frame].weapon : 'tool_' + frame);

function designPage(company) {
  return `<section class="panel"><p>${t('aboutDesigns')}</p><div class="designs">${company.designs.map((design, i) => {
    const better = Object.keys(PLAIN_PARTS).filter(part => design[part] !== 'plain').map(part => partName(part, design[part]));
    return `<button data-design="${i}"><span data-icon="${designId(i)}"></span><span><b>${safe(nameOfDesign(design))}</b>
      <small>${t('body_' + bodyOf(design.frame))} · ${weaponName(design.frame)}${better.length ? '<br>' + better.join(', ') : ''}</small></span><output>${kindOf(designId(i)).price}</output></button>`;
  }).join('')}</div></section>`;
}

let drawing = null;                // the design in the pop-up: { i, design }
function openDesign(i) {
  drawing = { i, design: { ...game.company.designs[i] } };
  find('design-title').textContent = t('designTitle', { n: i + 1 });
  find('design-name').value = drawing.design.name;
  drawDesigner();
  find('design-dialog').showModal();
  find('design-dialog').scrollTop = 0;
}

function drawDesigner() {
  const { design } = drawing, { company } = game, kind = kindOfDesign(design, bonusOf(company)), body = bodyOf(design.frame);
  // The machine in the pop-up is not one of your eight yet. Lend it a name, so that the drawing functions know it.
  useArmy({ ...companyArmy(company), draft: kind });
  find('design-name').placeholder = nameOfDesign({ ...design, name: '' });
  find('design-picture').replaceChildren(makeIcon('draft'));
  find('design-price').textContent = kind.price;
  find('design-about').textContent = t('about_' + design.frame);
  find('design-facts').innerHTML = machineFacts('draft');
  const choice = (group, value, text, isChosen, needs) => `<button data-group="${group}" data-value="${value}" aria-pressed="${isChosen}" ${needs ? 'disabled' : ''}>${needs ? LOCK : ''}<span>${text}</span>${needs ? `<small>${needs}</small>` : ''}</button>`;
  const needs = (field, level, isKnown) => (isKnown ? '' : t('needsResearch', { field: t('field_' + field), n: level }));
  const row = (name, buttons) => `<fieldset><legend>${t('part_' + name)}</legend><div class="choices">${buttons.join('')}</div></fieldset>`;
  find('design-parts').innerHTML = row('body', Object.keys(BODIES).map(name => choice('body', name, t('body_' + name), name === body))) +
    row('weapon', BODIES[body].map(frame => choice('frame', frame, weaponName(frame), frame === design.frame, needs('weapons', FRAMES[frame].research, canUseFrame(company, frame))))) +
    Object.entries(PARTS_FOR).map(([part, { field, choices }]) => row(part, Object.keys(choices).map(name => choice(part, name, t(part + '_' + name), design[part] === name, needs(field, choices[name].research, canUsePart(company, part, name)))))).join('');
}

find('design-parts').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { group, value } = button.dataset, { design } = drawing;
  if (group === 'body') { if (bodyOf(design.frame) !== value) [design.frame] = BODIES[value]; }
  else design[group] = value;
  drawDesigner();
  find('design-parts').querySelector(`[data-group="${group}"][data-value="${value}"]`).focus({ preventScroll: true });
});
find('design-save').addEventListener('click', () => {
  drawing.design.name = find('design-name').value.trim();
  game.company.designs[drawing.i] = drawing.design;
  find('design-dialog').close();
});
find('design-plain').addEventListener('click', () => {
  drawing.design = readyMade()[drawing.i];
  find('design-name').value = '';
  drawDesigner();
});
// Also after Cancel or the Back button: the eight designs count again
find('design-dialog').addEventListener('close', () => { if (view === 'campaign') { changeCompany(); find('hq-page').querySelector(`[data-design="${drawing.i}"]`)?.focus(); } });

/* ---------- Shares ---------- */

const tradeName = ({ type, trade, field }) => (type === 'supplier' ? t('field_' + field).toLowerCase() : t('trade_' + (trade ?? type)));

function companyRow(company, id) {
  const { market } = company, { name, type } = COMPANIES[id], isTaken = company.taken.includes(id), own = sharesOf(company, id), prices = market.prices[id];
  return `<button data-company="${id}" ${isTaken ? 'disabled' : ''}><span><b>${name}</b><small>${tradeName(COMPANIES[id])}${own ? ` · <em>${t('ownedShort', { n: own })}</em>` : ''}</small>
      ${type === 'rival' && !isTaken ? `<i class="stake"><i style="width: ${own / MOST_SHARES.rival * 100}%"></i></i>` : ''}</span>
      ${isTaken ? `<span class="price">${t('yours')}</span>` : `<svg class="row-chart" viewBox="0 0 64 30" aria-hidden="true">${pricePath(prices, 2, 3, 60, 24, prices.at(-1) < prices[0] ? '#ff6b7f' : '#46f0d0')}</svg><span class="price">${price(priceNow(market, id))}<small>${changeText(changeOf(market, id))}</small></span>`}</button>`;
}
function sharesPage(company) {
  const { market } = company, rows = type => COMPANY_IDS.filter(id => COMPANIES[id].type === type).map(id => companyRow(company, id)).join('');
  return `<section class="panel"><p>${t('yourShares', { n: whole(wealthOf(company)) })}</p><label class="option"><input type="checkbox" data-auto="shares" ${company.auto.shares ? 'checked' : ''}><span>${t('autoShares', { reserve: RESERVE })}</span></label></section>` +
    panel(t('news'), newsList(market.news.slice(0, 4)), 'news-panel') +
    ['rival', 'supplier', 'other'].map(type => panel(`${t('type_' + type)}<small>${t('perPercent')}</small>`, `<div class="companies">${rows(type)}</div>${type === 'rival' ? `<p class="soft">${t('aboutFive')}</p>` : ''}`)).join('');
}

let chosenCompany = null;
function openCompany(id) {
  chosenCompany = id;
  find('company-title').textContent = COMPANIES[id].name;
  drawCompany();
  find('company-dialog').showModal();
  find('company-dialog').scrollTop = 0;
}

function drawCompany() {
  const id = chosenCompany, { company } = game, { market } = company, { type, field } = COMPANIES[id], own = sharesOf(company, id), now = priceNow(market, id), most = mostToBuy(company, id);
  const home = type === 'rival' && hasMap(company) ? ' ' + t(canTakeOver(company, id) ? 'homeInReach' : 'needsOffice', { region: regionName(RIVAL_HOMES[id]) }) : '';
  find('company-about').textContent = t('about_' + type, { income: WEEKLY.subsidiary, field: field ? t('field_' + field) : '' }) + home;
  const fact = (name, value) => `<div><dt>${t(name)}</dt><dd>${value}</dd></div>`;
  find('company-facts').innerHTML = fact('perPercent', price(now)) + fact('change', changeText(changeOf(market, id))) + fact('owned', own + '%') + fact('cash', whole(company.cash));
  drawChart(market.prices[id]);
  find('company-gain').textContent = own ? t('gain', { paid: whole(company.shares[id].paid), worth: whole(own * now) }) : '';
  const name = COMPANIES[id].name, amounts = [...new Set([1, 5, 10])];
  const button = (way, n, isOff) => `<button data-trade="${way * n}" ${isOff ? 'disabled' : ''} aria-label="${t(way > 0 ? 'buyMany' : 'sellMany', { n, company: name })}"><b>${n}%</b><small>${whole(n * now)}</small></button>`;
  // The last button is everything you can still buy or sell
  const row = (way, limit) => `<div class="trade"><span>${t(way > 0 ? 'buy' : 'sell')}</span>${amounts.map(n => button(way, n, n > limit)).join('')}${button(way, Math.max(limit, 0), !limit || amounts.includes(limit))}</div>`;
  find('company-trade').innerHTML = row(1, most) + row(-1, own);
  const news = market.news.filter(item => item.id === id);
  find('company-news').innerHTML = news.length ? `<ul class="news">${news.map(item => `<li>${newsText(item)}<small>${weekLabel(company, item.week + 1)}</small></li>`).join('')}</ul>` : `<p>${t('noNews')}</p>`;
}

// One line with the prices. Touch it or use the arrow keys to read a week.
const CHART = { wide: 320, high: 120, left: 34, right: 10, top: 10, bottom: 10 };
let chart = null;                  // { prices, at, xOf, yOf }
function drawChart(prices) {
  const { wide, high, left, right, top, bottom } = CHART, low = Math.min(...prices), peak = Math.max(...prices), room = (peak - low) * .1 || peak * .05;
  const xOf = i => left + i / (prices.length - 1) * (wide - left - right), yOf = value => top + (peak + room - value) / (peak - low + 2 * room) * (high - top - bottom);
  chart = { prices, xOf, yOf, at: prices.length - 1 };
  const grid = [peak, (peak + low) / 2, low].map(value => `<path class="grid" d="M${left} ${yOf(value)}H${wide - right}"/><text x="${left - 5}" y="${yOf(value) + 3.5}">${price(value)}</text>`).join('');
  find('company-chart').innerHTML = `${grid}<path class="line" d="M${prices.map((value, i) => `${xOf(i).toFixed(1)} ${yOf(value).toFixed(1)}`).join('L')}"/><path id="chart-hair" class="hair" d=""/><circle id="chart-dot" class="dot" r="4"/>`;
  find('company-chart').setAttribute('aria-label', t('priceChart', { n: prices.length - 1, now: price(prices.at(-1)) }));
  pointAtWeek(prices.length - 1);
}
function pointAtWeek(at) {
  const { prices, xOf, yOf } = chart, ago = prices.length - 1 - at;
  chart.at = at;
  find('chart-hair').setAttribute('d', `M${xOf(at)} ${CHART.top}V${CHART.high - CHART.bottom}`);
  find('chart-dot').setAttribute('cx', xOf(at));
  find('chart-dot').setAttribute('cy', yOf(prices[at]));
  find('chart-text').textContent = ago ? t('weeksAgo', { n: ago, price: price(prices[at]) }) : t('nowPrice', { price: price(prices[at]) });
}
for (const type of ['pointerdown', 'pointermove']) find('company-chart').addEventListener(type, event => {
  const { left, width } = find('company-chart').getBoundingClientRect(), { xOf, prices } = chart, last = prices.length - 1, x = (event.clientX - left) / width * CHART.wide;
  pointAtWeek(Math.min(last, Math.max(0, Math.round((x - xOf(0)) / (xOf(last) - xOf(0)) * last))));
});
find('company-chart').addEventListener('pointerleave', () => pointAtWeek(chart.prices.length - 1));
find('company-chart').addEventListener('keydown', event => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  pointAtWeek(Math.min(chart.prices.length - 1, Math.max(0, chart.at + step)));
});

find('company-trade').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { trade: count } = button.dataset, { company } = game, id = chosenCompany;
  if (trade(company, id, Number(count))) {
    countCampaign();
    find('company-dialog').close();
    changeCompany();
    return showTakeover(id);
  }
  changeCompany();
  drawCompany();
  find('company-trade').querySelector(`[data-trade="${count}"]:enabled`)?.focus();
});

/* ---------- Big moments ---------- */

// One pop-up for all of them. `then` is what the button does.
let afterMoment = null;
function showMoment(title, text, button = t('goOnPlaying'), then = null) {
  find('moment-title').textContent = title;
  find('moment-text').textContent = text;
  find('moment-next').textContent = button;
  afterMoment = then;
  find('moment-dialog').showModal();
}
find('moment-next').addEventListener('click', () => { find('moment-dialog').close(); afterMoment?.(); });

function showTakeover(id) {
  const { company } = game, { taken, week, missions, lost } = company;
  playSound('done');
  if (taken.length === RIVALS.length) showMoment(t('wonTitle'), t('wonText', { week, missions, lost }));
  else showMoment(t('takenTitle', { company: COMPANIES[id].name }), t('takenText', { income: WEEKLY.subsidiary, n: taken.length }) + (hasMap(company) ? ' ' + t('takenSites', { region: regionName(RIVAL_HOMES[id]) }) : ''));
}
function showBroke() {
  const { week, won, missions } = game.company;
  showMoment(t('brokeTitle'), t('brokeText', { week, won, missions }), t('newCampaign'), () => askLevel('campaign'));
}

/* ---------- Taps ---------- */

const ACTIONS = {
  borrow, payBack,
  worldSize: () => { isWholeWorld = !isWholeWorld; find('hq-page').querySelector('.world-scroll').remove(); },
  fewer: company => { company.scientists = Math.max(0, company.scientists - 1); },
  more: company => { company.scientists = Math.min(mostScientists(company), company.scientists + 1); }
};
find('hq-page').addEventListener('click', event => {
  const world = event.target.closest('.world'), place = event.target.closest('[data-region]');
  if (place) return chooseRegion(place.dataset.region);
  if (world) {
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(world.getScreenCTM().inverse()), region = regionNear(x, y);
    return region ? chooseRegion(region) : undefined;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const { go, offer, field, design, company: id } = button.dataset, { do: action, value } = button.dataset, { company } = game;
  if (go) return goToPage(go);
  if (offer) return openMission(company.offers[offer]);
  if (design) return openDesign(Number(design));
  if (id) return openCompany(id);
  const { open, sell } = button.dataset;
  if (open) openSite(company, open, chosenRegion);
  else if (sell) sellSite(company, sell, chosenRegion);
  else if (action) ACTIONS[action](company, value);
  else if (field) company.focus = field;
  changeCompany();
  (find('hq-page').querySelector(action ? `[data-do="${action}"]${value ? `[data-value="${value}"]` : ''}:enabled` : open || sell ? `[data-${open ? 'sell' : 'open'}="${open ?? sell}"]:enabled` : '.chosen') ?? find('hq-page')).focus?.({ preventScroll: true });
});
find('hq-page').addEventListener('keydown', event => {
  const place = event.target.closest('.world [data-region]');
  if (place && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); chooseRegion(place.dataset.region); }
});
find('hq-page').addEventListener('change', event => {
  const { auto } = event.target.dataset;
  if (!auto) return;
  game.company.auto[auto] = event.target.checked;
  changeCompany();
  find('hq-page').querySelector(`[data-auto="${auto}"]`).focus({ preventScroll: true });
});

find('hq-home').addEventListener('click', () => show('home'));
find('hq-menu').addEventListener('click', () => find('menu-button').click());

/* ---------- From headquarters to a battle and back ---------- */

function openMission(offer) {
  chooseOffer(offer);
  chosen = 0;
  showWholeMap();
  show('mission');
}

// The report is read: the week ends. Whoever goes back before that gets here too, because the battle has already counted.
function backToHq() {
  const before = game.company.taken.length;
  if (game.company.isFought) endWeek();
  show('campaign');
  const { company } = game;
  if (company.isOver) showBroke();
  else if (company.taken.length > before) showTakeover(company.taken.at(-1));
}
