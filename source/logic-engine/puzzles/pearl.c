/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Pearl loop. First a line or cross that is wrong. Then a line that goes on from a pearl, starting with the
  pearls that have the fewest ways left, and otherwise from a loose end.
*/
#include "../upstream/pearl.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->shared->w, h = now->shared->h, i, dir, best = -1, best_dir = 0, most = -1, x, y, nx, ny;
    char kind = 'F';
    for (i = 0; i < w * h && !hint->mistake; i++) {
        int clue = now->shared->clues[i], lines = now->lines[i] & 15, open = 0;
        x = i % w; y = i / w;
        for (dir = 1; dir < 16; dir *= 2)
            if (INGRID(now, x + DX(dir), y + DY(dir)) && !((now->lines[i] | now->marks[i]) & dir) &&
                NBITS(now->lines[(y + DY(dir)) * w + x + DX(dir)] & 15) < 2) open++;
        for (dir = 1; dir < 16; dir *= 2) {
            bool wanted = solution->lines[i] & dir;
            int points = 0;
            if (now->lines[i] & dir && !wanted) hint->mistake = true;
            if (now->marks[i] & dir && wanted) { hint->mistake = true; kind = 'M'; }
            if (hint->mistake) { best = i; best_dir = dir; break; }
            if (!wanted || now->lines[i] & dir) continue;
            if (lines) points = 100;                                    /* a loose end */
            if (clue != NOCLUE) points += 200;
            if (NBITS(lines) + open == 2) points += 1000;               /* there is only one way to go on */
            else if (clue == STRAIGHT && (lines || open == 3)) points += 800;       /* straight on */
            else if (clue == CORNER && open < 4) points += 150 * (4 - open);
            if (points > most) { most = points; best = i; best_dir = dir; }
        }
    }
    if (best < 0) return false;
    x = best % w; y = best / w;
    nx = x + DX(best_dir); ny = y + DY(best_dir);
    sprintf(hint->move, "%c%d,%d,%d;%c%d,%d,%d", kind, best_dir, x, y, kind, F(best_dir), nx, ny);
    hint->x = COORD(min(x, nx)); hint->y = COORD(min(y, ny));
    hint->w = TILE_SIZE * (1 + abs(nx - x)); hint->h = TILE_SIZE * (1 + abs(ny - y));
    return true;
}
