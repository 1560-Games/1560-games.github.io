/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Net. First a locked tile that stands the wrong way, then a tile to turn. It takes the tile that is
  easiest to work out: the one with the most sides next to a wall or a tile that already stands right. It turns that
  tile and locks it.
*/
#include "../upstream/net.c"
#include "engine.h"

#define WIRES (R|U|L|D)

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int x, y, d, best = -1, most = -1, here, wanted;
    for (y = 0; y < now->height; y++)
        for (x = 0; x < now->width; x++) {
            int known = 0, i = y * now->width + x;
            if (!((now->tiles[i] ^ solution->tiles[i]) & WIRES)) continue;
            if (now->tiles[i] & LOCKED) { best = i; hint->mistake = true; goto found; }
            for (d = 1; d < 16; d *= 2) {
                int x2, y2;
                OFFSET(x2, y2, x, y, d, now);
                known += (barrier(now, x, y) & d) || !((tile(now, x2, y2) ^ tile(solution, x2, y2)) & WIRES);
            }
            if (known > most) { most = known; best = i; }
        }
found:
    if (best < 0) return false;
    x = best % now->width; y = best / now->width;
    here = now->tiles[best] & WIRES; wanted = solution->tiles[best] & WIRES;
    if (hint->mistake)
        sprintf(hint->move, "L%d,%d", x, y);
    else
        sprintf(hint->move, "L%d,%d;%c%d,%d", x, y, wanted == A(here) ? 'A' : wanted == C(here) ? 'C' : 'F', x, y);
    hint->x = WINDOW_OFFSET + TILE_SIZE * x; hint->y = WINDOW_OFFSET + TILE_SIZE * y;
    hint->w = hint->h = TILE_SIZE;
    return true;
}
