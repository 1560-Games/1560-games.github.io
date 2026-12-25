/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Slant, and thicker lines. First a line that is wrong. Then a line that follows from a number, or one that
  must be so because the other way would close a ring. Otherwise the line next to the most that is known.
*/
#include "../upstream/puzzles.h"

/* The original draws a slanted line as three thin ones, and one pixel in every square around its ends. On a sharp screen
   that is very thin. So here it is one thick line, with a round end that also covers those squares. */
#define SLANT_WIDTH (TILESIZE / 8.F)
static void draw_end(drawing *dr, const void *drawstate, int x, int y, int colour);
#define draw_line(dr, x1, y1, x2, y2, colour) \
    ((x1) == COORD(x) + 1 || (x2) == COORD(x) + 1 || (x1) == COORD(x+1) - 1 || (x2) == COORD(x+1) - 1 ? (void)0 : \
     (draw_thick_line(dr, SLANT_WIDTH, x1, y1, x2, y2, colour), draw_end(dr, ds, x1, y1, colour), draw_end(dr, ds, x2, y2, colour)))
#define draw_rect(dr, left, top, w, h, colour) \
    ((w) == 1 && (h) == 1 && (colour) != COL_GRID ? draw_end(dr, ds, left, top, colour) : draw_rect(dr, left, top, w, h, colour))
/* The round end of a line may go over the edge of its square */
#define clip(dr, x, y, w, h) clip(dr, (x) - TILESIZE / 8, (y) - TILESIZE / 8, (w) + TILESIZE / 4, (h) + TILESIZE / 4)
#include "../upstream/slant.c"
#undef clip
#undef draw_line
#undef draw_rect
#include "engine.h"

bool draw_all(void) { return true; }

static void draw_end(drawing *dr, const void *drawstate, int x, int y, int colour)
{
    const game_drawstate *ds = (const game_drawstate *)drawstate;
    x = COORD((x - BORDER + TILESIZE / 2) / TILESIZE);
    y = COORD((y - BORDER + TILESIZE / 2) / TILESIZE);
    draw_circle(dr, x, y, SLANT_WIDTH * .3F, colour, colour);       /* its outline makes it a little wider */
}

/* The two points that a line in this square joins */
static void ends_of(int w, int square, int line, int *from, int *to)
{
    int x = square % w, y = square / w, W = w + 1;
    *from = y * W + (line < 0 ? x : x + 1);
    *to = (y + 1) * W + (line < 0 ? x + 1 : x);
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->p.w, h = now->p.h, W = w + 1, i, best = -1, most = -1, *joined;
    for (i = 0; i < w * h && best < 0; i++)
        if (now->soln[i] && now->soln[i] != solution->soln[i]) { best = i; hint->mistake = true; }

    if (best < 0) {
        joined = snew_dsf(W * (h + 1));         /* which points are joined by lines */
        for (i = 0; i < w * h; i++) {
            int from, to;
            if (!now->soln[i]) continue;
            ends_of(w, i, now->soln[i], &from, &to);
            dsf_merge(joined, from, to);
        }
        for (i = 0; i < w * h; i++) {
            int corner, from, to, points = 0, x = i % w, y = i / w;
            if (now->soln[i]) continue;
            ends_of(w, i, -solution->soln[i], &from, &to);
            if (dsf_canonify(joined, from) == dsf_canonify(joined, to)) points = 500;
            for (corner = 0; corner < 4; corner++) {
                int px = x + corner % 2, py = y + corner / 2, clue = now->clues->clues[py * W + px];
                int side, lines = 0, open = 0;
                if (clue < 0) continue;
                for (side = 0; side < 4; side++) {
                    int sx = px - 1 + side % 2, sy = py - 1 + side / 2, line;
                    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
                    line = now->soln[sy * w + sx];
                    if (!line) open++;
                    else if ((line < 0) == (side == 0 || side == 3)) lines++;
                }
                if (lines == clue || lines + open == clue) points = max(points, 1000 - open);  /* the number decides */
                else points = max(points, 10 - open);
            }
            if (points > most) { most = points; best = i; }
        }
        sfree(joined);
    }
    if (best < 0) return false;
    sprintf(hint->move, "%c%d,%d", hint->mistake ? 'C' : solution->soln[best] < 0 ? '\\' : '/', best % w, best / w);
    hint->x = COORD(best % w); hint->y = COORD(best / w);
    hint->w = hint->h = TILESIZE;
    return true;
}
