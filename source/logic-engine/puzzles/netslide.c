/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Net slide, and dragging a row along. The ring goes around the arrow to tap.
*/
#include "../upstream/puzzles.h"

/* The arrows around the board, the only shapes with seven corners, get a colour of their own: one more than the puzzle has.
   The one after that is for the arrow that is picked with the keyboard. */
#define draw_polygon(dr, corners, count, fill, line) \
    ((count) == 7 ? draw_polygon(dr, corners, count, NCOLOURS + ((fill) != COL_LOWLIGHT), NCOLOURS + ((fill) != COL_LOWLIGHT)) : \
     draw_polygon(dr, corners, count, fill, line))
#include "../upstream/netslide.c"
#undef draw_polygon
/* The puzzle uses single letters as names, and so do we below */
#undef R
#undef U
#undef L
#undef D
#undef A
#undef C
#undef F
#undef X
#undef Y
#undef T
#include "engine.h"
#include "slide-rows.h"

bool draw_all(void) { return true; }     /* the round ends of cables go over the edge of a tile that slides */

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    unsigned char board[LARGEST_BOARD];
    int i, move, line;
    bool back;
    if (now->completed) return false;
    slide_w = now->width; slide_h = now->height;
    still_row = now->cy; still_column = now->cx;
    for (i = 0; i < slide_w * slide_h; i++) { board[i] = now->tiles[i] & 15; slide_goal[i] = solution->tiles[i] & 15; }
    move = slide_hint(board);
    if (move < 0) return false;
    line = move / 2; back = move & 1;
    /* In this puzzle -1 is right or down, and 1 is left or up */
    if (line < slide_h) {
        sprintf(hint->move, "R%d,%d", line, back ? 1 : -1);
        hint->x = back ? -1 : slide_w; hint->y = line;
    } else {
        sprintf(hint->move, "C%d,%d", line - slide_h, back ? 1 : -1);
        hint->x = line - slide_h; hint->y = back ? -1 : slide_h;
    }
    hint->x = BORDER + hint->x * TILE_SIZE; hint->y = BORDER + hint->y * TILE_SIZE;
    hint->w = hint->h = TILE_SIZE;
    return true;
}

void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    drag_the_row(x, y, button, BORDER, TILE_SIZE, now->width, now->height);
}
