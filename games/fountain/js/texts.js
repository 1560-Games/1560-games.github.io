/*
  The fountain, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the maths games for school in lab-texts.js and lab-maths-texts.js. {e}, {a} and so on are filled in by the
  game: keep them.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'The fountain', nl: 'De fontein', fr: 'La fontaine', de: 'Der Springbrunnen' },

  // The topics
  jet: { en: 'Jets of water', nl: 'Waterstralen', fr: 'Jets d’eau', de: 'Wasserstrahlen' },
  roots: { en: 'Equations', nl: 'Vergelijkingen', fr: 'Équations', de: 'Gleichungen' },
  tops: { en: 'Top and sign', nl: 'Top en teken', fr: 'Sommet et signe', de: 'Scheitel, Vorzeichen' },
  cross: { en: 'Crossings', nl: 'Snijpunten', fr: 'Intersections', de: 'Schnittpunkte' },

  ruleTest: {
    en: 'A jet of water is a parabola. Drag the points in the picture, use + and −, or pick an answer. Tap Test it and the water shows whether you are right.',
    nl: 'Een waterstraal is een parabool. Versleep de punten in de tekening, gebruik + en −, of kies een antwoord. Tik op Test het en het water toont of je juist zit.',
    fr: 'Un jet d’eau est une parabole. Déplacez les points du dessin, utilisez + et −, ou choisissez une réponse. Touchez Tester et l’eau montre si c’est juste.',
    de: 'Ein Wasserstrahl ist eine Parabel. Zieh die Punkte im Bild, benutze + und −, oder wähle eine Antwort. Tippe auf Testen, und das Wasser zeigt, ob es stimmt.'
  },

  /* ---------- The questions. The keys are the types in exercises.js ---------- */

  jetTop: {
    en: 'The jet is y = {f}. Choose p and q so that it goes through all rings.',
    nl: 'De straal is y = {f}. Kies p en q zodat hij door alle ringen gaat.',
    fr: 'Le jet est y = {f}. Choisissez p et q pour qu’il passe par tous les anneaux.',
    de: 'Der Strahl ist y = {f}. Wähle p und q so, dass er durch alle Ringe geht.'
  },
  jetTopHint: {
    en: 'The top of y = a(x − p)² + q is the point (p, q), and the graph is symmetric around x = p.',
    nl: 'De top van y = a(x − p)² + q is het punt (p, q), en de grafiek is symmetrisch rond x = p.',
    fr: 'Le sommet de y = a(x − p)² + q est le point (p, q), et la courbe est symétrique par rapport à x = p.',
    de: 'Der Scheitel von y = a(x − p)² + q ist der Punkt (p, q), und die Kurve ist symmetrisch zu x = p.'
  },
  explainTop: { en: 'The top is (p, q).', nl: 'De top is (p, q).', fr: 'Le sommet est (p, q).', de: 'Der Scheitel ist (p, q).' },
  jetShape: {
    en: 'The jet is y = a(x − p)² + q and one of the rings is its top, at x = {p0}. Find a, p and q.',
    nl: 'De straal is y = a(x − p)² + q en een van de ringen is de top, bij x = {p0}. Zoek a, p en q.',
    fr: 'Le jet est y = a(x − p)² + q et un des anneaux est son sommet, en x = {p0}. Trouvez a, p et q.',
    de: 'Der Strahl ist y = a(x − p)² + q, und einer der Ringe ist sein Scheitel, bei x = {p0}. Finde a, p und q.'
  },
  jetShapeHint: {
    en: 'Put p and q in the top. Go from the top d to the side: the height then changes by a × d².',
    nl: 'Zet p en q in de top. Ga van de top d opzij: de hoogte verandert dan met a × d².',
    fr: 'p et q sont les coordonnées du sommet. En s’écartant de d, la hauteur change de a × d².',
    de: 'p und q sind die Koordinaten des Scheitels. Gehst du d zur Seite, ändert sich die Höhe um a × d².'
  },
  jetZeros: {
    en: 'The jet is y = a(x − x₁)(x − x₂), with x₁ &lt; x₂. Let it go through all rings.',
    nl: 'De straal is y = a(x − x₁)(x − x₂), met x₁ &lt; x₂. Laat hem door alle ringen gaan.',
    fr: 'Le jet est y = a(x − x₁)(x − x₂), avec x₁ &lt; x₂. Faites-le passer par tous les anneaux.',
    de: 'Der Strahl ist y = a(x − x₁)(x − x₂), mit x₁ &lt; x₂. Lass ihn durch alle Ringe gehen.'
  },
  jetZerosHint: {
    en: 'x₁ and x₂ are the zeros: the rings on the x axis. Fill in the third ring to find a.',
    nl: 'x₁ en x₂ zijn de nulwaarden: de ringen op de x-as. Vul de derde ring in om a te vinden.',
    fr: 'x₁ et x₂ sont les zéros : les anneaux sur l’axe des x. Utilisez le troisième anneau pour trouver a.',
    de: 'x₁ und x₂ sind die Nullstellen: die Ringe auf der x-Achse. Setze den dritten Ring ein, um a zu finden.'
  },
  jetThree: {
    en: 'The jet is y = ax² + bx + c. Find the only one that goes through all three rings.',
    nl: 'De straal is y = ax² + bx + c. Zoek de enige die door de drie ringen gaat.',
    fr: 'Le jet est y = ax² + bx + c. Trouvez le seul qui passe par les trois anneaux.',
    de: 'Der Strahl ist y = ax² + bx + c. Finde den einzigen, der durch alle drei Ringe geht.'
  },
  jetThreeHint: {
    en: 'The ring on the y axis gives c. The other two give two equations with a and b.',
    nl: 'De ring op de y-as geeft c. De andere twee geven twee vergelijkingen met a en b.',
    fr: 'L’anneau sur l’axe des y donne c. Les deux autres donnent deux équations avec a et b.',
    de: 'Der Ring auf der y-Achse gibt c. Die anderen beiden geben zwei Gleichungen mit a und b.'
  },

  solve: { en: 'Solve: {e}', nl: 'Los op: {e}', fr: 'Résolvez : {e}', de: 'Löse: {e}' },
  solveHint: {
    en: 'Bring everything to one side: ax² + bx + c = 0. Then D = b² − 4ac and x = (−b ± √D) ÷ (2a).',
    nl: 'Breng alles naar één kant: ax² + bx + c = 0. Dan is D = b² − 4ac en x = (−b ± √D) ÷ (2a).',
    fr: 'Ramenez tout d’un côté : ax² + bx + c = 0. Ensuite D = b² − 4ac et x = (−b ± √D) ÷ (2a).',
    de: 'Bring alles auf eine Seite: ax² + bx + c = 0. Dann ist D = b² − 4ac und x = (−b ± √D) ÷ (2a).'
  },
  sumProductHint: {
    en: 'Look for two numbers with product {c} and sum −b, where b is the number in front of x. Or use D = b² − 4ac.',
    nl: 'Zoek twee getallen met product {c} en som −b, waarbij b het getal voor x is. Of gebruik D = b² − 4ac.',
    fr: 'Cherchez deux nombres de produit {c} et de somme −b, où b est le nombre devant x. Ou utilisez D = b² − 4ac.',
    de: 'Suche zwei Zahlen mit dem Produkt {c} und der Summe −b, wobei b die Zahl vor x ist. Oder nimm D = b² − 4ac.'
  },
  solveFour: { en: 'Find all four solutions: {e}', nl: 'Zoek de vier oplossingen: {e}', fr: 'Trouvez les quatre solutions : {e}', de: 'Finde alle vier Lösungen: {e}' },
  solveFourHint: {
    en: 'There is only x⁴ and x². Call x² = t: then it is a quadratic equation in t. Every positive t gives two values of x.',
    nl: 'Er staat alleen x⁴ en x². Noem x² = t: dan is het een vierkantsvergelijking in t. Elke positieve t geeft twee waarden van x.',
    fr: 'Il n’y a que x⁴ et x². Posez x² = t : c’est une équation du second degré en t. Chaque t positif donne deux valeurs de x.',
    de: 'Es gibt nur x⁴ und x². Setze x² = t: Dann ist es eine quadratische Gleichung in t. Jedes positive t gibt zwei Werte für x.'
  },

  howMany: { en: 'How often does the graph of y = {f} meet the x axis?', nl: 'Hoeveel nulwaarden heeft y = {f}?', fr: 'Combien de zéros a y = {f} ?', de: 'Wie viele Nullstellen hat y = {f}?' },
  howManyHint: {
    en: 'Calculate D = b² − 4ac. Positive: two. Zero: one. Negative: none.',
    nl: 'Bereken D = b² − 4ac. Positief: twee. Nul: één. Negatief: geen.',
    fr: 'Calculez D = b² − 4ac. Positif : deux. Nul : un. Négatif : aucun.',
    de: 'Berechne D = b² − 4ac. Positiv: zwei. Null: eine. Negativ: keine.'
  },
  topOf: { en: 'Where is the top of y = {f}?', nl: 'Waar ligt de top van y = {f}?', fr: 'Où est le sommet de y = {f} ?', de: 'Wo liegt der Scheitel von y = {f}?' },
  topOfHint: {
    en: 'The top is at x = −b ÷ (2a). Fill that in to find its height.',
    nl: 'De top ligt bij x = −b ÷ (2a). Vul dat in om de hoogte te vinden.',
    fr: 'Le sommet est en x = −b ÷ (2a). Remplacez x par cette valeur pour trouver sa hauteur.',
    de: 'Der Scheitel liegt bei x = −b ÷ (2a). Setze das ein, um die Höhe zu finden.'
  },
  where: { en: 'For which x is this true? {e}', nl: 'Voor welke x klopt dit? {e}', fr: 'Pour quels x est-ce vrai ? {e}', de: 'Für welche x stimmt das? {e}' },
  whereHint: {
    en: 'First find the zeros. Then look at a: if it is positive, the parabola is below the x axis between its zeros. ]2, 5[ is without 2 and 5, [2, 5] is with them, and ℝ \\ means everything except.',
    nl: 'Zoek eerst de nulwaarden. Kijk dan naar a: is a positief, dan ligt de parabool tussen de nulwaarden onder de x-as. ]2, 5[ is zonder 2 en 5, [2, 5] is met, en ℝ \\ betekent alles behalve.',
    fr: 'Trouvez d’abord les zéros. Regardez ensuite a : s’il est positif, la parabole est sous l’axe des x entre ses zéros. ]2, 5[ est sans 2 et 5, [2, 5] est avec, et ℝ \\ veut dire tout sauf.',
    de: 'Finde zuerst die Nullstellen. Schau dann auf a: Ist es positiv, liegt die Parabel zwischen den Nullstellen unter der x-Achse. ]2, 5[ ist ohne 2 und 5, [2, 5] ist mit, und ℝ \\ heißt alles außer.'
  },
  opensUp: { en: 'a &gt; 0: the parabola opens upwards.', nl: 'a &gt; 0: dalparabool, open naar boven.', fr: 'a &gt; 0 : la parabole est ouverte vers le haut.', de: 'a &gt; 0: Die Parabel ist nach oben offen.' },
  opensDown: { en: 'a &lt; 0: the parabola opens downwards.', nl: 'a &lt; 0: bergparabool, open naar onder.', fr: 'a &lt; 0 : la parabole est ouverte vers le bas.', de: 'a &lt; 0: Die Parabel ist nach unten offen.' },
  fence: {
    en: 'You have {l} m of fence for a pen along a wall. It takes {k} pieces of x m away from the wall, and the rest runs along it. For which x is the area largest, and how large is it then?',
    nl: 'Je hebt {l} m draad voor een weide langs een muur. Er gaan {k} stukken van x m weg van de muur, en de rest loopt er evenwijdig mee. Voor welke x is de oppervlakte het grootst, en hoe groot is ze dan?',
    fr: 'Vous avez {l} m de clôture pour un enclos le long d’un mur. {k} morceaux de x m partent du mur, le reste lui est parallèle. Pour quel x l’aire est-elle la plus grande, et combien vaut-elle ?',
    de: 'Du hast {l} m Zaun für ein Gehege an einer Mauer. {k} Stücke von x m gehen von der Mauer weg, der Rest läuft parallel dazu. Für welches x ist die Fläche am größten, und wie groß ist sie dann?'
  },
  fenceHint: {
    en: 'Along the wall {l} − {k}x is left, so the area is x × ({l} − {k}x). That is a parabola: look for its top.',
    nl: 'Langs de muur blijft {l} − {k}x over, dus de oppervlakte is x × ({l} − {k}x). Dat is een parabool: zoek de top.',
    fr: 'Le long du mur il reste {l} − {k}x, donc l’aire est x × ({l} − {k}x). C’est une parabole : cherchez son sommet.',
    de: 'An der Mauer bleibt {l} − {k}x übrig, also ist die Fläche x × ({l} − {k}x). Das ist eine Parabel: Suche den Scheitel.'
  },

  cut: { en: 'Where do y = {f} and y = {g} meet?', nl: 'Waar snijden y = {f} en y = {g} elkaar?', fr: 'Où se coupent y = {f} et y = {g} ?', de: 'Wo schneiden sich y = {f} und y = {g}?' },
  cutHint: {
    en: 'At a crossing both have the same height. Put them equal, bring everything to one side and solve the quadratic equation.',
    nl: 'In een snijpunt zijn beide even hoog. Stel ze gelijk, breng alles naar één kant en los de vierkantsvergelijking op.',
    fr: 'À une intersection, les deux ont la même hauteur. Égalez-les, ramenez tout d’un côté et résolvez l’équation du second degré.',
    de: 'In einem Schnittpunkt sind beide gleich hoch. Setze sie gleich, bring alles auf eine Seite und löse die quadratische Gleichung.'
  },
  touch: { en: 'For which q does the line y = {g} only just touch the parabola y = {f}?', nl: 'Voor welke q raakt de rechte y = {g} de parabool y = {f} net?', fr: 'Pour quel q la droite y = {g} touche-t-elle juste la parabole y = {f} ?', de: 'Für welches q berührt die Gerade y = {g} die Parabel y = {f} gerade?' },
  touchHint: {
    en: 'Put both equal and bring everything to one side. They touch when that equation has exactly one solution: D = 0.',
    nl: 'Stel beide gelijk en breng alles naar één kant. Ze raken als die vergelijking precies één oplossing heeft: D = 0.',
    fr: 'Égalez les deux et ramenez tout d’un côté. Il y a contact quand cette équation a exactement une solution : D = 0.',
    de: 'Setze beide gleich und bring alles auf eine Seite. Sie berühren sich, wenn die Gleichung genau eine Lösung hat: D = 0.'
  }
};
