/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  machines.js: the drawn machines, eight for each level, and the empty rooms of the other ways to play.
  What a machine is, stands at the top of rules.js. x goes to the right (0 to 12), y goes down (0 to 14).
  tests/test-rules.js checks that every solution works, and that nothing rings by itself.
  Often there are many other solutions. A tray may also hold a part that you do not need.
*/

const EASY = [
  {
    things: [
      { kind: 'ball', x: 2.5, y: 1.25 },
      { kind: 'plank', x: 7, y: 7, turn: 11 },
      { kind: 'bell', x: 4, y: 12.5 }
    ],
    tray: { plank: 1 },
    solution: [{ kind: 'plank', x: 1.75, y: 12.75, turn: 3 }]
  },
  {
    things: [
      { kind: 'ball', x: 1.5, y: 2 },
      { kind: 'plank', x: 1.75, y: 5, turn: 2 },
      { kind: 'wall', x: 6.5, y: 8.25, wide: 8, high: 0.5 },
      { kind: 'domino', x: 4.5, y: 7.25 },
      { kind: 'domino', x: 5.5, y: 7.25 },
      { kind: 'domino', x: 7.5, y: 7.25 },
      { kind: 'domino', x: 8.5, y: 7.25 },
      { kind: 'ball', x: 9.75, y: 7.5 },
      { kind: 'bell', x: 11, y: 12.5 }
    ],
    tray: { domino: 1 },
    solution: [{ kind: 'domino', x: 6.25, y: 6 }]
  },
  {
    things: [
      { kind: 'ball', x: 2, y: 1.25 },
      { kind: 'wall', x: 5, y: 11, wide: 0.5, high: 6 },
      { kind: 'bell', x: 8.5, y: 8 }
    ],
    tray: { trampoline: 1 },
    solution: [{ kind: 'trampoline', x: 1.25, y: 5, turn: 1 }]
  },
  {
    things: [
      { kind: 'ball', x: 3, y: 1.25 },
      { kind: 'bell', x: 9, y: 11 },
      { kind: 'wall', x: 6, y: 13.75, wide: 12, high: 0.5 }
    ],
    tray: { fan: 1 },
    solution: [{ kind: 'fan', x: 0.75, y: 0.75, turn: 1 }]
  },
  {
    things: [
      { kind: 'ball', x: 2.5, y: 6.5 },
      { kind: 'wall', x: 1.75, y: 8.75, wide: 2.5, high: 0.5 },
      { kind: 'wall', x: 7.5, y: 8.75, wide: 3, high: 0.5 },
      { kind: 'bell', x: 11, y: 11.5 }
    ],
    tray: { belt: 1 },
    solution: [{ kind: 'belt', x: 3.75, y: 7.75 }]
  },
  {
    things: [
      { kind: 'balloon', x: 2.5, y: 12.5 },
      { kind: 'wall', x: 2.5, y: 3, wide: 4, high: 0.5 },
      { kind: 'bell', x: 10, y: 1.5 }
    ],
    tray: { plank: 1 },
    solution: [{ kind: 'plank', x: 3, y: 9.5, turn: 10 }]
  },
  {
    things: [
      { kind: 'ball', x: 9.5, y: 1.25 },
      { kind: 'wall', x: 6, y: 5.5, wide: 0.5, high: 5 },
      { kind: 'basket', x: 2.5, y: 13.25 },
      { kind: 'plank', x: 4.5, y: 9.5, turn: 11 }
    ],
    tray: { plank: 2 },
    solution: [{ kind: 'plank', x: 10.75, y: 11, turn: 9 }, { kind: 'plank', x: 5.5, y: 13.25, turn: 1 }]
  },
  {
    things: [
      { kind: 'ball', x: 3.5, y: 1 },
      { kind: 'crate', x: 6.5, y: 11.75 },
      { kind: 'wall', x: 6.5, y: 12.5, wide: 2, high: 0.5 },
      { kind: 'bell', x: 6.25, y: 8 }
    ],
    tray: { seesaw: 1 },
    solution: [{ kind: 'seesaw', x: 2.75, y: 3.75 }]
  }
];

const MEDIUM = [
  {
    things: [
      { kind: 'ball', x: 2, y: 1.25 },
      { kind: 'button', x: 9, y: 13.75 },
      { kind: 'wall', x: 3, y: 8.25, wide: 3, high: 0.5 },
      { kind: 'ball', x: 3, y: 7.5 },
      { kind: 'fan', x: 0.75, y: 7.5, waits: true },
      { kind: 'bell', x: 8, y: 10.5 }
    ],
    tray: { plank: 2 },
    solution: [{ kind: 'plank', x: 2.75, y: 3.25, turn: 8 }]
  },
  {
    things: [
      { kind: 'ball', x: 6, y: 1.25 },
      { kind: 'bell', x: 2, y: 7 },
      { kind: 'bell', x: 10, y: 11.5 }
    ],
    tray: { plank: 1, trampoline: 1 },
    solution: [{ kind: 'plank', x: 6, y: 4.25, turn: 9 }, { kind: 'trampoline', x: 1, y: 13, turn: 3 }]
  },
  {
    things: [
      { kind: 'ball', x: 1.5, y: 1.25 },
      { kind: 'wall', x: 6, y: 10.5, wide: 0.5, high: 7 },
      { kind: 'basket', x: 9.5, y: 13.25 }
    ],
    tray: { trampoline: 1, plank: 1 },
    solution: [{ kind: 'trampoline', x: 1, y: 7.75, turn: 2 }]
  },
  {
    things: [
      { kind: 'ball', x: 10.5, y: 1.25 },
      { kind: 'plank', x: 10.75, y: 4.25, turn: 10 },
      { kind: 'wall', x: 5.5, y: 7.25, wide: 8, high: 0.5 },
      { kind: 'domino', x: 7.5, y: 6.25 },
      { kind: 'domino', x: 5.5, y: 6.25 },
      { kind: 'domino', x: 3.5, y: 6.25 },
      { kind: 'ball', x: 2.25, y: 6.5 },
      { kind: 'bell', x: 1, y: 12.5 },
      { kind: 'bell', x: 8, y: 12 }
    ],
    tray: { domino: 2, plank: 1 },
    solution: [{ kind: 'plank', x: 10.25, y: 13.25, turn: 1 }, { kind: 'domino', x: 10.75, y: 7.25 }, { kind: 'domino', x: 2.25, y: 13.25 }]
  },
  {
    things: [
      { kind: 'balloon', x: 6, y: 12.5 },
      { kind: 'wall', x: 6, y: 8, wide: 3.5, high: 0.5 },
      { kind: 'wall', x: 6, y: 2.5, wide: 5, high: 0.5 },
      { kind: 'bell', x: 2, y: 1.25 }
    ],
    tray: { plank: 1, fan: 1 },
    solution: [{ kind: 'plank', x: 5, y: 11.75, turn: 8 }, { kind: 'fan', x: 8, y: 8.75, turn: 21 }]
  },
  {
    things: [
      { kind: 'ball', x: 8, y: 1.25 },
      { kind: 'seesaw', x: 5, y: 12.5 },
      { kind: 'ball', x: 3.25, y: 12.25 },
      { kind: 'bell', x: 2, y: 8 }
    ],
    tray: { plank: 2 },
    solution: [{ kind: 'plank', x: 7, y: 3.25, turn: 10 }]
  },
  {
    things: [
      { kind: 'ball', x: 1.5, y: 9 },
      { kind: 'wall', x: 1.75, y: 12.75, wide: 3, high: 0.5 },
      { kind: 'wall', x: 6, y: 10.5, wide: 0.5, high: 4 },
      { kind: 'bell', x: 9.5, y: 7.5 }
    ],
    tray: { fan: 2, trampoline: 1 },
    solution: [{ kind: 'trampoline', x: 1.75, y: 10.75, turn: 2 }, { kind: 'fan', x: 3.25, y: 11.25, turn: 18 }]
  },
  {
    things: [
      { kind: 'ball', x: 3, y: 1.25 },
      { kind: 'button', x: 2, y: 13.75 },
      { kind: 'belt', x: 7, y: 9, waits: true },
      { kind: 'ball', x: 7, y: 8 },
      { kind: 'basket', x: 10.5, y: 13.25 }
    ],
    tray: { plank: 1, trampoline: 1 },
    solution: [{ kind: 'plank', x: 3, y: 9.75, turn: 9 }]
  }
];

const HARD = [
  {
    things: [
      { kind: 'ball', x: 1.5, y: 1.25 },
      { kind: 'button', x: 6, y: 13.75 },
      { kind: 'balloon', x: 2, y: 10 },
      { kind: 'wall', x: 2, y: 9, wide: 2.5, high: 0.5 },
      { kind: 'fan', x: 0.75, y: 10, waits: true },
      { kind: 'bell', x: 10, y: 2 },
      { kind: 'bell', x: 10.5, y: 12.5 }
    ],
    tray: { plank: 3, fan: 1 },
    solution: [{ kind: 'plank', x: 1.25, y: 7.25, turn: 3 }, { kind: 'plank', x: 11, y: 8.5, turn: 4 }, { kind: 'fan', x: 5, y: 1.75, turn: 1 }]
  },
  {
    things: [
      { kind: 'ball', x: 6, y: 1.25 },
      { kind: 'wall', x: 6, y: 4.25, wide: 2, high: 0.5 },
      { kind: 'bell', x: 1.25, y: 8 },
      { kind: 'bell', x: 10.75, y: 8 },
      { kind: 'ball', x: 6, y: 7 },
      { kind: 'wall', x: 6, y: 8, wide: 2, high: 0.5 }
    ],
    tray: { fan: 2, trampoline: 2 },
    solution: [{ kind: 'fan', x: 8, y: 2.75, turn: 13 }, { kind: 'fan', x: 3.25, y: 6.5, turn: 1 }, { kind: 'trampoline', x: 8.5, y: 8.75, turn: 13 }]
  },
  {
    things: [
      { kind: 'ball', x: 1.5, y: 1.25 },
      { kind: 'wall', x: 6, y: 11, wide: 0.5, high: 6 },
      { kind: 'basket', x: 10, y: 13.25 },
      { kind: 'bell', x: 3, y: 9.5 },
      { kind: 'wall', x: 6, y: 13.75, wide: 1, high: 0.5 }
    ],
    tray: { trampoline: 2, plank: 1, fan: 1 },
    solution: [{ kind: 'fan', x: 1, y: 5, turn: 13 }, { kind: 'trampoline', x: 3, y: 11.5, turn: 1 }]
  },
  {
    things: [
      { kind: 'ball', x: 8.75, y: 1.25 },
      { kind: 'fan', x: 10.75, y: 7, turn: 12 },
      { kind: 'plank', x: 2, y: 7.5, turn: 10 },
      { kind: 'bell', x: 5, y: 8 }
    ],
    tray: { trampoline: 2, belt: 1 },
    solution: [{ kind: 'trampoline', x: 8.5, y: 12.5, turn: 22 }, { kind: 'belt', x: 1.5, y: 10.5, turn: 12 }, { kind: 'trampoline', x: 4, y: 12 }]
  },
  {
    things: [
      { kind: 'ball', x: 2.75, y: 1.25 },
      { kind: 'plank', x: 5, y: 8.25, turn: 2 },
      { kind: 'bell', x: 11, y: 9.25 }
    ],
    tray: { belt: 1, fan: 1, trampoline: 1 },
    solution: [{ kind: 'belt', x: 2.75, y: 6.75 }, { kind: 'fan', x: 5.75, y: 9.75 }, { kind: 'trampoline', x: 9.75, y: 12.5, turn: 2 }]
  },
  {
    things: [
      { kind: 'ball', x: 8.75, y: 1.25 },
      { kind: 'belt', x: 9, y: 3.75, turn: 12 },
      { kind: 'bell', x: 1.25, y: 6.25 }
    ],
    tray: { plank: 2, trampoline: 1 },
    solution: [{ kind: 'plank', x: 7, y: 5, turn: 10 }, { kind: 'plank', x: 4.75, y: 7, turn: 9 }, { kind: 'trampoline', x: 2, y: 10.5, turn: 22 }]
  },
  {
    things: [
      { kind: 'ball', x: 5.5, y: 1.25 },
      { kind: 'bell', x: 9, y: 5.75 }
    ],
    tray: { fan: 1, trampoline: 1, belt: 1 },
    solution: [{ kind: 'fan', x: 3.5, y: 6.75, turn: 23 }, { kind: 'trampoline', x: 6.5, y: 11.25, turn: 1 }, { kind: 'belt', x: 10.5, y: 7.75 }]
  },
  {
    things: [
      { kind: 'ball', x: 2, y: 1.25 },
      { kind: 'wall', x: 8.75, y: 11.5, wide: 5, high: 0.5 },
      { kind: 'domino', x: 8.75, y: 10.5 },
      { kind: 'domino', x: 7.75, y: 10.5 },
      { kind: 'ball', x: 6.75, y: 10.75 },
      { kind: 'bell', x: 3.25, y: 11.5 }
    ],
    tray: { trampoline: 2, fan: 1 },
    solution: [{ kind: 'trampoline', x: 1.75, y: 4, turn: 2 }, { kind: 'fan', x: 8.5, y: 5.25 }, { kind: 'trampoline', x: 5.75, y: 12.25 }]
  }
];

// Rooms with a full tray. No solution, so no hints: every way is good.
const FULL_TRAY = { plank: 5, trampoline: 3, belt: 2, fan: 2, domino: 6, seesaw: 1, crate: 1, ball: 1 };
const FIELDS = {
  attic: { things: [{ kind: 'ball', x: 1.5, y: 1.25 }, { kind: 'bell', x: 10.5, y: 12.5 }], tray: FULL_TRAY },
  cellar: {
    things: [
      { kind: 'ball', x: 1.5, y: 1.25 }, { kind: 'wall', x: 3.75, y: 5, wide: 6, high: .5 },
      { kind: 'wall', x: 8.25, y: 9.5, wide: 6, high: .5 }, { kind: 'bell', x: 1.5, y: 12.5 }
    ],
    tray: FULL_TRAY
  },
  shed: {
    things: [
      { kind: 'ball', x: 6, y: 1.25 }, { kind: 'wall', x: 6, y: 5, wide: 3, high: .5 }, { kind: 'button', x: 1.5, y: 13.75 },
      { kind: 'fan', x: 6, y: 13.25, turn: 18, waits: true }, { kind: 'wall', x: 6, y: 9, wide: .5, high: 4 },
      { kind: 'bell', x: 11, y: 4 }
    ],
    tray: FULL_TRAY
  },
  free: {
    things: [],
    tray: { ball: 3, balloon: 2, plank: 8, trampoline: 4, belt: 4, fan: 4, domino: 12, seesaw: 2, crate: 3, bell: 3, basket: 1 },
    own: [{ kind: 'ball', x: 2, y: 1.5 }, { kind: 'bell', x: 9.5, y: 11 }]
  }
};
