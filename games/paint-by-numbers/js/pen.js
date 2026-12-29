/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  pen.js: the drawing tools for blocks.js and scenes.js.
  A drawing is 300 wide and 400 high, whatever the size of the screen. Shapes are lists of points [x, y].
  The pen has two sides:
    pen.fill(colour, shape, ...)     a coloured shape. It becomes an area to paint, as far as nothing is drawn over it.
                                     Several shapes together make one area, such as the bumps of a cloud.
    pen.fillOn([shape], colour, ...) the same, but only on top of those shapes, such as a stripe on a boat
    pen.ink(width, line, ...)        a thin dark line that is already there, such as the bars of a window
*/

const DRAWING_WIDTH = 300, DRAWING_HEIGHT = 400;

/* ---------- Chance ----------
   The same number always gives the same row of "random" values, so picture 12 is the same for everybody. */

function makeDice(seed) {
  const roll = () => {                                      // the generator "mulberry32"
    seed = seed + 0x6D2B79F5 | 0;
    let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
    value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
  return {
    between: (low, high) => low + roll() * (high - low),
    whole: (low, high) => low + Math.floor(roll() * (high - low + 1)),
    pick: list => list[Math.floor(roll() * list.length)],
    chance: part => roll() < part,
    shuffle: list => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
      return copy;
    }
  };
}

/* ---------- Shapes ---------- */

const rectangle = (left, top, width, height) => [[left, top], [left + width, top], [left + width, top + height], [left, top + height]];

function ellipse(x, y, wide, high = wide, turn = 0) {
  const steps = 36, sin = Math.sin(turn), cos = Math.cos(turn);
  return Array.from({ length: steps }, (_, i) => {
    const a = i / steps * 2 * Math.PI, dx = Math.cos(a) * wide, dy = Math.sin(a) * high;
    return [x + dx * cos - dy * sin, y + dx * sin + dy * cos];
  });
}

// A round shape with bumps, for a tree or a bush
function bumpy(x, y, wide, high, bumps, start = 0) {
  const steps = bumps * 8;
  return Array.from({ length: steps }, (_, i) => {
    const a = i / steps * 2 * Math.PI, out = .86 + .16 * Math.abs(Math.sin(bumps * a / 2 + start));
    return [x + Math.cos(a) * wide * out, y + Math.sin(a) * high * out];
  });
}

// A flowing line through all these points (a Catmull-Rom curve). With closed = true it comes back to the start.
function flow(points, closed = true) {
  const count = points.length, at = i => (closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))]);
  const result = [];
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let step = 0; step < 8; step++) {
      const s = step / 8, bend = axis => .5 * (2 * b[axis] + (c[axis] - a[axis]) * s + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * s * s +
        (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * s * s * s);
      result.push([bend(0), bend(1)]);
    }
  }
  if (!closed) result.push(points.at(-1));
  return result;
}

// Makes a line as thick as you like. Give two widths to let it become thinner or thicker.
function thick(points, width, endWidth = width) {
  const left = [], right = [];
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay) || 1, half = (width + (endWidth - width) * i / (points.length - 1)) / 2;
    const dx = -(by - ay) / length * half, dy = (bx - ax) / length * half;
    left.push([x + dx, y + dy]);
    right.unshift([x - dx, y - dy]);
  });
  return [...left, ...right];
}

// Everything below a flowing line: a hill, or water
const below = (line, bottom = DRAWING_HEIGHT + 5) => [...flow(line, false), [line.at(-1)[0], bottom], [line[0][0], bottom]];

/* ---------- The pen ---------- */

class Pen {
  constructor(dice, detail) {
    Object.assign(this, { dice, detail, shapes: [], inks: [], move: point => point, size: 1 });
  }

  // Another pen on the same paper, for a block at its own place: its point (0, 0) comes at (x, y).
  at(x, y, size = 1, { flip = false, turn = 0 } = {}) {
    const sin = Math.sin(turn) * size, cos = Math.cos(turn) * size, { move } = this;
    const pen = Object.create(this);
    pen.move = ([px, py]) => { if (flip) px = -px; return move([x + px * cos - py * sin, y + px * sin + py * cos]); };
    pen.size = this.size * size;
    return pen;
  }

  // Returns the number of the shape, for fillOn()
  fill(colour, ...polygons) { return this.fillOn(null, colour, ...polygons); }

  fillOn(under, colour, ...polygons) {
    this.shapes.push({ colour, under, polygons: polygons.map(points => points.map(this.move)) });
    return this.shapes.length - 1;
  }

  ink(width, ...lines) {
    for (const points of lines) this.inks.push({ width: Math.max(.7, width * this.size), points: points.map(this.move), after: this.shapes.length });
  }
}

/* ---------- From drawing to map ---------- */

// Puts all shapes on a grid, one over the other, like cutting and pasting paper. Gives a map, see areas.js.
function drawingToMap({ shapes, inks }, width) {
  const scale = width / DRAWING_WIDTH, height = Math.round(DRAWING_HEIGHT * scale);
  const cells = new Int32Array(width * height);             // shape 0 must fill the whole paper
  shapes.forEach(({ polygons, under }, shape) => {
    for (const points of polygons) {
      let top = Infinity, bottom = -Infinity;
      for (const [, y] of points) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
      const last = Math.min(height - 1, Math.ceil(bottom * scale - .5));
      for (let row = Math.max(0, Math.floor(top * scale - .5)); row <= last; row++) {
        // Where does this row cross the edge of the shape? Between crossing 1 and 2, 3 and 4... is the inside.
        const y = (row + .5) / scale, crossings = [];
        for (let i = 0, before = points.length - 1; i < points.length; before = i++) {
          const [ax, ay] = points[before], [bx, by] = points[i];
          if (ay > y !== by > y) crossings.push(ax + (y - ay) * (bx - ax) / (by - ay));
        }
        crossings.sort((a, b) => a - b);
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          const to = Math.min(width - 1, Math.ceil(crossings[i + 1] * scale - .5) - 1);
          for (let x = Math.max(0, Math.ceil(crossings[i] * scale - .5)); x <= to; x++) {
            const cell = row * width + x;
            if (under === null || under.includes(cells[cell])) cells[cell] = shape;
          }
        }
      }
    }
  });

  // An ink line disappears where a later shape lies over it. We walk along it in small steps and cut it there.
  const visible = [];
  for (const { width: thickness, points, after } of inks) {
    let run = [];
    const end = () => { if (run.length > 1) visible.push({ width: thickness * scale, points: run }); run = []; };
    points.forEach(([x, y], i) => {
      const [bx, by] = points[i + 1] ?? [x, y], steps = Math.max(1, Math.ceil(Math.hypot(bx - x, by - y) / 1.5));
      for (let step = 0; step < (i < points.length - 1 ? steps : 1); step++) {
        const px = (x + (bx - x) * step / steps) * scale, py = (y + (by - y) * step / steps) * scale;
        const isInside = px >= 0 && py >= 0 && px < width && py < height;
        if (isInside && cells[Math.floor(py) * width + Math.floor(px)] < after) run.push([px, py]);
        else end();
      }
    });
    end();
  }
  return { width, height, cells, inks: visible, colours: shapes.map(({ colour }) => fromHex(colour)) };
}
