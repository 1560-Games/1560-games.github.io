# The engine of the logic puzzles

Bridges, Light Up, Loop, Tents and Towers are puzzles from
[Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/), forty small
puzzles in the language C with the MIT licence. This folder turns them into something a web page can use.
You do not need it to play or to change the pages.

## How it works

```
upstream/*.c     Simon Tatham's code, not changed in any way (version 20230410.71cf891, from Ubuntu's sgt-puzzles)
puzzles/*.c      for each puzzle: which step does a hint give?
engine.c         connects the two with our page: drawing, touching, saving, undo
small-libc.c     short versions of four functions of C itself. Without these every puzzle is about 40% bigger
build.sh         translates all this to WebAssembly, and writes it as text in js/puzzle.js of each game
```

A tap goes like this: `logic-screen.js` decides if it is a tap, a long press or a drag, and calls `press()` in
`engine.c`. The puzzle changes its board and asks `logic-board.js` to draw rectangles, lines, circles and text on
the `<canvas>`. After that `logic-game.js` saves the game.

The C code gives every colour a number. `LOOK.colours` in `js/levels.js` of the game says which colour of our own
belongs to it, so dark mode and the themes of the app just work.

## Adding the next puzzle

1. Copy its `.c` file, and the files it needs, from the collection to `upstream/`.
2. Make `puzzles/<name>.c` with the function `find_hint()`. Light Up is the shortest example.
3. Add a line to the list in `build.sh`, and run `bash build.sh <name>`. On Ubuntu: `apt install emscripten`.
4. Copy the folder of a game that looks like it, and change `index.html`, `css/style.css`, `js/levels.js` and
   `js/texts.js`. The order of the colours is the list with `COL_BACKGROUND` in the `.c` file, and the notation of the
   levels is in `decode_params()`. Check in the manual (`puzzles.but`) at which level you must guess, and leave that out.
5. Run `node shared/check-texts.js --copy`. Add the game to `shared/test-logic.js` and `shared/test-statistics.js`,
   and run both.
6. Follow `../playfield-app/README.md` to put it in the app.

What the shared files cannot do yet: puzzles that move or show something in the line of text below the board
(`js_status`), puzzles you can lose, and typing letters.

Leave out the folder `kaios` of the collection: it has code for ads.

## Careful

- A newer version of `upstream` can make other puzzles from the same date. `shared/test-logic.js` warns for that.
- `shared/test-logic-puzzles.json` holds the puzzles it compares with.
- The licence text of Simon Tatham must stay at the top of every `js/puzzle.js`. `build.sh` puts it there.
