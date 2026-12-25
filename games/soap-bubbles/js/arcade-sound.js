/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-sound.js: short sounds. There are no sound files: the browser makes every sound itself,
  from a tone that slides up or down, or from noise (a hiss) through a filter.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  A game lists its sounds in SOUNDS, in its screen.js. The names are those of the events in rules.js:
    eat: { tone: [440, 880], time: .1, volume: .06 }
  tone: from one height to another, in hertz. Or hiss: the middle of the filter, in hertz.
  time in seconds, volume from 0 to 1, shape: 'square' (standard), 'triangle', 'sine' or 'sawtooth'.
*/

let speaker = null, hiss = null;

// Browsers only allow sound after a tap, so arcade-screen.js calls this at every touch.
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

const lastPlayed = {};

function playSound(name) {
  const sound = SOUNDS[name];
  if (!sound || !settings.sound || speaker?.state !== 'running') return;
  const start = speaker.currentTime, end = start + sound.time;
  if (start - (lastPlayed[name] ?? -1) < .03) return;       // two at once would only be louder
  lastPlayed[name] = start;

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
