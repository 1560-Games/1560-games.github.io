/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Tracks. First a piece of track or a cross that is wrong. Then a piece that goes on from a loose end.
*/
#include "../upstream/tracks.c"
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
