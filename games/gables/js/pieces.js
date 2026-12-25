/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  pieces.js: the roofs, in pieces, and the streets that are made of them.

  A piece is a list of texts. Every letter is one square, and you can change a piece by typing other letters:
    .  air                         #  a house: everything below it is house too
    =  a washing line or plank: you can jump on it from below
    ^  an awning: it throws you up high
    b  a loose board: it falls a moment after you step on it, and comes back
    M  a hoist that goes left and right      m  a hoist that goes up and down     (both are three squares wide)
    c  a chimney                   C  a chimney that blows out hot steam now and then
    o  a fish
    p  a pigeon    g  a gull, flies to and fro    d  a dog, runs at you when it sees you
  The first and the last two letters of the lowest roof line must be #, so that the pieces fit together.
  rank: how hard it is, from 1 to 5. noRun: not possible for a cat that cannot stop, see the way to play On the run. After a change, run tests/test-rules.js: it tries if the cat can still get through.
*/

const PIECES = {
  start:    { rank: 0, rows: ['..............', '..........c...', '##############'] },
  finish:   { rank: 0, rows: ['..........F...', '..............', '..............', '....########..', '..############', '##############'] },

  // Easy: walking, small gaps, steps
  flat:     { rank: 1, rows: ['......oo......', '....o....o....', '..............', '##############'] },
  gap:      { rank: 1, rows: ['.....oo......', '....o..o.....', '.............', '#####..######'] },
  gaps:     { rank: 1, rows: ['.....oo....oo....', '.................', '.................', '#####..####..####'] },
  steps:    { rank: 1, rows: ['........oo........', '..................', '.......####.......', '......######......', '...o.########.o...', '....##########....', '##################'] },
  low:      { rank: 1, rows: ['................', '................', '####........####', '.....o.oo.o.....', '....########....'] },
  pigeon:   { rank: 1, rows: ['.......ooo......', '................', '.........p......', '################'] },
  chimneys: { rank: 1, rows: ['.....o....o.....', '................', '.....c....c.....', '################'] },
  line:     { rank: 1, rows: ['......oooo......', '................', '.....======.....', '................', '#####......#####'] },

  // A bit harder: longer gaps, awnings, more birds
  awning:   { rank: 2, rows: ['.........oo........', '.........oo........', '...................', '........####.......', '........####.......', '........####.......', '........####.......', '........####.......', '####..^^###########'] },
  lines:    { rank: 2, rows: ['.........oo........', '...................', '........====.......', '.....oo......oo....', '....===.....===....', '...................', '###.............###'] },
  twin:     { rank: 2, rows: ['......oo......oo......', '......................', '.....####....####.....', '....######..######....', '...################...', '######################'] },
  pair:     { rank: 2, rows: ['......o.......o......', '.....................', '.....p......p........', '#######...###########'] },
  steam:    { rank: 2, noRun: true, rows: ['.......o........', '................', '................', '.......C........', '################'] },
  gull:     { rank: 2, rows: ['......ooo.......', '................', '......g.........', '................', '#####...########'] },
  loose:    { rank: 2, rows: ['.....oo.oo......', '................', '................', '####bbb.bbb#####'] },
  valley:   { rank: 2, rows: ['................', '......oooo......', '................', '####........####', '......====......', '....p...oo......', '..############..'] },

  // Harder: hoists, dogs, steam that you must time
  hoist:    { rank: 3, noRun: true, rows: ['.......ooooo.......', '...................', '...................', '####.....M.....####'] },
  lift:     { rank: 3, noRun: true, rows: ['..........oo........', '....................', '.........####.......', '.....o...####.......', '.....o...####.......', '.....m...####.......', '.........####.......', '.........####.......', '###......###########'] },
  dog:      { rank: 3, rows: ['......o....o........', '....................', '.....===..===.......', '....................', '...........d........', '####################'] },
  steams:   { rank: 3, noRun: true, rows: ['.....o...o...o......', '....................', '....................', '.....C...C...C......', '####################'] },
  climb:    { rank: 3, rows: ['............oo.......', '............===......', '.....................', '........===..........', '.........o...........', '.....===......===....', '.....................', '####.............####'] },
  birds:    { rank: 3, noRun: true, rows: ['.....oo....oo......', '.........g.........', '...................', '......p......p.....', '#####...####...####'] },
  posts:    { rank: 3, rows: ['.....o...o...o.....', '...................', '...................', '####.##..#..##.####'] },
  wide:     { rank: 3, rows: ['.....oooo.......', '................', '................', '#####....#######'] },

  // Hard
  hoists:   { rank: 4, noRun: true, rows: ['.......o..........o......', '.........................', '.........................', '####.....M......M....####'] },
  boards:   { rank: 4, rows: ['.....o..o..o..o.....', '....................', '....................', '####bb..bb..bb..####'] },
  kennel:   { rank: 4, rows: ['.....o........o......', '.....................', '....c...d........c...', '#####################'] },
  storm:    { rank: 4, rows: ['.....o....o....o....', '.....g........g.....', '....................', '....................', '####..##...##..#####'] },
  bounce:   { rank: 4, rows: ['.......o........o.......', '.......o........o.......', '........................', '........................', '...........##...........', '...........##...........', '...........##...........', '####..^^...##...^^...###'] },
  tower:    { rank: 4, rows: ['............oo........', '......................', '...........####.......', '...........####.......', '.......==..####.......', '...........####.......', '....==.....####.......', '...........####...p...', '####.......###########'] },
  hotline:  { rank: 5, noRun: true, rows: ['......o.....o.....o.....', '........................', '........................', '......C.....C.....C.....', '####..##..b.##.b..######'] },
  gauntlet: { rank: 5, noRun: true, rows: ['.....o......o......o....', '.........g..............', '........................', '................d.......', '####bb...M....##########'] }
};

// The twelve streets of the journey: which pieces, and the colours, see draw-screen.js
const STREETS = {
  baker:   { look: 'morning', pieces: ['flat', 'gap', 'chimneys', 'steps', 'gaps', 'low'] },
  mill:    { look: 'morning', pieces: ['gap', 'steps', 'pigeon', 'line', 'flat', 'gaps', 'twin'] },
  market:  { look: 'noon', pieces: ['pigeon', 'awning', 'gaps', 'line', 'pair', 'steps', 'low'] },
  canal:   { look: 'noon', pieces: ['lines', 'gap', 'gull', 'line', 'valley', 'gaps', 'lines'] },
  smith:   { look: 'evening', pieces: ['chimneys', 'steam', 'twin', 'pair', 'steam', 'awning', 'steps', 'gull'] },
  weaver:  { look: 'evening', pieces: ['lines', 'loose', 'pigeon', 'climb', 'gull', 'line', 'loose', 'twin'] },
  hoist:   { look: 'noon', pieces: ['gap', 'hoist', 'pair', 'lift', 'valley', 'wide', 'hoist', 'awning'] },
  dog:     { look: 'morning', pieces: ['dog', 'steps', 'birds', 'loose', 'dog', 'awning', 'posts', 'steam'] },
  church:  { look: 'snow', pieces: ['twin', 'steams', 'lift', 'birds', 'climb', 'wide', 'steams', 'tower'] },
  chimney: { look: 'snow', pieces: ['steam', 'boards', 'steams', 'kennel', 'posts', 'steams', 'hoist', 'loose', 'twin'] },
  harbour: { look: 'evening', pieces: ['hoists', 'storm', 'climb', 'bounce', 'boards', 'gull', 'hoist', 'storm', 'lines'] },
  belfry:  { look: 'night', pieces: ['tower', 'gauntlet', 'steams', 'bounce', 'kennel', 'hotline', 'hoists', 'storm', 'boards', 'tower'] }
};
