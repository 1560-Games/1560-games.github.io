/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tidy-notes-moves.h: the second half of tidy-notes.h. Include it after the puzzle of Simon Tatham.
*/
#undef interpret_move
#undef execute_move

static char *interpret_move(const game_state *state, game_ui *ui, const game_drawstate *ds, int x, int y, int button)
{
    char *move = upstream_interpret_move(state, ui, ds, x, y, button);
    if (move && move != UI_UPDATE && move[0] == 'R') move[0] = 'N';
    return move;
}

static game_state *execute_move(const game_state *state, const char *move)
{
    int x, y, number, i;
    char *filled_in;
    game_state *next;
    if (move[0] != 'N') return upstream_execute_move(state, move);

    filled_in = dupstr(move);
    filled_in[0] = 'R';
    next = upstream_execute_move(state, filled_in);
    sfree(filled_in);
    if (!next) return NULL;
    /* 0 empties a square, and there is no note with that number */
    if (sscanf(move + 1, "%d,%d,%d", &x, &y, &number) == 3 && number > 0) {
        for (i = 0; i < numbers_in_row(next); i++) {
            clear_note(next, i, y, number);
            clear_note(next, x, i, number);
        }
    }
    return next;
}
