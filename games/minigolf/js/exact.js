/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exact.js: sine, cosine and distance that are exactly the same on every phone.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it before rolling.js, solid.js and rules.js.

  Why: two phones that play the same shot must see the same shot. Every phone does + - * / and Math.sqrt in exactly
  the same way. But Math.sin, Math.cos, Math.hypot and ** may differ in the last digit, and one ball that is just touched on
  one phone and just missed on the other changes everything after it. So the rules of a game never use those, but:
    exact.sin(angle), exact.cos(angle)     only with + - * /
    exact.hypot(right, down)               the length of a slanted line
  and x * x or Math.sqrt instead of **. For drawing, Math.sin and so on are fine.

  The way to calculate a sine is the known one of the free "fdlibm" (Sun Microsystems, 1993: "Permission to use, copy,
  modify, and distribute this software is freely granted, provided that this notice is preserved").
*/

const exact = (() => {
  // A quarter turn in two parts, because one number does not have enough digits
  const QUARTER = 1.57079632673412561417, REST = 6.07710050650619224932e-11;

  // For angles up to an eighth of a turn. `more` is what did not fit in the digits of `x`.
  function smallSine(x, more) {
    const z = x * x, v = z * x;
    const r = 8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)));
    return x - ((z * (.5 * more - v * r) - more) + v * 1.66666666666666324348e-1);
  }
  function smallCosine(x, more) {
    const z = x * x, half = .5 * z, first = 1 - half;
    const r = z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 - z * 1.13596475577881948265e-11)))));
    return first + (((1 - first) - half) + (z * r - x * more));
  }

  // Takes off whole quarter turns, until an eighth or less is left. The number of quarters says which curve it is.
  function turned(angle, quartersMore) {
    const quarters = Math.round(angle * (2 / Math.PI)), rough = angle - quarters * QUARTER, rest = quarters * REST;
    const x = rough - rest, more = (rough - x) - rest;
    switch ((quarters + quartersMore) & 3) {
      case 0: return smallSine(x, more);
      case 1: return smallCosine(x, more);
      case 2: return -smallSine(x, more);
      default: return -smallCosine(x, more);
    }
  }

  // Divided by the longest side, so that very large and very small numbers go well too
  function hypot(right, down) {
    const x = Math.abs(right), y = Math.abs(down), most = Math.max(x, y);
    if (!most) return 0;
    const one = x / most, two = y / most;
    return Math.sqrt(one * one + two * two) * most;
  }

  return { sin: angle => turned(angle, 0), cos: angle => turned(angle, 1), hypot };
})();
