#!/bin/bash
# Builds the puzzles of Simon Tatham for the games that use them. Needs emscripten (Ubuntu: apt install emscripten).
# Use:  bash build.sh            builds every puzzle in the list
#       bash build.sh towers     builds one
# The result is js/puzzle.js in the folder of the game. Nobody needs this to play or to change the page:
# only when something in this folder changes.
set -euo pipefail
cd "$(dirname "$0")"

# the puzzle in puzzles/   the folder of the game   other files the puzzle needs, besides the ones all puzzles need
LIST="
bridges   bridges    findloop.c dsf.c
lightup   light-up   combi.c
loopy     loop       grid.c loopgen.c penrose.c hat.c findloop.c dsf.c tree234.c
tents     tents      matching.c dsf.c findloop.c
towers    towers     latin.c matching.c tree234.c
fifteen   fifteen
flip      flip       tree234.c
pegs      pegs       tree234.c ../search.c
samegame  same-game  ../search.c
untangle  untangle   tree234.c
net       net        findloop.c dsf.c tree234.c
galaxies  galaxies   dsf.c
signpost  signpost   dsf.c
tracks    tracks     findloop.c dsf.c
dominosa  hidden-dominoes findloop.c dsf.c laydomino.c
filling   filling    dsf.c
flood     flood
guess     colour-code
keen      sum-blocks latin.c matching.c tree234.c dsf.c
unequal   unequal    latin.c matching.c tree234.c
singles   singles    latin.c matching.c tree234.c dsf.c
rect      rectangles
blackbox  beams-and-balls
inertia   inertia
magnets   magnets    laydomino.c
map       colour-map dsf.c
mosaic    mosaic
range     line-of-sight dsf.c
undead    haunted-mirrors
cube      rolling-cube ../search.c
sixteen   row-shift  ../search.c
netslide  net-slide  tree234.c ../search.c
twiddle   quarter-turn ../search.c
slant     slant      findloop.c dsf.c
palisade  palisade   divvy.c dsf.c
pearl     pearl-loop grid.c loopgen.c penrose.c hat.c tree234.c dsf.c tdq.c
"
ALWAYS="drawing.c misc.c malloc.c random.c sort.c version.c"
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT

# -Oz: as small as possible. STYLUS_BASED: a tap goes on from line to cross to nothing.
build() {
  local PUZZLE=$1 GAME=$2; shift 2
  emcc -Oz -flto -DSTYLUS_BASED -DNO_TGMATH_H -Iupstream -I. -include stdbool.h \
    -fno-builtin-sprintf -Wno-unused-value --no-entry -s STANDALONE_WASM=1 -s ALLOW_MEMORY_GROWTH=1 -s MALLOC=emmalloc -s ERROR_ON_UNDEFINED_SYMBOLS=0 \
    engine.c small-libc.c "puzzles/$PUZZLE.c" $(printf 'upstream/%s ' $ALWAYS "$@") -o "$WORK/$PUZZLE.wasm"
  mkdir -p "../$GAME/js"
  {
    echo "/*"
    echo "  puzzle.js: the puzzle itself, made by ../logic-engine/build.sh. Do not change it here."
    echo "  It is the C code of $PUZZLE.c from Simon Tatham's Portable Puzzle Collection, translated to WebAssembly"
    echo "  (a small fast program that every browser can run) and written down as text."
    echo "  https://www.chiark.greenend.org.uk/~sgtatham/puzzles/"
    echo
    sed 's/^/  /; s/ *$//' upstream/LICENCE
    echo "*/"
    echo "const PUZZLE = '$(base64 -w0 "$WORK/$PUZZLE.wasm")';"
  } > "../$GAME/js/puzzle.js"
  echo "$GAME: $(stat -c %s "$WORK/$PUZZLE.wasm") bytes, $(gzip -9c "../$GAME/js/puzzle.js" | wc -c) in the app"
}

while read -r PUZZLE GAME FILES; do
  if [ -n "$PUZZLE" ] && [ "${1:-$PUZZLE}" = "$PUZZLE" ]; then build "$PUZZLE" "$GAME" $FILES; fi
done <<< "$LIST"
