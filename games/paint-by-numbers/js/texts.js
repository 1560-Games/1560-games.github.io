/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  texts.js: all words of this game. The words that all games share are in language.js.
  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Paint by numbers', nl: 'Schilderen op nummer', fr: 'Peinture par numéros', de: 'Malen nach Zahlen' },

  // Where the pictures come from
  daily: { en: 'Picture of the day', nl: 'Prent van de dag', fr: 'Image du jour', de: 'Bild des Tages' },
  drawn: { en: 'Pictures', nl: 'Prenten', fr: 'Images', de: 'Bilder' },
  aboutDrawn: { en: 'Towns, birds, flowers, the sea. There is always a new one.', nl: 'Stadjes, vogels, bloemen, de zee. Er is altijd een nieuwe.', fr: 'Villes, oiseaux, fleurs, mer. Il y en a toujours une nouvelle.', de: 'Städte, Vögel, Blumen, das Meer. Es gibt immer ein neues.' },
  paintings: { en: 'Famous paintings', nl: 'Beroemde schilderijen', fr: 'Tableaux célèbres', de: 'Berühmte Gemälde' },
  aboutPaintings: { en: 'Van Gogh, Bruegel, Renoir and others', nl: 'Van Gogh, Bruegel, Renoir en anderen', fr: 'Van Gogh, Bruegel, Renoir et d’autres', de: 'Van Gogh, Bruegel, Renoir und andere' },
  photos: { en: 'Your own photo', nl: 'Je eigen foto', fr: 'Votre photo', de: 'Dein eigenes Foto' },
  aboutPhotos: { en: 'Turn a photo into a painting', nl: 'Maak van een foto een schilderij', fr: 'Transformez une photo en tableau', de: 'Mach aus einem Foto ein Gemälde' },
  album: { en: 'My paintings', nl: 'Mijn schilderijen', fr: 'Mes peintures', de: 'Meine Bilder' },
  dailyDone: { en: 'Painted. Tomorrow there is a new one.', nl: 'Geschilderd. Morgen is er een nieuwe.', fr: 'C’est peint. Une nouvelle image demain.', de: 'Gemalt. Morgen gibt es ein neues.' },

  // The kinds of drawings
  town: { en: 'Town', nl: 'Stadje', fr: 'Ville', de: 'Städtchen' },
  mill: { en: 'Windmill', nl: 'Molen', fr: 'Moulin', de: 'Windmühle' },
  sea: { en: 'Sea', nl: 'Zee', fr: 'Mer', de: 'Meer' },
  mountains: { en: 'Mountains', nl: 'Bergen', fr: 'Montagnes', de: 'Berge' },
  vase: { en: 'Bouquet', nl: 'Boeket', fr: 'Bouquet', de: 'Blumenstrauß' },
  table: { en: 'Fruit', nl: 'Fruit', fr: 'Fruits', de: 'Obst' },
  birds: { en: 'Birds', nl: 'Vogels', fr: 'Oiseaux', de: 'Vögel' },
  butterflies: { en: 'Butterflies', nl: 'Vlinders', fr: 'Papillons', de: 'Schmetterlinge' },
  cat: { en: 'Cat', nl: 'Kat', fr: 'Chat', de: 'Katze' },
  winter: { en: 'Winter', nl: 'Winter', fr: 'Hiver', de: 'Winter' },
  allKinds: { en: 'All', nl: 'Alles', fr: 'Tout', de: 'Alle' },

  // The three ways to paint
  way: { en: 'How do you want to paint?', nl: 'Hoe wil je schilderen?', fr: 'Comment voulez-vous peindre ?', de: 'Wie möchtest du malen?' },
  numbers: { en: 'By number', nl: 'Op nummer', fr: 'Par numéro', de: 'Nach Zahlen' },
  aboutNumbers: { en: 'Choose a colour and tap the areas with that number.', nl: 'Kies een kleur en tik op de vlakken met dat nummer.', fr: 'Choisissez une couleur et touchez les zones qui portent ce numéro.', de: 'Wähle eine Farbe und tippe auf die Flächen mit dieser Zahl.' },
  tap: { en: 'Just tap', nl: 'Gewoon tikken', fr: 'Juste toucher', de: 'Einfach tippen' },
  aboutTap: { en: 'Tap anywhere. The right colour comes by itself.', nl: 'Tik waar je wilt. De juiste kleur komt vanzelf.', fr: 'Touchez où vous voulez. La bonne couleur vient toute seule.', de: 'Tippe, wohin du willst. Die richtige Farbe kommt von selbst.' },
  free: { en: 'Free', nl: 'Vrij', fr: 'Libre', de: 'Frei' },
  aboutFree: { en: 'Choose any colour for any area.', nl: 'Kies zelf een kleur voor elk vlak.', fr: 'Choisissez la couleur de chaque zone.', de: 'Wähle für jede Fläche selbst eine Farbe.' },

  // Sizes
  sizes: { en: 'Size of the areas', nl: 'Grootte van de vlakken', fr: 'Taille des zones', de: 'Größe der Flächen' },
  large: { en: 'Large', nl: 'Groot', fr: 'Grandes', de: 'Groß' },
  middle: { en: 'Medium', nl: 'Middel', fr: 'Moyennes', de: 'Mittel' },
  small: { en: 'Small', nl: 'Klein', fr: 'Petites', de: 'Klein' },

  // Choosing a picture
  more: { en: 'More pictures', nl: 'Meer prenten', fr: 'Plus d’images', de: 'Mehr Bilder' },
  kinds: { en: 'Kind of picture', nl: 'Soort prent', fr: 'Type d’image', de: 'Art des Bildes' },
  isFinished: { en: 'finished', nl: 'klaar', fr: 'terminé', de: 'fertig' },
  isStarted: { en: '{n}% painted', nl: '{n}% geschilderd', fr: '{n} % peint', de: '{n} % gemalt' },
  albumEmpty: { en: 'Everything you paint will hang here.', nl: 'Alles wat je schildert, komt hier te hangen.', fr: 'Tout ce que vous peindrez sera accroché ici.', de: 'Alles, was du malst, hängt dann hier.' },
  choosePhoto: { en: 'Choose a photo', nl: 'Kies een foto', fr: 'Choisir une photo', de: 'Foto auswählen' },
  photoPrivate: { en: 'Your photo stays on this device. Nothing is sent.', nl: 'Je foto blijft op dit toestel. Er wordt niets verstuurd.', fr: 'Votre photo reste sur cet appareil. Rien n’est envoyé.', de: 'Dein Foto bleibt auf diesem Gerät. Es wird nichts verschickt.' },
  photoTip: { en: 'A clear photo with a calm background works best.', nl: 'Een duidelijke foto met een rustige achtergrond werkt het best.', fr: 'Une photo nette avec un fond simple convient le mieux.', de: 'Am besten klappt ein klares Foto mit ruhigem Hintergrund.' },
  photo: { en: 'Your photo', nl: 'Je foto', fr: 'Votre photo', de: 'Dein Foto' },
  photosFull: { en: 'There is room for {n} photos. Remove one first.', nl: 'Er is plaats voor {n} foto’s. Haal er eerst een weg.', fr: 'Il y a de la place pour {n} photos. Retirez-en une d’abord.', de: 'Es ist Platz für {n} Fotos. Entferne zuerst eins.' },
  noStorage: { en: 'There is no room left on this device for this photo.', nl: 'Er is op dit toestel geen plaats meer voor deze foto.', fr: 'Il n’y a plus de place sur cet appareil pour cette photo.', de: 'Auf diesem Gerät ist kein Platz mehr für dieses Foto.' },
  photoFailed: { en: 'This photo could not be opened.', nl: 'Deze foto kon niet geopend worden.', fr: 'Cette photo n’a pas pu être ouverte.', de: 'Dieses Foto ließ sich nicht öffnen.' },
  removePhoto: { en: 'Remove', nl: 'Weghalen', fr: 'Retirer', de: 'Entfernen' },
  removeSure: { en: 'Tap again to remove', nl: 'Tik nog eens om weg te halen', fr: 'Touchez encore pour retirer', de: 'Zum Entfernen noch mal tippen' },
  preparing: { en: 'Preparing your picture', nl: 'Je prent wordt klaargezet', fr: 'Préparation de l’image', de: 'Dein Bild wird vorbereitet' },
  loadFailed: { en: 'This picture could not be loaded.', nl: 'Deze prent kon niet geladen worden.', fr: 'Cette image n’a pas pu être chargée.', de: 'Dieses Bild konnte nicht geladen werden.' },

  // Painting
  canvas: { en: 'Your painting, {n}% painted. Press Enter to paint the next area.', nl: 'Je schilderij, {n}% geschilderd. Druk op Enter om het volgende vlak te schilderen.', fr: 'Votre peinture, peinte à {n} %. Appuyez sur Entrée pour peindre la zone suivante.', de: 'Dein Bild, {n} % gemalt. Drücke die Eingabetaste für die nächste Fläche.' },
  colours: { en: 'Colours', nl: 'Kleuren', fr: 'Couleurs', de: 'Farben' },
  colourLeft: { en: ['Colour {colour}, {n} area left', 'Colour {colour}, {n} areas left'], nl: ['Kleur {colour}, nog {n} vlak', 'Kleur {colour}, nog {n} vlakken'], fr: ['Couleur {colour}, encore {n} zone', 'Couleur {colour}, encore {n} zones'], de: ['Farbe {colour}, noch {n} Fläche', 'Farbe {colour}, noch {n} Flächen'] },
  colourNumber: { en: 'Colour {colour}', nl: 'Kleur {colour}', fr: 'Couleur {colour}', de: 'Farbe {colour}' },
  otherNumber: { en: 'This area is number {n}', nl: 'Dit vlak is nummer {n}', fr: 'Cette zone porte le numéro {n}', de: 'Diese Fläche hat die Zahl {n}' },
  showNext: { en: 'Show me where', nl: 'Toon me waar', fr: 'Montrez-moi où', de: 'Zeig mir, wo' },
  wholePicture: { en: 'Whole picture', nl: 'Hele prent', fr: 'Image entière', de: 'Ganzes Bild' },

  // The end
  done: { en: 'Beautiful!', nl: 'Prachtig!', fr: 'Magnifique !', de: 'Wunderschön!' },
  savePicture: { en: 'Save or share', nl: 'Bewaren of delen', fr: 'Garder ou partager', de: 'Speichern oder teilen' },
  another: { en: 'Another picture', nl: 'Nog een prent', fr: 'Une autre image', de: 'Noch ein Bild' },
  realPainting: { en: 'The real painting', nl: 'Het echte schilderij', fr: 'Le vrai tableau', de: 'Das echte Gemälde' },
  realPhoto: { en: 'The photo', nl: 'De foto', fr: 'La photo', de: 'Das Foto' },
  myPainting: { en: 'My painting', nl: 'Mijn schilderij', fr: 'Ma peinture', de: 'Mein Bild' },
  watchAgain: { en: 'Watch again', nl: 'Opnieuw bekijken', fr: 'Revoir', de: 'Noch mal ansehen' },

  // Options and rules
  startOver: { en: 'Clear this picture', nl: 'Deze prent leegmaken', fr: 'Effacer cette image', de: 'Dieses Bild leeren' },
  startOverSure: { en: 'Tap again to clear it', nl: 'Tik nog eens om ze leeg te maken', fr: 'Touchez encore pour l’effacer', de: 'Zum Leeren noch mal tippen' },
  ruleChoose: { en: 'Choose a colour at the bottom. The areas with that number get small squares.', nl: 'Kies onderaan een kleur. De vlakken met dat nummer krijgen ruitjes.', fr: 'Choisissez une couleur en bas. Les zones qui portent ce numéro ont de petits carreaux.', de: 'Wähle unten eine Farbe. Die Flächen mit dieser Zahl bekommen kleine Karos.' },
  ruleTap: { en: 'Tap an area to paint it. A wrong tap does nothing, so you can never spoil the picture.', nl: 'Tik op een vlak om het te schilderen. Een verkeerde tik doet niets, dus je kunt de prent nooit bederven.', fr: 'Touchez une zone pour la peindre. Une erreur ne change rien, vous ne pouvez donc jamais gâcher l’image.', de: 'Tippe auf eine Fläche, um sie zu malen. Ein falscher Tipp ändert nichts, du kannst das Bild also nie verderben.' },
  ruleHold: { en: 'Hold an area to choose its colour.', nl: 'Houd een vlak ingedrukt om de kleur ervan te kiezen.', fr: 'Maintenez le doigt sur une zone pour choisir sa couleur.', de: 'Halte eine Fläche gedrückt, um ihre Farbe zu wählen.' },
  ruleZoom: { en: 'Spread two fingers to come closer. Then move the picture with one finger.', nl: 'Spreid twee vingers om dichterbij te komen. Verschuif de prent dan met één vinger.', fr: 'Écartez deux doigts pour vous rapprocher. Déplacez ensuite l’image avec un doigt.', de: 'Ziehe zwei Finger auseinander, um näher heranzukommen. Verschiebe das Bild dann mit einem Finger.' },
  ruleHint: { en: 'The lamp shows an area that you can still paint.', nl: 'De lamp toont een vlak dat je nog kunt schilderen.', fr: 'La lampe montre une zone encore à peindre.', de: 'Die Lampe zeigt eine Fläche, die du noch malen kannst.' },
  ruleWays: { en: 'You can also just tap, and the right colour comes by itself. Or choose all colours freely.', nl: 'Je kunt ook gewoon tikken, dan komt de juiste kleur vanzelf. Of kies alle kleuren vrij.', fr: 'Vous pouvez aussi juste toucher, et la bonne couleur vient toute seule. Ou choisir librement toutes les couleurs.', de: 'Du kannst auch einfach tippen, dann kommt die richtige Farbe von selbst. Oder du wählst alle Farben frei.' },
  ruleSaved: { en: 'Everything is saved by itself. Stop whenever you like.', nl: 'Alles wordt vanzelf bewaard. Stop wanneer je wilt.', fr: 'Tout est enregistré automatiquement. Arrêtez-vous quand vous voulez.', de: 'Alles wird von selbst gespeichert. Hör auf, wann du willst.' },

  // Statistics
  statPictures: { en: 'Pictures painted', nl: 'Prenten geschilderd', fr: 'Images peintes', de: 'Bilder gemalt' },
  statAreas: { en: 'Areas painted', nl: 'Vlakken geschilderd', fr: 'Zones peintes', de: 'Flächen gemalt' },
  statPainted: { en: 'Painted', nl: 'Geschilderd', fr: 'Peintes', de: 'Gemalt' }
};
