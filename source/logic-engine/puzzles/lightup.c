/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Light Up. First a lamp or dot that is wrong, then a lamp that is missing.
*/
#include "../upstream/lightup.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int round, x, y;
    for (round = 0; round < 2; round++)
        for (y = 0; y < now->h; y++)
            for (x = 0; x < now->w; x++) {
                unsigned int flags = GRID(now, flags, x, y);
                bool lamp = GRID(solution, flags, x, y) & F_LIGHT, wrong = lamp ? flags & F_IMPOSSIBLE : flags & F_LIGHT;
                if (round == 0 ? !wrong : !lamp || (flags & F_LIGHT)) continue;
                hint->mistake = wrong;
                /* L puts a lamp and takes it away, I does the same with a dot */
                sprintf(hint->move, "%c%d,%d", flags & F_IMPOSSIBLE ? 'I' : 'L', x, y);
                hint->x = COORD(x); hint->y = COORD(y);
                hint->w = hint->h = TILE_SIZE;
                return true;
            }
    return false;
}
