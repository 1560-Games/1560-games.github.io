/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Sum blocks. First a number that is wrong, then the empty square that is easiest to work out:
  the one with the fewest empty squares in its row or column.
*/
#include "tidy-notes.h"
#include "../upstream/keen.c"
#include "engine.h"
#include "tidy-notes-moves.h"

static void clear_note(game_state *state, int x, int y, int number) { state->pencil[y * state->par.w + x] &= ~(1 << number); }
static int numbers_in_row(const game_state *state) { return state->par.w; }

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->par.w, x, y, i, best = -1, fewest = 100;
    for (i = 0; i < w*w; i++) {
        int row = 0, column = 0, j;
        if (now->grid[i] == solution->grid[i]) continue;
        if (now->grid[i]) { best = i; break; }
        for (j = 0; j < w; j++) {
            row += !now->grid[i/w*w + j];
            column += !now->grid[j*w + i%w];
        }
        if (min(row, column) < fewest) { fewest = min(row, column); best = i; }
    }
    if (best < 0) return false;
    x = best % w; y = best / w;
    hint->mistake = now->grid[best];
    sprintf(hint->move, "N%d,%d,%d", x, y, hint->mistake ? 0 : solution->grid[best]);
    hint->x = COORD(x); hint->y = COORD(y);
    hint->w = hint->h = TILESIZE;
    return true;
}
