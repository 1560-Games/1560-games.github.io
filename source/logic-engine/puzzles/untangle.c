/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Untangle: a point that can go to its place in the solution. Of all those points it takes the one
  that leaves the fewest crossings.
*/
#define SHOW_CROSSINGS                  /* lines that cross get their own colour, see css/style.css of the game */
#include "../upstream/untangle.c"
#include "engine.h"

static int count_crossings(const game_state *now, const point *pts)
{
    edge *e, *e2;
    int i, j, count = 0;
    for (i = 0; (e = index234(now->graph->edges, i)) != NULL; i++)
        for (j = i + 1; (e2 = index234(now->graph->edges, j)) != NULL; j++)
            if (e2->a != e->a && e2->a != e->b && e2->b != e->a && e2->b != e->b &&
                cross(pts[e2->a], pts[e2->b], pts[e->a], pts[e->b])) count++;
    return count;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int n = now->params.n, i, best = -1, fewest = 0;
    long x, y, size = ds->tilesize;
    point *pts;
    if (now->completed || !solution) return false;
    pts = snewn(n, point);
    memcpy(pts, now->pts, n * sizeof(point));
    for (i = 0; i < n; i++) {
        point old = pts[i], new = solution->pts[i];
        int crossings;
        if (old.x * new.d == new.x * old.d && old.y * new.d == new.y * old.d) continue;
        pts[i] = new;
        crossings = count_crossings(now, pts);
        pts[i] = old;
        if (best < 0 || crossings < fewest) { best = i; fewest = crossings; }
    }
    sfree(pts);
    if (best < 0) return false;
    sprintf(hint->move, "P%d:%ld,%ld/%ld", best, solution->pts[best].x, solution->pts[best].y, solution->pts[best].d);
    x = now->pts[best].x * size / now->pts[best].d; y = now->pts[best].y * size / now->pts[best].d;
    hint->w = hint->h = CIRCLE_RADIUS * 4;
    hint->x = x - hint->w / 2; hint->y = y - hint->h / 2;
    return true;
}
