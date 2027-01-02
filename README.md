# 1560 Games

An open source collection of games. Free, without ads and without in-app purchases.

Play at https://1560-games.github.io

- Plain HTML, CSS and JavaScript. No accounts, and nothing is loaded from other sites.
- Progress is saved in your own browser.
- Players can send a comment or a rating without an account. It only leaves your device when you press the send button, through the relay in `source/relay/`.
- `index.html` and `games.js` are the start screen and the list of games. Each game is in its own folder in `games/`, and what several games use is in `games/shared/`.
- Licence: GPL-3.0, see `LICENSE`. The fonts have their own licences, in `fonts/`.
- Beams and balls, Bridges, Colour code, Colour the map, Fifteen, Filling, Flip, Flood, Galaxies, Haunted mirrors, Hidden dominoes, Inertia, Light Up, Line of sight, Loop, Magnets, Mosaic, Net, Net slide, Palisade, Pearl loop, Pegs, Quarter turn, Rectangles, Rolling cube, Row shift, Same Game, Signpost, Singles, Slant, Sum blocks, Tents, Towers, Tracks, Unequal and Untangle use the puzzles of [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/) (MIT licence). Their C code is in `source/logic-engine/`.
- Go is played by [GNU Go](https://www.gnu.org/software/gnugo/) 3.8 of the Free Software Foundation (GPL-3.0 or later). Its source is in `source/go-engine/`.
- Land Ahoy uses the maps and city names of [Natural Earth](https://www.naturalearthdata.com) (public domain) and the flags of [flag-icons](https://github.com/lipis/flag-icons) by Panayiotis Lipiridis (MIT licence). The script that prepares them is in `source/land-ahoy/`.
- Corpobellum, a trial that is not finished yet, uses a world map made from [Natural Earth](https://www.naturalearthdata.com) (public domain). The script that makes it is in `source/war-company/`.
- Letter wheel, Secret word and Word scramble use word lists made from several open word lists. The sources and their licences are in `source/word-lists/`.
- Paint by numbers uses pictures of twenty paintings from the [Open Access collection](https://www.metmuseum.org/openaccess) of The Metropolitan Museum of Art (public domain, CC0). Children's Games by Pieter Bruegel comes from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Children%E2%80%99s_Games_-_Google_Art_Project.jpg) (Google Art Project, Public Domain Mark). The script that divides them into areas is in `source/paint-by-numbers/`.
- The drawings of the chess pieces are by [Colin M.L. Burnett](https://en.wikipedia.org/wiki/User:Cburnett) (GPL-2.0 or later).
- Gable Cat, Loose Ends and Waffle Watch use the font Press Start 2P by CodeMan38 (SIL Open Font License 1.1). Its licence is next to it, in the `css/` folder of each game.
- 2048 is our own code. The idea comes from [2048](https://github.com/gabrielecirulli/2048) by Gabriele Cirulli.
- `credits.js` holds the author, the release date and these credits per game. Every game shows them on its start screen.
