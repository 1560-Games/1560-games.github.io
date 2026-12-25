/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  search.c: looks many moves ahead, for the hints of Pegs, Same Game and other puzzles with moves.

  This is a "beam search". It starts with the board of now and makes all boards that are one move further.
  Of those it keeps the most promising ones, makes all boards one move further again, and so on, until a board
  is solved. It first tries with few boards, which is fast, and then with more.
*/
#include <stdlib.h>
#include <string.h>
#include "puzzles.h"
#include "engine.h"

typedef struct { int parent, move; } step;                      /* which board a board came from */
typedef struct { unsigned long long order; int parent, move; } candidate;

/* The last way that was found, with every board on it. The next hint can just go on. */
static unsigned char path_boards[LONGEST_PATH + 1][LARGEST_BOARD];
static int path_moves[LONGEST_PATH], path_length = 0, path_size = 0;

static unsigned long long fingerprint(const unsigned char *board, int size)
{
    unsigned long long number = 14695981039346656037ULL;
    int i;
    for (i = 0; i < size; i++) number = (number ^ board[i]) * 1099511628211ULL;
    return number ^ (number >> 29);
}

static int by_order(const void *a, const void *b)
{
    unsigned long long first = ((const candidate *)a)->order, second = ((const candidate *)b)->order;
    return first < second ? -1 : first > second;
}

/* Returns 1 if a way was found, 0 if there surely is none, and -1 if this width is too small to know. */
static int search(const search_rules *rules, const unsigned char *start, int width)
{
    int size = rules->size, count = 1, depth, found = 0, room = 1024, seen_size = 1024;
    bool all = true;
    unsigned char *now = snewn(width * size, unsigned char), *next = snewn(width * size, unsigned char), *swap;
    unsigned char board[LARGEST_BOARD];
    candidate *list = snewn(room, candidate);
    unsigned long long *seen;
    step **steps = snewn(LONGEST_PATH, step *);
    int moves[MOST_MOVES];

    while (seen_size < width * 32) seen_size *= 2;
    seen = snewn(seen_size, unsigned long long);
    memcpy(now, start, size);

    for (depth = 0; depth < (rules->longest ? rules->longest : LONGEST_PATH) && count && !found; depth++) {
        int candidates = 0, i, j;
        memset(seen, 0, seen_size * sizeof(*seen));
        for (i = 0; i < count && !found; i++) {
            int possible = rules->moves(now + i * size, moves);
            for (j = 0; j < possible && !found; j++) {
                unsigned long long print;
                int cost, place, tries;
                memcpy(board, now + i * size, size);
                rules->apply(board, moves[j]);
                print = fingerprint(board, size) | 1;
                for (place = print & (seen_size - 1), tries = 0; seen[place] && seen[place] != print && tries < 16; tries++)
                    place = (place + 1) & (seen_size - 1);
                if (seen[place] == print) continue;             /* the same board in another order of moves */
                seen[place] = print;
                cost = rules->cost(board);
                if (cost < 0) continue;
                if (candidates == room) list = sresize(list, room *= 2, candidate);
                /* Equal boards get a random order, so that they are not all alike */
                list[candidates].order = ((unsigned long long)cost << 40) | (print >> 24);
                list[candidates].parent = i;
                list[candidates++].move = moves[j];
                if (!cost) {
                    list[0] = list[candidates - 1];
                    candidates = 1;
                    found = 1;
                }
            }
        }
        if (candidates > width) {
            qsort(list, candidates, sizeof(*list), by_order);
            candidates = width;
            all = false;
        }
        steps[depth] = snewn(candidates + 1, step);
        for (i = 0; i < candidates; i++) {
            steps[depth][i].parent = list[i].parent;
            steps[depth][i].move = list[i].move;
            memcpy(next + i * size, now + list[i].parent * size, size);
            rules->apply(next + i * size, list[i].move);
        }
        swap = now; now = next; next = swap;
        count = candidates;
    }

    if (found) {                                                /* walk back to the start, then write it all down */
        int i, at = 0;
        path_length = depth;
        path_size = size;
        for (i = depth - 1; i >= 0; i--) {
            path_moves[i] = steps[i][at].move;
            at = steps[i][at].parent;
        }
        memcpy(path_boards[0], start, size);
        for (i = 0; i < path_length; i++) {
            memcpy(path_boards[i + 1], path_boards[i], size);
            rules->apply(path_boards[i + 1], path_moves[i]);
        }
    }
    while (depth--) sfree(steps[depth]);
    sfree(steps); sfree(seen); sfree(list); sfree(now); sfree(next);
    return found ? 1 : all ? 0 : -1;
}

int find_next_move(const search_rules *rules, const unsigned char *board, int widest)
{
    int i, width;
    if (rules->size == path_size)
        for (i = path_length - 1; i >= 0; i--)                  /* from the end, in case a board comes back on the way */
            if (!memcmp(path_boards[i], board, path_size)) return path_moves[i];
    for (width = 30; ; width *= 8) {
        int result;
        if (width > widest) width = widest;
        result = search(rules, board, width);
        if (result == 1) return path_moves[0];
        if (result == 0 || width == widest) return -1;
    }
}
