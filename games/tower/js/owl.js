/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  owl.js: the owl of the logo, seen from behind, with or without its mirror.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  In a page: <svg data-owl viewBox="12 4 256 256"></svg>, or <g data-owl="alone"> inside another drawing.
  In a script: owl() or owl(false) gives the drawing as text. It is 256 wide and high and starts at (12, 4);
  without the mirror it is about 140 wide. It has one colour: the `color` of whatever it stands in.
*/

let owlsDrawn = 0;       // a mask needs a name that no other owl on the page has

function owl(hasMirror = true) {
  const name = 'owl' + ++owlsDrawn, all = 'maskUnits="userSpaceOnUse" x="-20" y="0" width="330" height="360"';
  const wing = 'M121 151C131 146 141 161 162 161C174 161 184 158 192 159Q199 161 195 166Q192 169 188 170Q196 171 193 177Q190 181 184 181Q190 183 186 188C176 196 158 198 144 192C126 184 116 170 121 151Z';
  // What is black in a mask becomes a hole
  return `<mask id="${name}-feathers" ${all}><rect x="-20" width="330" height="360" fill="#fff"/><g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="6.500" d="M30 138Q82 174 134 138M45 150Q39 184 45 207L43 216"/>${hasMirror ? `<path stroke-width="13" fill="#000" d="${wing}"/><path stroke="none" fill="#000" d="M121 146L134 138L140 136V160H121Z"/>` : ''}
      <path stroke-width="7" d="M69 178.600L82 188L95 178.600M69 198.600L82 208L95 198.600"/></g></mask>
    <g fill="currentColor"><g mask="url(#${name}-feathers)">
      <path d="M20 81Q19 73 27 75Q82 91 137 75Q145 73 144 81C142 94 134 98 128 105V132C134 150 131 181 119 208C112 224 98 233 82 233C66 233 52 224 45 208L38 217Q35 220 32 216C22 192 25 156 36 132V105C30 98 22 94 20 81Z"/>
      <path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M65 226V244M65 234L55 243M65 234L75 243M99 226V244M99 234L89 243M99 234L109 243"/></g>${hasMirror ? `
      <path d="${wing}"/>
      <mask id="${name}-grip" ${all}><rect x="-20" width="330" height="360" fill="#fff"/><path stroke="#000" stroke-width="13" d="${wing}"/></mask>
      <g mask="url(#${name}-grip)"><g transform="translate(180 176) rotate(13) scale(.88) translate(-205 -193)">
        <path fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" d="M205 156V263"/>
        <path fill-rule="evenodd" d="M151 31Q150 23 158 25Q205 39 252 25Q260 23 259 31C258 42 252 46 248 52C255 66 258 82 258 98C258 134 234 160 205 160C176 160 152 134 152 98C152 82 155 66 162 52C158 46 152 42 151 31ZM169 101A36 42 0 0 0 241 101A36 42 0 0 0 169 101Z"/>
        <path fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M182 96L200 72"/></g></g>` : ''}</g>`;
}

for (const place of document.querySelectorAll('[data-owl]')) place.innerHTML = owl(place.dataset.owl !== 'alone');
