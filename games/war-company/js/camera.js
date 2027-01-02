/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  camera.js: which part of the map you see. Zoom 1 is the whole map; then you can move in closer.
  It only calculates. The fingers, the mouse and the button are in screen.js.
*/

const MOST_ZOOM = 5;
const WHOLE_MAP = { zoom: 1, x: WIDE / 2, y: HIGH / 2 };
const camera = { ...WHOLE_MAP };          // x and y: the place on the map that is in the middle of the screen

// What fits in a stage of this size. scale: pixels per square. left, top: the place on the map in the top left corner.
function viewOf(width, height) {
  const scale = Math.min(width / WIDE, height / HIGH) * camera.zoom;
  const start = (middle, seen, all) => (seen >= all ? (all - seen) / 2 : Math.min(all - seen, Math.max(0, middle - seen / 2)));
  const top = height / scale >= HIGH ? 0 : start(camera.y, height / scale, HIGH);
  return { scale, left: start(camera.x, width / scale, WIDE), top, width, height };
}
const placeIn = ({ scale, left, top }, { x, y }) => ({ x: left + x / scale, y: top + y / scale });

// Puts a place on the map under a point of the screen. Zooming around your fingers and moving the map are both this.
function putUnder(place, point, width, height, zoom = camera.zoom) {
  camera.zoom = Math.min(MOST_ZOOM, Math.max(1, zoom));
  const { scale } = viewOf(width, height);
  camera.x = place.x - (point.x - width / 2) / scale;
  camera.y = place.y - (point.y - height / 2) / scale;
  // Never further than the edge, or the map would seem stuck when you come back
  const { left, top } = viewOf(width, height);
  camera.x = left + width / scale / 2;
  camera.y = top + height / scale / 2;
}
