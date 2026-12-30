/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  engine.c: connects a puzzle of Simon Tatham to our own page.
  Simon Tatham's "midend" knows the moves, undo, saving and when a puzzle is solved. This file gives it a
  screen to draw on (the js_... functions, which are in shared/logic-board.js) and lets JavaScript call it.

  Everything between C and JavaScript is a number. A text is the place in memory where it starts.
*/
#include "midend.c"         /* the whole file and not only the .h, because a hint must add a move of its own */
#include "engine.h"

#define FOR_JS(name) __attribute__((export_name(#name))) name
#define FROM_JS(name) __attribute__((import_module("env"), import_name(#name))) name

/* ---------- Made in JavaScript ---------- */
/* A colour is the number of the colour in the puzzle's list; -1 is no colour. */
extern void FROM_JS(js_rect)(int x, int y, int w, int h, int colour);
extern void FROM_JS(js_line)(float width, float x1, float y1, float x2, float y2, int colour);
extern void FROM_JS(js_polygon)(const int *points, int count, int fill, int outline);
extern void FROM_JS(js_circle)(int x, int y, int radius, int fill, int outline);
extern void FROM_JS(js_text)(int x, int y, int size, int fixed, int align, int colour, const char *text);
extern void FROM_JS(js_clip)(int x, int y, int w, int h);
extern void FROM_JS(js_unclip)(void);
extern int  FROM_JS(js_keep)(int number, int x, int y, int w, int h);
extern void FROM_JS(js_put_back)(int number, int x, int y);
extern void FROM_JS(js_status)(const char *text);
extern void FROM_JS(js_timer)(int on);
extern void FROM_JS(js_stopped)(const char *text);

/* ---------- Drawing ---------- */
static void draw_text_(void *h, int x, int y, int font, int size, int align, int colour, const char *text)
{ js_text(x, y, size, font == FONT_FIXED, align, colour, text); }
static void draw_rect_(void *h, int x, int y, int w, int height, int colour) { js_rect(x, y, w, height, colour); }
static void draw_line_(void *h, int x1, int y1, int x2, int y2, int colour)
{ js_line(1, x1 + .5F, y1 + .5F, x2 + .5F, y2 + .5F, colour); }
static void draw_thick_line_(void *h, float width, float x1, float y1, float x2, float y2, int colour)
{ js_line(width, x1, y1, x2, y2, colour); }
static void draw_polygon_(void *h, const int *points, int count, int fill, int outline)
{ js_polygon(points, count, fill, outline); }
static void draw_circle_(void *h, int x, int y, int radius, int fill, int outline)
{ js_circle(x, y, radius, fill, outline); }
static void draw_update_(void *h, int x, int y, int w, int height) {}
static void clip_(void *h, int x, int y, int w, int height) { js_clip(x, y, w, height); }
static void unclip_(void *h) { js_unclip(); }
static void start_draw_(void *h) {}
static void end_draw_(void *h) {}
static void status_bar_(void *h, const char *text) { js_status(text); }

/* A "blitter" is a piece of the picture that a puzzle keeps, to put it back after something moved over it. */
struct blitter { int number, w, h; };
static blitter *blitter_new_(void *h, int w, int height)
{
    blitter *bl = snew(blitter);
    bl->number = 0; bl->w = w; bl->h = height;
    return bl;
}
static void blitter_free_(void *h, blitter *bl) { sfree(bl); }
static void blitter_save_(void *h, blitter *bl, int x, int y) { bl->number = js_keep(bl->number, x, y, bl->w, bl->h); }
static void blitter_load_(void *h, blitter *bl, int x, int y) { js_put_back(bl->number, x, y); }

/* A puzzle that wants a sign such as × gives a list, the nicest one first. A browser can draw them all. */
static char *text_fallback_(void *h, const char *const *texts, int count) { return dupstr(texts[0]); }

static const drawing_api our_drawing = {
    draw_text_, draw_rect_, draw_line_, draw_polygon_, draw_circle_, draw_update_, clip_, unclip_,
    start_draw_, end_draw_, status_bar_, blitter_new_, blitter_free_, blitter_save_, blitter_load_,
    NULL, NULL, NULL, NULL, NULL, NULL,     /* printing on paper */
    NULL, NULL,
    text_fallback_,
    draw_thick_line_
};

/* ---------- What the puzzle asks from us ---------- */
struct frontend { int nothing; };
static frontend fe;
static midend *me;

void frontend_default_colour(frontend *f, float *colour) { colour[0] = colour[1] = colour[2] = .9F; }
void activate_timer(frontend *f) { js_timer(1); }
void deactivate_timer(frontend *f) { js_timer(0); }

/* JavaScript always gives a seed for the dice, so this one is never used for a puzzle. */
void get_random_seed(void **seed, int *size) { *seed = dupstr("1560"); *size = 4; }

void fatal(const char *format, ...)
{
    js_stopped(format);
    __builtin_trap();
}

/* ---------- Called from JavaScript ---------- */

/* Memory for a text from JavaScript */
char *FOR_JS(newText)(int size) { return snewn(size, char); }
void FOR_JS(freeText)(char *text) { sfree(text); }

/* A choice of the player that the puzzle reads as an "environment variable", such as TOWERS_2D */
void FOR_JS(setOption)(const char *name, const char *value) { setenv(name, value, 1); }

/* Makes a new puzzle. `id` is the size and level, then # and a seed: "7x7i30e10m2d0#20261224".
   The same id always gives the same puzzle. Returns 0, or a text with what is wrong. */
const char *FOR_JS(newPuzzle)(const char *id)
{
    const char *error;
    char *kind = dupstr(id);
    if (!me) me = midend_new(&fe, &thegame, &our_drawing, NULL);
    /* The midend also remembers the kind of the last puzzle, and would mix it with the new one: after a board of Flood
       with four colours it thinks that one with five has four as well. So we first give it only the new kind, without
       the seed or the board. */
    kind[strcspn(kind, "#:")] = '\0';
    error = midend_game_id(me, kind);
    sfree(kind);
    if (!error) error = midend_game_id(me, id);
    if (error) return error;
    midend_new_game(me);
    /* From a whole board it only takes over the size of the kind. For Pegs that can be a board that does not exist,
       and then the saved game cannot be opened. */
    me->ourgame->free_params(me->params);
    me->params = me->ourgame->dup_params(me->curparams);
    return NULL;
}

/* Saving gives the whole game, with all moves for undo, as a text. */
struct text { char *start; int length, room; };
static void write_text(void *context, const void *piece, int length)
{
    struct text *text = (struct text *)context;
    if (text->length + length + 1 > text->room) {
        text->room = (text->length + length + 1) * 2;
        text->start = sresize(text->start, text->room, char);
    }
    memcpy(text->start + text->length, piece, length);
    text->length += length;
    text->start[text->length] = '\0';
}
static bool read_text(void *context, void *piece, int length)
{
    struct text *text = (struct text *)context;
    if (length > text->length) return false;
    memcpy(piece, text->start, length);
    text->start += length;
    text->length -= length;
    return true;
}
char *FOR_JS(savePuzzle)(void)      /* give it back with freeText() */
{
    struct text text = { NULL, 0, 0 };
    midend_serialise(me, write_text, &text);
    return text.start;
}
const char *FOR_JS(openPuzzle)(char *saved)
{
    struct text text = { saved, strlen(saved), 0 };
    if (!me) me = midend_new(&fe, &thegame, &our_drawing, NULL);
    return midend_deserialise(me, read_text, &text);
}

/* Finds the largest size that fits in w by h pixels. The answer is width * 65536 + height. */
int FOR_JS(fitPuzzle)(int w, int h)
{
    midend_size(me, &w, &h, true, 1);
    return (w << 16) + h;
}

/* ---------- Numbers at the edge that are ready ----------
   logic-board.js asks for every text that it draws whether it is such a number, and then crosses it out. The puzzle itself does
   not know that they change, so we have the whole picture drawn again when one does. */
__attribute__((weak)) int edge_clues(const game_state *now, const game_drawstate *ds, edge_clue *list) { return 0; }
static edge_clue clues[MOST_CLUES];
static int clue_count;

/* Looks at the board again. Returns true if a number became ready, or is no longer. */
static bool read_clues(void)
{
    bool before[MOST_CLUES], changed;
    int i, count = clue_count;
    for (i = 0; i < count; i++) before[i] = clues[i].done;
    clue_count = edge_clues(me->states[me->statepos - 1].state, me->drawstate, clues);
    changed = clue_count != count;
    for (i = 0; i < clue_count && !changed; i++) changed = clues[i].done != before[i];
    return changed;
}
int FOR_JS(isClueDone)(int x, int y)
{
    int i;
    for (i = 0; i < clue_count; i++) if (clues[i].x == x && clues[i].y == y) return clues[i].done;
    return 0;
}
/* After everything that can change the board */
__attribute__((weak)) bool draw_all(void) { return false; }
static void draw_again(void) { if (read_clues() || draw_all()) midend_force_redraw(me); }

int FOR_JS(squareSize)(void) { return midend_tilesize(me); }
void FOR_JS(drawPuzzle)(void) { read_clues(); midend_force_redraw(me); }

/* Most puzzles were made for a mouse and work as they are. The others can change what a tap or key does. */
__attribute__((weak)) void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds,
                                        int *x, int *y, int *button) {}

/* button: a number from puzzles.h. Returns 1 if the puzzle did something with it. */
int FOR_JS(press)(int x, int y, int button)
{
    bool handled = false;
    before_press(me->states[me->statepos - 1].state, me->ui, me->drawstate, &x, &y, &button);
    midend_process_key(me, x, y, button, &handled);
    draw_again();
    return handled;
}
void FOR_JS(passTime)(float seconds) 
{
    midend_timer(me, seconds);
    if (draw_all()) midend_force_redraw(me);
}
void FOR_JS(restartPuzzle)(void) { midend_restart_game(me); draw_again(); }
int FOR_JS(isSolved)(void) { return midend_status(me) > 0; }
int FOR_JS(canUndo)(void) { return midend_can_undo(me); }
int FOR_JS(canRedo)(void) { return midend_can_redo(me); }
int FOR_JS(moveNumber)(void) { return me->statepos; }

/* Most puzzles always have a move left, and nothing to count. The others have their own version of these. */
__attribute__((weak)) bool is_stuck(const game_state *now) { return false; }
__attribute__((weak)) int count_of(const game_state *now) { return 0; }
__attribute__((weak)) bool needs_solution(void) { return true; }
__attribute__((weak)) const int *board_info(const game_state *now, const game_drawstate *ds) { return NULL; }
const int *FOR_JS(boardInfo)(void) { return board_info(me->states[me->statepos - 1].state, me->drawstate); }
int FOR_JS(isStuck)(void) { return is_stuck(me->states[me->statepos - 1].state); }
int FOR_JS(countNow)(void) { return count_of(me->states[me->statepos - 1].state); }

/* ---------- Hints ---------- */

static hint_step hint;
static int place[4], moves_back;        /* moves_back: how many moves the hint takes back, usually 0 */

/* Looks for a step from the board after `number` moves. */
static bool find_hint_at(int number, const game_state *solution)
{
    memset(&hint, 0, sizeof(hint));
    return find_hint(me->states[number].state, solution, me->drawstate, &hint);
}

/* Looks for a step. Returns 0 if there is none, 1 for a step, 2 if it corrects a mistake, and 3 if the puzzle
   cannot be solved any more from here, so that moves must be taken back. */
int FOR_JS(findHint)(void)
{
    const game *g = me->ourgame;
    game_state *start = me->states[0].state, *solution = NULL;
    const char *error = NULL;
    int now = me->statepos - 1;
    bool found;
    moves_back = 0;
    if (midend_status(me) > 0) return 0;
    if (g->can_solve && needs_solution()) {
        char *moves = g->solve(start, start, me->aux_info, &error);
        if (!moves) return 0;
        solution = g->execute_move(start, moves);
        sfree(moves);
        if (!solution) return 0;
    }
    found = find_hint_at(now, solution);
    if (!found && hint.dead_end && now > 0) {
        /* Which was the last board that could still be solved? Once it is too late it stays too late, so we
           can look halfway each time. */
        int good = 0, bad = now;
        while (bad - good > 1) {
            int half = (good + bad) / 2;
            if (find_hint_at(half, solution)) good = half; else bad = half;
        }
        if (good > 0 || find_hint_at(0, solution)) moves_back = now - good;
    }
    if (solution) g->free_game(solution);
    return moves_back ? 3 : !found ? 0 : hint.mistake ? 2 : 1;
}
int FOR_JS(movesBack)(void) { return moves_back; }
int FOR_JS(hintKind)(void) { return hint.kind; }
/* Four numbers: x, y, width and height of the place on the picture */
int *FOR_JS(hintPlace)(void)
{
    place[0] = hint.x; place[1] = hint.y; place[2] = hint.w; place[3] = hint.h;
    return place;
}
/* Does the step that findHint() found. It counts as a normal move, so Undo takes it back.
   This does the same as midend_really_process_key() for a move of the player. */
void FOR_JS(doHint)(void)
{
    game_state *old, *next;
    midend_stop_anim(me);
    if (moves_back) {                   /* stay on the board that can still be solved; Redo brings the moves back */
        while (moves_back) { midend_undo(me); moves_back--; }
        me->anim_time = me->anim_pos = 0;
        midend_finish_move(me);
        midend_redraw(me);
        draw_again();
        midend_set_timer(me);
        return;
    }
    old = me->states[me->statepos - 1].state;
    next = me->ourgame->execute_move(old, hint.move);
    if (!next) return;
    midend_purge_states(me);
    ensure(me);
    me->states[me->nstates].state = next;
    me->states[me->nstates].movestr = dupstr(hint.move);
    me->states[me->nstates].movetype = MOVE;
    me->statepos = ++me->nstates;
    me->dir = +1;
    if (me->ui) me->ourgame->changed_state(me->ui, old, next);
    me->anim_time = 0;
    midend_finish_move(me);
    midend_redraw(me);
    draw_again();
    midend_set_timer(me);
}
