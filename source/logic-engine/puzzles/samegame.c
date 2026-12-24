/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Same Game, the score, and when no group is left. search.c looks for a way to clear the board.
*/
#include "../upstream/samegame.c"
#include "engine.h"

static int board_w, board_h;            /* the size of the board that is being searched */

/* Fills in all squares of the group at `place`, and returns how many there are. `done` marks them. */
static int group_at(const unsigned char *grid, int place, int *group, unsigned char *done)
{
    int count = 1, next;
    group[0] = place;
    done[place] = 1;
    for (next = 0; next < count; next++) {
        int at = group[next], x = at % board_w, i;
        int near[4] = { x > 0 ? at - 1 : -1, x < board_w - 1 ? at + 1 : -1, at - board_w, at + board_w };
        for (i = 0; i < 4; i++)
            if (near[i] >= 0 && near[i] < board_w * board_h && !done[near[i]] && grid[near[i]] == grid[place]) {
                done[near[i]] = 1;
                group[count++] = near[i];
            }
    }
    return count;
}

/* A move is any square of a group of two or more */
static int block_moves(const unsigned char *grid, int *list)
{
    unsigned char done[LARGEST_BOARD] = { 0 };
    int group[LARGEST_BOARD], place, count = 0;
    for (place = 0; place < board_w * board_h; place++)
        if (grid[place] && !done[place] && group_at(grid, place, group, done) > 1 && count < MOST_MOVES) list[count++] = place;
    return count;
}

/* Takes the group away. What is above it falls down, and empty columns close to the left. */
static void block_apply(unsigned char *grid, int move)
{
    unsigned char done[LARGEST_BOARD] = { 0 };
    int group[LARGEST_BOARD], x, y, to_x = 0, i = group_at(grid, move, group, done);
    while (i--) grid[group[i]] = 0;
    for (x = 0; x < board_w; x++) {
        int to_y = board_h - 1;
        for (y = board_h - 1; y >= 0; y--) {
            unsigned char colour = grid[y*board_w+x];
            if (!colour) continue;
            grid[y*board_w+x] = 0;
            grid[to_y-- * board_w + to_x] = colour;
        }
        if (to_y < board_h - 1) to_x++;
    }
}

/* Fewer groups are better, and squares on their own are bad. The last square of a colour can never go. */
static int block_cost(const unsigned char *grid)
{
    unsigned char done[LARGEST_BOARD] = { 0 };
    int group[LARGEST_BOARD], colours[10] = { 0 }, place, cost = 0, i;
    for (place = 0; place < board_w * board_h; place++) {
        int size;
        if (!grid[place]) continue;
        colours[grid[place]]++;
        if (done[place]) continue;
        size = group_at(grid, place, group, done);
        cost += size == 1 ? 5 : 2;
    }
    for (i = 0; i < 10; i++) if (colours[i] == 1) return -1;
    return cost;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    search_rules rules = { now->n, block_moves, block_apply, block_cost };
    unsigned char grid[LARGEST_BOARD], done[LARGEST_BOARD] = { 0 };
    int group[LARGEST_BOARD], i, count, move;
    char *to = hint->move;
    if (now->complete || now->n > LARGEST_BOARD) return false;
    board_w = now->params.w; board_h = now->params.h;
    for (i = 0; i < now->n; i++) grid[i] = now->tiles[i];
    /* A big board takes longer for every step, so there we look less wide. Otherwise a hint takes seconds. */
    move = find_next_move(&rules, grid, max(240, 8000000 / (now->n * now->n)));
    if (move < 0) {
        hint->dead_end = true;
        return false;
    }
    count = group_at(grid, move, group, done);
    for (i = 0; i < count; i++) to += sprintf(to, "%c%d", i ? ',' : 'M', group[i]);
    hint->x = COORD(move % board_w); hint->y = COORD(move / board_w);
    hint->w = hint->h = TILE_INNER;
    return true;
}

bool is_stuck(const game_state *now) { return !now->complete && now->impossible; }
int count_of(const game_state *now) { return now->score; }
