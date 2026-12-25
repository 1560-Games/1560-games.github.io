/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Signpost. First a link that is wrong, then the link that is easiest to find: the one with the fewest
  other squares to go to, or to come from.
*/
#include "../upstream/signpost.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->w, i, j, best = -1, fewest = now->n + 1;
    for (i = 0; i < now->n; i++)
        if (now->next[i] != -1 && now->next[i] != solution->next[i]) {
            /* The move takes away both links of a square, so choose the one that has no other link if possible */
            best = now->prev[i] != -1 && now->next[now->next[i]] == -1 ? now->next[i] : i;
            sprintf(hint->move, "C%d,%d", best % w, best / w);
            hint->mistake = true;
            goto found;
        }
    for (i = 0; i < now->n; i++) {
        int ways_on = 0, ways_back = 0, to = solution->next[i];
        if (to == -1 || now->next[i] != -1) continue;
        for (j = 0; j < now->n; j++) {
            ways_on += now->prev[j] == -1 && isvalidmove(now, true, i % w, i / w, j % w, j / w);
            ways_back += now->next[j] == -1 && isvalidmove(now, true, j % w, j / w, to % w, to / w);
        }
        if (min(ways_on, ways_back) >= fewest) continue;
        fewest = min(ways_on, ways_back);
        best = i;
        sprintf(hint->move, "L%d,%d-%d,%d", i % w, i / w, to % w, to / w);
    }
    if (best < 0) return false;
found:
    hint->x = COORD(best % w); hint->y = COORD(best / w);
    hint->w = hint->h = TILE_SIZE;
    return true;
}
