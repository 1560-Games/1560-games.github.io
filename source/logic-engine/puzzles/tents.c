/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Tents. First a tent or grass that is wrong, then a tent that is missing.
*/
#include "../upstream/tents.c"
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->p.w, h = now->p.h, round, x, y;
    for (round = 0; round < 2; round++)
        for (y = 0; y < h; y++)
            for (x = 0; x < w; x++) {
                char here = now->grid[y*w+x];
                bool tent = solution->grid[y*w+x] == TENT, wrong = here == (tent ? NONTENT : TENT);
                if (round == 0 ? !wrong : !tent || here == TENT) continue;
                hint->mistake = wrong;
                sprintf(hint->move, "%c%d,%d", wrong ? 'B' : 'T', x, y);
                hint->x = COORD(x); hint->y = COORD(y);
                hint->w = hint->h = TILESIZE;
                return true;
            }
    return false;
}

/* A number is ready when its row or column has that many tents. A 0 would be ready before you start, so that one waits until
   the whole row is grass. */
int edge_clues(const game_state *now, const game_drawstate *ds, edge_clue *list)
{
    int w = now->p.w, h = now->p.h, i, j;
    for (i = 0; i < w+h; i++) {
        bool column = i < w;
        int tents = 0, open = 0, number = now->numbers->numbers[i];
        for (j = 0; j < (column ? h : w); j++) {
            char here = now->grid[column ? j*w + i : (i-w)*w + j];
            tents += here == TENT;
            open += here == BLANK;
        }
        list[i].x = column ? COORD(i) + TILESIZE/2 : COORD(w+1);
        list[i].y = column ? COORD(h+1) : COORD(i-w) + TILESIZE/2;
        list[i].done = tents == number && (number || !open);
    }
    return w+h;
}
