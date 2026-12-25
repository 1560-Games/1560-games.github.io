/*
  Palisade, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'palisade';

// the id is width x height, n = how many squares every area has.
const LEVELS = { easy: '5x5n5', medium: '6x8n6', hard: '8x10n8', expert: '9x12n9' };

const describe = (level, id) => `${sizeOf(id)}, ${t('areasOf', { n: Number(id.match(/n(\d+)/)[1]) })}`;

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', describe, levels: LEVELS },
  fours:   { about: 'aboutFours', describe, variant: true, levels: { easy: '4x6n4', medium: '6x8n4', hard: '8x10n4' } },
  largeAreas: { about: 'aboutLargeAreas', describe, variant: true, levels: { easy: '6x6n12', medium: '8x8n16', hard: '10x10n20' } },
  giant:   { about: 'aboutGiantMode', describe, variant: true, levels: { giant: '12x15n10' } }
};

const INPUT = { between: true };

const LOOK = {
  smallest: 28,
  crop: .35,
  count: 'squaresPerArea',
  countInfo: id => ({ n: Number(id.match(/n(\d+)/)[1]) }),
  colours: [
    'var(--paper)',        // paper
    'var(--same)',         // flash at the end
    'var(--ink)',          // numbers and borders
    'var(--maybe)',        // here may be a border
    'var(--no-border)',    // no border here
    'var(--wrong)'         // mistakes
  ]
};
