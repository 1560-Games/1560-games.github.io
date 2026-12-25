/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Rolling cube: the next step of a short way to a solid that is blue all around.
*/
#include "../upstream/cube.c"
#include "engine.h"

/* For the search a board is: the square of the solid, then 1 for every blue square, then 1 for every blue face.
   Rolling is always the same for a square and a direction, so we first let Simon Tatham's code do all those moves
   once, with a different number on every face. Then we know where the faces go. */
#define ROLLS 4
static int roll_squares, roll_faces, roll_bottom;
static int roll_to[LARGEST_BOARD * ROLLS];                      /* the next square, or -1 */
static unsigned char roll_turn[LARGEST_BOARD * ROLLS][MAXFACES];
static unsigned char roll_steps[LARGEST_BOARD][LARGEST_BOARD];  /* how many steps from square to square */

static void learn_rolls(const game_state *now)
{
    int square, direction, face, other, i;
    game_state *here = dup_game(now);
    roll_squares = now->grid->nsquares; roll_faces = now->solid->nfaces; roll_bottom = lowest_face(now->solid);
    here->completed = 1;                                        /* so that no colours are swapped */
    for (square = 0; square < roll_squares; square++)
        for (direction = 0; direction < ROLLS; direction++) {
            int skey[2], dkey[2], roll = square * ROLLS + direction;
            char move[2] = { "LRUD"[direction], 0 };
            game_state *next;
            roll_to[roll] = -1;
            here->current = square;
            if (find_move_dest(here, direction, skey, dkey) < 0) continue;
            for (face = 0; face < roll_faces; face++) here->facecolours[face] = face;
            next = execute_move(here, move);
            roll_to[roll] = next->current;
            for (face = 0; face < roll_faces; face++) roll_turn[roll][face] = next->facecolours[face];
            free_game(next);
        }
    free_game(here);
    for (square = 0; square < roll_squares; square++) {
        unsigned char queue[LARGEST_BOARD], *steps = roll_steps[square];
        int head = 0, tail = 1;
        memset(steps, 255, LARGEST_BOARD);
        queue[0] = square; steps[square] = 0;
        while (head < tail)
            for (other = queue[head++], i = 0; i < ROLLS; i++) {
                int to = roll_to[other * ROLLS + i];
                if (to >= 0 && steps[to] == 255) { steps[to] = steps[other] + 1; queue[tail++] = to; }
            }
    }
}

static int roll_moves(const unsigned char *board, int *list)
{
    int direction, count = 0;
    for (direction = 0; direction < ROLLS; direction++)
        if (roll_to[board[0] * ROLLS + direction] >= 0) list[count++] = direction;
    return count;
}

static void roll_apply(unsigned char *board, int move)
{
    unsigned char old[MAXFACES], *faces = board + 1 + roll_squares, *square, blue;
    int roll = board[0] * ROLLS + move, face;
    memcpy(old, faces, roll_faces);
    for (face = 0; face < roll_faces; face++) faces[face] = old[roll_turn[roll][face]];
    board[0] = roll_to[roll];
    square = board + 1 + board[0];
    blue = *square; *square = faces[roll_bottom]; faces[roll_bottom] = blue;
}

/* Every face that is not blue yet, and how far away the blue squares are */
static int roll_cost(const unsigned char *board)
{
    int square, left = 0, nearest = 99, away = 0;
    for (square = 0; square < roll_squares; square++)
        if (board[1 + square]) {
            int steps = roll_steps[board[0]][square];
            left++;
            nearest = min(nearest, steps);
            away += steps;
        }
    return left ? left * 12 + nearest * 3 + away : 0;
}

bool needs_solution(void) { return false; }

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    static const char *name[] = { "L", "R", "U", "D" };
    unsigned char board[LARGEST_BOARD] = { 0 };
    int i, move, to;
    float left, right, top, bottom;
    const struct grid_square *square;
    search_rules rules = { 0, roll_moves, roll_apply, roll_cost, 0 };
    if (now->completed || now->grid->nsquares + now->solid->nfaces + 1 > LARGEST_BOARD) return false;
    learn_rolls(now);
    rules.size = 1 + roll_squares + roll_faces;
    board[0] = now->current;
    for (i = 0; i < roll_squares; i++) board[1 + i] = GET_SQUARE(now, i) ? 1 : 0;
    for (i = 0; i < roll_faces; i++) board[1 + roll_squares + i] = now->facecolours[i] ? 1 : 0;
    move = find_next_move(&rules, board, 4000);
    if (move < 0) return false;
    strcpy(hint->move, name[move]);

    /* The ring goes around the square to roll to */
    to = roll_to[now->current * ROLLS + move];
    square = now->grid->squares + to;
    left = right = square->points[0]; top = bottom = square->points[1];
    for (i = 1; i < square->npoints; i++) {
        left = min(left, square->points[2*i]); right = max(right, square->points[2*i]);
        top = min(top, square->points[2*i+1]); bottom = max(bottom, square->points[2*i+1]);
    }
    hint->x = left * GRID_SCALE + ds->ox; hint->y = top * GRID_SCALE + ds->oy;
    hint->w = (right - left) * GRID_SCALE; hint->h = (bottom - top) * GRID_SCALE;
    return true;
}

/* A swipe anywhere rolls the solid in that direction. For the puzzle that is a tap beside the middle of the solid, on the
   side of the swipe. A tap stays a tap. So nothing happens before the finger lets go. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    static int from_x, from_y;
    if (*button == LEFT_BUTTON) {
        from_x = *x; from_y = *y;
        *button = 0;
    } else if (*button == LEFT_DRAG) {
        *button = 0;
    } else if (*button == LEFT_RELEASE && *x > -5000) {         /* -9999 is a touch that was cancelled */
        int dx = *x - from_x, dy = *y - from_y;
        if (abs(dx) + abs(dy) > GRID_SCALE / 3) {
            *x = (int)(now->grid->squares[now->current].x * GRID_SCALE) + ds->ox + dx;
            *y = (int)(now->grid->squares[now->current].y * GRID_SCALE) + ds->oy + dy;
        }
        *button = LEFT_BUTTON;
    }
}
