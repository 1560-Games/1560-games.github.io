# The engine of the logic puzzles

Bridges, Light Up, Loop, Tents, Towers, Fifteen, Flip, Pegs, Same Game, Untangle, Net, Galaxies, Signpost, Tracks,
Hidden dominoes (Dominosa), Filling, Flood, Colour code (Guess), Sum blocks (Keen), Unequal, Singles, Rectangles, Beams and
balls (Black Box), Inertia, Magnets, Colour the map (Map), Mosaic, Line of sight (Range), Haunted mirrors (Undead),
Rolling cube (Cube), Row shift (Sixteen), Net slide (Netslide), Quarter turn (Twiddle), Slant, Palisade and Pearl loop
(Pearl) come from [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/),
forty small puzzles in the language C with the MIT licence. This folder turns them into something a web page can use.
You do not need it to play or to change the pages.

## How it works

```
upstream/*.c     Simon Tatham's code, not changed in any way (version 20230410.71cf891, from Ubuntu's sgt-puzzles)
changed/         our own versions of upstream files, for a puzzle with new rules. Only Tracks: rivers, mountains and crossings.
                 tracks.c marks every change with "1560:", and tracks-land.h is new
puzzles/*.c      for each puzzle: which step does a hint give?
search.c         looks many moves ahead, for the hints of puzzles with moves, such as Pegs and Rolling cube
puzzles/tidy-notes.h  a number that you fill in disappears from the notes in its row and column (Unequal, Towers, Keen)
puzzles/slide-rows.h  what Sixteen and Netslide have in common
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

A puzzle can also have these, see `engine.h` and the top of `logic-screen.js` and `logic-game.js`:

- a number above the board, such as the score: `count_of()` in `puzzles/<name>.c` and `LOOK.count`. Same Game has one;
- a board without moves left: `is_stuck()`, and the pop-up `stuck-dialog` in `index.html`. Pegs has one;
- hints for a puzzle that Simon Tatham's code cannot solve itself: `search.c`. If it finds no way, the hint takes
  moves back to the last board where it does;
- boards made by our own code or fixed boards: a level can be a function, see `puzzleId()` in `logic-board.js`.
  Fifteen, Flip, Pegs and Inertia have those;
- a drag as the second button (`INPUT.dragSecond`, Galaxies), a swipe over a line (`INPUT.between`) or buttons that light up
  a digit (`INPUT.digits`), both in Hidden dominoes, and thicker shapes (`LOOK.outline`, Net);
- its own way to draw squares or circles: `LOOK.rect` (Fifteen, Same Game) and `LOOK.circle` (Colour code);
- buttons with numbers: `INPUT.numbers`. `INPUT.noNotes` leaves out the small notes, `INPUT.eraseKey` is the key that
  empties a square. Filling has both;
- buttons with colours and signs: `INPUT.colours`, with `shared/logic-colours.js`. Flood and Colour code have them;
- a button to have your row checked: `INPUT.check`, and a left part of the picture that we do not show: `LOOK.hideLeft`.
  Both in Colour code. In Beams and balls the button checks the whole board, and `INPUT.checkedWrong` is the message;
- a game that you can lose, without undo: `LOOK.canLose`. Colour code is one;
- another place or button for a touch, just before the puzzle gets it: `before_press()`. Flood, Colour code and Rectangles.
  In Colour the map it even turns a tap into the end of a drag, because the original only knows dragging colours;
- a choice of size and difficulty apart from each other: `sizes` and `difficulties` instead of `levels`. Colour the map has them;
- slower flashing at the end: `LOOK.slower` with `LOOK.finish` (Colour the map);
- its own way to write texts: `LOOK.text`. With it a puzzle can show drawings where the C code writes a letter or number:
  the monsters of Haunted mirrors and the signs of Colour the map. `puzzles/map.c` and `puzzles/undead.c` also replace
  a drawing function of the puzzle with `#define`, so `upstream/` stays as it is;
- other pictures on the number buttons: `INPUT.numberPicture` and `INPUT.numberName` (Haunted mirrors), and keys that the
  puzzle gets as soon as it is on the screen: `INPUT.startKeys`;
- buttons to choose a tool: `INPUT.tools`. The puzzle gets the key 1, 2, ... Colour the map chooses its colour with it;
- swiping anywhere on the board, in eight directions: `INPUT.flick` (Inertia);
- less empty edge around the board: `LOOK.crop`, and thicker thin lines: `LOOK.line`;
- hints that do not need the solution first: `needs_solution()` that answers false. Flood has it, because working out the
  solution of a big board takes long.

- sliding whole rows with a finger, one step for every square: `puzzles/slide-rows.h` (Row shift and Net slide). In Rolling
  cube `before_press()` turns a swipe into a tap beside the cube;
- its own words with a hint: `hint->kind` in the C code and `LOOK.hintText` (Quarter turn: which way to turn);
- a line through a number at the edge that is ready: `edge_clues()` (Tents, Towers, Magnets and Haunted mirrors). Tracks draws its own;
- lines that go over the edge of their square: `draw_all()`. Then the whole picture is drawn again at every change (Slant
  and Net slide);
- a colour of our own for some shapes: a number higher than the last `COL_...`, see the arrows in `puzzles/sixteen.c`.

What the shared files cannot do yet: typing letters.

Leave out the folder `kaios` of the collection: it has code for ads.

## Careful

- A hint of `search.c` is a guess at a good way, not always the shortest. The levels stop where it still works: on boards of
  6 by 6 of Row shift it often finds nothing, and blocks of 3 by 3 in Quarter turn only work close to the solution.
- `newPuzzle()` in `engine.c` tells the puzzle the kind of board before it gives the puzzle itself. Without that, the
  choices of the previous board linger: until 25 December 2026 Net could keep its "Round the edge" on a normal board.

- A newer version of `upstream` can make other puzzles from the same date. `shared/test-logic.js` warns for that.
- `shared/test-logic-puzzles.json` holds the puzzles it compares with.
- The licence text of Simon Tatham must stay at the top of every `js/puzzle.js`. `build.sh` puts it there.
