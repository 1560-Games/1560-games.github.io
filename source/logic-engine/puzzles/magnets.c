/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Magnets. First a domino that is wrong, then one that is missing: in the row or column where you
  have the fewest dominoes left.
*/
#include "../upstream/magnets.c"
#include "engine.h"

/* How many squares of this row or column are still open? */
static int open_squares(const game_state *now, int from, int step, int count)
{
    int open = 0;
    for (; count > 0; count--, from += step) open += !(now->flags[from] & GS_SET);
    return open;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->w, h = now->h, i, best = -1, fewest = 1000;
    for (i = 0; i < w*h; i++) {
        int right = solution->grid[i], open;
        if (now->common->dominoes[i] == i) continue;                                /* the square without a domino */
        if (now->flags[i] & GS_SET ? now->grid[i] != right : now->flags[i] & GS_NOTNEUTRAL && right == NEUTRAL) {
            hint->mistake = true;
            best = i;
            break;
        }
        if (now->flags[i] & GS_SET) continue;
        open = min(open_squares(now, i/w*w, 1, w), open_squares(now, i%w, w, h));
        if (open < fewest) { fewest = open; best = i; }
    }
    if (best < 0) return false;
    sprintf(hint->move, "%c%d,%d", hint->mistake ? ' ' : GRID2CHAR(solution->grid[best]), best % w, best / w);
    {
        int other = now->common->dominoes[best], first = min(best, other), last = max(best, other);
        hint->x = COORD(first % w); hint->y = COORD(first / w);
        hint->w = COORD(last % w) - hint->x + TILE_SIZE; hint->h = COORD(last / w) - hint->y + TILE_SIZE;
    }
    return true;
}
