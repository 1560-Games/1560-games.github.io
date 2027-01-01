/*
  Through the stars, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the maths games for school in lab-texts.js and lab-maths-texts.js. {e}, {a} and so on are filled in by the
  game: keep them.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Through the stars', nl: 'Door de sterren', fr: 'À travers les étoiles', de: 'Durch die Sterne' },

  // The topics
  cubic: { en: 'Polynomials', nl: 'Veeltermen', fr: 'Polynômes', de: 'Polynome' },
  hyper: { en: 'Asymptotes', nl: 'Asymptoten', fr: 'Asymptotes', de: 'Asymptoten' },
  root: { en: 'Roots', nl: 'Wortels', fr: 'Racines', de: 'Wurzeln' },
  equation: { en: 'Equations', nl: 'Vergelijkingen', fr: 'Équations', de: 'Gleichungen' },
  inverse: { en: 'In the mirror', nl: 'In de spiegel', fr: 'Dans le miroir', de: 'Im Spiegel' },

  // The names of answers
  zero: { en: 'zero', nl: 'nulwaarde', fr: 'zéro', de: 'Nullstelle' },
  holeAt: { en: 'gap: x =', nl: 'gat: x =', fr: 'trou : x =', de: 'Lücke: x =' },
  domain: { en: 'Domain', nl: 'Domein', fr: 'Domaine', de: 'Definition' },
  range: { en: 'Range', nl: 'Bereik', fr: 'Image', de: 'Werte' },

  ruleTest: {
    en: 'Drag the points in the picture, use + and −, or pick an answer. Tap Test it and the graph is drawn: it shows whether you are right, star by star.',
    nl: 'Versleep de punten in de tekening, gebruik + en −, of kies een antwoord. Tik op Test het en de grafiek wordt getekend: ze toont ster na ster of je juist zit.',
    fr: 'Déplacez les points du dessin, utilisez + et −, ou choisissez une réponse. Touchez Tester et la courbe se dessine : elle montre, étoile après étoile, si c’est juste.',
    de: 'Zieh die Punkte im Bild, benutze + und −, oder wähle eine Antwort. Tippe auf Testen, und die Kurve wird gezeichnet: Sie zeigt Stern für Stern, ob es stimmt.'
  },

  /* ---------- The questions. The keys are the types in exercises.js ---------- */

  cubicSolve: { en: 'Find the three solutions: {e}', nl: 'Zoek de drie oplossingen: {e}', fr: 'Trouvez les trois solutions : {e}', de: 'Finde die drei Lösungen: {e}' },
  cubicSolveHint: {
    en: 'Try small numbers such as 1, −1, 2 and −2 until one gives 0. Divide by (x − that number), for example with Horner. A quadratic equation is left.',
    nl: 'Probeer kleine getallen zoals 1, −1, 2 en −2 tot er een 0 geeft. Deel door (x − dat getal), bijvoorbeeld met Horner. Er blijft een vierkantsvergelijking over.',
    fr: 'Essayez de petits nombres comme 1, −1, 2 et −2 jusqu’à obtenir 0. Divisez par (x − ce nombre), par exemple avec Horner. Il reste une équation du second degré.',
    de: 'Probiere kleine Zahlen wie 1, −1, 2 und −2, bis eine 0 ergibt. Teile durch (x − diese Zahl), zum Beispiel mit Horner. Übrig bleibt eine quadratische Gleichung.'
  },
  factorsHint: {
    en: 'A product is 0 when one of its factors is 0. And x² − 9 is (x − 3)(x + 3).',
    nl: 'Een product is 0 als een van de factoren 0 is. En x² − 9 is (x − 3)(x + 3).',
    fr: 'Un produit est nul quand un de ses facteurs est nul. Et x² − 9 est (x − 3)(x + 3).',
    de: 'Ein Produkt ist 0, wenn einer der Faktoren 0 ist. Und x² − 9 ist (x − 3)(x + 3).'
  },
  productZero: { en: 'Every factor gives one zero.', nl: 'Elke factor geeft een nulwaarde.', fr: 'Chaque facteur donne un zéro.', de: 'Jeder Faktor gibt eine Nullstelle.' },
  cubicStars: {
    en: 'The curve is y = a(x − x₁)(x − x₂)(x − x₃), with x₁ &lt; x₂ &lt; x₃. Lead it through all stars.',
    nl: 'De kromme is y = a(x − x₁)(x − x₂)(x − x₃), met x₁ &lt; x₂ &lt; x₃. Leid ze door alle sterren.',
    fr: 'La courbe est y = a(x − x₁)(x − x₂)(x − x₃), avec x₁ &lt; x₂ &lt; x₃. Faites-la passer par toutes les étoiles.',
    de: 'Die Kurve ist y = a(x − x₁)(x − x₂)(x − x₃), mit x₁ &lt; x₂ &lt; x₃. Führe sie durch alle Sterne.'
  },
  cubicStarsHint: {
    en: 'The stars on the x axis are the zeros. Fill in the other star to find a.',
    nl: 'De sterren op de x-as zijn de nulwaarden. Vul de andere ster in om a te vinden.',
    fr: 'Les étoiles sur l’axe des x sont les zéros. Remplacez par l’autre étoile pour trouver a.',
    de: 'Die Sterne auf der x-Achse sind die Nullstellen. Setze den anderen Stern ein, um a zu finden.'
  },
  remainder: {
    en: 'Divide {f} by {d}. For which k is the remainder {rest}?',
    nl: 'Deel {f} door {d}. Voor welke k is de rest {rest}?',
    fr: 'Divisez {f} par {d}. Pour quel k le reste est-il {rest} ?',
    de: 'Teile {f} durch {d}. Für welches k ist der Rest {rest}?'
  },
  remainderHint: {
    en: 'The remainder after dividing by (x − r) is f(r). So fill in r = {r}. In the picture the star has that height.',
    nl: 'De rest bij deling door (x − r) is f(r). Vul dus r = {r} in. In de tekening staat de ster op die hoogte.',
    fr: 'Le reste de la division par (x − r) est f(r). Remplacez donc par r = {r}. Sur le dessin, l’étoile est à cette hauteur.',
    de: 'Der Rest bei der Division durch (x − r) ist f(r). Setze also r = {r} ein. Im Bild steht der Stern auf dieser Höhe.'
  },

  hyperStars: {
    en: 'Lead y = {f} through all stars.',
    nl: 'Leid y = {f} door alle sterren.',
    fr: 'Faites passer y = {f} par toutes les étoiles.',
    de: 'Führe y = {f} durch alle Sterne.'
  },
  hyperStarsHint: {
    en: 'The asymptotes are x = p and y = q. The stars lie symmetrically around the point where they cross.',
    nl: 'De asymptoten zijn x = p en y = q. De sterren liggen symmetrisch rond het punt waar die elkaar snijden.',
    fr: 'Les asymptotes sont x = p et y = q. Les étoiles sont symétriques autour de leur intersection.',
    de: 'Die Asymptoten sind x = p und y = q. Die Sterne liegen symmetrisch um ihren Schnittpunkt.'
  },
  asymptotesCross: { en: 'The asymptotes cross at (p, q).', nl: 'De asymptoten snijden elkaar in (p, q).', fr: 'Les asymptotes se coupent en (p, q).', de: 'Die Asymptoten schneiden sich in (p, q).' },
  asymptotes: {
    en: 'Set both asymptotes and the zero of y = {f}',
    nl: 'Zet de twee asymptoten en de nulwaarde van y = {f}',
    fr: 'Placez les deux asymptotes et le zéro de y = {f}',
    de: 'Setze beide Asymptoten und die Nullstelle von y = {f}'
  },
  asymptotesHint: {
    en: 'Vertical asymptote: the denominator is 0. Horizontal asymptote: divide the numbers in front of x. Zero: the numerator is 0.',
    nl: 'Verticale asymptoot: de noemer is 0. Horizontale asymptoot: deel de getallen voor x. Nulwaarde: de teller is 0.',
    fr: 'Asymptote verticale : le dénominateur est nul. Horizontale : divisez les nombres devant x. Zéro : le numérateur est nul.',
    de: 'Senkrechte Asymptote: Der Nenner ist 0. Waagerechte: Teile die Zahlen vor x. Nullstelle: Der Zähler ist 0.'
  },
  hole: {
    en: 'This graph has a gap and two asymptotes. Where? y = {f}',
    nl: 'Deze grafiek heeft een gat (perforatie) en twee asymptoten. Waar? y = {f}',
    fr: 'Cette courbe a un trou et deux asymptotes. Où ? y = {f}',
    de: 'Diese Kurve hat eine Lücke und zwei Asymptoten. Wo? y = {f}'
  },
  holeHint: {
    en: 'Factor the top and the bottom. A factor that stands in both goes away: there is the gap. The other zero of the denominator gives the vertical asymptote.',
    nl: 'Ontbind teller en noemer in factoren. Een factor die in beide staat valt weg: daar is het gat. De andere nulwaarde van de noemer geeft de verticale asymptoot.',
    fr: 'Factorisez le numérateur et le dénominateur. Un facteur commun se simplifie : c’est là qu’est le trou. L’autre zéro du dénominateur donne l’asymptote verticale.',
    de: 'Zerlege Zähler und Nenner in Faktoren. Ein gemeinsamer Faktor fällt weg: Dort ist die Lücke. Die andere Nullstelle des Nenners gibt die senkrechte Asymptote.'
  },
  oblique: {
    en: 'Find the vertical asymptote and the oblique one, y = mx + q, of y = {f}',
    nl: 'Zoek de verticale asymptoot en de schuine, y = mx + q, van y = {f}',
    fr: 'Trouvez l’asymptote verticale et l’oblique, y = mx + q, de y = {f}',
    de: 'Finde die senkrechte und die schräge Asymptote, y = mx + q, von y = {f}'
  },
  obliqueHint: {
    en: 'Divide the numerator by the denominator. The quotient is mx + q; the remainder becomes nothing far away.',
    nl: 'Deel de teller door de noemer. Het quotiënt is mx + q; de rest telt ver weg niet meer mee.',
    fr: 'Divisez le numérateur par le dénominateur. Le quotient est mx + q ; le reste ne compte plus au loin.',
    de: 'Teile den Zähler durch den Nenner. Der Quotient ist mx + q; der Rest zählt weit draußen nicht mehr.'
  },

  rootStars: { en: 'Lead y = {f} through all stars.', nl: 'Leid y = {f} door alle sterren.', fr: 'Faites passer y = {f} par toutes les étoiles.', de: 'Führe y = {f} durch alle Sterne.' },
  rootStarsHint: {
    en: 'The graph starts at (p, q). One to the side √1 = 1, four to the side √4 = 2: there it is a and 2a away from q.',
    nl: 'De grafiek start in (p, q). Eén opzij is √1 = 1, vier opzij is √4 = 2: daar ligt ze a en 2a van q.',
    fr: 'La courbe part de (p, q). Un pas à côté √1 = 1, quatre pas √4 = 2 : elle y est à a et 2a de q.',
    de: 'Die Kurve beginnt in (p, q). Eins zur Seite ist √1 = 1, vier zur Seite √4 = 2: Dort liegt sie a und 2a von q entfernt.'
  },
  rootStart: { en: 'The graph starts at (p, q).', nl: 'De grafiek start in (p, q).', fr: 'La courbe part de (p, q).', de: 'Die Kurve beginnt in (p, q).' },
  domainRange: { en: 'Which domain and range does y = {f} have?', nl: 'Welk domein en bereik heeft y = {f}?', fr: 'Quels sont le domaine et l’image de y = {f} ?', de: 'Welchen Definitions- und Wertebereich hat y = {f}?' },
  domainRangeHint: {
    en: 'What stands under the root may not be negative: that gives the domain. A root itself is 0 or more: see what the numbers around it do with that.',
    nl: 'Wat onder de wortel staat mag niet negatief zijn: dat geeft het domein. Een wortel zelf is 0 of meer: kijk wat de getallen errond daarmee doen.',
    fr: 'Ce qui est sous la racine ne peut pas être négatif : cela donne le domaine. Une racine vaut 0 ou plus : voyez ce qu’en font les nombres autour.',
    de: 'Was unter der Wurzel steht, darf nicht negativ sein: Das gibt den Definitionsbereich. Eine Wurzel ist 0 oder mehr: Sieh, was die Zahlen darum herum daraus machen.'
  },
  domainHard: { en: 'Which domain does y = {f} have?', nl: 'Welk domein heeft y = {f}?', fr: 'Quel est le domaine de y = {f} ?', de: 'Welchen Definitionsbereich hat y = {f}?' },
  domainHardHint: {
    en: 'Under a root 0 or more is allowed. Under a root in a denominator it must be more than 0. ]2, 5[ is without 2 and 5, [2, 5] is with them, and ℝ \\ means everything except.',
    nl: 'Onder een wortel mag 0 of meer. Onder een wortel in een noemer moet het meer dan 0 zijn. ]2, 5[ is zonder 2 en 5, [2, 5] is met, en ℝ \\ betekent alles behalve.',
    fr: 'Sous une racine, 0 ou plus est permis. Sous une racine au dénominateur, il faut plus que 0. ]2, 5[ est sans 2 et 5, [2, 5] est avec, et ℝ \\ veut dire tout sauf.',
    de: 'Unter einer Wurzel ist 0 oder mehr erlaubt. Unter einer Wurzel im Nenner muss es mehr als 0 sein. ]2, 5[ ist ohne 2 und 5, [2, 5] ist mit, und ℝ \\ heißt alles außer.'
  },
  notUnder: { en: 'The denominator may not be 0.', nl: 'De noemer mag niet 0 zijn.', fr: 'Le dénominateur ne peut pas être nul.', de: 'Der Nenner darf nicht 0 sein.' },
  zeroIsFine: { en: '√0 = 0 is fine.', nl: '√0 = 0 mag.', fr: '√0 = 0 est permis.', de: '√0 = 0 ist erlaubt.' },

  rootEquation: { en: 'Solve: {e}', nl: 'Los op: {e}', fr: 'Résolvez : {e}', de: 'Löse: {e}' },
  rootEquationHint: {
    en: 'Square both sides. The root goes away and a simple equation is left.',
    nl: 'Kwadrateer beide kanten. De wortel valt weg en er blijft een eenvoudige vergelijking over.',
    fr: 'Élevez les deux membres au carré. La racine disparaît et il reste une équation simple.',
    de: 'Quadriere beide Seiten. Die Wurzel fällt weg, und eine einfache Gleichung bleibt.'
  },
  squareHint: {
    en: 'Square both sides and solve the quadratic equation. Then check: a root is never negative, so the right side may not be negative either.',
    nl: 'Kwadrateer beide kanten en los de vierkantsvergelijking op. Controleer daarna: een wortel is nooit negatief, dus de rechterkant mag dat ook niet zijn.',
    fr: 'Élevez au carré et résolvez l’équation du second degré. Vérifiez ensuite : une racine n’est jamais négative, donc le membre de droite non plus.',
    de: 'Quadriere beide Seiten und löse die quadratische Gleichung. Prüfe dann: Eine Wurzel ist nie negativ, also darf es die rechte Seite auch nicht sein.'
  },
  checkRoot: { en: 'Squaring brought in a false solution.', nl: 'Kwadrateren bracht een valse oplossing mee.', fr: 'Le carré a ajouté une fausse solution.', de: 'Das Quadrieren brachte eine Scheinlösung.' },
  falseRoot: { en: 'That one came in by squaring. Fill it in: the right side is negative.', nl: 'Die kwam erbij door het kwadrateren. Vul ze in: de rechterkant is negatief.', fr: 'Celle-là vient du carré. Remplacez : le membre de droite est négatif.', de: 'Die kam durch das Quadrieren dazu. Setze ein: Die rechte Seite ist negativ.' },
  fractionEquation: { en: 'Find both solutions: {e}', nl: 'Zoek de twee oplossingen: {e}', fr: 'Trouvez les deux solutions : {e}', de: 'Finde beide Lösungen: {e}' },
  fractionEquationHint: {
    en: 'Multiply both sides by the denominator. That gives a quadratic equation. The denominator itself may not become 0.',
    nl: 'Vermenigvuldig beide kanten met de noemer. Dat geeft een vierkantsvergelijking. De noemer zelf mag niet 0 worden.',
    fr: 'Multipliez les deux membres par le dénominateur. Cela donne une équation du second degré. Le dénominateur ne peut pas être nul.',
    de: 'Multipliziere beide Seiten mit dem Nenner. Das gibt eine quadratische Gleichung. Der Nenner selbst darf nicht 0 werden.'
  },
  twoRoots: { en: 'Solve: {e}', nl: 'Los op: {e}', fr: 'Résolvez : {e}', de: 'Löse: {e}' },
  twoRootsHint: {
    en: 'Put one root on each side and square. One root is left: bring it on its own and square once more.',
    nl: 'Zet aan elke kant één wortel en kwadrateer. Er blijft één wortel over: zonder die af en kwadrateer nog eens.',
    fr: 'Mettez une racine de chaque côté et élevez au carré. Il reste une racine : isolez-la et élevez encore au carré.',
    de: 'Bring auf jede Seite eine Wurzel und quadriere. Eine Wurzel bleibt: Stelle sie frei und quadriere noch einmal.'
  },

  inversePoint: {
    en: 'The graph of f goes through ({x}, {y}). Put the star where the graph of the inverse f⁻¹ passes then.',
    nl: 'De grafiek van f gaat door ({x}, {y}). Zet de ster waar de grafiek van de inverse f⁻¹ dan door gaat.',
    fr: 'La courbe de f passe par ({x}, {y}). Placez l’étoile là où passe alors la courbe de la réciproque f⁻¹.',
    de: 'Die Kurve von f geht durch ({x}, {y}). Setze den Stern dorthin, wo dann die Kurve der Umkehrfunktion f⁻¹ verläuft.'
  },
  inversePointHint: {
    en: 'The inverse goes back: x and y change places. In the picture that is mirroring in the line y = x.',
    nl: 'De inverse gaat terug: x en y wisselen van plaats. In de tekening is dat spiegelen om de rechte y = x.',
    fr: 'La réciproque fait le chemin inverse : x et y échangent leur place. Sur le dessin, c’est le miroir y = x.',
    de: 'Die Umkehrfunktion geht zurück: x und y tauschen die Plätze. Im Bild ist das eine Spiegelung an y = x.'
  },
  inverseLine: { en: 'Find the inverse of y = {f}. It is y = mx + q.', nl: 'Zoek de inverse van y = {f}. Die is y = mx + q.', fr: 'Trouvez la réciproque de y = {f}. C’est y = mx + q.', de: 'Finde die Umkehrfunktion von y = {f}. Sie ist y = mx + q.' },
  inverseLineHint: {
    en: 'Swap x and y in the formula, and then bring y on its own.',
    nl: 'Wissel x en y in het voorschrift, en zonder dan y af.',
    fr: 'Échangez x et y dans la formule, puis isolez y.',
    de: 'Vertausche x und y in der Formel und löse dann nach y auf.'
  },
  inverseRoot: { en: 'Find the inverse of y = {f}. It is y = (x − a)² + b, but only for x {s} c.', nl: 'Zoek de inverse van y = {f}. Die is y = (x − a)² + b, maar alleen voor x {s} c.', fr: 'Trouvez la réciproque de y = {f}. C’est y = (x − a)² + b, mais seulement pour x {s} c.', de: 'Finde die Umkehrfunktion von y = {f}. Sie ist y = (x − a)² + b, aber nur für x {s} c.' },
  inverseRootHint: {
    en: 'Swap x and y, bring the root on its own and square. The range of f becomes the domain of the inverse.',
    nl: 'Wissel x en y, zonder de wortel af en kwadrateer. Het bereik van f wordt het domein van de inverse.',
    fr: 'Échangez x et y, isolez la racine et élevez au carré. L’image de f devient le domaine de la réciproque.',
    de: 'Vertausche x und y, stelle die Wurzel frei und quadriere. Der Wertebereich von f wird zum Definitionsbereich der Umkehrfunktion.'
  },
  inverseHyper: { en: 'Find the inverse of y = {f}. It is y = (ax + b) ÷ (x + c).', nl: 'Zoek de inverse van y = {f}. Die is y = (ax + b) ÷ (x + c).', fr: 'Trouvez la réciproque de y = {f}. C’est y = (ax + b) ÷ (x + c).', de: 'Finde die Umkehrfunktion von y = {f}. Sie ist y = (ax + b) ÷ (x + c).' },
  inverseHyperHint: {
    en: 'Swap x and y and multiply by the denominator. Bring everything with y to one side and take y out.',
    nl: 'Wissel x en y en vermenigvuldig met de noemer. Breng alles met y naar één kant en zet y buiten haakjes.',
    fr: 'Échangez x et y et multipliez par le dénominateur. Ramenez tout ce qui contient y d’un côté et mettez y en évidence.',
    de: 'Vertausche x und y und multipliziere mit dem Nenner. Bring alles mit y auf eine Seite und klammere y aus.'
  }
};
