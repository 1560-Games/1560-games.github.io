/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Inertia: the first slide of the shortest way to a gem, from where the other gems can still be reached.
*/
#define SMALL_SCREEN        /* a narrow edge around the board */
#include "../upstream/inertia.c"
#include "engine.h"

/* Can all gems that are left still be collected? */
static bool can_finish(const game_state *board)
{
    const char *error = NULL;
    char *moves;
    if (board->dead) return false;
    if (!board->gems) return true;
    moves = solve_game(NULL, board, NULL, &error);
    sfree(moves);
    return !error;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->p.w, wh = w * now->p.h, head = 0, tail = 0, found = -1, i, dir;
    int *places, *first;                /* the places to look at, and with which slide you go there. -1 is not seen yet */
    if (!can_finish(now)) { hint->dead_end = true; return false; }
    places = snewn(wh, int);
    first = snewn(wh, int);
    for (i = 0; i < wh; i++) first[i] = -1;
    places[tail++] = now->py*w + now->px;
    first[places[0]] = DIRECTIONS;
    while (head < tail && found < 0) {
        int place = places[head++];
        for (dir = 0; dir < DIRECTIONS && found < 0; dir++) {
            game_state *here = dup_game(now), *next;
            char move[4];
            int to, start = first[place] == DIRECTIONS ? dir : first[place];
            here->px = place % w; here->py = place / w;
            sprintf(move, "%d", dir);
            next = execute_move(here, move);
            if (next) {
                to = next->py*w + next->px;
                if (next->gems < now->gems) { if (can_finish(next)) found = start; }
                else if (!next->dead && first[to] < 0) { first[to] = start; places[tail++] = to; }
                free_game(next);
            }
            free_game(here);
        }
    }
    sfree(places);
    sfree(first);
    if (found < 0) { hint->dead_end = true; return false; }

    /* The ring goes around the place where this slide ends */
    sprintf(hint->move, "%d", found);
    {
        game_state *next = execute_move(now, hint->move);
        hint->x = COORD(next->px); hint->y = COORD(next->py);
        hint->w = hint->h = TILESIZE;
        free_game(next);
    }
    return true;
}

bool needs_solution(void) { return false; }
bool is_stuck(const game_state *now) { return now->dead; }  /* on a mine */
int count_of(const game_state *now) { return now->gems; }
