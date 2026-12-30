/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Magnets. First a domino that is wrong, then one that is missing: in the row or column where you
  have the fewest dominoes left.
*/
#include "../upstream/magnets.c"
#include "engine.h"

/* How many squares of this row or column are still open? */
static int open_squares(const game_state *now, int from, int step, int count)
{
    int open = 0;
    for (; count > 0; count--, from += step) open += !(now->flags[from] & GS_SET);
    return open;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->w, h = now->h, i, best = -1, fewest = 1000;
    for (i = 0; i < w*h; i++) {
        int right = solution->grid[i], open;
        if (now->common->dominoes[i] == i) continue;                                /* the square without a domino */
        if (now->flags[i] & GS_SET ? now->grid[i] != right : now->flags[i] & GS_NOTNEUTRAL && right == NEUTRAL) {
            hint->mistake = true;
            best = i;
            break;
        }
        if (now->flags[i] & GS_SET) continue;
        open = min(open_squares(now, i/w*w, 1, w), open_squares(now, i%w, w, h));
        if (open < fewest) { fewest = open; best = i; }
    }
    if (best < 0) return false;
    sprintf(hint->move, "%c%d,%d", hint->mistake ? ' ' : GRID2CHAR(solution->grid[best]), best % w, best / w);
    {
        int other = now->common->dominoes[best], first = min(best, other), last = max(best, other);
        hint->x = COORD(first % w); hint->y = COORD(first / w);
        hint->w = COORD(last % w) - hint->x + TILE_SIZE; hint->h = COORD(last / w) - hint->y + TILE_SIZE;
    }
    return true;
}

/* A number is ready when its row or column has that many plus or minus poles. A 0 waits until the whole row is filled. */
int edge_clues(const game_state *now, const game_drawstate *ds, edge_clue *list)
{
    int w = now->w, h = now->h, i, j, count = 0;
    for (i = 0; i < w+h; i++) for (j = 0; j < 2; j++) {
        bool column = i < w;
        int which = j ? NEGATIVE : POSITIVE, line = column ? i : i-w, side = j ? (column ? h : w) + 1 : 0;
        int number = (column ? now->common->colcount : now->common->rowcount)[line*3 + which];
        if (number < 0) continue;                       /* this number is missing */
        list[count].x = BORDER + TILE_SIZE * (column ? line+1 : side) + TILE_SIZE/2;
        list[count].y = BORDER + TILE_SIZE * (column ? side : line+1) + TILE_SIZE/2;
        list[count++].done = count_rowcol(now, line, column ? COLUMN : ROW, which) == number &&
            (number || !count_rowcol(now, line, column ? COLUMN : ROW, -1));
    }
    return count;
}
