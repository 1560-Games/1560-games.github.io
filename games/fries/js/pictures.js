/*
  1560 Games Fries to Rockets, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  pictures.js: the drawings of the shops and of the rocket, as pieces of SVG. The list of shops shows them in the page,
  and the town draws the same ones on its canvas.
*/

// Every shop is 48 by 48 and stands on the line y = 46
const SHOP_PICTURES = {
  fries: '<path d="M8 22h32v24H8z" fill="#fff4dc"/><path d="M12 28h24v9H12z" fill="#5b3a8c"/><path d="M5 12h38l2 9H3z" fill="#e5383b"/><path d="M12.600 12h7.600l-.6 9h-8.200zM27.800 12h7.600l1.200 9h-8.200z" fill="#fff"/><path d="M18 2v9M22 1v10M26 2v9M30 3v8" stroke="#ffc93c" stroke-width="3.400"/>',
  bikes: '<path d="M6 20h36v26H6z" fill="#8fd0f5"/><path d="M3 21L24 6l21 15z" fill="#2468b8"/><g fill="none"><circle cx="16" cy="37" r="6"/><circle cx="32" cy="37" r="6"/><path d="M16 37l5-9h8l3 9M21 28l4 9h-9M29 28l-4 9M19 26h4M29 28l1-3h3"/></g>',
  comics: '<path d="M7 14h34v32H7z" fill="#ffd966"/><path d="M4 8h40v7H4z" fill="#7a4fe0"/><path d="M12 20h13v10h-6l-3 4v-4h-4z" fill="#fff"/><path d="M29 24h8v22h-8z" fill="#5b3a8c"/><path d="M12 37h13v5H12z" fill="#f2704f"/>',
  chocolate: '<path d="M6 18h36v28H6z" fill="#f7d9c4"/><path d="M6 18V9h36v9q0 5-3 5t-3-4q0 8-3 8t-3-8q0 5-3 5t-3-5q0 10-3.500 10T17 19q0 5-3 5t-3-5q0 4-2.500 4T6 18z" fill="#6b3a22"/><path d="M16 32h16v11H16z" fill="#8c4f2f"/><path d="M21.300 32v11M26.700 32v11M16 37.500h16" stroke-width="1.400"/>',
  flowers: '<path d="M4 24L24 8l20 16v22H4z" fill="#c9f2e4"/><path d="M4 24h40M17 14v32M31 14v32" stroke-width="1.400"/><path d="M11 46v-9M24 46V36M37 46v-9" stroke="#2f8a4a"/><circle cx="11" cy="34" r="4" fill="#f59bc0"/><circle cx="24" cy="32" r="5" fill="#ffc93c"/><circle cx="37" cy="34" r="4" fill="#e5383b"/>',
  boats: '<path d="M1 40h46v6H1z" fill="#4aa6e0"/><path d="M4 30h40l-6 12H10z" fill="#e5383b"/><path d="M11 20h22v10H11z" fill="#fff"/><path d="M14 23h5v4h-5zM22 23h5v4h-5z" fill="#8fd0f5"/><path d="M8 20h28" stroke-width="3"/><path d="M39 30V9M39 10h-8v6h8" fill="#ffc93c"/>',
  trams: '<path d="M2 44h44" stroke-width="3"/><path d="M6 14h36q3 0 3 4v22H3V18q0-4 3-4z" fill="#ffc93c"/><path d="M8 19h9v9H8zM20 19h9v9h-9zM32 19h8v9h-8z" fill="#e9f6ff"/><path d="M3 32h42v4H3z" fill="#fff"/><circle cx="13" cy="42" r="3.500" fill="#5b3a8c"/><circle cx="35" cy="42" r="3.500" fill="#5b3a8c"/><path d="M19 14l5-7 5 7M17 6h14" fill="none"/>',
  windmills: '<path d="M1 41h46v5H1z" fill="#4aa6e0"/><path d="M22.500 20h3l2 24h-7z" fill="#fff"/><path d="M24 18q-3-9 0-16 3 7 0 16zM24 18q9-1 14 6-8 0-14-6zM24 18q-6 7-14 6 5-7 14-6z" fill="#e9e2fb"/><circle cx="24" cy="18" r="2.500" fill="#e5383b"/>',
  robots: '<path d="M4 24l10-7v7l10-7v7l10-7v7l10-7v29H4z" fill="#bda4f5"/><path d="M15 31h18v15H15z" fill="#e9e2fb"/><path d="M24 31v-4" /><circle cx="24" cy="26" r="2" fill="#e5383b"/><circle cx="20.500" cy="37" r="2.400" fill="#7ff0c4"/><circle cx="27.500" cy="37" r="2.400" fill="#7ff0c4"/><path d="M20 42h8"/><path d="M36 17V5h5v8" fill="#7a4fe0"/>'
};
// A name for the letters of the pictures: a dark line around everything
const shopPicture = id => `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#2b1d4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SHOP_PICTURES[id]}</g></svg>`;

// The rocket is 48 wide and 96 high. Its parts come in the order of PARTS in rules.js.
const ROCKET_PICTURES = {
  fins: '<path d="M14 62L3 78v14l11-7zM34 62l11 16v14l-11-7z" fill="#e5383b"/>',
  engine: '<path d="M16 76h16l4 14H12z" fill="#8a7bb0"/><path d="M14 83h20" />',
  tank: '<path d="M12 48h24v30H12z" fill="#fff"/><path d="M12 48h24v7H12zM12 62h24v7H12z" fill="#e5383b"/>',
  cabin: '<path d="M12 26h24v22H12z" fill="#fff4dc"/><circle cx="24" cy="37" r="7" fill="#8fd0f5"/>',
  nose: '<path d="M18 8v10M24 3v15M30 8v10" stroke="#2b1d4a" stroke-width="7"/><path d="M18 8v10M24 3v15M30 8v10" stroke="#ffc93c" stroke-width="3.600"/><path d="M12 26q0-10 12-10t12 10z" fill="#e5383b"/>'
};
// The corner of that drawing where a part stands, for a small picture of it alone
const ROCKET_CORNERS = { fins: '1 56 46 40', engine: '7 68 34 28', tank: '8 45 32 36', cabin: '8 21 32 32', nose: '7 -1 34 30' };
const ROCKET_LINE = 'stroke="#2b1d4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
