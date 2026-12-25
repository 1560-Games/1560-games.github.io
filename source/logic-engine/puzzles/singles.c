/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Singles. First a square that is wrong, then one to shade. It starts with the squares that you can
  be sure of: the same number stands in that row or column, next to a shaded square, so that one must stay.
*/
#include "../upstream/singles.c"
#include "engine.h"

/* Is there a shaded square next to this one? Then it can never be shaded itself. */
static bool must_stay(const game_state *now, int x, int y)
{
    int side;
    for (side = 0; side < 4; side++) {
        int nx = x + dxs[side], ny = y + dys[side];
        if (INGRID(now, nx, ny) && now->flags[ny*now->w + nx] & F_BLACK) return true;
    }
    return false;
}

static bool is_sure(const game_state *now, int x, int y)
{
    int i, number = now->nums[y*now->w + x];
    for (i = 0; i < now->w; i++) if (i != x && now->nums[y*now->w + i] == number && must_stay(now, i, y)) return true;
    for (i = 0; i < now->h; i++) if (i != y && now->nums[i*now->w + x] == number && must_stay(now, x, i)) return true;
    return false;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int i, best = -1;
    bool sure = false;
    for (i = 0; i < now->n; i++) {
        bool black = solution->flags[i] & F_BLACK;
        if (now->flags[i] & (black ? F_CIRCLE : F_BLACK)) { best = i; hint->mistake = true; break; }
        if (!black || now->flags[i] & F_BLACK || sure) continue;
        sure = is_sure(now, i % now->w, i / now->w);
        if (sure || best < 0) best = i;
    }
    if (best < 0) return false;
    sprintf(hint->move, "%c%d,%d", hint->mistake ? 'E' : 'B', best % now->w, best / now->w);
    hint->x = COORD(best % now->w); hint->y = COORD(best / now->w);
    hint->w = hint->h = TILE_SIZE;
    return true;
}
