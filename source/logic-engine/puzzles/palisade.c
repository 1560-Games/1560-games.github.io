/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Palisade. First a border that is wrong. Then one that follows from a number, or one around an area that is
  large enough. Otherwise the border next to the most that is known.
*/
#include "../upstream/palisade.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->shared->params.w, h = now->shared->params.h, k = now->shared->params.k, i, dir;
    int best = -1, best_dir = 0, most = -1, x, y, mark;
    int *areas = snew_dsf(w * h);

    /* areas: squares that belong together, because the player marked that there is no border between them */
    build_dsf(w, h, now->borders, areas, false);
    for (i = 0; i < w * h && !hint->mistake; i++) {
        int clue = now->shared->clues[i], on = bitcount[now->borders[i] & BORDER_MASK];
        for (dir = 0; dir < 4; dir++) {
            int nx = i % w + dx[dir], ny = i / w + dy[dir], other = ny * w + nx, points, clue2, on2;
            bool wanted;
            if (OUT_OF_BOUNDS(nx, ny, w, h)) continue;
            wanted = solution->borders[i] & BORDER(dir);
            if (now->borders[i] & (wanted ? DISABLED(BORDER(dir)) : BORDER(dir))) {
                best = i; best_dir = dir; hint->mistake = true;
                break;
            }
            if (!wanted || now->borders[i] & BORDER(dir)) continue;
            clue2 = now->shared->clues[other];
            on2 = bitcount[now->borders[other] & BORDER_MASK];
            points = on + on2;
            if (clue != EMPTY) {
                /* how many of the sides without a border may stay that way? */
                int open = 4 - bitcount[(now->borders[i] >> 4) & BORDER_MASK] - clue;
                points = max(points, open <= 0 ? 1000 : 100 - 20 * open);
            }
            if (clue2 == 4) points = 1000;
            /* the areas on both sides are too large to be one */
            if (dsf_canonify(areas, i) != dsf_canonify(areas, other) && dsf_size(areas, i) + dsf_size(areas, other) > k)
                points = max(points, 900);
            if (points > most) { most = points; best = i; best_dir = dir; }
        }
    }
    sfree(areas);
    if (best < 0) return false;
    x = best % w; y = best / w;
    mark = hint->mistake && now->borders[best] & DISABLED(BORDER(best_dir)) ? 4 : 0;
    sprintf(hint->move, "F%d,%d,%dF%d,%d,%d", x, y, BORDER(best_dir) << mark,
            x + dx[best_dir], y + dy[best_dir], BORDER(FLIP(best_dir)) << mark);
    /* The ring goes around the two squares on both sides of the border */
    hint->x = MARGIN + TILESIZE * min(x, x + dx[best_dir]);
    hint->y = MARGIN + TILESIZE * min(y, y + dy[best_dir]);
    hint->w = TILESIZE * (dx[best_dir] ? 2 : 1) + WIDTH;
    hint->h = TILESIZE * (dy[best_dir] ? 2 : 1) + WIDTH;
    return true;
}
