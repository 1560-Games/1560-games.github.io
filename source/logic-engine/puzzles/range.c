/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Line of sight. First a square that is wrong, then the next step in the reasoning of Simon Tatham's
  own solver, which can also be a square that must stay light.
*/
#include "../upstream/range.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->params.w, n = w * now->params.h, i, best = -1;
    char colour = 'E';
    for (i = 0; i < n && best < 0; i++)
        if (now->grid[i] == (solution->grid[i] == BLACK ? WHITE : BLACK)) best = i;
    if (best >= 0) hint->mistake = true;
    else {
        move *steps = snewn(n, move), *end = solve_internal(now, steps, DIFF_RECURSION);
        if (end && end > steps) {
            best = steps->square.r * w + steps->square.c;
            colour = steps->colour == M_BLACK ? 'B' : 'W';
        }
        sfree(steps);
        /* Very rarely the solver only sees the rest by trying it out, and then it gives no step */
        for (i = 0; i < n && best < 0; i++)
            if (now->grid[i] == EMPTY) { best = i; colour = solution->grid[i] == BLACK ? 'B' : 'W'; }
    }
    if (best < 0) return false;
    sprintf(hint->move, "%c,%d,%d", colour, best / w, best % w);
    hint->x = COORD(best % w); hint->y = COORD(best / w);
    hint->w = hint->h = TILESIZE;
    return true;
}
