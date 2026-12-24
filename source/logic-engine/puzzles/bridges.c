/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Bridges. First a pair of islands with too many bridges, or a cross where a bridge belongs. Then
  the pair whose islands are the closest to being finished.
*/
#include "../upstream/bridges.c"
#include "engine.h"

/* How many bridges lie on this square, in the direction dx, dy? -1 is a cross: no bridge here. */
static int bridges_on(const game_state *state, int x, int y, int dx)
{
    grid_type square = GRID(state, x, y);
    if (square & (dx ? G_NOLINEH : G_NOLINEV)) return -1;
    return square & (dx ? G_LINEH : G_LINEV) ? INDEX(state, lines, x, y) : 0;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int i, direction, fewest = 1000;
    bool found = false;
    for (i = 0; i < now->n_islands; i++)
        for (direction = 0; direction < 2; direction++) {
            struct island *from = now->islands + i, *to;
            int dx = !direction, dy = direction, x = from->x + dx, y = from->y + dy, here, wanted, missing;
            while (INGRID(now, x, y) && !(GRID(now, x, y) & G_ISLAND)) { x += dx; y += dy; }
            if (!INGRID(now, x, y) || x + y == from->x + from->y + 1) continue;     /* no water in between */
            to = INDEX(now, gridi, x, y);
            here = bridges_on(now, from->x + dx, from->y + dy, dx);
            wanted = bridges_on(solution, from->x + dx, from->y + dy, dx);
            if (wanted < 0) wanted = 0;
            /* A bridge the other way may lie across the water, but it is wrong then and found on its own */
            if (here == wanted || (here < 0 && !wanted)) continue;
            missing = min(from->count - island_countbridges(from), to->count - island_countbridges(to));
            if (here < 0 || here > wanted) missing = -1;
            if (missing >= fewest) continue;
            fewest = missing;
            found = true;
            hint->mistake = missing < 0;
            if (here < 0)           /* the same move again takes a cross away */
                sprintf(hint->move, "N%d,%d,%d,%d", from->x, from->y, x, y);
            else
                sprintf(hint->move, "L%d,%d,%d,%d,%d", from->x, from->y, x, y, hint->mistake ? wanted : here + 1);
            hint->x = COORD(from->x); hint->y = COORD(from->y);
            hint->w = (x - from->x + 1) * TILE_SIZE; hint->h = (y - from->y + 1) * TILE_SIZE;
        }
    return found;
}
