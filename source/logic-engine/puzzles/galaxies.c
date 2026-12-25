/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Galaxies. First a line or arrow that is wrong, then the smallest galaxy that is not closed yet:
  the hint draws all lines around it.
*/
#include "puzzles.h"
/* The arrows are lines of one pixel, which you cannot see on a sharp screen */
#define draw_line(dr, x1, y1, x2, y2, colour) \
    draw_thick_line(dr, max(1, ds->tilesize / 16.0F), x1, y1, x2, y2, colour)
#include "../upstream/galaxies.c"
#undef draw_line
#include "engine.h"

/* The place on the picture of a rectangle of spaces. Squares have odd numbers, and lines lie on the even ones. */
static void place(const game_drawstate *ds, hint_step *hint, int left, int top, int right, int bottom)
{
    int edge = TILE_SIZE / 4;
    hint->x = SCOORD(left) - edge; hint->y = SCOORD(top) - edge;
    hint->w = SCOORD(right) - SCOORD(left) + 2 * edge; hint->h = SCOORD(bottom) - SCOORD(top) + 2 * edge;
}

/* Marks the squares that belong together, by the lines of the solution. Returns how many there are. */
static int fill(const game_state *solution, bool *mine, int x, int y)
{
    static const int DX[4] = { 1, -1, 0, 0 }, DY[4] = { 0, 0, 1, -1 };
    int d, count = 1;
    mine[(y / 2) * solution->w + x / 2] = true;
    for (d = 0; d < 4; d++) {
        int x2 = x + 2 * DX[d], y2 = y + 2 * DY[d];
        if (x2 < 0 || y2 < 0 || x2 >= solution->sx || y2 >= solution->sy) continue;
        if (SPACE(solution, x + DX[d], y + DY[d]).flags & F_EDGE_SET) continue;
        if (!mine[(y2 / 2) * solution->w + x2 / 2]) count += fill(solution, mine, x2, y2);
    }
    return count;
}

/* Which galaxy has this square? That is the dot in the middle of the marked squares. */
static bool belongs(const game_state *solution, const space *square)
{
    int w = solution->w, h = solution->h, x, y, left = w, top = h, right = -1, bottom = -1;
    bool *mine = snewn(w * h, bool);
    memset(mine, 0, w * h * sizeof(bool));
    fill(solution, mine, square->x, square->y);
    for (y = 0; y < h; y++)
        for (x = 0; x < w; x++)
            if (mine[y*w+x]) { left = min(left, x); right = max(right, x); top = min(top, y); bottom = max(bottom, y); }
    sfree(mine);
    return square->dotx == left + right + 1 && square->doty == top + bottom + 1;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int w = now->w, h = now->h, x, y, fewest = w * h + 1;
    bool *seen, *mine;

    for (y = 1; y < now->sy - 1; y++)
        for (x = 1; x < now->sx - 1; x++) {
            const space *here = &SPACE(now, x, y), *there = &SPACE(solution, x, y);
            if (here->type == s_edge && (here->flags & F_EDGE_SET) && !(there->flags & F_EDGE_SET)) {
                sprintf(hint->move, "E%d,%d", x, y);
                place(ds, hint, x - (y & 1 ? 0 : 1), y - (x & 1 ? 0 : 1), x + (y & 1 ? 0 : 1), y + (x & 1 ? 0 : 1));
                return hint->mistake = true;
            }
            if (here->type == s_tile && (here->flags & F_TILE_ASSOC) && !(here->flags & F_DOT) && !belongs(solution, here)) {
                sprintf(hint->move, "U%d,%d", x, y);
                place(ds, hint, x, y, x, y);
                return hint->mistake = true;
            }
        }

    seen = snewn(w * h, bool); mine = snewn(w * h, bool);
    memset(seen, 0, w * h * sizeof(bool));
    for (y = 1; y < now->sy; y += 2)
        for (x = 1; x < now->sx; x += 2) {
            int count, i, d, left = now->sx, top = now->sy, right = 0, bottom = 0;
            char move[sizeof(hint->move)], *end = move;
            if (seen[(y / 2) * w + x / 2]) continue;
            memset(mine, 0, w * h * sizeof(bool));
            count = fill(solution, mine, x, y);
            for (i = 0; i < w * h; i++) {
                static const int DX[4] = { 1, -1, 0, 0 }, DY[4] = { 0, 0, 1, -1 };
                int sx = 2 * (i % w) + 1, sy = 2 * (i / w) + 1;
                if (!mine[i]) continue;
                seen[i] = true;
                left = min(left, sx - 1); right = max(right, sx + 1);
                top = min(top, sy - 1); bottom = max(bottom, sy + 1);
                for (d = 0; d < 4; d++) {
                    int ex = sx + DX[d], ey = sy + DY[d];
                    if (!(SPACE(solution, ex, ey).flags & F_EDGE_SET) || (SPACE(now, ex, ey).flags & F_EDGE_SET)) continue;
                    if (end - move > (int)sizeof(move) - 20) continue;         /* no room: the next hint does the rest */
                    end += sprintf(end, "%sE%d,%d", end > move ? ";" : "", ex, ey);
                }
            }
            if (end == move || count >= fewest) continue;
            fewest = count;
            strcpy(hint->move, move);
            place(ds, hint, left, top, right, bottom);
        }
    sfree(seen); sfree(mine);
    return fewest <= w * h;
}
