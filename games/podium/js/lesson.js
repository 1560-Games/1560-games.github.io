/*
  1560 Games Pits and Podiums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lesson.js: the first race, in which Tijl the owl explains one thing at a time.
  It is a normal race on a fixed track, without rain or bad luck: see `lesson` in game.js. Here are only the words
  of the owl and when they come. The race stands still while the owl speaks.

  A step:
    phase    where in the game it belongs: 'base', 'grid', 'race' or 'result', see game.js
    text     a key in texts.js
    at       what the owl points at
    after    the step waits until this is true
    isDone   what you have to do. A step without it has a Next button, or `goes`: then the large button below goes on
    over     where the words stand in the race: on the buttons, if you do not need those now. Otherwise on the map
  If you are quicker than the owl, a step that is already done is left out.
*/
const PHASES = ['base', 'grid', 'race', 'result'];
const pupil = seat => game.world.race.cars[seat];
const stopsSoon = seat => Boolean(pupil(seat).box || pupil(seat).pit || pupil(seat).stops);
const mustStop = seat => (settings.advice === false ? pupil(seat).wear > .65 : advice[seat].lap !== null && advice[seat].lap <= 1);

const LESSON = [
  { phase: 'base', text: 'lessonHello' },
  { phase: 'base', text: 'lessonWing', at: '.stepper, #main-button', goes: true },
  { phase: 'grid', text: 'lessonTyres', at: '.start-car:first-of-type [data-tyre="soft"]', isDone: () => pupil(0).tyre === 'soft' },
  { phase: 'grid', text: 'lessonHold', at: '.start-car:first-of-type .tyre-choice', isDone: () => settings.knowsHold },
  { phase: 'grid', text: 'lessonStart', at: '#main-button', goes: true },
  { phase: 'race', text: 'lessonMap', at: '#ranking', after: () => game.world.race.now > 20, over: '.controls' },
  { phase: 'race', text: 'lessonPush', at: '#car-0 [data-tempo="push"]', after: () => pupil(0).lap >= 1, isDone: () => pupil(0).tempo === 'push' },
  { phase: 'race', text: 'lessonPit', at: '#car-0 .pit, #car-0 [data-tyre="medium"]', after: () => pupil(0).wear > .5, isDone: () => stopsSoon(0) },
  { phase: 'race', text: 'lessonBack', at: '#car-0 [data-tempo="normal"], #speeds', after: () => pupil(0).stops > 0, isDone: () => pupil(0).stops > 0 && pupil(0).tempo !== 'push' },
  { phase: 'race', text: 'lessonOwl', at: '#car-1 .advice, #car-1 .pit', after: () => mustStop(1), isDone: () => stopsSoon(1) },
  { phase: 'result', text: 'lessonResult', at: '#main-button', goes: true }
];

let lessonNow = null;               // the step that is on the screen. The race stands still for it
let pointedFor = null;              // the step that we already scrolled to

// Every change of the screen ends here: which step is it now?
function checkLesson() {
  const isOn = game?.mode === 'lesson' && view === 'lesson', phase = game?.world.phase;
  let step = null;
  if (isOn) {
    game.step ??= 0;
    const isPast = ({ phase: its, isDone }) => PHASES.indexOf(its) < PHASES.indexOf(phase) || (its === phase && isDone?.());
    while (LESSON[game.step] && isPast(LESSON[game.step])) game.step++;
    step = LESSON[game.step];
    if (step && (step.phase !== phase || step.after?.() === false)) step = null;
  }
  lessonNow = step ?? null;
  const bubble = find('lesson');
  bubble.hidden = !step;
  for (const element of document.querySelectorAll('.pointed')) if (!step?.at || !element.matches(step.at)) element.classList.remove('pointed');
  if (!step) { pointedFor = null; return; }
  const home = document.querySelector(phase === 'race' ? step.over ?? '.race' : '#between');
  if (bubble.parentElement !== home) home.prepend(bubble);
  setText('lesson-text', t(step.text));
  find('lesson-next').hidden = Boolean(step.isDone || step.goes);
  const targets = step.at ? [...document.querySelectorAll(step.at)] : [];
  for (const target of targets) target.classList.add('pointed');
  if (pointedFor !== step) { pointedFor = step; targets.find(target => target.closest('#panel'))?.scrollIntoView({ block: 'center' }); }
}

find('lesson-next').addEventListener('click', () => {
  game.step++;
  game.seconds = Math.max(1, game.seconds);
  playSound('click');
  saveGame();
  if (game.world.phase === 'race') goOn();
  checkLesson();
});

// The lesson does not count in the statistics, so it has its own end
function endLesson() {
  game.finished = true;
  saveGame();
  show('home');
}

function openLesson(event) {
  event.stopPropagation();          // the start screen would look for a way to play in this button
  wakeSound();
  if (canContinue(readSavedGame('lesson'))) continueGame('lesson');
  else newGame('lesson', 'easy');
}
for (const id of ['lesson-button', 'lesson-again']) find(id).addEventListener('click', openLesson);

// On the start screen the lesson stands on top for who has never finished a race, and below the rest for the others
function placeLesson() {
  const isNew = !readStatistics().length && !load(saveKey('lesson'))?.finished;
  if (isNew) find('mode-list').before(find('lesson-button'));
  else find('variants-button').after(find('lesson-button'));
}
