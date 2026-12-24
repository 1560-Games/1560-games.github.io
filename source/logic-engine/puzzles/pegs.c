/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Pegs, the number of pegs, and when no peg can jump any more. search.c looks for the way to one peg.
*/
#include "../upstream/pegs.c"
#include "engine.h"

static int board_w, board_h;            /* the size of the board that is being searched */

/* Is there a square here that belongs to the board? */
static bool on_board(const unsigned char *grid, int x, int y)
{
    return x >= 0 && x < board_w && y >= 0 && y < board_h && grid[y*board_w+x] != GRID_OBST;
}

/* A move is the place of the peg * 4 + the direction: right, down, left, up */
static const int step_x[4] = { 1, 0, -1, 0 }, step_y[4] = { 0, 1, 0, -1 };

static int peg_moves(const unsigned char *grid, int *list)
{
    int x, y, way, count = 0;
    for (y = 0; y < board_h; y++)
        for (x = 0; x < board_w; x++) {
            if (grid[y*board_w+x] != GRID_PEG) continue;
            for (way = 0; way < 4; way++) {
                int dx = step_x[way], dy = step_y[way];
                if (on_board(grid, x + 2*dx, y + 2*dy) && grid[(y+dy)*board_w+x+dx] == GRID_PEG &&
                    grid[(y+2*dy)*board_w+x+2*dx] == GRID_HOLE && count < MOST_MOVES)
                    list[count++] = (y*board_w+x) * 4 + way;
            }
        }
    return count;
}

static void peg_apply(unsigned char *grid, int move)
{
    int place = move / 4, next = step_x[move % 4] + step_y[move % 4] * board_w;
    grid[place] = grid[place+next] = GRID_HOLE;
    grid[place+2*next] = GRID_PEG;
}

/* Pegs at the edge and pegs without a neighbour are hard to get rid of. */
static int peg_cost(const unsigned char *grid)
{
    int x, y, way, pegs = 0, cost = 0;
    for (y = 0; y < board_h; y++)
        for (x = 0; x < board_w; x++) {
            int edges = 0, near = 0;
            if (grid[y*board_w+x] != GRID_PEG) continue;
            pegs++;
            for (way = 0; way < 4; way++) {
                int nx = x + step_x[way], ny = y + step_y[way];
                if (!on_board(grid, nx, ny)) edges++;
                else if (grid[ny*board_w+nx] == GRID_PEG) near++;
            }
            cost += 2 + edges + (near ? 0 : 3);
        }
    return pegs == 1 ? 0 : cost;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    search_rules rules = { now->w * now->h, peg_moves, peg_apply, peg_cost };
    int move, x, y;
    if (now->completed) return false;
    board_w = now->w; board_h = now->h;
    move = find_next_move(&rules, now->grid, 800);
    if (move < 0) {
        hint->dead_end = true;
        return false;
    }
    x = move / 4 % now->w; y = move / 4 / now->w;
    sprintf(hint->move, "%d,%d-%d,%d", x, y, x + 2*step_x[move%4], y + 2*step_y[move%4]);
    /* The place is all three squares: the peg, the one it jumps over and the hole */
    hint->x = COORD(x + min(0, 2*step_x[move%4])); hint->y = COORD(y + min(0, 2*step_y[move%4]));
    hint->w = TILESIZE * (1 + 2*abs(step_x[move%4])); hint->h = TILESIZE * (1 + 2*abs(step_y[move%4]));
    return true;
}

bool is_stuck(const game_state *now)
{
    int moves[MOST_MOVES];
    board_w = now->w; board_h = now->h;
    return !now->completed && !peg_moves(now->grid, moves);
}

int count_of(const game_state *now)
{
    int i, pegs = 0;
    for (i = 0; i < now->w * now->h; i++) pegs += now->grid[i] == GRID_PEG;
    return pegs;
}
