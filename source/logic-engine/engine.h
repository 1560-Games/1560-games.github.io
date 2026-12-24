/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  engine.h: what engine.c needs to know from every puzzle, besides Simon Tatham's own code.
*/

/* A hint is one step towards the solution. */
typedef struct {
    char move[200];         /* the step, in the puzzle's own notation */
    bool mistake;           /* true if the step corrects something that is wrong */
    int x, y, w, h;         /* the place on the picture, in pixels */
} hint_step;

/* Every file in puzzles/ has this function. It compares the board with the solution, and fills in
   the best next step. It returns false if there is nothing left to do. */
bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint);
