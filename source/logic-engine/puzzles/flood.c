/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Flood, the moves that are left, and the colour buttons below the board.
*/
#include "../upstream/flood.c"
#include "engine.h"

/* Finds a square of this colour at the edge of the flood */
static int square_next_to_flood(const game_state *now, int colour)
{
    int w = now->w, h = now->h, i, found = 0, *queue = snewn(w*h, int);
    char *grid = snewn(w*h, char);
    memcpy(grid, now->grid, w*h);
    fill(w, h, grid, FILLX, FILLY, now->colours, queue);        /* a colour that does not exist marks the flood */
    for (i = 0; i < w*h && !found; i++) {
        int x = i % w, y = i / w;
        if (grid[i] == colour && ((x > 0 && grid[i-1] == now->colours) || (x < w-1 && grid[i+1] == now->colours) ||
            (y > 0 && grid[i-w] == now->colours) || (y < h-1 && grid[i+w] == now->colours))) found = i;
    }
    sfree(queue);
    sfree(grid);
    return found;
}

/* Simon Tatham's code looks for a short way to the end. That way must fit in the moves that are left. */
bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->w, h = now->h, moves = 0, first = -1, place;
    struct solver_scratch *scratch = new_scratch(w, h);
    memcpy(scratch->grid2, now->grid, w*h);
    while (!completed(w, h, scratch->grid2) && now->moves + moves <= now->movelimit) {
        char move = choosemove(w, h, scratch->grid2, FILLX, FILLY, now->colours, scratch);
        fill(w, h, scratch->grid2, FILLX, FILLY, move, scratch->queue[0]);
        if (!moves++) first = move;
    }
    free_scratch(scratch);
    if (first < 0 || now->moves + moves > now->movelimit) {
        hint->dead_end = true;
        return false;
    }
    sprintf(hint->move, "M%d", first);
    place = square_next_to_flood(now, first);
    hint->x = COORD(place % w); hint->y = COORD(place / w);
    hint->w = hint->h = TILESIZE;
    return true;
}

bool needs_solution(void) { return false; }
bool is_stuck(const game_state *now) { return now->moves >= now->movelimit && game_status(now) <= 0; }
int count_of(const game_state *now) { return max(0, now->movelimit - now->moves); }

/* The keys 1 to 9 and 0 are the colours. They become a tap on a square of that colour.
   Without moves left, only undo works. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    if (*button >= '0' && *button <= '9') {
        int colour = *button == '0' ? 9 : *button - '1', i;
        *button = 0;
        for (i = 0; i < now->w * now->h && now->grid[i] != colour; i++);
        if (i == now->w * now->h) return;
        *button = LEFT_BUTTON;
        *x = COORD(i % now->w) + TILESIZE/2; *y = COORD(i / now->w) + TILESIZE/2;
    }
    if ((*button == LEFT_BUTTON || *button == CURSOR_SELECT) && is_stuck(now)) *button = 0;
}
