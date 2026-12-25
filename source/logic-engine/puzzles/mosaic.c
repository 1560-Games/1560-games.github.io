/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Mosaic. First a square that is wrong, then one that a single number tells you: all the squares around
  it that are still open must be dark, or none of them.
*/
#include "../upstream/mosaic.c"
#include "engine.h"

#define SQUARE(state, x, y) ((state)->cells_contents[(y)*(state)->width + (x)] & STATE_OK_NUM)

/* Does the number in this square tell what the open squares around it are? Then this gives the first of those. */
static int told_by_number(const game_state *now, int x, int y)
{
    int dark = 0, open = 0, first = -1, i, j;
    const struct board_cell *cell = &now->board->actual_board[y*now->width + x];
    if (!cell->shown) return -1;
    for (j = max(0, y-1); j <= min(now->height-1, y+1); j++)
        for (i = max(0, x-1); i <= min(now->width-1, x+1); i++) {
            int state = SQUARE(now, i, j);
            if (state == STATE_MARKED) dark++;
            if (state == STATE_UNMARKED && !open++) first = j*now->width + i;
        }
    return dark == cell->clue || dark + open == cell->clue ? first : -1;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->width, h = now->height, i, best = -1, any = -1, right;
    for (i = 0; i < w*h; i++) {
        int state = SQUARE(now, i % w, i / w);
        if (state != STATE_UNMARKED && state != SQUARE(solution, i % w, i / w)) { hint->mistake = true; break; }
        if (state == STATE_UNMARKED && any < 0) any = i;
        if (best < 0) best = told_by_number(now, i % w, i / w);
    }
    if (hint->mistake) best = i;
    else if (best < 0) best = any;
    if (best < 0) return false;
    /* A move goes one (t) or two (T) further in the circle of open, dark, light */
    right = SQUARE(solution, best % w, best / w);
    if (hint->mistake) right = SQUARE(now, best % w, best / w) == STATE_MARKED ? STATE_BLANK : STATE_MARKED;
    sprintf(hint->move, "%c%d,%d", right == STATE_MARKED ? 't' : 'T', best % w, best / w);
    hint->x = COORD_FROM_CELL(best % w); hint->y = COORD_FROM_CELL(best / w);
    hint->w = hint->h = ds->tilesize;
    return true;
}
