/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Hidden dominoes (Dominosa). First a domino or line that is wrong. Then the domino that is easiest to
  find: there are few places left for it, or one of its squares has few neighbours left.
*/
#include "../upstream/dominosa.c"
#include "engine.h"

/* Can a domino still lie on square i and the next one? `step` is 1 to the right, or w down. */
static bool can_lie(const game_state *now, int i, int step)
{
    int w = now->w, j = i + step;
    if (i < 0 || j >= w * now->h || (step == 1 && j % w == 0)) return false;
    return now->grid[i] == i && now->grid[j] == j && !(now->edges[i] & (step == 1 ? EDGE_R : EDGE_B));
}

static int ways_out(const game_state *now, int i)
{
    int w = now->w;
    return can_lie(now, i, 1) + can_lie(now, i, w) + (i % w > 0 && can_lie(now, i - 1, 1)) + can_lie(now, i - w, w);
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->w, wh = w * now->h, i, j, step, best = -1, other = -1, fewest = wh;
    const int *numbers = now->numbers->numbers;
    for (i = 0; i < wh; i++) {
        int partner = now->grid[i], right = solution->grid[i], places = 0, ways;
        if (partner > i && partner != right) {
            best = i; other = partner; hint->mistake = true;
            sprintf(hint->move, "D%d,%d", i, partner);
            break;
        }
        if (right < i || partner == right) continue;
        if (now->edges[i] & (right == i + 1 ? EDGE_R : EDGE_B)) {
            best = i; other = right; hint->mistake = true;
            sprintf(hint->move, "E%d,%d", i, right);
            break;
        }
        for (j = 0; j < wh; j++)
            for (step = 1; step <= w; step += w - 1)
                places += can_lie(now, j, step) && DINDEX(numbers[j], numbers[j + step]) == DINDEX(numbers[i], numbers[right]);
        ways = min(places, min(ways_out(now, i), ways_out(now, right)));
        if (partner != i || now->grid[right] != right) ways = wh - 1;       /* a wrong domino is in the way: found later */
        if (ways >= fewest) continue;
        fewest = ways; best = i; other = right;
        sprintf(hint->move, "D%d,%d", i, right);
    }
    if (best < 0) return false;
    hint->x = COORD(best % w); hint->y = COORD(best / w);
    hint->w = (other == best + 1 ? 2 : 1) * TILESIZE;
    hint->h = (other == best + 1 ? 1 : 2) * TILESIZE;
    return true;
}
