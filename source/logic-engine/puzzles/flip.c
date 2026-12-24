/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Flip. The order of the taps does not matter, so a hint is any tap of the shortest solution from here.
*/
#include "../upstream/flip.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    const char *error = NULL;
    char *taps = solve_game(now, now, NULL, &error);            /* S, and then a 1 for every square to tap */
    int place;
    if (!taps) return false;
    place = strcspn(taps, "1") - 1;
    sfree(taps);
    if (place == now->w * now->h) return false;
    sprintf(hint->move, "M%d,%d", place % now->w, place / now->w);
    hint->x = COORD(place % now->w); hint->y = COORD(place / now->w);
    hint->w = hint->h = TILE_SIZE;
    return true;
}
