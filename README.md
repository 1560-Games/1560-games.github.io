# 1560 Games

An open source collection of games. Free, without ads and without in-app purchases.

Play at https://1560-games.github.io

- Plain HTML, CSS and JavaScript. No accounts, and nothing is loaded from other sites.
- Progress is saved in your own browser.
- `index.html` and `games.js` are the start screen and the list of games. Each game is in its own folder in `games/`.
- Licence: GPL-3.0, see `LICENSE`. Each game also has a copy in its own folder. The fonts have their own licences, in `fonts/`.
- Bridges, Fifteen, Flip, Galaxies, Hidden dominoes, Light Up, Loop, Net, Pegs, Same Game, Signpost, Tents, Towers, Tracks and Untangle use the puzzles of [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/) (MIT licence). Their C code is in `source/logic-engine/`.
- Go is played by [GNU Go](https://www.gnu.org/software/gnugo/) 3.8 of the Free Software Foundation (GPL-3.0 or later). Its source is in `source/go-engine/`.
- Letter wheel, Secret word and Word scramble use word lists made from several open word lists. The sources and their licences are in `source/word-lists/`.
