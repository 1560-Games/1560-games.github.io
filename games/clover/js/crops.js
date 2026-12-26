/*
  1560 Games Clover and Clay, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  crops.js: the numbers of everything that grows, lives or stands on the farm. Change them here.
  After a change, run tests/test-rules.js: it shows how much a simple farmer earns with every crop.
*/

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

/* seasons   when it can be planted. It withers when a season begins that is not in this list.
   days      how many days with water until you can harvest
   again     then it gives a new harvest every so many days (left out: it is gone after one harvest)
   seed      what one tile of seed costs
   price     for one piece on the market, on a normal day
   yield     how many pieces from one tile with normal soil
   feeds     it makes the soil better. Every other crop makes it poorer. */
const CROPS = {
  lettuce:    { seasons: ['spring'], days: 3, seed: 4, price: 5, yield: 3 },
  potato:     { seasons: ['spring', 'summer'], days: 5, seed: 5, price: 5, yield: 5 },
  strawberry: { seasons: ['spring', 'summer'], days: 5, again: 2, seed: 12, price: 7, yield: 3 },
  pea:        { seasons: ['spring'], days: 4, seed: 4, price: 5, yield: 3, feeds: true },

  courgette:  { seasons: ['summer'], days: 3, seed: 5, price: 6, yield: 3 },
  tomato:     { seasons: ['summer'], days: 4, again: 2, seed: 12, price: 6, yield: 3 },
  corn:       { seasons: ['summer', 'autumn'], days: 6, seed: 7, price: 7, yield: 5 },
  bean:       { seasons: ['summer'], days: 4, seed: 5, price: 6, yield: 3, feeds: true },

  beetroot:   { seasons: ['autumn'], days: 3, seed: 5, price: 6, yield: 3 },
  pumpkin:    { seasons: ['autumn'], days: 6, seed: 9, price: 19, yield: 2 },
  leek:       { seasons: ['autumn', 'winter'], days: 5, seed: 6, price: 7, yield: 4 },
  clover:     { seasons: ['autumn'], days: 2, seed: 2, price: 3, yield: 2, feeds: true },

  chicory:    { seasons: ['winter'], days: 3, seed: 6, price: 8, yield: 3 },
  sprouts:    { seasons: ['winter'], days: 5, seed: 7, price: 7, yield: 5 },
  kale:       { seasons: ['winter'], days: 4, again: 2, seed: 11, price: 6, yield: 3 },
  mustard:    { seasons: ['winter'], days: 2, seed: 2, price: 3, yield: 2, feeds: true }
};

/* cost      what you pay for it
   gives     what you get, every so many days that you looked after it
   manure    one load of manure every so many of those days, 0 is never
   care      how much energy a day of looking after takes. Bees look after themselves, but not in winter. */
const ANIMALS = {
  hen:   { cost: 60, gives: 'egg', every: 1, manure: 4, care: 1 },
  sheep: { cost: 120, gives: 'wool', every: 3, manure: 3, care: 1 },
  cow:   { cost: 180, gives: 'milk', every: 1, manure: 2, care: 2 },
  bees:  { cost: 70, gives: 'honey', every: 2, manure: 0, care: 0 }
};
const GOODS = { egg: 7, wool: 27, milk: 22, honey: 16 };    // the price of what they give
const MOST_ANIMALS = 8;

// Things that make the work lighter
const TOOLS = {
  sprinkler: { cost: 45 },                  // waters the eight tiles around it, every morning
  barrow:    { cost: 60, energy: 4, most: 3 }      // more energy every day; the next one costs twice as much
};

const priceOf = product => GOODS[product] ?? CROPS[product].price;
const PRODUCTS = [...Object.keys(CROPS), ...Object.keys(GOODS)];
