/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Filling. First a number that is wrong, then an empty square next to a group that needs it.
*/
#include "../upstream/filling.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    static const int dx[4] = { 1, -1, 0, 0 }, dy[4] = { 0, 0, 1, -1 };
    int w = now->shared->params.w, h = now->shared->params.h, i, best = -1, most = -1;
    for (i = 0; i < w*h; i++) {
        int side, same = 0;
        if (now->board[i] == solution->board[i]) continue;
        if (now->board[i]) { best = i; break; }
        for (side = 0; side < 4; side++) {
            int x = i % w + dx[side], y = i / w + dy[side];
            if (x >= 0 && x < w && y >= 0 && y < h) same += now->board[y*w + x] == solution->board[i];
        }
        if (same > most) { most = same; best = i; }
    }
    if (best < 0) return false;
    hint->mistake = now->board[best];
    sprintf(hint->move, "%d_%d", best, hint->mistake ? 0 : solution->board[best]);
    hint->x = BORDER + best % w * TILE_SIZE; hint->y = BORDER + best / w * TILE_SIZE;
    hint->w = hint->h = TILE_SIZE;
    return true;
}
