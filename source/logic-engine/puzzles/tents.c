/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Tents. First a tent or grass that is wrong, then a tent that is missing.
*/
#include "../upstream/tents.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->p.w, h = now->p.h, round, x, y;
    for (round = 0; round < 2; round++)
        for (y = 0; y < h; y++)
            for (x = 0; x < w; x++) {
                char here = now->grid[y*w+x];
                bool tent = solution->grid[y*w+x] == TENT, wrong = here == (tent ? NONTENT : TENT);
                if (round == 0 ? !wrong : !tent || here == TENT) continue;
                hint->mistake = wrong;
                sprintf(hint->move, "%c%d,%d", wrong ? 'B' : 'T', x, y);
                hint->x = COORD(x); hint->y = COORD(y);
                hint->w = hint->h = TILESIZE;
                return true;
            }
    return false;
}
