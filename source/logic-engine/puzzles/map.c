/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Colour the map, colouring with the four buttons below the board, and a sign for every colour.
*/
#include "../upstream/puzzles.h"

/* Simon Tatham's code can write a number in every region. We take that place for the sign of its colour: we write the
   number of the colour instead, plus 4 if the region was given. LOOK.text in js/levels.js turns that into a drawing.
   The names below (map, tv, bv, j and so on) are the ones in draw_square(), the only place where map.c writes a text. */
static void draw_sign(drawing *dr, int x, int y, int size, int colour, bool given);
#define draw_text(dr, tx, ty, font, size, align, ink, text) \
    draw_sign(dr, tx, ty, TILESIZE, map->map[TE*wh + y*w + x] == j ? tv : bv, map->immutable[j])

/* A square with a diagonal border is a square with a triangle in it. The original draws a line around all three sides of
   that triangle, just outside the square. With our thicker lines you would see those too, so we draw only the diagonal.
   The only other shape is the mark of a mistake: a diamond with four corners, and an exclamation mark of two rectangles.
   The player can choose not to see those. */
static void draw_shape(drawing *dr, const int *corners, int count, int fill, int line);
static void draw_box(drawing *dr, int x, int y, int w, int h, int colour);
#define draw_polygon draw_shape
#define draw_rect draw_box
#include "../upstream/map.c"
#undef draw_text
#undef draw_polygon
#undef draw_rect
#include "engine.h"

static void draw_sign(drawing *dr, int x, int y, int size, int colour, bool given)
{
    char text[2] = { '0' + colour + (given ? FOUR : 0), 0 };
    if (colour < FOUR) draw_text(dr, x, y, FONT_VARIABLE, size, ALIGN_HCENTRE | ALIGN_VCENTRE, COL_GRID, text);
}

static void draw_half(drawing *dr, const int *corners, int colour)
{
    const int *from = corners + (corners[2] == corners[0] ? 2 : 0);     /* does it run down or up? */
    draw_polygon(dr, corners, 3, colour, colour);
    draw_line(dr, from[0], from[1], from[2], from[3], COL_GRID);
}

static bool hides_mistakes(void)
{
    const char *choice = getenv("MAP_HIDE_MISTAKES");       /* LOOK.options in js/levels.js sets this */
    return choice && *choice == 'y';
}

static void draw_shape(drawing *dr, const int *corners, int count, int fill, int line)
{
    if (count == 3) draw_half(dr, corners, fill);
    else if (!hides_mistakes()) draw_polygon(dr, corners, count, fill, line);
}

static void draw_box(drawing *dr, int x, int y, int w, int h, int colour)
{
    if (colour != COL_ERRTEXT || !hides_mistakes()) draw_rect(dr, x, y, w, h, colour);
}

/* How many regions have no colour yet? */
int count_of(const game_state *now)
{
    int r, empty = 0;
    for (r = 0; r < now->p.n; r++) empty += now->colouring[r] < 0;
    return empty;
}

/* First a region with a wrong colour, then the empty region with the most different colours around it */
bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int n = now->p.n, i, r, best = -1, most = -1;
    int *around = snewn(n, int);        /* for every region, one bit per colour next to it */
    memset(around, 0, n * sizeof(int));
    for (i = 0; i < now->map->ngraph; i++) {
        int colour = now->colouring[now->map->graph[i] % n];
        if (colour >= 0) around[now->map->graph[i] / n] |= 1 << colour;
    }
    for (r = 0; r < n; r++) {
        int count = 0;
        if (now->colouring[r] == solution->colouring[r]) continue;
        if (now->colouring[r] >= 0) { best = r; hint->mistake = true; break; }
        for (i = 0; i < FOUR; i++) count += around[r] >> i & 1;
        if (count > most) { most = count; best = r; }
    }
    sfree(around);
    if (best < 0) return false;
    if (hint->mistake) sprintf(hint->move, "C:%d", best);
    else sprintf(hint->move, "%d:%d", solution->colouring[best], best);
    hint->x = COORD(0) + now->map->regionx[best]*TILESIZE/2 - TILESIZE*3/4;
    hint->y = COORD(0) + now->map->regiony[best]*TILESIZE/2 - TILESIZE*3/4;
    hint->w = hint->h = TILESIZE*3/2;
    return true;
}

/* The keys 1 to 4 choose a colour. A tap gives it to a region, or takes it away if the region has it already.
   The second button makes a note. In the original you drag a colour from one region to another. So here every tap
   starts such a drag outside the map, where you see nothing, and it ends in the region with the chosen colour. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    static int chosen = 0, tap_x, tap_y;
    int region = -1;
    if (*button >= '1' && *button < '1' + FOUR) {
        chosen = *button - '1';
        *button = 0;
    } else if (*button == LEFT_BUTTON || *button == RIGHT_BUTTON) {
        tap_x = *x; tap_y = *y;
        *x = *y = -10*TILESIZE;
    } else if (*button == LEFT_DRAG || *button == RIGHT_DRAG) {
        *button = 0;
    } else if ((*button == LEFT_RELEASE || *button == RIGHT_RELEASE) && ui->drag_colour > -2) {
        *x = tap_x; *y = tap_y;
        region = region_from_coords(now, ds, *x, *y);
    } else if (*button == CURSOR_SELECT && ui->cur_visible) {
        region = region_from_ui_cursor(now, ui);
        ui->cur_moved = true;
        ui->drag_colour = -1;           /* as if a drag was going on */
    } else return;
    if (region >= 0) {
        ui->drag_colour = *button != RIGHT_RELEASE && now->colouring[region] == chosen ? -1 : chosen;
        ui->drag_pencil = 0;
    }
}
