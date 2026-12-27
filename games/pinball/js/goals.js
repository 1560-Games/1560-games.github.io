/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  goals.js: made by tests/find-goals.js, do not change it by hand. What a computer player usually gets on table 1, 2, 3
  and so on, in hundreds of points and with 36 digits (0 to 9, then a to z). goalsOf() in game.js makes the stars of it.
*/
const GOALS = '9z 4a 82 1v 18 1k b7 1b 22 1r 2m 2d 1p 32 4k 2q 1r 69 5f 24 12 1v 1e 1h 18 2b 1i 28 1j 2f 1t 19 54 1t y 16 19 1w 1y 1f ' +
  '6s 1y 1e 1e 1o y 1n 24 1k 1p 1e 1h 1s 1a 1f 1b 2r 2j 1b 1n 1a 2s 1q w 2o 11 43 1p 11 15 u 23 29 s 14 12 1c 26 1d 1o ' +
  '1d 26 1u 18 y 1v 1p 1w 1a 17 r 1z 28 f 1m 15 1p 19 17 1n 13 1v 66 13 z h 1w 2c y 1s m 29 qs s 18 x 1z 3e 13 1d ' +
  'u 1c 6r x z q 1j 1u w 1m 1f 11 2s t 15 11 1e 23 1l 1m 11 14 6h v 43 z 67 31 v 2a h 25 1d m 29 1m 1i bj x 1c ' +
  'u 1u 23 1m 5h 17 1g 1y 18 42 1c 1l 3e m 2m 14 28 1y r 16 h 1d 3i t 7g m 1o 2u v 51 17 1p 1c t 24 16 20 3b 1b 1h ' +
  'r 1y 1m o 17 v 18 1v 14 4p 14 21 2q n 1a u 2o 3w 15 25 z 21 2h u 1k z 1v e1 n 1p z 1d 7x 13 x 1d 1l 2o n 27 ' +
  'r u 33 1c 1h 10 1b 2n 13 19 1g 1c 2a 1c 1n 10 1g 1f 14 1j 1e 21 cj 17 1j 1e 2j 34 4f 1n w 2b 29 x 16 19 6d 1v 1a 21 ' +
  'y 16 47 k 1i x 1q 26 u 1f 11 1x 7g 18 19 w 19 22 j y r 1h 1x v 1h 43 1n 46 p 1u l 19 7d 10 1g p 2h 2x v v ' +
  '1g 1m 6f l 1f 1t 1g 2b r 1n 13 y 2q 15 2c y z dk 15 1j 1k 12 48 i 1i 1h 1g 1y 18 1c 16 1e 2e 1c 22 n 12 1h k 1u ' +
  'k 25 1y s 12 m 1b 5n 1f 2c r 13 z 12 x m 15 23 x 27 r 33 37 10 1v 18 1n 1k x 72 y 1l 18 w 2n x 18 2q v 1a ' +
  'n 17 4w v 11 y 17 1j 1q s n 1k 2u 1a 2e q 8k 3m u 19 17 1b 7c r 2y z 1k 1a 19 1k x 1l 7r 12 5l 10 12 2m 1f 1a ' +
  '19 1d 8g 12 1f y 63 1u 10 2s 1a 1s 3s q 12 m 10 1q 1i 22 l 1h 3g s 2p 1f 1z 2i 1d q x 1k 2z q 1a o 1j 1z 1k 1l ' +
  '1h 1s 1s z 8k p 2h 2v z 13 v 1k 1k z 1r 1e 1y 38 18 1m 17 z 4a t 1h t 21 25 1f 2g 1l 1h 3q 15 1r 19 1s 5h 28 21 ' +
  'k 24 1c t 1i 12 1h 58 1e 1p 12 1t 1l x m t 1i 23 k y w 1u 6z 1d 1f b 1k 2y k 1w 13 1m 1i m 1h 14 y 1j 17 20 ' +
  'l 12 dh p 1g y 4v 8u r 1c q 1u 1x x 1w u 3e 2e 14 1j w 1t 23 11 26 m w 6g 10 25 m 21 7t z 30 k 1p 1r 19 k ' +
  '11 13 6w u 63 z 1j 3r 15 1c 17 13 29 o 21 13 23 9r 12 1v 1g 1w 2r 1b 18 12 14 2a o 28 1j 19 1v 19 3b 1y 73 27 15 w ' +
  '16 2b 27 y 6k p y 8f q 21 12 2a 2t o 1g o 1d 16 g 19 q 1h 27 t 21 y x 2d w 26 n 10 2k q 1a n 28 2b v 3v ' +
  '18 1m 57 x 1l y 19 2a w 5c 13 17 2i 11 22 1i 2s 1x 10 23 n 11 az t 18 s 42 2f r 6p l 21 1l v 27 z 1b 1z i 2g ' +
  'q 1u 33 16 1c s 1m 2b t 1g y 1l 8v 14 1a 14 1f ir s 1p 14 1q 2d 10 18 u 1c 3d j 1e y 19 2b 1i 1i w 1f 2n 16 1a ' +
  'y 1w 30 1h 14 1f 24 32 11 1w g 2r 2i m 1p u 2a 3a k 1g u 1v 3g v 28 y 1m 1w i 1b 11 1x 1o 12 10 v 12 14 w 1p ' +
  '1a 16 2c 1d 6i 14 14 2b n 24 q 1f 37 x 25 13 5o 1i u 12 t 2p 28 z 6t r 16 24 p x 1d 1m 2d 17 11 z 1w 25 h 5l ' +
  'j 69 2b y 1a x 1q 2h 12 12 r 10 28 1e 2x u 6w 1s u 1q x 23 10 v 2e 1b 1o 3d m 27 q 1m 5r 10 18 k 22 1f 1e 13 ' +
  '12 17 2n 1a 1m 11 14 1q 18 1v 1b 19 1c y 1o 1j 26 1e w 2m 14 25 35 z 18 z 1d 1o q x 12 1t 72 u 1k 1k 16 45 k 1b ' +
  't 2e 1o n 2r 1p 1y 21 1y 1e p 3z 1t o 21 z 17 1i z 14 s 1t 2y v 17 m 1r 2d x x u 1v 3n 19 1c r 13 3n 17 1k ' +
  'k 18 1f 11 1s 15 1w k5 11 1q 1c 1b 54 1p 1x 17 14 1b 14 1z 11 15 2i s 71 11 1o 4k 16 15 x 1f 5r 22 1h 11 99 8b 1e';
