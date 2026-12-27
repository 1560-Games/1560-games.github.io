/*
  Colour the map, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Colour the map', nl: 'Kleur de kaart', fr: 'Carte en couleurs', de: 'Bunte Landkarte' },
  aboutClassic: { en: 'Four colours are enough', nl: 'Vier kleuren zijn genoeg', fr: 'Quatre couleurs suffisent', de: 'Vier Farben genügen' },
  legend: {
    en: 'Choose a colour and tap a region. Tap it again to clear it.',
    nl: 'Kies een kleur en tik op een gebied. Tik nog eens om het te wissen.',
    fr: 'Choisissez une couleur et touchez une région. Encore une fois pour l’effacer.',
    de: 'Wähle eine Farbe und tippe auf ein Gebiet. Noch einmal tippen löscht es.'
  },
  rule1: {
    en: 'Give every region one of the four colours.',
    nl: 'Geef elk gebied een van de vier kleuren.',
    fr: 'Donnez à chaque région une des quatre couleurs.',
    de: 'Gib jedem Gebiet eine der vier Farben.'
  },
  rule2: {
    en: 'Two regions with the same colour never share a border. They may touch at a corner.',
    nl: 'Twee gebieden met dezelfde kleur hebben nooit een grens samen. Met een hoek raken mag wel.',
    fr: 'Deux régions de même couleur n’ont jamais de frontière commune. Elles peuvent se toucher par un coin.',
    de: 'Zwei Gebiete mit derselben Farbe haben nie eine gemeinsame Grenze. An einer Ecke dürfen sie sich berühren.'
  },
  rule3: {
    en: 'Regions with a ring around their sign were given, and stay as they are.',
    nl: 'Gebieden met een ring rond hun teken zijn gegeven en blijven zoals ze zijn.',
    fr: 'Les régions dont le signe est entouré sont données et ne changent pas.',
    de: 'Gebiete mit einem Ring um ihr Zeichen sind vorgegeben und bleiben so.'
  },
  touchRule: {
    en: 'Hold a region to put a small dot of the chosen colour in it, as a note that it could be this one.',
    nl: 'Hou een gebied ingedrukt om er een stipje van de gekozen kleur in te zetten, als notitie dat het deze kan zijn.',
    fr: 'Appui long sur une région : un petit point de la couleur choisie, pour noter qu’elle est possible.',
    de: 'Halte ein Gebiet gedrückt, um einen kleinen Punkt in der gewählten Farbe zu setzen, als Notiz, dass sie möglich ist.'
  },
  regionCount: { en: '{n} regions', nl: '{n} gebieden', fr: '{n} régions', de: '{n} Gebiete' },
  patchwork: { en: 'Patchwork', nl: 'Lappendeken', fr: 'Patchwork', de: 'Flickenteppich' },
  aboutPatchwork: { en: 'Many small regions', nl: 'Veel kleine gebieden', fr: 'Beaucoup de petites régions', de: 'Viele kleine Gebiete' },
  hideMistakes: { en: 'Do not show mistakes while playing', nl: 'Fouten niet tonen tijdens het spelen', fr: 'Ne pas montrer les erreurs pendant la partie', de: 'Fehler beim Spielen nicht anzeigen' },
  notRight: {
    en: 'The map is full, but somewhere two neighbours have the same colour.',
    nl: 'De kaart is vol, maar ergens hebben twee buren dezelfde kleur.',
    fr: 'La carte est remplie, mais deux voisines ont la même couleur quelque part.',
    de: 'Die Karte ist voll, aber irgendwo haben zwei Nachbarn dieselbe Farbe.'
  },
  mapColours: { en: 'Colours of the map', nl: 'Kleuren van de kaart', fr: 'Couleurs de la carte', de: 'Farben der Karte' },
  mapColoursAbout: {
    en: 'Tap one of the four, and then the colour you want instead.',
    nl: 'Tik op een van de vier, en dan op de kleur die je in de plaats wilt.',
    fr: 'Touchez une des quatre, puis la couleur que vous voulez à la place.',
    de: 'Tippe auf eine der vier und dann auf die Farbe, die du stattdessen möchtest.'
  },
  signs: { en: 'Show a sign on every colour', nl: 'Toon een teken op elke kleur', fr: 'Afficher un signe sur chaque couleur', de: 'Auf jeder Farbe ein Zeichen zeigen' }
};
