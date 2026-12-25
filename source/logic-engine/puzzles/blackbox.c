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

/* - The letter K checks the balls, just like the button in the corner of the board.
   - A beam stays lit until the next tap. On a phone you would not see it otherwise, because the finger is on it. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    if (*button == 'K') {
        *button = CAN_REVEAL(now) ? LEFT_BUTTON : 0;
        *x = *y = TODRAW(0) + TILE_SIZE/2;
    }
    if (*button == LEFT_BUTTON) ui->flash_laser = 0;
    if (*button == LEFT_RELEASE) *button = 0;
}
