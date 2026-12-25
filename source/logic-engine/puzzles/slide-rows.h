/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  What Sixteen and Netslide have in common: rows and columns that slide round. This is the look ahead for a hint,
  and sliding with a finger. Included by sixteen.c and netslide.c.
*/

/* ---------- The hint ----------
   A board has one byte per square: the number of the tile, or its kind if some tiles are equal. `goal` is the same for
   the solved board. In Netslide the middle row and column cannot slide; in Sixteen there is no such row (-1). */
static int slide_w, slide_h, slide_goal_length;
static int still_row = -1, still_column = -1;
static unsigned char slide_goal[LARGEST_BOARD];
static unsigned char slide_steps[LARGEST_BOARD][LARGEST_BOARD];     /* how far from square to square */

/* A move is the row, or the number of rows + the column, times 2, plus 1 to go left or up instead of right or down */
static int slide_moves(const unsigned char *board, int *list)
{
    int line, count = 0;
    for (line = 0; line < slide_h + slide_w; line++)
        if (line != still_row && line != (still_column < 0 ? -1 : slide_h + still_column)) {
            list[count++] = line * 2;
            list[count++] = line * 2 + 1;
        }
    return count;
}

static void slide_apply(unsigned char *board, int move)
{
    bool column = move / 2 >= slide_h, back = move & 1;
    int length = column ? slide_h : slide_w, step = column ? slide_w : 1, i;
    unsigned char *line = board + (column ? move / 2 - slide_h : move / 2 * slide_w), last;
    if (back) {
        last = line[0];
        for (i = 0; i < length - 1; i++) line[i * step] = line[(i + 1) * step];
        line[(length - 1) * step] = last;
    } else {
        last = line[(length - 1) * step];
        for (i = length - 1; i > 0; i--) line[i * step] = line[(i - 1) * step];
        line[0] = last;
    }
}

/* A tile can leave on one side and come back on the other, so that can be shorter. */
static void measure_steps(void)
{
    int from, to;
    for (from = 0; from < slide_w * slide_h; from++)
        for (to = 0; to < slide_w * slide_h; to++) {
            int across = abs(from % slide_w - to % slide_w), down = abs(from / slide_w - to / slide_w);
            slide_steps[from][to] = min(across, slide_w - across) + min(down, slide_h - down);
        }
}

/* How far is this square from the nearest tile that belongs there? */
static int slide_distance(const unsigned char *board, int place)
{
    int size = slide_w * slide_h, best = 99, other;
    for (other = 0; other < size; other++)
        if (board[other] == slide_goal[place] && board[other] != slide_goal[other] && slide_steps[place][other] < best)
            best = slide_steps[place][other];
    return best;
}

/* Only the first slide_goal_length squares have to be right. That makes a hard board easier: first one square more
   than now, then the next. */
static int slide_cost(const unsigned char *board)
{
    int place, cost = 0;
    for (place = 0; place < slide_goal_length; place++)
        if (board[place] != slide_goal[place]) cost += 2 + 2 * slide_distance(board, place);
    return cost;
}

/* Gives the next move, or -1 */
static int slide_hint(const unsigned char *board)
{
    search_rules rules = { slide_w * slide_h, slide_moves, slide_apply, slide_cost, 60 };
    int size = slide_w * slide_h, done = 0, move;
    measure_steps();
    slide_goal_length = size;
    move = find_next_move(&rules, board, size > 16 ? 60 : 1500);
    if (move >= 0) return move;
    while (done < size && board[done] == slide_goal[done]) done++;
    for (slide_goal_length = done + 1; slide_goal_length <= size; slide_goal_length++) {
        rules.longest = 20;
        move = find_next_move(&rules, board, 8000);
        if (move >= 0) return move;
    }
    return -1;
}

/* ---------- Sliding with a finger ----------
   The original only has arrows around the board. Here you can also drag a row or column along: every square that the
   finger goes further is a tap on the arrow of that direction. */
static void drag_the_row(int *x, int *y, int *button, int first, int square, int w, int h)
{
    static int from_x, from_y, column, row, sideways;       /* sideways: 1 for a row, 0 for a column, -1 not yet known */
    int dx, dy, forward, arrow;
    if (*button == LEFT_BUTTON) {
        from_x = *x; from_y = *y;
        column = (*x - first + square) / square - 1;
        row = (*y - first + square) / square - 1;
        sideways = -1;
        return;
    }
    if (*button != LEFT_DRAG || column < 0 || row < 0 || column >= w || row >= h) return;
    dx = *x - from_x; dy = *y - from_y;
    *button = 0;
    if (sideways < 0) {
        if (max(abs(dx), abs(dy)) < square * 2 / 5) return;
        sideways = abs(dx) > abs(dy);
    }
    forward = sideways ? dx : dy;
    /* The first step comes soon, and the next one when the finger is a whole square further */
    if (abs(forward) < square * 2 / 5) return;
    if (sideways) from_x += forward > 0 ? square : -square;
    else from_y += forward > 0 ? square : -square;
    /* The arrow at the start or at the end of the row or column */
    arrow = forward < 0 ? -1 : sideways ? w : h;
    *x = first + square / 2 + square * (sideways ? arrow : column);
    *y = first + square / 2 + square * (sideways ? row : arrow);
    *button = LEFT_BUTTON;
}
