/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tracks-land.h: rivers, mountains and crossings for Tracks. tracks.c in this folder includes it.

  The rules it adds:
  - a river can only be crossed straight on, with a bridge. On a bend of a river there can be no rails;
  - no rails on a mountain, except the tunnels that are there from the start. A tunnel of one square is straight, and
    a longer one has at most two bends;
  - the railway may cross itself, but only at the crossings that are there from the start: a level crossing on one
    square, or a bridge over a lower track, together with the four squares around it. A crossing counts as one square.

  Every square has one number in numbers->land. For the rest of the puzzle a rule is nothing more than sides that are
  closed: those get the same mark as a cross of the player, see close_land(). So the solver needs no new ideas.
*/

/* ---------- What is on a square ---------- */

/* The choices, after the l in the id. A bridge over another track is no choice: half of the puzzles with crossings get one. */
enum { LAND_RIVER = 1, LAND_HILLS = 2, LAND_CROSSINGS = 4, LAND_BRIDGE = 8 };

enum {
    SQUARE_PLAIN = 0,       /* 1 to 15 is a river: the sum of its two sides */
    SQUARE_HILL = 16,
    SQUARE_LEVEL,           /* a level crossing */
    SQUARE_OVER_LR,         /* a bridge from left to right, with a track below it */
    SQUARE_OVER_UD          /* a bridge from top to bottom */
};
/* How each looks in the id of a puzzle, in the same order. a to z are 1 to 26 plain squares. */
static const char land_letters[] = ".123456789ABCDEFMXHV";

#define IS_RIVER(land) ((land) > SQUARE_PLAIN && (land) < SQUARE_HILL)
#define IS_CROSSING(land) ((land) >= SQUARE_LEVEL)
#define LAND(state, i) ((state)->numbers->land[i])

/* Where two tracks cross, the upright one has a number of its own in all code that follows the railway. */
static int strand(const game_state *state, int i, int d)
{
    return IS_CROSSING(LAND(state, i)) && (d & UD) ? i + state->p.w * state->p.h : i;
}

/* Is this square finished: two sides with rails, or four on a crossing? */
static bool is_complete(const game_state *state, int x, int y)
{
    return S_E_COUNT(state, x, y, E_TRACK) == (IS_CROSSING(LAND(state, y*state->p.w+x)) ? 4 : 2);
}

/* The sides where this square can never have rails */
static int closed_sides(const game_state *state, int x, int y)
{
    int land = LAND(state, y*state->p.w+x);
    if (land == SQUARE_HILL) return ALLDIR & ~S_E_DIRS(state, x, y, E_TRACK);   /* rails on a mountain are always a tunnel */
    if (IS_RIVER(land)) return land == LR || land == UD ? land : ALLDIR;
    return 0;
}

static bool is_closed(const game_state *state, int x, int y, int d)
{
    int ax, ay;
    unsigned ad;
    return closed_sides(state, x, y) & d ||
        (S_E_ADJ(state, x, y, d, &ax, &ay, &ad) && closed_sides(state, ax, ay) & ad);
}

static void close_land(game_state *state)
{
    int i, d, w = state->p.w, h = state->p.h;
    for (i = 0; i < w*h; i++) {
        int closed = closed_sides(state, i%w, i/w);
        if (closed == ALLDIR) state->sflags[i] |= S_NOTRACK;
        for (d = 1; d < 16; d *= 2)
            if (closed & d) S_E_SET(state, i%w, i/w, d, E_NOTRACK);
    }
}

/* ---------- In the id of a puzzle ---------- */

static char *write_land(const game_state *state, char *p)
{
    int i, sz = state->p.w * state->p.h;
    char *start;
    *p++ = ',';
    start = p;
    for (i = 0; i < sz; i++) {
        if (LAND(state, i)) *p++ = land_letters[LAND(state, i)];
        else if (p > start && p[-1] >= 'a' && p[-1] < 'z') p[-1]++;
        else *p++ = 'a';
    }
    return p;
}

/* Fills in `land` if it is not NULL. Returns false if the text is wrong. */
static bool read_land(const char *text, int sz, unsigned char *land)
{
    int i = 0;
    for (; *text; text++) {
        if (*text >= 'a' && *text <= 'z') i += *text - 'a' + 1;
        else {
            const char *place = strchr(land_letters + 1, *text);
            if (!place || i >= sz) return false;
            if (land) land[i] = place - land_letters;
            i++;
        }
    }
    return i == sz;
}

/* ---------- Making a landscape ---------- */

static void clear_game(game_state *state);

/* Which of the chosen kinds does this puzzle get? Not always all of them, but at least one. */
static int pick_features(int choices, random_state *rs)
{
    static const int chance[] = { 65, 80, 60 };     /* out of 100: a river, mountains, crossings */
    int i, features;
    if (!choices) return 0;
    do {
        features = 0;
        for (i = 0; i < 3; i++)
            if (random_upto(rs, 100) < chance[i]) features |= choices & (1 << i);
    } while (!features);
    if (features & LAND_CROSSINGS && random_upto(rs, 2)) features |= LAND_BRIDGE;
    return features;
}

static bool is_end(const game_state *state, int i)
{
    int w = state->p.w;
    return i == state->numbers->row_s * w || i == (state->p.h - 1) * w + state->numbers->col_s;
}

/* Does the track go straight on here, in the direction d or back? */
static bool goes_straight(const game_state *state, int x, int y, int d)
{
    return INGRID(state, x, y) && S_E_DIRS(state, x, y, E_TRACK) == (d & LR ? LR : UD) && !is_end(state, y*state->p.w+x);
}

/* Can the railway go through this square in the direction d, over the track that is already there? */
static bool can_cross(const game_state *state, int x, int y, int d)
{
    int w = state->p.w, e;
    if (S_E_DIRS(state, x, y, E_TRACK) != (d & LR ? UD : LR) || y*w+x == state->numbers->row_s*w) return false;
    if (!INGRID(state, x+DX(d), y+DY(d)) || S_E_COUNT(state, x+DX(d), y+DY(d), E_TRACK)) return false;
    for (e = 1; e < 16; e *= 2)                     /* two crossings are never side by side */
        if (INGRID(state, x+DX(e), y+DY(e)) && IS_CROSSING(LAND(state, (y+DY(e))*w + x+DX(e)))) return false;
    return true;
}

/* The same, with straight track on all four sides of the crossing, so that there is room for a bridge. The side where
   the railway leaves is still empty: there must be a second free square, so that it can go straight on. */
static bool can_bridge(const game_state *state, int x, int y, int d)
{
    int along = d & LR ? UD : LR, side = along & -along, x2 = x + 2*DX(d), y2 = y + 2*DY(d);
    return can_cross(state, x, y, d) && S_E_DIRS(state, x-DX(d), y-DY(d), E_TRACK) == F(d) &&
        (x > DX(d) || y-DY(d) != state->numbers->row_s) &&
        goes_straight(state, x+DX(side), y+DY(side), along) && goes_straight(state, x-DX(side), y-DY(side), along) &&
        INGRID(state, x2, y2) && !S_E_COUNT(state, x2, y2, E_TRACK);
}

/* Lays one railway from A to B that crosses itself 1 to `most` times. With `bridge` the first time is a bridge.
   It takes the first chance to cross, and does not leave the board before that: otherwise this takes far too many tries. */
static void lay_crossing_path(game_state *state, random_state *rs, int most, bool bridge)
{
    int w = state->p.w, h = state->p.h, crossings;
    do {
        int x = 0, y = random_upto(rs, h);
        clear_game(state);
        state->numbers->row_s = y;
        S_E_SET(state, x, y, L, E_TRACK);
        crossings = 0;
        while (INGRID(state, x, y)) {
            unsigned dirs[] = { U, D, L, R };
            int i, d = 0;
            shuffle(dirs, 4, sizeof(*dirs), rs);
            for (i = 0; i < 4; i++) {
                int nx = x + DX(dirs[i]), ny = y + DY(dirs[i]);
                if (ny == h ? crossings > 0 : INGRID(state, nx, ny) && !S_E_COUNT(state, nx, ny, E_TRACK)) {
                    if (!d) d = dirs[i];
                } else if (INGRID(state, nx, ny) && crossings < most &&
                        (bridge && !crossings ? can_bridge : can_cross)(state, nx, ny, dirs[i])) {
                    d = dirs[i];
                    break;
                }
            }
            if (!d) break;
            S_E_SET(state, x, y, d, E_TRACK);
            x += DX(d); y += DY(d);
            if (INGRID(state, x, y) && S_E_COUNT(state, x, y, E_TRACK) > 1) {
                bool is_bridge = bridge && !crossings;
                LAND(state, y*w+x) = !is_bridge ? SQUARE_LEVEL : random_upto(rs, 2) ? SQUARE_OVER_LR : SQUARE_OVER_UD;
                crossings++;
                S_E_SET(state, x, y, d, E_TRACK);
                x += DX(d); y += DY(d);
                if (is_bridge) {
                    S_E_SET(state, x, y, d, E_TRACK);
                    x += DX(d); y += DY(d);
                }
            }
        }
        state->numbers->col_s = y == h ? x : -1;
    } while (state->numbers->col_s < 0 || !crossings);
}

/* `taken`: squares that cannot get a river or a mountain any more */
struct builder {
    game_state *state;
    random_state *rs;
    bool *taken;
};

/* A crossing is there from the start, and so are the four squares around a bridge. */
static void give_crossings(struct builder *b)
{
    game_state *state = b->state;
    int i, d, w = state->p.w, sz = w * state->p.h;
    for (i = 0; i < sz; i++) {
        if (!IS_CROSSING(LAND(state, i))) continue;
        state->sflags[i] |= S_CLUE;
        b->taken[i] = true;
        for (d = 1; d < 16 && LAND(state, i) != SQUARE_LEVEL; d *= 2) {
            int arm = i + DX(d) + DY(d)*w;
            state->sflags[arm] |= S_CLUE;
            b->taken[arm] = true;
        }
    }
}

/* Must this square stay as it is given? That is so for tunnels, crossings and the squares around a bridge. */
static bool is_fixed(const game_state *state, int i)
{
    int d, w = state->p.w;
    if (LAND(state, i) == SQUARE_HILL || IS_CROSSING(LAND(state, i))) return true;
    for (d = 1; d < 16; d *= 2) {
        int x = i%w + DX(d), y = i/w + DY(d);
        if (INGRID(state, x, y) && LAND(state, y*w+x) > SQUARE_LEVEL) return true;
    }
    return false;
}

/* A river from one side of the board to another. It takes the easiest way over ground where every square is a
   different amount of work, and that winds like a real one. It must pass below the railway somewhere. */
static bool build_river(struct builder *b)
{
    game_state *state = b->state;
    int w = state->p.w, h = state->p.h, sz = w*h, i, d, tries;
    int *work = snewn(sz, int), *cost = snewn(sz*4, int), *from = snewn(sz*4, int);     /* 4: the sides where it comes in */
    bool *done = snewn(sz*4, bool), built = false;

    for (tries = 0; tries < 12 && !built; tries++) {
        int side = random_upto(b->rs, 4), end_side = (side + 1 + random_upto(b->rs, 3)) % 4;
        int across = random_upto(b->rs, side % 2 ? w : h), end_across = random_upto(b->rs, end_side % 2 ? w : h);
        /* the sides are R, U, L and D */
        int start = side == 0 ? across*w + w-1 : side == 1 ? across : side == 2 ? across*w : (h-1)*w + across;
        int end = end_side == 0 ? end_across*w + w-1 : end_side == 1 ? end_across : end_side == 2 ? end_across*w : (h-1)*w + end_across;
        int last = -1, length = 0, bridges = 0, out;
        if (b->taken[start] || b->taken[end] || start == end) continue;
        for (i = 0; i < sz; i++) { d = random_upto(b->rs, 5); work[i] = 1 + d*d; }
        for (i = 0; i < sz*4; i++) { cost[i] = INT_MAX; done[i] = false; }
        cost[start*4 + side] = 0;
        from[start*4 + side] = -1;

        while (true) {
            int best = -1, square, in;
            for (i = 0; i < sz*4; i++)
                if (!done[i] && cost[i] < INT_MAX && (best < 0 || cost[i] < cost[best])) best = i;
            if (best < 0) break;
            done[best] = true;
            square = best / 4; in = 1 << best % 4;
            for (d = 1; d < 16; d *= 2) {
                int x = square%w + DX(d), y = square/w + DY(d), rails = S_E_DIRS(state, square%w, square/w, E_TRACK), next, back;
                if (d == in || (rails && (d != F(in) || rails == (d | in)|| nbits[rails & (d | in)]))) continue;
                if (square == end && d == 1 << end_side) { last = best; break; }
                if (!INGRID(state, x, y) || b->taken[y*w+x]) continue;
                for (back = 0; 1 << back != F(d); back++);
                next = (y*w+x)*4 + back;
                if (cost[best] + work[y*w+x] < cost[next]) {
                    cost[next] = cost[best] + work[y*w+x];
                    from[next] = best;
                }
            }
            if (last >= 0) break;
        }
        /* From the end back to the start. The way of a river may not visit a square twice. */
        out = 1 << end_side;
        built = last >= 0;
        for (i = last; i >= 0 && built; i = from[i]) {
            if (LAND(state, i/4)) built = false;
            LAND(state, i/4) = out | 1 << i%4;
            out = F(1 << i%4);
            length++;
            if (state->sflags[i/4] & S_TRACK) bridges++;
        }
        if (length < min(w, h) - 1 || !bridges) built = false;
        for (i = 0; i < sz; i++) if (IS_RIVER(LAND(state, i))) {
            if (built) b->taken[i] = true; else LAND(state, i) = SQUARE_PLAIN;
        }
    }
    sfree(work); sfree(cost); sfree(from); sfree(done);
    return built;
}

/* Makes a mountain bigger with squares without rails, up to `size`. `hill` is the list of its squares. */
static int grow_hill(struct builder *b, int *hill, int count, int size)
{
    game_state *state = b->state;
    int w = state->p.w, i, d, *room = snewn(4*size + 4, int);
    while (count < size) {
        int found = 0;
        for (i = 0; i < count; i++) for (d = 1; d < 16; d *= 2) {
            int x = hill[i]%w + DX(d), y = hill[i]/w + DY(d), n = y*w+x;
            if (INGRID(state, x, y) && !b->taken[n] && !(state->sflags[n] & S_TRACK) && LAND(state, n) != SQUARE_HILL) room[found++] = n;
        }
        if (!found) break;
        hill[count] = room[random_upto(b->rs, found)];
        LAND(state, hill[count++]) = SQUARE_HILL;
    }
    sfree(room);
    return count;
}

/* Two mountains never touch, not even at a corner. */
static void keep_free_around(struct builder *b, const int *hill, int count)
{
    int w = b->state->p.w, i, dx, dy;
    for (i = 0; i < count; i++) for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) {
        int x = hill[i]%w + dx, y = hill[i]/w + dy;
        if (INGRID(b->state, x, y)) b->taken[y*w+x] = true;
    }
}

/* Follows the railway. Fills in the squares from A to B, and returns how many. A crossing is there twice. */
static int follow_path(const game_state *state, int *path)
{
    int x = 0, y = state->numbers->row_s, d = R, count = 0, w = state->p.w;
    while (INGRID(state, x, y)) {
        path[count++] = y*w+x;
        if (!IS_CROSSING(LAND(state, y*w+x))) d = S_E_DIRS(state, x, y, E_TRACK) & ~F(d);
        x += DX(d); y += DY(d);
    }
    return count;
}

static bool build_tunnel(struct builder *b, const int *path, int path_length)
{
    static const int lengths[] = { 1, 1, 1, 2, 2, 3, 3, 4 };
    game_state *state = b->state;
    int w = state->p.w, tries, i, hill[10];
    for (tries = 0; tries < 60; tries++) {
        int length = lengths[random_upto(b->rs, lenof(lengths))], start = random_upto(b->rs, path_length), bends = 0;
        if (start + length > path_length) continue;
        for (i = 0; i < length; i++) {
            int n = path[start+i], sides = S_E_DIRS(state, n%w, n/w, E_TRACK);
            if (b->taken[n]) break;
            if (sides != LR && sides != UD) bends++;
        }
        if (i < length || bends > (length == 1 ? 0 : 2)) continue;
        for (i = 0; i < length; i++) {
            hill[i] = path[start+i];
            LAND(state, hill[i]) = SQUARE_HILL;
            state->sflags[hill[i]] |= S_CLUE;
        }
        keep_free_around(b, hill, grow_hill(b, hill, length, length + 1 + random_upto(b->rs, 3)));
        return true;
    }
    return false;
}

static bool build_hills(struct builder *b)
{
    game_state *state = b->state;
    int w = state->p.w, sz = w * state->p.h, count = max(2, (sz + 21) / 42), tunnels = 1 + random_upto(b->rs, (count + 1) / 2);
    int *path = snewn(2*sz, int), length = follow_path(state, path), i;
    bool ok = true;
    for (i = 0; i < tunnels; i++) if (!build_tunnel(b, path, length)) { ok = i > 0; break; }
    /* and mountains without a tunnel, if there is room */
    for (i = tunnels; ok && i < count; i++) {
        int n, found = 0, hill[8];
        for (n = 0; n < sz; n++) if (!b->taken[n] && !(state->sflags[n] & S_TRACK)) path[found++] = n;
        if (!found) break;
        hill[0] = path[random_upto(b->rs, found)];
        LAND(state, hill[0]) = SQUARE_HILL;
        keep_free_around(b, hill, grow_hill(b, hill, 1, 2 + random_upto(b->rs, sz > 150 ? 6 : 4)));
    }
    sfree(path);
    return ok;
}

/* Builds everything around a railway that is already there. Returns false if it does not fit. */
static bool build_land(game_state *state, random_state *rs, int features)
{
    int i, d, w = state->p.w, sz = w * state->p.h;
    struct builder b = { state, rs, snewn(sz, bool) };
    bool ok = true, again = true;
    for (i = 0; i < sz; i++) b.taken[i] = is_end(state, i);
    give_crossings(&b);
    if (features & LAND_RIVER) ok = build_river(&b);
    if (ok && features & LAND_HILLS) ok = build_hills(&b);
    sfree(b.taken);
    if (!ok) return false;
    close_land(state);
    /* A square between two squares that are given has its rails too, so it must also be a given one. */
    while (again) {
        again = false;
        for (i = 0; i < sz; i++) {
            int given = 0;
            if (state->sflags[i] & S_CLUE || !(state->sflags[i] & S_TRACK)) continue;
            for (d = 1; d < 16; d *= 2) {
                int x = i%w + DX(d), y = i/w + DY(d);
                if (S_E_DIRS(state, i%w, i/w, E_TRACK) & d && INGRID(state, x, y) && state->sflags[y*w+x] & S_CLUE) given++;
            }
            if (given == 2) { state->sflags[i] |= S_CLUE; again = true; }
        }
    }
    return true;
}
