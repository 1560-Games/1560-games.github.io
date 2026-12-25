/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Row shift, and dragging a row along. The ring goes around the arrow to tap.
*/
#include "../upstream/puzzles.h"

/* The arrows around the board, the only shapes with seven corners, get a colour of their own: one more than the puzzle has.
   The one after that is for the arrow that is picked with the keyboard. */
#define draw_polygon(dr, corners, count, fill, line) \
    ((count) == 7 ? draw_polygon(dr, corners, count, NCOLOURS + ((fill) != COL_LOWLIGHT), NCOLOURS + ((fill) != COL_LOWLIGHT)) : \
     draw_polygon(dr, corners, count, fill, line))
#include "../upstream/sixteen.c"
#undef draw_polygon
#include "engine.h"
#include "slide-rows.h"

bool needs_solution(void) { return false; }

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    unsigned char board[LARGEST_BOARD];
    int i, move, line;
    bool back;
    if (now->completed) return false;
    slide_w = now->w; slide_h = now->h;
    for (i = 0; i < now->n; i++) { board[i] = now->tiles[i]; slide_goal[i] = i + 1; }
    move = slide_hint(board);
    if (move < 0) return false;
    line = move / 2; back = move & 1;
    if (line < now->h) {
        sprintf(hint->move, "R%d,%d", line, back ? -1 : 1);
        hint->x = COORD(back ? -1 : now->w); hint->y = COORD(line);
    } else {
        sprintf(hint->move, "C%d,%d", line - now->h, back ? -1 : 1);
        hint->x = COORD(line - now->h); hint->y = COORD(back ? -1 : now->h);
    }
    hint->w = hint->h = TILE_SIZE;
    return true;
}

void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    drag_the_row(x, y, button, BORDER, TILE_SIZE, now->w, now->h);
}
