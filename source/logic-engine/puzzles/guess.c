/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  The hint for Colour code, and playing it with the colour buttons below the board.
  The hint is a whole row: one that fits all answers so far, and of which any answer will tell a lot.
*/
#include "../upstream/guess.c"
#include "engine.h"

#define MOST_PEGS 10
#define MOST_ROWS 4096      /* that are remembered */

/* How many pegs are in the right place, and how many in all have a right colour. Together one number. */
static int answer(const int *guess, const int *code, int pegs)
{
    int colours[11] = { 0 }, place = 0, all = 0, i;
    for (i = 0; i < pegs; i++) {
        if (guess[i] == code[i]) place++;
        if (colours[code[i]]++ < 0) all++;
        if (colours[guess[i]]-- > 0) all++;
    }
    return all * (MOST_PEGS + 1) + place;
}

/* Could this be the code? Then every row so far would have got the answer that it did get. */
static bool fits(const game_state *now, const int *answers, const int *code)
{
    int i, j, pegs = now->params.npegs;
    if (!now->params.allow_multiple)
        for (i = 0; i < pegs; i++) for (j = 0; j < i; j++) if (code[i] == code[j]) return false;
    for (i = 0; i < now->next_go; i++) if (answer(now->guesses[i]->pegs, code, pegs) != answers[i]) return false;
    return true;
}

bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint)
{
    static int rows[MOST_ROWS][MOST_PEGS], answers[100];
    int pegs = now->params.npegs, code[MOST_PEGS], count = 0, seen = 0, step = 1, i, j, best = 0, least = -1;
    char *to = hint->move;
    if (now->solved || pegs > MOST_PEGS || now->next_go > lenof(answers)) return false;
    for (i = 0; i < now->next_go; i++) answers[i] = answer(now->guesses[i]->pegs, now->solution->pegs, pegs);

    /* All codes that are still possible. If there are too many we keep every second one, then every fourth, and so on. */
    for (i = 0; i < pegs; i++) code[i] = 1;
    do {
        if (fits(now, answers, code) && seen++ % step == 0) {
            if (count == MOST_ROWS) {
                for (count = 0; count < MOST_ROWS / 2; count++) memcpy(rows[count], rows[2 * count], sizeof(code));
                step *= 2;
            }
            memcpy(rows[count++], code, sizeof(code));
        }
        for (i = pegs - 1; i >= 0 && ++code[i] > now->params.ncolours; i--) code[i] = 1;
    } while (i >= 0);
    if (!count) return false;

    /* Of about sixty of them, which one leaves the fewest codes after its answer? */
    for (i = 0; i < count; i += count / 60 + 1) {
        int groups[(MOST_PEGS + 1) * (MOST_PEGS + 1)] = { 0 }, total = 0;
        for (j = 0; j < count; j += count / 500 + 1) total += 2 * groups[answer(rows[i], rows[j], pegs)]++ + 1;
        if (least < 0 || total < least) { least = total; best = i; }
    }
    for (i = 0; i < pegs; i++) to += sprintf(to, "%c%d", i ? ',' : 'G', rows[best][i]);
    hint->x = GUESS_X(now->next_go, 0); hint->y = GUESS_Y(now->next_go, 0);
    hint->w = GUESS_W - GAP; hint->h = PEGSZ;
    return true;
}

bool is_stuck(const game_state *now) { return now->solved < 0; }        /* out of rows: the code is shown */
int count_of(const game_state *now) { return now->params.nguesses - now->next_go - (now->solved > 0); }

/* The first empty place, looking from here on. If there is none, the place of the answer. */
static int next_empty(const game_ui *ui, int from)
{
    int pegs = ui->params.npegs, i;
    for (i = 0; i < pegs; i++) if (!ui->curr_pegs->pegs[(from + i) % pegs]) return (from + i) % pegs;
    return pegs;
}

/* - The keys 1 to 9 and 0 put that colour in the chosen place, and then choose the next empty one.
   - A tap on a peg of this row takes it away, and a tap on an empty place chooses it.
   - K checks the row. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button)
{
    int pegs = now->params.npegs, over = -1, left, top;
    if (now->solved) return;
    left = GUESS_X(now->next_go, 0); top = GUESS_Y(now->next_go, 0);
    if (*x >= left && *x < left + GUESS_W && *y >= top && *y < top + PEGOFF) over = (*x - left) / PEGOFF;

    if (*button >= '0' && *button <= '9') {
        int colour = *button == '0' ? 10 : *button - '0';
        *button = 0;
        if (ui->peg_cur >= pegs || ui->curr_pegs->pegs[ui->peg_cur]) ui->peg_cur = next_empty(ui, 0);
        if (ui->peg_cur >= pegs || colour > now->params.ncolours) return;
        set_peg(&now->params, ui, ui->peg_cur, colour);
        ui->peg_cur = next_empty(ui, ui->peg_cur) + 1;
        if (ui->peg_cur > pegs && !ui->markable) ui->peg_cur = pegs;    /* full, but with a colour twice */
        *button = CURSOR_LEFT;                                          /* one back, and it draws the row */
    } else if (*button == LEFT_BUTTON && over >= 0 && !ui->curr_pegs->pegs[over]) {
        ui->peg_cur = over;
        *button = '\b';
    } else if (*button == LEFT_RELEASE && over >= 0 && ui->drag_col && ui->drag_opeg == over) {
        ui->peg_cur = over;
        *x = *y = -9999;                                                /* let go outside the row */
    } else if (*button == 'K') {
        *button = ui->markable ? CURSOR_SELECT : 0;
        if (ui->markable) ui->peg_cur = pegs;
    }
}
