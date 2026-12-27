/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sound.js: short sounds. There are no sound files: the browser makes every sound itself,
  from a tone that slides up or down like in an old game computer, or from noise (a hiss) through a filter.
*/

let speaker = null, hiss = null;

// Browsers only allow sound after a tap, so screen.js calls this at the first touch.
function wakeSound() {
  if (!settings.sound) return;
  try {
    speaker ??= new AudioContext();
    if (speaker.state === 'suspended') speaker.resume();
    if (hiss) return;
    hiss = speaker.createBuffer(1, speaker.sampleRate / 2, speaker.sampleRate);
    const samples = hiss.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  } catch { speaker = null; }                  // no sound here, the game goes on without
}

// tone: from one height to another, in hertz. hiss: the middle of the filter, in hertz.
// Times in seconds, volume from 0 to 1. `gap` is the least time between two of the same sound.
const SOUNDS = {
  shot:      { hiss: 1400, time: .09, volume: .22 },
  enemyShot: { hiss: 700, time: .16, volume: .3 },
  strike:    { hiss: 3800, time: .06, volume: .12 },
  wire:      { tone: [320, 980], time: .16, volume: .07, shape: 'sawtooth' },
  caught:    { tone: [900, 220], time: .14, volume: .09, shape: 'square' },
  pulled:    { tone: [140, 60], time: .14, volume: .12 },
  hit:       { tone: [210, 110], time: .06, volume: .05, gap: .05 },
  slam:      { hiss: 220, time: .35, volume: .5 },
  chest:     { tone: [440, 1320], time: .35, volume: .06 },
  streetBeaten: { tone: [392, 784], time: .4, volume: .06, later: .15 },
  fuse:      { tone: [700, 1100], time: .12, volume: .05 },
  blast:     { hiss: 160, time: .5, volume: .6 },
  ride:      { tone: [180, 520], time: .7, volume: .07 },
  hurt:      { tone: [170, 70], time: .2, volume: .13 },
  beaten:    { tone: [260, 70], time: .26, volume: .09 },
  page:      { tone: [660, 990], time: .16, volume: .05, later: .1 },
  down:      { tone: [240, 50], time: .8, volume: .12 },
  won:       { tone: [523, 1046], time: .6, volume: .07 }
};
const lastPlayed = {};

function playSound(name) {
  const sound = SOUNDS[name];
  if (!sound || !settings.sound || speaker?.state !== 'running') return;
  const now = speaker.currentTime, start = now + (sound.later ?? 0), end = start + sound.time;
  if (now - (lastPlayed[name] ?? -1) < (sound.gap ?? .03)) return;
  lastPlayed[name] = now;

  const volume = speaker.createGain();
  volume.gain.setValueAtTime(sound.volume, start);
  volume.gain.exponentialRampToValueAtTime(.001, end);
  volume.connect(speaker.destination);
  let source;
  if (sound.tone) {
    source = speaker.createOscillator();
    source.type = sound.shape ?? 'square';
    source.frequency.setValueAtTime(sound.tone[0], start);
    source.frequency.exponentialRampToValueAtTime(sound.tone[1], end);
    source.connect(volume);
  } else {
    const filter = speaker.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = sound.hiss;
    source = speaker.createBufferSource();
    source.buffer = hiss;
    source.connect(filter).connect(volume);
  }
  source.start(start);
  source.stop(end);
}
