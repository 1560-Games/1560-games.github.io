# The engine of Go

[GNU Go](https://www.gnu.org/software/gnugo/) 3.8, Copyright (C) the Free Software Foundation, GPL-3.0 or later, made ready for a browser.
Nobody needs this folder to play. It is here because everybody may see and change the source of all that we publish.

| File | What it is |
|------|------------|
| `gnugo-3.8.tar.gz` | the source of GNU Go, unchanged, as its makers published it |
| `go-engine.c` | our additions: the few functions that the page calls |
| `build.sh` | makes `../go/js/gnu-go.js` out of both. It also makes a few small changes to GNU Go, each with the reason next to it |

`gnu-go.js` holds the program as packed text, so that the page also works when you open it straight from a folder.
