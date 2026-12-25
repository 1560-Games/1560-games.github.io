/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Quarter turn, and the two buttons below the board that choose the direction.
*/
#include "../upstream/twiddle.c"
#include "engine.h"

/* A board has two bytes per square for the search: the number, and which way it is up (always 0 if that does not matter).
   A move is the top left square of the block, times 2, plus 1 to turn it clockwise. */
static const game_state *turning;       /* only its sizes are used */
static unsigned char turn_goal[LARGEST_BOARD];
static int turn_goal_length;
static unsigned char turns_away[LARGEST_BOARD][LARGEST_BOARD];     /* about how many turns from square to square */

static int turn_moves(const unsigned char *board, int *list)
{
    int x, y, count = 0;
    for (y = 0; y <= turning->h - turning->n; y++)
        for (x = 0; x <= turning->w - turning->n; x++) {
            list[count++] = (y * turning->w + x) * 2;
            list[count++] = (y * turning->w + x) * 2 + 1;
        }
    return count;
}

static void turn_apply(unsigned char *board, int move)
{
    int n = turning->n, x, y;
    unsigned char block[2 * 16 * 16], *corner = board + move / 2 * 2;
    for (y = 0; y < n; y++) memcpy(block + 2 * n * y, corner + 2 * turning->w * y, 2 * n);
    for (y = 0; y < n; y++)
        for (x = 0; x < n; x++) {
            /* the square that comes here: from below for clockwise, from the right for the other way */
            const unsigned char *from = block + 2 * (move & 1 ? n * (n - 1 - x) + y : n * x + n - 1 - y);
            unsigned char *to = corner + 2 * (turning->w * y + x);
            to[0] = from[0];
            to[1] = turning->orientable ? (from[1] + (move & 1 ? 3 : 1)) & 3 : 0;
        }
}

static int turn_cost(const unsigned char *board)
{
    int size = turning->w * turning->h, place, other, cost = 0;
    for (place = 0; place < turn_goal_length; place++) {
        int best = 99, number = turn_goal[place];
        if (board[2*place] == number && !board[2*place+1]) continue;
        if (board[2*place] == number) best = 1;
        else for (other = 0; other < size; other++)
            if (board[2*other] == number && turns_away[place][other] < best && (turn_goal[other] != number || other >= turn_goal_length))
                best = turns_away[place][other];
        cost += 2 + 2 * best;
    }
    return cost;
}

/* With blocks of 3 by 3 every turn moves so many tiles that the search above gets lost. Those boards start only a few turns
   from the end. So we look from both sides, from this board and from the solved one, until the two meet. That finds
   the shortest way, up to 8 turns. */
#define NEAR 4                          /* so many turns from each side */
typedef struct { int count, room, start[NEAR + 3]; unsigned char *boards; int *first; unsigned long long *seen; int slots; } near_side;

static unsigned long long *near_slot(const near_side *side, const unsigned char *board, int size, unsigned long long *print)
{
    int i, place;
    *print = 14695981039346656037ULL;
    for (i = 0; i < size; i++) *print = (*print ^ board[i]) * 1099511628211ULL;
    *print = (*print ^ (*print >> 29)) | 1;
    for (place = *print & (side->slots - 1); side->seen[place] && side->seen[place] != *print; ) place = (place + 1) & (side->slots - 1);
    return side->seen + place;
}

static void near_open(near_side *side, const unsigned char *board, int size)
{
    side->count = 1; side->room = 1024; side->slots = 1 << 19;
    side->boards = snewn(side->room * size, unsigned char);
    side->first = snewn(side->room, int);                       /* the first turn of the way to every board */
    side->seen = snewn(side->slots, unsigned long long);
    memset(side->seen, 0, side->slots * sizeof(*side->seen));
    memcpy(side->boards, board, size);
    side->first[0] = -1;
    side->start[0] = 0; side->start[1] = 1;
    { unsigned long long print, *slot = near_slot(side, board, size, &print); *slot = print; }
}

/* Makes all boards that are one turn further. Returns the first turn if one of them is known to the other side, or -1. */
static int near_grow(near_side *side, int depth, const near_side *other, int size)
{
    int from, i, moves[MOST_MOVES], possible;
    unsigned char board[LARGEST_BOARD];
    for (from = side->start[depth]; from < side->start[depth + 1]; from++) {
        possible = turn_moves(side->boards + from * size, moves);
        for (i = 0; i < possible; i++) {
            unsigned long long print, *slot;
            memcpy(board, side->boards + from * size, size);
            turn_apply(board, moves[i]);
            slot = near_slot(side, board, size, &print);
            if (*slot || side->count * 2 > side->slots) continue;
            *slot = print;
            if (side->count == side->room) {
                side->room *= 2;
                side->boards = sresize(side->boards, side->room * size, unsigned char);
                side->first = sresize(side->first, side->room, int);
            }
            memcpy(side->boards + side->count * size, board, size);
            side->first[side->count] = from ? side->first[from] : moves[i];
            side->count++;
            if (*near_slot(other, board, size, &print)) return side->count - 1;
        }
    }
    side->start[depth + 2] = side->count;
    return -1;
}

static int near_hint(const unsigned char *board)
{
    int size = 2 * turning->w * turning->h, i, turns, met = -1, move = -1;
    unsigned char solved[LARGEST_BOARD];
    near_side here, end;
    for (i = 0; i < size; i += 2) { solved[i] = turn_goal[i / 2]; solved[i + 1] = 0; }
    near_open(&here, board, size);
    near_open(&end, solved, size);
    for (turns = 0; turns < 2 * NEAR && met < 0; turns++) {
        if (turns % 2 == 0) {
            met = near_grow(&here, turns / 2, &end, size);
            if (met >= 0) move = here.first[met];
        } else {
            met = near_grow(&end, turns / 2, &here, size);
            if (met >= 0) {                                     /* which board on our side is that? */
                for (i = 0; i < here.count && memcmp(here.boards + i * size, end.boards + met * size, size); i++) {}
                move = i < here.count ? here.first[i] : -1;
            }
        }
    }
    sfree(here.boards); sfree(here.first); sfree(here.seen);
    sfree(end.boards); sfree(end.first); sfree(end.seen);
    return move;
}

/* One turn brings a tile `step` squares further, across or down. */
static void measure_turns(void)
{
    int w = turning->w, size = w * turning->h, step = turning->n - 1, from, to;
    for (from = 0; from < size; from++)
        for (to = 0; to < size; to++) {
            int across = abs(from % w - to % w), down = abs(from / w - to / w);
            turns_away[from][to] = (across + down + step - 1) / step + (across % step || down % step ? 1 : 0);
        }
}

/* First the whole board. If that is too hard, then one tile more than are right now, counted from the top left. */
static int turn_hint(const unsigned char *board)
{
    int size = turning->w * turning->h, done = 0, move;
    search_rules rules = { 2 * size, turn_moves, turn_apply, turn_cost, 40 };
    if (turning->n > 2) return near_hint(board);
    measure_turns();
    turn_goal_length = size;
    move = find_next_move(&rules, board, size > 20 ? 60 : 1500);
    if (move >= 0) return move;
    while (done < size && board[2*done] == turn_goal[done] && !board[2*done+1]) done++;
    for (turn_goal_length = done + 1; turn_goal_length <= size; turn_goal_length++) {
        rules.longest = 20;
        move = find_next_move(&rules, board, 8000);
        if (move >= 0) return move;
    }
    return -1;
}

bool needs_solution(void) { return false; }

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    unsigned char board[LARGEST_BOARD];
    int size = now->w * now->h, i, move, *sorted;
    if (now->completed || size * 2 > LARGEST_BOARD) return false;
    turning = now;
    sorted = snewn(size, int);
    memcpy(sorted, now->grid, size * sizeof(int));
    qsort(sorted, size, sizeof(int), compare_int);
    for (i = 0; i < size; i++) {
        board[2*i] = now->grid[i] / 4;
        board[2*i+1] = now->orientable ? now->grid[i] % 4 : 0;
        turn_goal[i] = sorted[i] / 4;
    }
    sfree(sorted);
    move = turn_hint(board);
    if (move < 0) {
        hint->dead_end = now->n > 2;    /* those boards start a few turns from the end, so go back to where it was short */
        return false;
    }
    sprintf(hint->move, "M%d,%d,%d", move / 2 % now->w, move / 2 / now->w, move & 1 ? -1 : 1);
    hint->kind = move & 1 ? 1 : 2;
    hint->x = COORD(move / 2 % now->w); hint->y = COORD(move / 2 / now->w);
    hint->w = hint->h = TILE_SIZE * now->n;
    return true;
}

/* The keys 1 and 2 choose the direction of a tap: clockwise or the other way. A long press, or the second mouse
   button, does the opposite. In the original the first mouse button always turns against the clock. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    static bool against_the_clock = false;
    if (*button == '1' || *button == '2') { against_the_clock = *button == '2'; *button = 0; }
    else if (against_the_clock) return;
    else if (*button == LEFT_BUTTON) *button = RIGHT_BUTTON;
    else if (*button == RIGHT_BUTTON) *button = LEFT_BUTTON;
    else if (*button == CURSOR_SELECT) *button = CURSOR_SELECT2;
    else if (*button == CURSOR_SELECT2) *button = CURSOR_SELECT;
}
