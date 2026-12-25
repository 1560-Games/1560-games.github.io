/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Rectangles, and dragging with a finger. The hint is first a rectangle with a wrong line in it, then the
  rectangle that already has the most of its sides.
*/
#include "../upstream/rect.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int left, top, best = -1;
    for (top = 0; top < now->h; top++)
        for (left = 0; left < now->w; left++) {
            int right = left + 1, bottom = top + 1, x, y, wrong = 0, missing = 0, sides, score;
            /* Only from the first square of every rectangle of the solution */
            if ((left > 0 && !vedge(solution, left, top)) || (top > 0 && !hedge(solution, left, top))) continue;
            while (right < now->w && !vedge(solution, right, top)) right++;
            while (bottom < now->h && !hedge(solution, left, bottom)) bottom++;
            for (y = top; y < bottom; y++) {
                missing += (left > 0 && !vedge(now, left, y)) + (right < now->w && !vedge(now, right, y));
                for (x = left + 1; x < right; x++) wrong += vedge(now, x, y);
            }
            for (x = left; x < right; x++) {
                missing += (top > 0 && !hedge(now, x, top)) + (bottom < now->h && !hedge(now, x, bottom));
                for (y = top + 1; y < bottom; y++) wrong += hedge(now, x, y);
            }
            if (!wrong && !missing) continue;
            sides = 2 * (right - left + bottom - top);
            score = wrong ? 1000 : 100 * (sides - missing) / sides;
            if (score <= best) continue;
            best = score;
            hint->mistake = wrong;
            sprintf(hint->move, "%c%d,%d,%d,%d", wrong ? 'E' : 'R', left, top, right - left, bottom - top);
            hint->x = COORD(left); hint->y = COORD(top);
            hint->w = (right - left) * TILE_SIZE; hint->h = (bottom - top) * TILE_SIZE;
        }
    return best >= 0;
}

/* With a mouse you drag from corner to corner. A finger is not that precise, so here you drag from square to square:
   as soon as the finger is on another square, both ends of the drag move to the middle of their square. */
static int start_x, start_y;            /* where the finger came down */
static bool left_square;                /* has it been on another square? */

static int square_at(const game_drawstate *ds, int place, int squares)
{
    return place < BORDER ? 0 : min((place - BORDER) / TILE_SIZE, squares - 1);
}

void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    if (*button == LEFT_BUTTON || *button == RIGHT_BUTTON) {
        start_x = *x; start_y = *y;
        left_square = false;
    } else if (*button == LEFT_DRAG || *button == RIGHT_DRAG || *button == LEFT_RELEASE || *button == RIGHT_RELEASE) {
        int from_x, from_y, to_x, to_y;
        if (*x < -TILE_SIZE || *y < -TILE_SIZE || ui->drag_start_x < 0) return;     /* the drag is cancelled */
        from_x = square_at(ds, start_x, now->w); from_y = square_at(ds, start_y, now->h);
        to_x = square_at(ds, *x, now->w); to_y = square_at(ds, *y, now->h);
        if (to_x != from_x || to_y != from_y) {
            left_square = true;
            ui->drag_start_x = 2 * from_x + 1; ui->drag_start_y = 2 * from_y + 1;
            *x = COORD(to_x) + TILE_SIZE/2; *y = COORD(to_y) + TILE_SIZE/2;
        } else if (left_square) *x = *y = -9999;        /* back where it started: no rectangle */
        else { *x = start_x; *y = start_y; }            /* still a tap */
    }
}
