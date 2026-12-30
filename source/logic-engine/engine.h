/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  engine.h: what engine.c needs to know from every puzzle, besides Simon Tatham's own code.
*/

/* A hint is one step towards the solution. */
typedef struct {
    char move[1200];        /* the step, in the puzzle's own notation */
    bool mistake;           /* true if the step corrects something that is wrong */
    bool dead_end;          /* true if there is no way to go on from here: some moves must be taken back */
    int x, y, w, h;         /* the place on the picture, in pixels */
    int kind;               /* a number for LOOK.hintText in js/levels.js, for a step that needs its own explanation */
} hint_step;

/* Every file in puzzles/ has this function. It compares the board with the solution, and fills in
   the best next step. It returns false if there is nothing left to do, or no way to go on.
   `solution` is NULL if Simon Tatham's code cannot solve the puzzle itself. */
bool find_hint(const game_state *now, const game_state *solution, const game_drawstate *ds, hint_step *hint);

/* Only puzzles that need them have these seven. engine.c has an answer for the others. */
bool is_stuck(const game_state *now);       /* are there no moves left, although it is not solved? */
int count_of(const game_state *now);        /* the number above the board, such as the score */
const int *board_info(const game_state *now, const game_drawstate *ds);   /* numbers about the board, for our own drawings */
bool needs_solution(void);                  /* false if find_hint() works without a solution, which saves time */
bool draw_all(void);                        /* true if every change needs the whole picture again, because lines go over the
                                               edge of their square */
/* The numbers at the edge, for a puzzle that crosses them out when their row or column is ready. x and y are exactly the place
   that the puzzle gives to draw_text(). Fills in the list and returns how many there are, at most MOST_CLUES. */
#define MOST_CLUES 128
typedef struct { int x, y; bool done; } edge_clue;
int edge_clues(const game_state *now, const game_drawstate *ds, edge_clue *list);
/* Called before every tap, drag and key. It can change them, for example to give a colour button its meaning. */
void before_press(const game_state *now, game_ui *ui, const game_drawstate *ds, int *x, int *y, int *button);

/* ---------- search.c, for puzzles where a hint has to look many moves ahead ---------- */

#define LARGEST_BOARD 256   /* squares */
#define LONGEST_PATH 160    /* moves */
#define MOST_MOVES 256      /* that are possible on one board */

/* A board is a row of bytes. The puzzle explains its rules with three functions: */
typedef struct {
    int size;                                                   /* the number of bytes */
    int (*moves)(const unsigned char *board, int *list);        /* fills in all moves, and returns how many */
    void (*apply)(unsigned char *board, int move);
    int (*cost)(const unsigned char *board);                    /* 0 is solved, -1 is hopeless, lower is better */
    int longest;                                                /* gives up after so many moves. 0 is LONGEST_PATH */
} search_rules;

/* Gives the next move towards a solved board, or -1 if none was found. It keeps at most `widest` boards
   per move, so it can miss a way. */
int find_next_move(const search_rules *rules, const unsigned char *board, int widest);
