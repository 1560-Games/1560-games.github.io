/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Haunted mirrors. First a monster that is wrong, then a missing one: in the line of sight where you
  have the fewest monsters left to find.
*/
#include "../upstream/puzzles.h"

/* Longer and thicker mirrors, so you see them well on a phone */
#define draw_thick_line(dr, thickness, x1, y1, x2, y2, colour) do { \
    int longer_x = ((x2) - (x1)) / 5, longer_y = ((y2) - (y1)) / 5; \
    draw_thick_line(dr, (thickness) * 1.5F, (x1) - longer_x, (y1) - longer_y, (x2) + longer_x, (y2) + longer_y, colour); \
} while (0)
#include "../upstream/undead.c"
#undef draw_thick_line
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    const struct game_common *common = now->common;
    int i, j, x, y, w = common->params.w, best = -1, fewest = 1000;
    for (i = 0; i < common->num_total && best < 0; i++)
        if (now->guess[i] != 7 && now->guess[i] != solution->guess[i]) best = i;
    if (best >= 0) hint->mistake = true;
    else for (i = 0; i < common->num_paths; i++) {
        const struct path *path = &common->paths[i];
        int open = 0, first = -1;
        for (j = 0; j < path->length; j++)          /* -1 is a mirror */
            if (path->p[j] >= 0 && now->guess[path->p[j]] == 7 && !open++) first = path->p[j];
        if (open && open < fewest) { fewest = open; best = first; }
    }
    /* A square between four mirrors may be in no line at all. Only the numbers above the board tell what is there. */
    for (i = 0; i < common->num_total && best < 0; i++)
        if (now->guess[i] == 7) best = i;
    if (best < 0) return false;
    sprintf(hint->move, "%c%d", hint->mistake ? 'E' : solution->guess[best] == 1 ? 'G' : solution->guess[best] == 2 ? 'V' : 'Z', best);
    for (y = 1; y <= common->params.h; y++)
        for (x = 1; x <= w; x++)
            if (common->xinfo[x + y*(w+2)] == best) {
                hint->x = BORDER + x*TILESIZE; hint->y = BORDER + (y+1)*TILESIZE;
            }
    hint->w = hint->h = TILESIZE;
    return true;
}
