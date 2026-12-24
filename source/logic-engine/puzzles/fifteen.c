/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Fifteen. Simon Tatham's code already has a way to solve it, tile by tile. It is not the shortest way.
*/
#include "../upstream/fifteen.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int x, y;
    if (is_completed(now->tiles, now->n) || !compute_hint(now, &x, &y)) return false;
    sprintf(hint->move, "M%d,%d", x, y);
    hint->x = COORD(x); hint->y = COORD(y);
    hint->w = hint->h = TILE_SIZE;
    return true;
}
