# Paint by numbers

A calm game: choose a colour, tap the areas with that number, and a picture appears. There is no clock, no score and no way
to lose. A wrong tap changes nothing, and everything is saved by itself.

Open `index.html` in a browser. It works offline and has no libraries.

## Where the pictures come from

- **Pictures** (`js/scenes.js`): ten kinds of drawings that the game makes itself from building blocks (`js/blocks.js`). The number of
  a picture decides everything in it, so there are thousands, and number 12 is the same for everybody.
- **Famous paintings** (`js/paintings.js`): twenty paintings from the open collection of the Metropolitan Museum of Art, and
  Children's Games by Pieter Bruegel, whole and in six details, from
  [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Children%E2%80%99s_Games_-_Google_Art_Project.jpg)
  (Public Domain Mark). All are in the public domain. Each has a file in `js/paintings/`, made by `tools/make-paintings.js`, which is loaded when you open it.
- **Your own photo** (`js/photo.js`): divided into areas on the device itself. The photo is never sent anywhere.
- **Picture of the day**: a drawing with large or medium areas.

## Three ways to paint

By number, just tap (the right colour comes by itself), and free (every colour goes everywhere). You can change halfway.

## How it works

| File | What it does |
|------|--------------|
| `js/areas.js` | turns a picture into areas: a map of cells, smooth outlines, a palette, a place for every number. Every kind of picture goes through it. `LEVELS` holds the three sizes |
| `js/pen.js` | the drawing tools: shapes, ink lines, chance, and from a drawing to a map |
| `js/blocks.js` | trees, houses, boats, flowers, birds, fruit |
| `js/scenes.js` | puts the blocks together into whole pictures |
| `js/photo.js` | divides a photo or a painting into areas, and writes a map as text |
| `js/game.js` | what is painted, and everything that is saved |
| `js/canvas-screen.js` | draws the painting; tapping, moving and enlarging |
| `js/gallery-screen.js` | the walls with pictures to choose from |
| `js/screen.js` | going from screen to screen, the buttons, the colours, the end |

Areas that are too small for a finger are painted from the start. So a picture with large areas stays easy to recognise.

## Adding a kind of drawing

Add a function to `SCENES` in `js/scenes.js` and its name to `js/texts.js`, and add a mark to `tests/marks.json`
(`node tests/test-game.js 1 --marks` prints them all). Put it at the end: the picture of the day and the seeds use the order.
Never change a drawing without need, because somebody can be painting it.

`node tests/test-game.js` checks all kinds, all paintings and the memory of the game.
