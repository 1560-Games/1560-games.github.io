/*
  Go, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  go-engine.c: a small door to GNU Go. JavaScript puts a board in, and gets GNU Go's best moves back.
  It takes the place of GNU Go's own main program. build.sh makes ../js/gnu-go.js out of both.
*/
#include <string.h>
#include "gnugo.h"
#include "liberty.h"

/* The large opening book for 19x19 and the patterns of the Monte Carlo player are left out: they are more than
   half of GNU Go, and it plays well without them. */
#include "patterns.h"
#include "gg_utils.h"
struct fullboard_pattern fuseki19[] = { { { { 0 } }, -1, NULL, 0, 0 } };


struct mc_pattern_database mc_pattern_databases[] = { { NULL, NULL } };
int meaningless_black_moves[BOARDMAX], meaningless_white_moves[BOARDMAX];

/* Parts of that Monte Carlo player that the rest asks for, but never uses at our levels */
void uct_genmove(int color, int *move, int *forbidden_moves, int *allowed_moves, int nodes, float *values, int *frequencies) { }
void mc_init_patterns(const unsigned int *values) { }

#define EXPORT(name) __attribute__((export_name(#name))) name

/* Points go from left to right and from top to bottom. 0 = empty, 1 = black, 2 = white */
static unsigned char points[MAX_BOARD * MAX_BOARD];
static int moves[10];
static float values[10];
static int is_ready = 0;

unsigned char *EXPORT(pointsPlace)(void) { return points; }
int *EXPORT(movesPlace)(void) { return moves; }
float *EXPORT(valuesPlace)(void) { return values; }

/* Fills moves (-1 = none) and values, best first. ko is the point that may not be taken back now, or -1.
   Returns the chosen move, or -1 to pass. */
int EXPORT(think)(int size, int black_moves, int ko, float points_for_white, int strength, unsigned int seed)
{
  int i, at, move, color = black_moves ? BLACK : WHITE;
  float value;
  if (!is_ready) {
    init_gnugo(4, seed);
    chinese_rules = 1;
    ko_rule = SIMPLE;
    is_ready = 1;
  }
  gnugo_clear_board(size);
  reset_engine();
  for (i = 0; i < size * size; i++)
    if (points[i])
      add_stone(POS(i / size, i % size), points[i] == 1 ? BLACK : WHITE);
  if (ko >= 0) {
    board_ko_pos = POS(ko / size, ko % size);
    hashdata_recalc(&board_hash, board, board_ko_pos);
  }
  komi = points_for_white;
  set_level(strength);
  set_random_seed(seed);
  move = genmove(color, &value, NULL);
  for (i = 0; i < 10; i++) {
    at = best_moves[i];
    moves[i] = best_move_values[i] > 0.0 && ON_BOARD(at) ? I(at) * size + J(at) : -1;
    values[i] = best_move_values[i];
  }
  return move == PASS_MOVE || !ON_BOARD(move) ? -1 : I(move) * size + J(move);
}
