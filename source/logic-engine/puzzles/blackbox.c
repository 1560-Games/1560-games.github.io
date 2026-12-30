/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Beams and balls, the number of balls you placed, and the button that checks them.
*/
#include "../upstream/blackbox.c"
#include "engine.h"

/* Would your balls send every beam to the same place as the real ones? Then they are right, even if they lie elsewhere. */
static bool same_beams(const game_state *now)
{
    game_state *real = dup_game(now), *yours = dup_game(now);
    int x, y, i;
    bool same = true;
    for (y = 1; y <= now->h; y++)
        for (x = 1; x <= now->w; x++) {
            GRID(yours, x, y) &= ~BALL_CORRECT;
            if (GRID(yours, x, y) & BALL_GUESS) GRID(yours, x, y) |= BALL_CORRECT;
        }
    for (i = 0; i < now->nlasers && same; i++) same = laser_exit(real, i) == laser_exit(yours, i);
    free_game(real);
    free_game(yours);
    return same;
}

/* First a ball in a wrong place, then a missing one, and at the end the button that checks them */
bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    int round, x, y;
    hint->w = hint->h = TILE_SIZE;
    if (CAN_REVEAL(now) && same_beams(now)) {
        strcpy(hint->move, "R");
        hint->x = hint->y = TODRAW(0);
        return true;
    }
    for (round = 0; round < 2; round++)
        for (y = 1; y <= now->h; y++)
            for (x = 1; x <= now->w; x++) {
                bool yours = GRID(now, x, y) & BALL_GUESS, real = GRID(now, x, y) & BALL_CORRECT;
                if (round == 0 ? !yours || real : yours || !real) continue;
                hint->mistake = yours;
                sprintf(hint->move, "T%d,%d", x, y);
                hint->x = TODRAW(x); hint->y = TODRAW(y);
                return true;
            }
    return false;
}

bool needs_solution(void) { return false; }                 /* the board itself knows where the balls are */
int count_of(const game_state *now) { return now->nguesses; }

/* The last tap on the edge, for js/beams.js: how many there were, and the number of the beam or -1 */
static int taps = 0, tapped = -1;

/* For js/beams.js, all in a row: width, height, the number of taps on the edge, the last beam that was tapped and where it
   came out (-1 if it hit a ball, -2 if it came back); then for every beam if it was sent; then for every square if there is
   a ball. The balls are only there once the puzzle is solved: before that they stay a secret. */
const int *board_info(const game_state *now, const game_drawstate *ds)
{
    static int *info = NULL;
    int i, *next;
    if (tapped >= now->nlasers) tapped = -1;            /* from a bigger board, before this one */
    info = sresize(info, 5 + now->nlasers + now->w * now->h, int);
    info[0] = now->w; info[1] = now->h;
    info[2] = taps; info[3] = tapped;
    info[4] = -1;
    if (tapped >= 0 && now->exits[tapped] != LASER_EMPTY) {
        unsigned exit = now->exits[tapped] & ~(LASER_WRONG | LASER_OMITTED);
        game_state *copy = dup_game(now);
        info[4] = exit & LASER_HIT ? -1 : exit & LASER_REFLECT ? -2 : laser_exit(copy, tapped);
        free_game(copy);
    } else info[3] = -1;
    next = info + 5;
    for (i = 0; i < now->nlasers; i++) *next++ = now->exits[i] != LASER_EMPTY;
    for (i = 0; i < now->w * now->h; i++)
        *next++ = now->reveal && GRID(now, i % now->w + 1, i / now->w + 1) & BALL_GUESS ? 1 : 0;
    return info;
}

/* - The letter K checks the balls, just like the button in the corner of the board.
   - A beam stays lit until the next tap. On a phone you would not see it otherwise, because the finger is on it. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    if (*button == 'K') {
        *button = CAN_REVEAL(now) ? LEFT_BUTTON : 0;
        *x = *y = TODRAW(0) + TILE_SIZE/2;
    }
    if (*button == LEFT_BUTTON) ui->flash_laser = 0;
    if (*button == LEFT_BUTTON || (IS_CURSOR_SELECT(*button) && ui->cur_visible)) {
        bool finger = *button == LEFT_BUTTON;
        int number;
        if (grid2range(now, finger ? FROMDRAW(*x) : ui->cur_x, finger ? FROMDRAW(*y) : ui->cur_y, &number)) {
            taps++;
            tapped = number;
        }
    }
    if (*button == LEFT_RELEASE) *button = 0;
}
