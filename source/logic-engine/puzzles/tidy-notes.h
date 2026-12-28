/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tidy-notes.h: a number that you fill in disappears from the small notes in its row and column.
  For puzzles where every number stands once in each row and column: Unequal, Towers and Sum blocks.

  Include it before the puzzle of Simon Tatham, and write clear_note() after it.

  Filling in a number is the move "R1,2,3" (column, row, number). Ours is "N1,2,3", which also tidies the notes.
  It has its own letter because a saved game is a list of moves: in a game that began before this existed, the old moves
  must keep doing what they did. Undo needs nothing extra, because it goes back to the whole previous board.
*/
#include "../upstream/puzzles.h"

/* These two take the place of the functions of the puzzle itself. Its own versions get the name upstream_...:
   a macro with (...) only changes the name where brackets follow it, so not in the list of functions at the end. */
static char *interpret_move(const game_state *state, game_ui *ui, const game_drawstate *ds, int x, int y, int button);
static game_state *execute_move(const game_state *state, const char *move);
#define interpret_move(...) upstream_interpret_move(__VA_ARGS__)
#define execute_move(...) upstream_execute_move(__VA_ARGS__)

/* Takes one number out of the notes of one square. */
static void clear_note(game_state *state, int x, int y, int number);
static int numbers_in_row(const game_state *state);
