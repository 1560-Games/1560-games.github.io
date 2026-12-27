/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Tracks, and at the end what js/landscape.js needs to know. The hint: First a piece of track or a cross that is wrong. Then a piece that goes on from a loose end.
*/
#include "../changed/tracks.c"      /* with rivers, mountains and crossings */
#include "engine.h"

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->p.w, h = now->p.h, x, y, i, most = -1;
    for (y = 0; y < h; y++)
        for (x = 0; x < w; x++) {
            unsigned square = now->sflags[y*w+x];
            bool rails = S_E_COUNT(solution, x, y, E_TRACK) > 0;
            if (rails ? square & S_NOTRACK : square & S_TRACK && !(square & S_CLUE)) {
                sprintf(hint->move, "%cS%d,%d", rails ? 'n' : 't', x, y);
                hint->x = COORD(x); hint->y = COORD(y);
                hint->w = hint->h = TILE_SIZE;
                return hint->mistake = true;
            }
            for (i = 0; i < 2; i++) {           /* the right and the lower edge: the others belong to other squares */
                int d = i ? D : R, x2 = x + DX(d), y2 = y + DY(d), points;
                unsigned here = S_E_FLAGS(now, x, y, d);
                bool track = S_E_FLAGS(solution, x, y, d) & E_TRACK, wrong = here & (track ? E_NOTRACK : E_TRACK);
                if (!INGRID(now, x2, y2) || (!wrong && (!track || here & E_TRACK))) continue;
                points = wrong ? 100 : (S_E_COUNT(now, x, y, E_TRACK) > 0) + (S_E_COUNT(now, x2, y2, E_TRACK) > 0);
                if (points <= most) continue;
                most = points;
                hint->mistake = wrong;
                sprintf(hint->move, "%c%c%d,%d", !wrong ? 'T' : track ? 'n' : 't', MOVECHAR(d), x, y);
                /* a ring around the edge between the two squares */
                hint->x = COORD(x) + (i ? 0 : TILE_SIZE / 2); hint->y = COORD(y) + (i ? TILE_SIZE / 2 : 0);
                hint->w = hint->h = TILE_SIZE;
            }
        }
    return most >= 0;
}

/* For js/landscape.js, all in a row: width, height, the size of a square and of the edge in pixels, the row of A, the
   column of B; then for every column and row its number, how many squares have rails now, and if that is wrong; then
   for every square on which sides rails leave it (R 1, U 2, L 4, D 8), and for every square what is on it: SQUARE_... in
   ../changed/tracks-land.h, plus 32 if the rails there are wrong. */
const int *board_info(const game_state *now, const game_drawstate *ds)
{
    static int *info = NULL;
    int w = now->p.w, h = now->p.h, x, y, i, *next;
    int *counts;
    info = sresize(info, 6 + 3 * (w+h) + 2*w*h, int);
    info[0] = w; info[1] = h; info[2] = TILE_SIZE; info[3] = BORDER;
    info[4] = now->numbers->row_s; info[5] = now->numbers->col_s;
    counts = info + 6 + (w+h);
    next = counts + 2 * (w+h);
    for (i = 0; i < w+h; i++) {
        info[6 + i] = now->numbers->numbers[i];
        counts[i] = 0;
        counts[w+h + i] = now->num_errors[i];
    }
    for (y = 0; y < h; y++)
        for (x = 0; x < w; x++) {
            int sides = S_E_DIRS(now, x, y, E_TRACK);
            if (sides || now->sflags[y*w+x] & S_TRACK) { counts[x]++; counts[w+y]++; }
            *next++ = sides;
        }
    for (i = 0; i < w*h; i++) *next++ = LAND(now, i) | (now->sflags[i] & S_ERROR ? 32 : 0);
    return info;
}
