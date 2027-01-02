# Land Ahoy

A geography game with 197 countries, in English, Dutch, French and German ("Land in zicht", "Terre en vue", "Land in Sicht").
No ads, no purchases, no tracking, no internet needed except to play online. Hints are free.

To play, open `index.html` in a browser. There is nothing to install or build.

## The ways to play

For every country there are three questions: which country has this **shape**, which **flag** belongs to it, and **where on the
map** is this city or monument.

- **Daily:** five countries, the same for everyone and in every language, from easy to medium.
- **Journey:** five countries, at four levels. Expert has the smallest countries of the world.
- **One continent:** five countries in one of six parts of the world.
- **With friends:** two to four players on one phone, three countries each.
- **Only shapes, Only flags, Only the map:** ten countries, one kind of question.
- **Three rounds:** two minutes of shapes, two minutes of flags and two minutes on the map.
- **Timed flags:** as many flags as you can in two minutes.
- **Three mistakes:** harder and harder, until your third mistake.
- **Friend online:** all of these except Daily and With friends, against a friend on another phone. You both get the same
  countries and play whenever you like. No hints.

A question gives at most 100 points. A pin gives everything within 100 km, then fewer, and always half in the right country.
A hint costs half of the points. After the game you see how many answers were right; a pin counts as right from 50 points.

## How the code is organised

```
land-ahoy/
├── index.html           what is on the page
├── css/style.css        how this game looks; the colours of the map are at the top
├── js/texts.js          the words of the buttons and rules, in four languages
├── js/countries.js      the countries: names, part of the world, how well known
├── js/sights.js         monuments and other sights, written for this game
├── js/cities.js         capitals and other large cities    ┐
├── js/world.js          the map of the world               │ made by data/make-data.js
├── js/shapes.js         the outline of every country       │
├── js/flags.js          the flags, and which look alike    ┘
├── js/game.js           the ways to play, choosing questions, the points
├── js/map.js            calculating: distances, in which country is a place, the flat map
├── js/map-screen.js     draws the map, and moves and enlarges it
├── js/screen.js         draws the questions, and turns taps and keys into an answer
├── data/                makes the four files above; not needed for playing
├── tests/               node land-ahoy/tests/test-land-ahoy.js, in the folder that holds the games
└── all other files      stand in ../shared
```

## Playing online

Both phones make the same questions from a number of the server. An answer is a line such as `be`, or a pin with its
distance and points, so that a rounding difference between two phones changes nothing. The part of this game is `onlineWords` at the end of `js/game.js`. The rest is in shared files, start at the top of
`../shared/word-online.js`. To test it with two emulated phones: `node shared/test-online-turns.js land-ahoy`.

## Choices

- The countries are the 193 members of the United Nations, its two observers, Kosovo and Taiwan.
- Borders follow the United Nations, also where somebody else controls the land: see the top of `data/make-data.js`.
- Jerusalem is not asked, because countries do not agree on whose capital it is.
- Nine countries of tiny islands or one town have no shape question (`NO_SHAPE` in `game.js`). Two pairs of flags that are
  the same on a small screen never stand together (`SAME_FLAGS`).
- All flags are drawn 4 wide and 3 high.

## Licence and sources

GPL-3.0-or-later, see `LICENSE.txt`. Made with other people's work:

- Maps, outlines and cities: [Natural Earth](https://www.naturalearthdata.com), public domain.
- Flags: [flag-icons](https://github.com/lipis/flag-icons), Copyright (c) 2013 Panayiotis Lipiridis, MIT licence, see
  `js/FLAGS-LICENSE.txt`.

French and German have not been checked by a native speaker yet.
