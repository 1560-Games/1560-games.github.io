/*
  Ribbons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: what you may do on the board, when it is solved, and the hints. logic-own-board.js uses RULES.

  A state is { shape, colours, dots, paths }:
    shape    the board, see generator.js
    colours  the solution: the colour of every square
    dots     the colour of the dot on every square, or -1
    paths    for every colour the squares of its ribbon, starting at one of its dots. [] if there is none
  A move is [colour, square, square...]: the new ribbon of that colour. Only [colour] takes the ribbon away.
*/

const RULES = {
  start(id) {
    const { shape, colours } = readBoard(id);
    return { shape, colours, dots: dotsOf(shape, colours), paths: Array.from({ length: Math.max(...colours) + 1 }, () => []) };
  },

  apply(state, [colour, ...cells]) {
    const { shape, dots, paths } = state;
    const good = paths[colour] && cells.every((cell, place) => {
      if (cells.indexOf(cell) !== place) return false;                   // twice over the same square
      if (place === 0) return dots[cell] === colour;
      const isLast = place === cells.length - 1;
      return shape.neighbours[cells[place - 1]].includes(cell) && (dots[cell] < 0 || (isLast && dots[cell] === colour));
    });
    const path = cells.length > 1 ? cells : [];
    if (!good || path.join() === paths[colour].join()) return null;
    return { ...state, paths: layPath(paths, colour, path) };
  },

  isSolved: state => RULES.count(state) === 0 && state.paths.every((_, colour) => isConnected(state, colour)),

  // How many squares are still empty? A dot without a ribbon counts too.
  count: ({ shape, paths }) => shape.count - paths.flat().length,

  // First a ribbon that leaves the solution, and otherwise the shortest ribbon that is not finished
  hint(state) {
    const { shape, paths } = state;
    const solution = paths.map((path, colour) => solutionPath(state, colour, path[0]));
    for (const [colour, path] of paths.entries()) {
      const wrong = path.findIndex((cell, place) => cell !== solution[colour][place]);
      if (wrong >= 0) return { mistake: true, move: [colour, ...path.slice(0, wrong)], place: placeOf(shape, path[wrong]) };
    }
    const next = solution.map((path, colour) => ({ path, colour })).filter(({ colour }) => !isConnected(state, colour))
      .sort((one, two) => one.path.length - two.path.length)[0];
    return next ? { move: [next.colour, ...next.path], place: placeOf(shape, next.path[0]) } : null;
  }
};

// Lays a ribbon. The ones it crosses are cut off there; what is left of them starts at their own dot.
function layPath(paths, colour, path) {
  return paths.map((other, number) => {
    if (number === colour) return path;
    const cut = other.findIndex(cell => path.includes(cell));
    return cut < 0 ? other : cut < 2 ? [] : other.slice(0, cut);
  });
}

const isConnected = ({ dots, paths }, colour) => paths[colour].length > 1 && dots[paths[colour].at(-1)] === colour;

// How a ribbon runs in the solution, from the dot `start` (or from its first dot)
function solutionPath({ shape, colours, dots }, colour, start = dots.indexOf(colour)) {
  const path = [start];
  for (;;) {
    const next = shape.neighbours[path.at(-1)].find(cell => colours[cell] === colour && !path.includes(cell));
    if (next === undefined) return path;
    path.push(next);
  }
}
