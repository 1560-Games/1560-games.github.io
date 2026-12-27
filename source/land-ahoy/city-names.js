/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  city-names.js: what make-data.js does differently from Natural Earth. The names on the left are English.
  Jerusalem is left out, because the countries of the world do not agree on whose capital it is.
*/
module.exports = {
  LEAVE_OUT: ['Jerusalem', 'Johannesburg', 'Port Elizabeth', 'Hargeisa', 'Delhi', 'Omdurman', 'Mbuji-Mayi', 'Kananga', 'Khulna', 'Rajshahi',
    'Ta\'izz', 'Multan', 'General Santos', 'Santiago de los Caballeros', 'George Town', 'Melekeok', 'Colombo', 'Ciudad Guayana'],
  // Large cities that Natural Earth calls a capital, but that are not, or not any more
  NO_CAPITAL: ['Abidjan', 'Dar es Salaam', 'Yangon', 'Bujumbura', 'Cotonou', 'La Paz', 'Malabo'],
  NAMES: {
    'Kyiv': ['Kyiv', 'Kyiv', 'Kiev', 'Kiew'],
    'Kharkiv': ['Kharkiv', 'Charkiv', 'Kharkiv', 'Charkiw'],
    'Odessa': ['Odesa', 'Odesa', 'Odessa', 'Odessa'],
    'Nur-Sultan': ['Astana'],
    'Almaty': ['Almaty'],
    'İzmir': ['Izmir'],
    'Mumbai': ['Mumbai', 'Mumbai', 'Bombay', 'Mumbai'],
    'Kuwait City': ['Kuwait City', 'Koeweit-Stad', 'Koweït', 'Kuwait-Stadt'],
    'Muscat': ['Muscat', 'Muscat', 'Mascate', 'Maskat'],
    'Haiphong': ['Haiphong', 'Haiphong', 'Haïphong', 'Haiphong'],
    'Da Nang': ['Da Nang'],
    'Phnom Penh': ['Phnom Penh'],
    'Samarkand': ['Samarkand', 'Samarkand', 'Samarcande', 'Samarkand'],
    'Osaka': ['Osaka'],
    'Puebla City': ['Puebla'],
    'Davao City': ['Davao'],
    'Cebu City': ['Cebu'],
    'Chattogram': ['Chittagong'],
    'New York City': ['New York'],
    'Washington': ['Washington, D.C.', 'Washington D.C.', 'Washington', 'Washington, D.C.'],
    'Medellin': ['Medellín'],
    'Bogotá': ['Bogotá', 'Bogotá', 'Bogota', 'Bogotá'],
    'Brasília': ['Brasília', 'Brasilia', 'Brasilia', 'Brasília'],
    'Nuku\'alofa': ['Nuku’alofa'],
    'Ashgabat': ['Ashgabat', 'Asjchabad', 'Achgabat', 'Aschgabat'],
    'Fez': ['Fez', 'Fez', 'Fès', 'Fès'],
    'Kandahar': ['Kandahar'],
    'Tel Aviv': ['Tel Aviv'],
    'Gdańsk': ['Gdańsk', 'Gdańsk', 'Gdańsk', 'Danzig'],
    'Douala': ['Douala']
  },
  // Missing in the short list of Natural Earth. The same kind of line as in js/cities.js
  ADD: {
    be: [[0, 51.22, 4.4, 'Antwerp', 'Antwerpen', 'Anvers', 'Antwerpen'], [0, 51.05, 3.73, 'Ghent', 'Gent', 'Gand', 'Gent'], [0, 50.63, 5.57, 'Liège', 'Luik', 'Liège', 'Lüttich']],
    nl: [[0, 51.92, 4.48, 'Rotterdam'], [0, 50.85, 5.69, 'Maastricht']],
    tz: [[1, -6.17, 35.74, 'Dodoma']],
    bi: [[1, -3.43, 29.93, 'Gitega']],
    bj: [[1, 6.5, 2.6, 'Porto-Novo']],
    lk: [[0, 6.93, 79.86, 'Colombo'], [0, 7.29, 80.64, 'Kandy']],
    pw: [[1, 7.5, 134.62, 'Ngerulmud']],
    nr: [[0, -0.547, 166.921, 'Yaren']],
    ps: [[0, 31.9, 35.2, 'Ramallah'], [0, 31.5, 34.47, 'Gaza']],
    il: [[0, 32.79, 34.99, 'Haifa', 'Haifa', 'Haïfa', 'Haifa']],
    za: [[0, -26.2, 28.05, 'Johannesburg']],
    lt: [[0, 54.9, 23.9, 'Kaunas']]
  }
};
