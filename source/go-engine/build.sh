#!/bin/bash
# Makes ../go/js/gnu-go.js out of GNU Go and go-engine.c. Needs emscripten and gcc (Ubuntu: apt install emscripten gcc make).
# Nobody needs this to play or to change the page: only when something in this folder changes.
# Use:  bash build.sh
set -euo pipefail
cd "$(dirname "$0")"
HERE=$PWD; WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
cd "$WORK"; tar xzf "$HERE/gnugo-3.8.tar.gz"; cd gnugo-3.8

# First build it the normal way: that writes the files with patterns
CFLAGS="-O1 -fcommon -w" ./configure --without-curses --disable-color --without-readline > /dev/null 2>&1
make -j4 > /dev/null 2>&1

# Two small changes. A browser's "long" is shorter, so ask for 64 bits by name. And two lists were made in every file.
sed -i 's/^typedef unsigned long Hashvalue;/typedef unsigned long long Hashvalue;/; s/^#define SIZEOF_HASHVALUE SIZEOF_LONG/#define SIZEOF_HASHVALUE 8/; s/"%0\*lx"/"%0*llx"/' engine/hash.h
sed -i 's/^int meaningless_\(black\|white\)_moves/extern &/' engine/liberty.h
sed -i 's/^#define HAVE_\(TIMES\|SYS_TIMES_H\|TERM_H\|CURSES_H\) 1//' config.h

# Without the Monte Carlo player and the opening book for 19x19, see go-engine.c
FILES="$(ls engine/*.c sgf/*.c utils/*.c | grep -v 'montecarlo\|oracle\|sgfgen')"
for NAME in connections helpers owl_attackpat conn patterns apatterns dpatterns eyes influence barriers endgame aa_attackpat \
  owl_defendpat fusekipat fuseki9 fuseki13 josekidb handipat owl_vital_apat oraclepat transform; do FILES="$FILES patterns/$NAME.c"; done
mkdir made
printf '%s\n' $FILES "$HERE/go-engine.c" | xargs -P4 -I{} sh -c 'emcc -O2 -w -DHAVE_CONFIG_H -I. -Iengine -Ipatterns -Isgf -Iutils -c {} -o made/$(echo {} | tr / _).o'
emcc -O2 made/*.o -o go.wasm -s STANDALONE_WASM --no-entry -s INITIAL_MEMORY=33554432 -s TOTAL_STACK=2097152

cat > "$HERE/../go/js/gnu-go.js" <<TEXT
/*
  gnu-go.js: GNU Go 3.8, made by ../../go-engine/build.sh. Do not change it here.
  It is the C code of GNU Go, translated to WebAssembly (a small fast program that every browser can run),
  packed with gzip and written down as text.

  GNU Go, Copyright (C) 1999 to 2009 by the Free Software Foundation. https://www.gnu.org/software/gnugo/
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
*/
const GNU_GO = '$(gzip -9nc go.wasm | base64 -w0)';

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { GNU_GO };
TEXT
echo "$(stat -c %s go.wasm) bytes, $(stat -c %s "$HERE/../go/js/gnu-go.js") as text"
