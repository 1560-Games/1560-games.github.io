/*
  Round the circle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words of this game, in four languages. Words that all games share are in language.js, and those
  of the maths games for school in lab-texts.js and lab-maths-texts.js. {e}, {a} and so on are filled in by the
  game: keep them.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Round the circle', nl: 'Rond de cirkel', fr: 'Autour du cercle', de: 'Rund um den Kreis' },

  // The topics
  turn: { en: 'Turning', nl: 'Draaien', fr: 'Tourner', de: 'Drehen' },
  values: { en: 'Exact values', nl: 'Exacte waarden', fr: 'Valeurs exactes', de: 'Exakte Werte' },
  related: { en: 'Related angles', nl: 'Verwante hoeken', fr: 'Angles associés', de: 'Verwandte Winkel' },
  solve: { en: 'Equations', nl: 'Vergelijkingen', fr: 'Équations', de: 'Gleichungen' },
  formulas: { en: 'Formulas', nl: 'Formules', fr: 'Formules', de: 'Formeln' },

  ruleTest: {
    en: 'Drag the arm round the circle, use + and −, or pick an answer. Tap Test it: the arm then turns to where it must be, and beside the circle its height draws the graph of the sine.',
    nl: 'Sleep de arm rond de cirkel, gebruik + en −, of kies een antwoord. Tik op Test het: de arm draait dan naar waar hij moet staan, en naast de cirkel tekent zijn hoogte de sinusgrafiek.',
    fr: 'Faites tourner le bras autour du cercle, utilisez + et −, ou choisissez une réponse. Touchez Tester : le bras va là où il faut, et à côté du cercle sa hauteur dessine la courbe du sinus.',
    de: 'Zieh den Arm um den Kreis, benutze + und −, oder wähle eine Antwort. Tippe auf Testen: Der Arm dreht sich dann an die richtige Stelle, und neben dem Kreis zeichnet seine Höhe die Sinuskurve.'
  },

  /* ---------- The questions. The keys are the types in exercises.js ---------- */

  toRadians: { en: 'Turn the arm over {a}. How much is that in radians?', nl: 'Draai de arm over {a}. Hoeveel is dat in radialen?', fr: 'Tournez le bras de {a}. Combien cela fait-il en radians ?', de: 'Drehe den Arm um {a}. Wie viel ist das im Bogenmaß?' },
  toRadiansHint: {
    en: '180° is π radians. So 30° is π/6, 45° is π/4 and 60° is π/3. Positive angles turn against the clock.',
    nl: '180° is π radialen. Dus 30° is π/6, 45° is π/4 en 60° is π/3. Positieve hoeken draaien tegen de klok in.',
    fr: '180° font π radians. Donc 30° = π/6, 45° = π/4 et 60° = π/3. Les angles positifs tournent dans le sens antihoraire.',
    de: '180° sind π im Bogenmaß. Also ist 30° = π/6, 45° = π/4 und 60° = π/3. Positive Winkel drehen gegen den Uhrzeigersinn.'
  },
  toDegrees: { en: 'Turn the arm over {a} radians. How many degrees is that?', nl: 'Draai de arm over {a} radialen. Hoeveel graden is dat?', fr: 'Tournez le bras de {a} radians. Combien de degrés ?', de: 'Drehe den Arm um {a} im Bogenmaß. Wie viel Grad sind das?' },
  toDegreesHint: { en: 'π radians is 180°. Put 180° in the place of π and calculate.', nl: 'π radialen is 180°. Zet 180° op de plaats van π en reken uit.', fr: 'π radians font 180°. Remplacez π par 180° et calculez.', de: 'π sind 180°. Setze 180° für π ein und rechne aus.' },
  principal: { en: 'The arm turned over {a}. Which angle from 0 up to {full} gives the same place?', nl: 'De arm draaide over {a}. Welke hoek vanaf 0 tot {full} geeft dezelfde plaats?', fr: 'Le bras a tourné de {a}. Quel angle, de 0 à {full}, donne la même position ?', de: 'Der Arm drehte sich um {a}. Welcher Winkel von 0 bis {full} gibt dieselbe Stelle?' },
  principalHint: { en: 'After a whole turn of {full} the arm is back. Add or take off whole turns.', nl: 'Na een hele toer van {full} staat de arm weer op dezelfde plaats. Tel hele toeren bij of trek ze af.', fr: 'Après un tour complet de {full}, le bras est revenu. Ajoutez ou retirez des tours complets.', de: 'Nach einer ganzen Drehung von {full} steht der Arm wieder da. Zähle ganze Drehungen dazu oder zieh sie ab.' },
  arcLength: { en: 'A wheel with a radius of {r} m turns over {a}°. How far does it roll?', nl: 'Een wiel met een straal van {r} m draait over {a}°. Hoe ver rolt het?', fr: 'Une roue de {r} m de rayon tourne de {a}°. Quelle distance parcourt-elle ?', de: 'Ein Rad mit {r} m Radius dreht sich um {a}°. Wie weit rollt es?' },
  arcLengthHint: { en: 'The length of an arc is r × α, with α in radians.', nl: 'De lengte van een boog is r × α, met α in radialen.', fr: 'La longueur d’un arc est r × α, avec α en radians.', de: 'Die Länge eines Bogens ist r × α, mit α im Bogenmaß.' },
  arcAngle: { en: 'A wheel with a radius of {r} m rolls {s} m. Over how many degrees does it turn?', nl: 'Een wiel met een straal van {r} m rolt {s} m ver. Over hoeveel graden draait het?', fr: 'Une roue de {r} m de rayon roule sur {s} m. De combien de degrés tourne-t-elle ?', de: 'Ein Rad mit {r} m Radius rollt {s} m. Um wie viel Grad dreht es sich?' },
  arcAngleHint: { en: 'α = s ÷ r gives the angle in radians. Times 180 ÷ π gives degrees.', nl: 'α = s ÷ r geeft de hoek in radialen. Maal 180 ÷ π geeft graden.', fr: 'α = s ÷ r donne l’angle en radians. Fois 180 ÷ π, on obtient des degrés.', de: 'α = s ÷ r gibt den Winkel im Bogenmaß. Mal 180 ÷ π gibt Grad.' },
  sectorAngle: { en: 'A slice of a circle with a radius of {r} m has an area of {s} m². How many degrees is its angle?', nl: 'Een cirkelsector met een straal van {r} m heeft een oppervlakte van {s} m². Hoeveel graden is de hoek?', fr: 'Un secteur de {r} m de rayon a une aire de {s} m². Combien de degrés mesure son angle ?', de: 'Ein Kreisausschnitt mit {r} m Radius hat eine Fläche von {s} m². Wie viel Grad hat sein Winkel?' },
  sectorAngleHint: { en: 'The area of a slice is ½ × r² × α, with α in radians. Times 180 ÷ π gives degrees.', nl: 'De oppervlakte van een sector is ½ × r² × α, met α in radialen. Maal 180 ÷ π geeft graden.', fr: 'L’aire d’un secteur est ½ × r² × α, avec α en radians. Fois 180 ÷ π, on obtient des degrés.', de: 'Die Fläche eines Ausschnitts ist ½ × r² × α, mit α im Bogenmaß. Mal 180 ÷ π gibt Grad.' },

  exact: { en: 'Give the exact values for α = {a}', nl: 'Geef de exacte waarden voor α = {a}', fr: 'Donnez les valeurs exactes pour α = {a}', de: 'Gib die exakten Werte für α = {a} an' },
  exactHint: {
    en: 'The cosine is how far the point lies to the right, the sine how high. For 0°, 30°, 45°, 60° and 90° the sine is √0, √1, √2, √3 and √4, each divided by 2. tan α = sin α ÷ cos α.',
    nl: 'De cosinus is hoe ver het punt naar rechts ligt, de sinus hoe hoog. Voor 0°, 30°, 45°, 60° en 90° is de sinus √0, √1, √2, √3 en √4, telkens gedeeld door 2. tan α = sin α ÷ cos α.',
    fr: 'Le cosinus dit à quelle distance à droite se trouve le point, le sinus à quelle hauteur. Pour 0°, 30°, 45°, 60° et 90°, le sinus est √0, √1, √2, √3 et √4, divisé par 2. tan α = sin α ÷ cos α.',
    de: 'Der Kosinus sagt, wie weit rechts der Punkt liegt, der Sinus, wie hoch. Für 0°, 30°, 45°, 60° und 90° ist der Sinus √0, √1, √2, √3 und √4, jeweils geteilt durch 2. tan α = sin α ÷ cos α.'
  },
  exactMore: { en: 'Give the exact values for α = {a}', nl: 'Geef de exacte waarden voor α = {a}', fr: 'Donnez les valeurs exactes pour α = {a}', de: 'Gib die exakten Werte für α = {a} an' },
  exactMoreHint: {
    en: 'Secant: sec α = 1 ÷ cos α. Cosecant: csc α = 1 ÷ sin α. Cotangent: cot α = cos α ÷ sin α.',
    nl: 'Secans: sec α = 1 ÷ cos α. Cosecans: csc α = 1 ÷ sin α. Cotangens: cot α = cos α ÷ sin α.',
    fr: 'Sécante : sec α = 1 ÷ cos α. Cosécante : csc α = 1 ÷ sin α. Cotangente : cot α = cos α ÷ sin α.',
    de: 'Sekans: sec α = 1 ÷ cos α. Kosekans: csc α = 1 ÷ sin α. Kotangens: cot α = cos α ÷ sin α.'
  },
  cosineAcross: { en: 'cos is across, sin is up', nl: 'cos is opzij, sin is omhoog', fr: 'cos est horizontal, sin est vertical', de: 'cos ist waagerecht, sin ist senkrecht' },

  sameValue: { en: 'Which other angle from 0° up to 360° has the same {fn} as {a}°?', nl: 'Welke andere hoek vanaf 0° tot 360° heeft dezelfde {fn} als {a}°?', fr: 'Quel autre angle, de 0° à 360°, a le même {fn} que {a}° ?', de: 'Welcher andere Winkel von 0° bis 360° hat denselben {fn} wie {a}°?' },
  sameValueHint: {
    en: 'The same sine is just as high: mirror left and right. The same cosine is just as far across: mirror up and down. The same tangent lies right opposite.',
    nl: 'Dezelfde sinus ligt even hoog: spiegel links en rechts. Dezelfde cosinus ligt even ver opzij: spiegel boven en onder. Dezelfde tangens ligt er recht tegenover.',
    fr: 'Même sinus, même hauteur : miroir gauche-droite. Même cosinus, même distance : miroir haut-bas. Même tangente : juste en face.',
    de: 'Gleicher Sinus, gleiche Höhe: links und rechts spiegeln. Gleicher Kosinus, gleich weit rechts: oben und unten spiegeln. Gleicher Tangens: genau gegenüber.'
  },
  mirrorSine: { en: 'Supplementary angles have the same sine.', nl: 'Supplementaire hoeken hebben dezelfde sinus.', fr: 'Des angles supplémentaires ont le même sinus.', de: 'Supplementwinkel haben denselben Sinus.' },
  mirrorCosine: { en: 'Opposite angles have the same cosine.', nl: 'Tegengestelde hoeken hebben dezelfde cosinus.', fr: 'Des angles opposés ont le même cosinus.', de: 'Entgegengesetzte Winkel haben denselben Kosinus.' },
  mirrorTangent: { en: 'Half a turn further the tangent is the same.', nl: 'Een halve toer verder is de tangens gelijk.', fr: 'Un demi-tour plus loin, la tangente est la même.', de: 'Eine halbe Drehung weiter ist der Tangens gleich.' },
  inQuadrant: { en: 'Set β in the {quadrant} quadrant so that {e}', nl: 'Zet β in het {quadrant} kwadrant zodat {e}', fr: 'Placez β dans le {quadrant} quadrant pour que {e}', de: 'Setze β in den {quadrant} Quadranten, sodass {e}' },
  inQuadrantHint: {
    en: 'The quadrants go against the clock, from the top right. Look where the sine is just as high, the cosine just as far, or the opposite of that.',
    nl: 'De kwadranten gaan tegen de klok in, vanaf rechtsboven. Kijk waar de sinus even hoog is, de cosinus even ver, of net het tegengestelde.',
    fr: 'Les quadrants tournent dans le sens antihoraire, à partir d’en haut à droite. Cherchez où le sinus a la même hauteur, le cosinus la même distance, ou l’opposé.',
    de: 'Die Quadranten gehen gegen den Uhrzeigersinn, ab rechts oben. Schau, wo der Sinus gleich hoch, der Kosinus gleich weit oder genau entgegengesetzt ist.'
  },
  cofunctionHint: {
    en: 'The sine of an angle is the cosine of 90° minus that angle, and the other way round. Then mirror to the right quadrant.',
    nl: 'De sinus van een hoek is de cosinus van 90° min die hoek, en omgekeerd. Spiegel daarna naar het juiste kwadrant.',
    fr: 'Le sinus d’un angle est le cosinus de 90° moins cet angle, et inversement. Passez ensuite au bon quadrant.',
    de: 'Der Sinus eines Winkels ist der Kosinus von 90° minus diesem Winkel, und umgekehrt. Spiegle dann in den richtigen Quadranten.'
  },
  simplify: { en: 'Write as short as possible: {e}', nl: 'Schrijf zo kort mogelijk: {e}', fr: 'Écrivez le plus simplement possible : {e}', de: 'Schreibe so kurz wie möglich: {e}' },
  simplifyHint: {
    en: 'Think of a small α and look where the arm ends. With a whole or half turn the function stays the same; with π/2 or 3π/2 sine and cosine change places. Then the quadrant gives the sign.',
    nl: 'Denk aan een kleine α en kijk waar de arm eindigt. Bij een hele of halve toer blijft de functie dezelfde; bij π/2 of 3π/2 wisselen sinus en cosinus. Het kwadrant geeft daarna het teken.',
    fr: 'Pensez à un petit α et regardez où finit le bras. Avec un tour ou un demi-tour, la fonction reste ; avec π/2 ou 3π/2, sinus et cosinus s’échangent. Le quadrant donne le signe.',
    de: 'Denk an ein kleines α und schau, wo der Arm endet. Bei einer ganzen oder halben Drehung bleibt die Funktion; bei π/2 oder 3π/2 tauschen Sinus und Kosinus. Der Quadrant gibt das Vorzeichen.'
  },
  halfTurnChanges: { en: 'An odd number of quarter turns: the function changes.', nl: 'Een oneven aantal kwartdraaien: de functie wisselt.', fr: 'Nombre impair de quarts de tour : la fonction change.', de: 'Ungerade Zahl von Vierteldrehungen: Die Funktion wechselt.' },
  fullTurnKeeps: { en: 'An even number of quarter turns: the function stays.', nl: 'Een even aantal kwartdraaien: de functie blijft.', fr: 'Nombre pair de quarts de tour : la fonction reste.', de: 'Gerade Zahl von Vierteldrehungen: Die Funktion bleibt.' },

  equation: { en: 'Find all solutions in {range}, the smallest first: {e}', nl: 'Zoek alle oplossingen in {range}, de kleinste eerst: {e}', fr: 'Trouvez toutes les solutions dans {range}, la plus petite d’abord : {e}', de: 'Finde alle Lösungen in {range}, die kleinste zuerst: {e}' },
  equationHint: { en: 'Look for the places on the circle.', nl: 'Zoek de plaatsen op de cirkel.', fr: 'Cherchez les positions sur le cercle.', de: 'Suche die Stellen auf dem Kreis.' },
  sinHint: { en: 'Bring sin x on its own. The sine is the height: at one height there are two points, x and 180° − x (π − x).', nl: 'Zonder sin x af. De sinus is de hoogte: op één hoogte liggen twee punten, x en 180° − x (π − x).', fr: 'Isolez sin x. Le sinus est la hauteur : à une hauteur il y a deux points, x et 180° − x (π − x).', de: 'Stelle sin x frei. Der Sinus ist die Höhe: Auf einer Höhe liegen zwei Punkte, x und 180° − x (π − x).' },
  cosHint: { en: 'Bring cos x on its own. The cosine is how far to the right: there are two such points, x and −x. For −x take a whole turn minus x.', nl: 'Zonder cos x af. De cosinus is hoe ver naar rechts: er zijn twee zulke punten, x en −x. Neem voor −x een hele toer min x.', fr: 'Isolez cos x. Le cosinus est la distance vers la droite : il y a deux points, x et −x. Pour −x, prenez un tour complet moins x.', de: 'Stelle cos x frei. Der Kosinus sagt, wie weit rechts: Es gibt zwei solche Punkte, x und −x. Für −x nimm eine ganze Drehung minus x.' },
  tanHint: { en: 'Bring tan x on its own. The tangent comes back every half turn: x and x + 180° (x + π).', nl: 'Zonder tan x af. De tangens komt elke halve toer terug: x en x + 180° (x + π).', fr: 'Isolez tan x. La tangente revient à chaque demi-tour : x et x + 180° (x + π).', de: 'Stelle tan x frei. Der Tangens kommt nach jeder halben Drehung wieder: x und x + 180° (x + π).' },
  doubleHint: { en: 'First solve it for 2x in a whole turn, from 0 to 2π. Then halve.', nl: 'Los eerst op naar 2x in een hele toer, van 0 tot 2π. Halveer daarna.', fr: 'Résolvez d’abord pour 2x sur un tour complet, de 0 à 2π. Puis divisez par deux.', de: 'Löse zuerst nach 2x auf, in einer ganzen Drehung von 0 bis 2π. Halbiere dann.' },
  shiftHint: { en: 'Call everything between the brackets t. Solve for t, and then move back to x. Outside the interval? Add or take off 2π.', nl: 'Noem alles tussen de haakjes t. Los op naar t en keer dan terug naar x. Buiten het interval? Tel 2π bij of trek het af.', fr: 'Appelez t tout ce qui est entre parenthèses. Résolvez pour t, puis revenez à x. Hors de l’intervalle ? Ajoutez ou retirez 2π.', de: 'Nenne alles in der Klammer t. Löse nach t auf und geh dann zurück zu x. Außerhalb des Intervalls? Zähle 2π dazu oder zieh es ab.' },
  quadraticHint: { en: 'Call the sine, cosine or tangent t. Then it is a quadratic equation in t. Remember that sine and cosine lie from −1 to 1.', nl: 'Noem de sinus, cosinus of tangens t. Dan is het een vierkantsvergelijking in t. Denk eraan dat sinus en cosinus tussen −1 en 1 liggen.', fr: 'Appelez t le sinus, le cosinus ou la tangente. C’est alors une équation du second degré en t. Sinus et cosinus vont de −1 à 1.', de: 'Nenne den Sinus, Kosinus oder Tangens t. Dann ist es eine quadratische Gleichung in t. Sinus und Kosinus liegen zwischen −1 und 1.' },
  doubleFormulaHint: { en: 'Use sin 2x = 2 sin x cos x or cos 2x = 1 − 2 sin² x = 2 cos² x − 1, bring everything to one side and factor.', nl: 'Gebruik sin 2x = 2 sin x cos x of cos 2x = 1 − 2 sin² x = 2 cos² x − 1, breng alles naar één kant en ontbind in factoren.', fr: 'Utilisez sin 2x = 2 sin x cos x ou cos 2x = 1 − 2 sin² x = 2 cos² x − 1, ramenez tout d’un côté et factorisez.', de: 'Nimm sin 2x = 2 sin x cos x oder cos 2x = 1 − 2 sin² x = 2 cos² x − 1, bring alles auf eine Seite und zerlege in Faktoren.' },

  pythagoras: { en: 'α lies in the {quadrant} quadrant and {v}. How much is {fn}?', nl: 'α ligt in het {quadrant} kwadrant en {v}. Hoeveel is {fn}?', fr: 'α est dans le {quadrant} quadrant et {v}. Combien vaut {fn} ?', de: 'α liegt im {quadrant} Quadranten und {v}. Wie groß ist {fn}?' },
  pythagorasHint: { en: 'sin² α + cos² α = 1. The quadrant tells you the sign.', nl: 'sin² α + cos² α = 1. Het kwadrant geeft het teken.', fr: 'sin² α + cos² α = 1. Le quadrant donne le signe.', de: 'sin² α + cos² α = 1. Der Quadrant gibt das Vorzeichen.' },
  signOfQuadrant: { en: 'The quadrant gives the sign.', nl: 'Het kwadrant geeft het teken.', fr: 'Le quadrant donne le signe.', de: 'Der Quadrant gibt das Vorzeichen.' },
  exactSum: { en: 'How much is {e}, exactly?', nl: 'Hoeveel is {e}, exact?', fr: 'Combien vaut exactement {e} ?', de: 'Wie groß ist {e} genau?' },
  exactSumHint: {
    en: 'Make it from two angles that you know, such as 75° = 45° + 30°. sin(α + β) = sin α cos β + cos α sin β, and cos(α + β) = cos α cos β − sin α sin β.',
    nl: 'Maak het met twee hoeken die je kent, zoals 75° = 45° + 30°. sin(α + β) = sin α cos β + cos α sin β, en cos(α + β) = cos α cos β − sin α sin β.',
    fr: 'Composez-le avec deux angles connus, comme 75° = 45° + 30°. sin(α + β) = sin α cos β + cos α sin β, et cos(α + β) = cos α cos β − sin α sin β.',
    de: 'Setze ihn aus zwei bekannten Winkeln zusammen, wie 75° = 45° + 30°. sin(α + β) = sin α cos β + cos α sin β, und cos(α + β) = cos α cos β − sin α sin β.'
  },
  doubleAngle: { en: 'α lies in the {quadrant} quadrant and {v}. How much is {fn}?', nl: 'α ligt in het {quadrant} kwadrant en {v}. Hoeveel is {fn}?', fr: 'α est dans le {quadrant} quadrant et {v}. Combien vaut {fn} ?', de: 'α liegt im {quadrant} Quadranten und {v}. Wie groß ist {fn}?' },
  doubleAngleHint: {
    en: 'First find the other one with sin² α + cos² α = 1. Then sin 2α = 2 sin α cos α, cos 2α = cos² α − sin² α, and tan 2α is the one divided by the other.',
    nl: 'Zoek eerst de andere met sin² α + cos² α = 1. Dan is sin 2α = 2 sin α cos α, cos 2α = cos² α − sin² α, en tan 2α is het ene gedeeld door het andere.',
    fr: 'Trouvez d’abord l’autre avec sin² α + cos² α = 1. Ensuite sin 2α = 2 sin α cos α, cos 2α = cos² α − sin² α, et tan 2α est l’un divisé par l’autre.',
    de: 'Finde zuerst den anderen mit sin² α + cos² α = 1. Dann ist sin 2α = 2 sin α cos α, cos 2α = cos² α − sin² α, und tan 2α ist das eine geteilt durch das andere.'
  },
  sumFormula: { en: 'α and β lie in the first quadrant, {v} and {w}. How much is {fn}?', nl: 'α en β liggen in het eerste kwadrant, {v} en {w}. Hoeveel is {fn}?', fr: 'α et β sont dans le premier quadrant, {v} et {w}. Combien vaut {fn} ?', de: 'α und β liegen im ersten Quadranten, {v} und {w}. Wie groß ist {fn}?' },
  sumFormulaHint: {
    en: 'First find cos α and sin β with sin² + cos² = 1. Then sin(α ± β) = sin α cos β ± cos α sin β, or cos(α ± β) = cos α cos β ∓ sin α sin β.',
    nl: 'Zoek eerst cos α en sin β met sin² + cos² = 1. Dan is sin(α ± β) = sin α cos β ± cos α sin β, of cos(α ± β) = cos α cos β ∓ sin α sin β.',
    fr: 'Trouvez d’abord cos α et sin β avec sin² + cos² = 1. Ensuite sin(α ± β) = sin α cos β ± cos α sin β, ou cos(α ± β) = cos α cos β ∓ sin α sin β.',
    de: 'Finde zuerst cos α und sin β mit sin² + cos² = 1. Dann ist sin(α ± β) = sin α cos β ± cos α sin β, oder cos(α ± β) = cos α cos β ∓ sin α sin β.'
  },
  simpson: { en: 'Make a product of this sum: {l} = {r}. Find a and b.', nl: 'Maak van deze som een product: {l} = {r}. Zoek a en b.', fr: 'Transformez cette somme en produit : {l} = {r}. Trouvez a et b.', de: 'Mach aus dieser Summe ein Produkt: {l} = {r}. Finde a und b.' },
  simpsonHint: { en: 'The formulas of Simpson use half the sum and half the difference: a = (p + q) ÷ 2 and b = (p − q) ÷ 2, here with p = {p} and q = {q}.', nl: 'De formules van Simpson gebruiken de halve som en het halve verschil: a = (p + q) ÷ 2 en b = (p − q) ÷ 2, hier met p = {p} en q = {q}.', fr: 'Les formules de Simpson utilisent la demi-somme et la demi-différence : a = (p + q) ÷ 2 et b = (p − q) ÷ 2, ici avec p = {p} et q = {q}.', de: 'Die Formeln von Simpson nehmen die halbe Summe und die halbe Differenz: a = (p + q) ÷ 2 und b = (p − q) ÷ 2, hier mit p = {p} und q = {q}.' }
};
