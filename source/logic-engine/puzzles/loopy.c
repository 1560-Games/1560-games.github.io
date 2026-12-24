/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Loop. First a line or cross that is wrong. Then a line that goes on from a loose end, and
  otherwise a line next to the clue that is easiest to start with.
*/
#include "../upstream/loopy.c"
#include "engine.h"

/* How many lines there are at this point */
static int lines_at(const game_state *state, const grid_dot *dot)
{
    int i, count = 0;
    for (i = 0; i < dot->order; i++)
        count += state->lines[dot->edges[i] - state->game_grid->edges] == LINE_YES;
    return count;
}

/* The highest share of its sides that a clue next to this line needs, in percent */
static int clue_beside(const game_state *state, const grid_edge *e)
{
    grid_face *faces[2] = { e->face1, e->face2 };
    int i, best = 0;
    for (i = 0; i < 2; i++)
        if (faces[i]) {
            int clue = state->clues[faces[i] - state->game_grid->faces];
            if (clue > 0) best = max(best, 100 * clue / faces[i]->order);
        }
    return best;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    const grid *g = now->game_grid;
    int i, best = -1, score = -1, x1, y1, x2, y2;
    const grid_edge *e;
    hint->mistake = false;
    for (i = 0; i < g->num_edges; i++) {
        bool line = solution->lines[i] == LINE_YES;
        int points;
        if (now->lines[i] == (line ? LINE_NO : LINE_YES)) { best = i; hint->mistake = true; break; }
        if (!line || now->lines[i] == LINE_YES) continue;
        e = g->edges + i;
        points = clue_beside(now, e) + (lines_at(now, e->dot1) || lines_at(now, e->dot2) ? 1000 : 0);
        if (points > score) { score = points; best = i; }
    }
    if (best < 0) return false;
    sprintf(hint->move, "%d%c", best, hint->mistake ? 'u' : 'y');
    e = g->edges + best;
    grid_to_screen(ds, g, e->dot1->x, e->dot1->y, &x1, &y1);
    grid_to_screen(ds, g, e->dot2->x, e->dot2->y, &x2, &y2);
    hint->x = min(x1, x2) - ds->tilesize/4; hint->y = min(y1, y2) - ds->tilesize/4;
    hint->w = abs(x1 - x2) + ds->tilesize/2; hint->h = abs(y1 - y2) + ds->tilesize/2;
    return true;
}
