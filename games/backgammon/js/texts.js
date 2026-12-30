/*
  Backgammon, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Who starts" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Backgammon', nl: 'Backgammon', fr: 'Backgammon', de: 'Backgammon' },

  // Ways to play
  classicAbout: { en: 'Race home, and hit whoever stands alone', nl: 'Race naar huis en sla wie alleen staat', fr: 'Rentrez vite et frappez les pions isolés', de: 'Lauf nach Hause und schlag, wer allein steht' },
  hyper: { en: 'Three checkers', nl: 'Drie stenen', fr: 'Trois pions', de: 'Drei Steine' },
  hyperAbout: { en: 'Short and wild, also called Hypergammon', nl: 'Kort en wild, ook Hypergammon genoemd', fr: 'Court et fou, aussi appelé Hypergammon', de: 'Kurz und wild, auch Hypergammon genannt' },
  nack: { en: 'Nackgammon', nl: 'Nackgammon', fr: 'Nackgammon', de: 'Nackgammon' },
  nackAbout: { en: 'Four checkers far back, for more strategy', nl: 'Vier stenen ver achteraan, voor meer strategie', fr: 'Quatre pions loin derrière, plus de stratégie', de: 'Vier Steine weit hinten, für mehr Strategie' },
  long: { en: 'The long way', nl: 'De lange weg', fr: 'Le long chemin', de: 'Der lange Weg' },
  longAbout: { en: 'All fifteen start on one far point', nl: 'Alle vijftien beginnen op één verre punt', fr: 'Les quinze partent d’une seule flèche lointaine', de: 'Alle fünfzehn starten auf einem fernen Punkt' },
  dutch: { en: 'From outside', nl: 'Van buitenaf', fr: 'De l’extérieur', de: 'Von draußen' },
  dutchAbout: { en: 'An empty board, and first come home before you hit', nl: 'Een leeg bord, en eerst thuis zijn voor je slaat', fr: 'Plateau vide, et on frappe après être rentré', de: 'Leeres Brett, und schlagen erst mit einem Stein daheim' },
  tapa: { en: 'Tapa', nl: 'Tapa', fr: 'Tapa', de: 'Tapa' },
  tapaAbout: { en: 'From Bulgaria: hold checkers instead of hitting', nl: 'Uit Bulgarije: stenen vastzetten in plaats van slaan', fr: 'De Bulgarie : bloquez les pions au lieu de frapper', de: 'Aus Bulgarien: Steine festhalten statt schlagen' },

  // Levels
  easyInfo: { en: 'Often picks a move that just looks nice', nl: 'Kiest vaak een zet die er gewoon leuk uitziet', fr: 'Choisit souvent un coup au feeling', de: 'Wählt oft einen Zug, der nur nett aussieht' },
  mediumInfo: { en: 'Plays well, but misjudges now and then', nl: 'Speelt goed, maar schat soms verkeerd in', fr: 'Joue bien, mais se trompe parfois', de: 'Spielt gut, verschätzt sich aber manchmal' },
  hardInfo: { en: 'Judges almost every position well', nl: 'Schat bijna elke stand goed in', fr: 'Évalue bien presque toutes les positions', de: 'Schätzt fast jede Stellung richtig ein' },
  expertInfo: { en: 'Also counts all your next throws', nl: 'Rekent ook al jouw volgende worpen door', fr: 'Calcule aussi tous vos prochains lancers', de: 'Rechnet auch alle deine nächsten Würfe durch' },
  fairPlay: { en: 'The dice are fair. The computer does not know what comes.', nl: 'De dobbelstenen zijn eerlijk. De computer weet niet wat er komt.', fr: 'Les dés sont honnêtes. L’ordinateur ne sait pas ce qui vient.', de: 'Die Würfel sind ehrlich. Der Computer weiß nicht, was kommt.' },

  // An invitation
  diceDecide: { en: 'The dice decide who starts', nl: 'De dobbelstenen beslissen wie begint', fr: 'Les dés décident qui commence', de: 'Die Würfel entscheiden, wer beginnt' },

  // During the game
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  tapChecker: { en: 'Tap the checker you want to move', nl: 'Tik op de steen die je wilt verzetten', fr: 'Touchez le pion à déplacer', de: 'Tippe auf den Stein, den du ziehen willst' },
  tapTarget: { en: 'Tap where it should go', nl: 'Tik op de plaats waar hij heen moet', fr: 'Touchez sa destination', de: 'Tippe darauf, wohin er soll' },
  noMove: { en: 'You cannot move any further', nl: 'Je kunt niet verder zetten', fr: 'Vous ne pouvez plus bouger', de: 'Du kannst nicht weiterziehen' },
  tapThrow: { en: 'Throw the dice', nl: 'Gooi de dobbelstenen', fr: 'Lancez les dés', de: 'Wirf die Würfel' },
  throwOrDouble: { en: 'Throw, or double what this round is worth', nl: 'Gooi, of verdubbel de waarde van deze ronde', fr: 'Lancez, ou doublez la valeur de la manche', de: 'Wirf, oder verdopple den Wert dieser Runde' },
  answerDouble: { en: '{name} doubles. Play on for {n}, or give up {now}?', nl: '{name} verdubbelt. Verder om {n}, of {now} weggeven?', fr: '{name} : double ! Continuer pour {n}, ou céder {now} ?', de: '{name} verdoppelt. Weiter um {n}, oder {now} abgeben?' },
  throwDice: { en: 'Throw', nl: 'Gooien', fr: 'Lancer', de: 'Werfen' },
  doubleIt: { en: 'Double', nl: 'Verdubbelen', fr: 'Doubler', de: 'Verdoppeln' },
  takeIt: { en: 'Play on', nl: 'Verder spelen', fr: 'Continuer', de: 'Weiterspielen' },
  dropIt: { en: 'Give up', nl: 'Opgeven', fr: 'Abandonner', de: 'Aufgeben' },

  tryStep: { en: 'Try the marked step', nl: 'Probeer de gemarkeerde zet', fr: 'Essayez le coup marqué', de: 'Versuch den markierten Zug' },
  tryThrow: { en: 'Better throw, and do not double yet', nl: 'Beter gooien, en nog niet verdubbelen', fr: 'Mieux vaut lancer, sans doubler', de: 'Besser werfen und noch nicht verdoppeln' },
  tryDouble: { en: 'You are well ahead: double', nl: 'Je staat goed voor: verdubbel', fr: 'Vous êtes bien placé : doublez', de: 'Du liegst gut vorn: Verdopple' },
  tryTake: { en: 'You still have a fair chance: play on', nl: 'Je maakt nog kans: speel verder', fr: 'Vous avez encore vos chances : continuez', de: 'Du hast noch gute Chancen: Spiel weiter' },
  tryDrop: { en: 'This looks bad: giving up costs less', nl: 'Dit ziet er slecht uit: opgeven kost minder', fr: 'Ça se présente mal : abandonner coûte moins', de: 'Das sieht schlecht aus: Aufgeben kostet weniger' },

  // The board, for screen readers
  pointNumber: { en: 'Point {n}', nl: 'Punt {n}', fr: 'Flèche {n}', de: 'Punkt {n}' },
  theBar: { en: 'Bar', nl: 'Balk', fr: 'Barre', de: 'Bar' },
  theTray: { en: 'Borne off', nl: 'Uitgespeeld', fr: 'Sortis', de: 'Ausgewürfelt' },
  diceShow: { en: 'Dice: {a} and {b}', nl: 'Dobbelstenen: {a} en {b}', fr: 'Dés : {a} et {b}', de: 'Würfel: {a} und {b}' },
  cubeLabel: { en: 'Doubling cube, now {n}', nl: 'Verdubbelsteen, nu {n}', fr: 'Videau, maintenant {n}', de: 'Dopplerwürfel, jetzt {n}' },
  pipCount: { en: '{n} steps to go', nl: 'Nog {n} stappen', fr: 'Encore {n} pas', de: 'Noch {n} Schritte' },

  // The end
  endSingle: { en: 'All checkers are off the board.', nl: 'Alle stenen zijn van het bord.', fr: 'Tous les pions sont sortis.', de: 'Alle Steine sind vom Brett.' },
  endGammon: { en: 'A gammon: the other side had not taken off a single checker. That counts double.', nl: 'Een gammon: de andere kant had nog geen enkele steen van het bord. Dat telt dubbel.', fr: 'Un gammon : l’adversaire n’avait sorti aucun pion. Cela compte double.', de: 'Ein Gammon: Die andere Seite hatte noch keinen Stein vom Brett. Das zählt doppelt.' },
  endBackgammon: { en: 'A backgammon: there was still a checker far behind. That counts three times.', nl: 'Een backgammon: er stond zelfs nog een steen ver achteraan. Dat telt driedubbel.', fr: 'Un backgammon : un pion était encore loin derrière. Cela compte triple.', de: 'Ein Backgammon: Ein Stein stand sogar noch weit hinten. Das zählt dreifach.' },
  endDropped: { en: 'The double was not accepted.', nl: 'De verdubbeling werd niet aangenomen.', fr: 'Le double a été refusé.', de: 'Die Verdopplung wurde nicht angenommen.' },
  endStuck: { en: 'The checkers hold each other, and nobody can ever move again.', nl: 'De stenen houden elkaar vast en niemand kan ooit nog zetten.', fr: 'Les pions se bloquent, et plus personne ne pourra bouger.', de: 'Die Steine halten einander fest, und niemand kann je wieder ziehen.' },
  endPoints: { en: 'Good for {points}.', nl: 'Goed voor {points}.', fr: 'Cela vaut {points}.', de: 'Das bringt {points}.' },

  // Statistics
  statRounds: { en: 'Rounds won', nl: 'Rondes gewonnen', fr: 'Manches gagnées', de: 'Runden gewonnen' },
  statMost: { en: 'Most points in a round', nl: 'Meeste punten in één ronde', fr: 'Record de points par manche', de: 'Meiste Punkte pro Runde' },

  // Options
  autoMove: { en: 'Play by itself', nl: 'Vanzelf spelen', fr: 'Jouer tout seul', de: 'Von selbst spielen' },
  autoMoveInfo: { en: 'Throws, and does the only step there is', nl: 'Gooit, en doet de enige zet die er is', fr: 'Lance les dés et joue le seul coup possible', de: 'Wirft und macht den einzigen möglichen Zug' },

  // Rules
  ruleGoal: {
    en: 'Your {n} checkers are white. Bring them along the board to the last six points, at the bottom right, and then take them off. Whoever is rid of all checkers first, wins.',
    nl: 'Jouw {n} stenen zijn wit. Breng ze langs het bord naar de laatste zes punten, rechtsonder, en speel ze daarna uit. Wie als eerste alle stenen kwijt is, wint.',
    fr: 'Vos {n} pions sont blancs. Amenez-les jusqu’aux six dernières flèches, en bas à droite, puis sortez-les. Le premier qui n’a plus de pions gagne.',
    de: 'Deine {n} Steine sind weiß. Bring sie über das Brett zu den letzten sechs Punkten unten rechts, und nimm sie dann vom Brett. Wer zuerst alle Steine los ist, gewinnt.'
  },
  ruleEnter: {
    en: 'All checkers start outside the board. They come in at the top right: a 6 on the sixth point, a 1 on the first. You may also play on with checkers that are already in.',
    nl: 'Alle stenen beginnen buiten het bord. Ze komen rechtsboven binnen: een 6 op het zesde punt, een 1 op het eerste. Je mag ook verder spelen met stenen die al binnen zijn.',
    fr: 'Tous les pions partent hors du plateau. Ils entrent en haut à droite : un 6 sur la sixième flèche, un 1 sur la première. Vous pouvez aussi avancer ceux qui sont déjà entrés.',
    de: 'Alle Steine starten außerhalb. Sie kommen oben rechts herein: eine 6 auf den sechsten Punkt, eine 1 auf den ersten. Du darfst auch mit Steinen weiterziehen, die schon drin sind.'
  },
  ruleLong: {
    en: 'All your checkers start at the top right, on the point that is furthest away.',
    nl: 'Al je stenen beginnen rechtsboven, op het punt dat het verst weg ligt.',
    fr: 'Tous vos pions partent en haut à droite, de la flèche la plus éloignée.',
    de: 'Alle deine Steine starten oben rechts, auf dem Punkt, der am weitesten weg ist.'
  },
  ruleDice: {
    en: 'You move one checker for each die, or one checker for both. With two equal dice you play that number four times.',
    nl: 'Met elke dobbelsteen verzet je een steen, of één steen met allebei. Gooi je twee gelijke, dan speel je dat getal vier keer.',
    fr: 'Chaque dé fait avancer un pion, ou les deux dés le même pion. Un double se joue quatre fois.',
    de: 'Mit jedem Würfel ziehst du einen Stein, oder einen Stein mit beiden. Einen Pasch spielst du viermal.'
  },
  ruleHit: {
    en: 'You cannot land where two or more checkers of the other player stand. If there is only one, you hit it. It goes to the bar in the middle and must start all over, before its player may move anything else.',
    nl: 'Je kunt niet landen waar twee of meer stenen van de ander staan. Staat er maar één, dan sla je die. Hij gaat naar de balk in het midden en moet helemaal opnieuw beginnen, voor de ander iets anders mag zetten.',
    fr: 'On ne peut pas arriver là où l’adversaire a deux pions ou plus. S’il n’y en a qu’un, vous le frappez : il va sur la barre au milieu et doit tout recommencer avant que son joueur bouge autre chose.',
    de: 'Wo zwei oder mehr fremde Steine stehen, darfst du nicht landen. Steht dort nur einer, schlägst du ihn. Er kommt auf die Bar in der Mitte und muss ganz von vorn beginnen, bevor etwas anderes gezogen werden darf.'
  },
  ruleNoHit: {
    en: 'You may only hit once at least one of your own checkers has reached the last six points.',
    nl: 'Je mag pas slaan als minstens één steen van jou de laatste zes punten bereikt heeft.',
    fr: 'Vous ne pouvez frapper que lorsqu’un de vos pions a atteint les six dernières flèches.',
    de: 'Schlagen darfst du erst, wenn mindestens ein eigener Stein die letzten sechs Punkte erreicht hat.'
  },
  rulePin: {
    en: 'You cannot land where two or more checkers of the other player stand. If there is only one, you stand on top of it. It cannot move until you leave, and the other player cannot land there.',
    nl: 'Je kunt niet landen waar twee of meer stenen van de ander staan. Staat er maar één, dan ga je erbovenop staan. Die steen kan niet weg tot jij vertrekt, en de ander kan er niet landen.',
    fr: 'On ne peut pas arriver là où l’adversaire a deux pions ou plus. S’il n’y en a qu’un, vous vous posez dessus. Il est bloqué jusqu’à votre départ, et l’adversaire ne peut pas y arriver.',
    de: 'Wo zwei oder mehr fremde Steine stehen, darfst du nicht landen. Steht dort nur einer, stellst du dich darauf. Er kann erst weg, wenn du gehst, und der andere kann dort nicht landen.'
  },
  ruleMust: {
    en: 'You must play both dice if that is possible. If you can play only one of them, it must be the highest.',
    nl: 'Je moet beide dobbelstenen spelen als dat kan. Kan er maar één van de twee, dan moet het de hoogste zijn.',
    fr: 'Vous devez jouer les deux dés si c’est possible. Si un seul des deux peut être joué, ce doit être le plus élevé.',
    de: 'Du musst beide Würfel spielen, wenn das geht. Geht nur einer von beiden, muss es der höhere sein.'
  },
  ruleOff: {
    en: 'Are all your checkers in the last six points? Then you may take them off, each with its exact number. A number that is too high takes off the checker that is furthest back.',
    nl: 'Staan al je stenen op de laatste zes punten? Dan mag je ze uitspelen, elk met precies het juiste getal. Een te hoog getal speelt de achterste steen uit.',
    fr: 'Tous vos pions sont sur les six dernières flèches ? Vous pouvez les sortir, chacun avec son chiffre exact. Un chiffre trop élevé sort le pion le plus en arrière.',
    de: 'Stehen alle deine Steine auf den letzten sechs Punkten? Dann darfst du sie abtragen, jeden mit seiner genauen Zahl. Eine zu hohe Zahl nimmt den hintersten Stein.'
  },
  ruleScore: {
    en: 'In a longer game a win is worth 1 point. It is worth 2 if the other player has not taken off any checker, and 3 if one of those is still on the bar or in your last six points.',
    nl: 'In een langer spel is winst 1 punt waard. Het zijn er 2 als de ander nog geen steen heeft uitgespeeld, en 3 als er dan nog een op de balk of in jouw laatste zes punten staat.',
    fr: 'Dans une partie plus longue, une victoire vaut 1 point. Elle en vaut 2 si l’adversaire n’a sorti aucun pion, et 3 s’il en a encore un sur la barre ou dans vos six dernières flèches.',
    de: 'In einem längeren Spiel bringt ein Sieg 1 Punkt. Es sind 2, wenn der andere noch keinen Stein abgetragen hat, und 3, wenn dann noch einer auf der Bar oder auf deinen letzten sechs Punkten steht.'
  },
  ruleScoreTwo: {
    en: 'In a longer game a win is worth 1 point, or 2 if the other player has not taken off any checker.',
    nl: 'In een langer spel is winst 1 punt waard, of 2 als de ander nog geen steen heeft uitgespeeld.',
    fr: 'Dans une partie plus longue, une victoire vaut 1 point, ou 2 si l’adversaire n’a sorti aucun pion.',
    de: 'In einem längeren Spiel bringt ein Sieg 1 Punkt, oder 2, wenn der andere noch keinen Stein abgetragen hat.'
  },
  ruleCube: {
    en: 'In a longer game there is also a doubling cube. Do you expect to win? Then double before you throw. The other player gives up the points so far, or plays on for twice as much and is the only one who may double next.',
    nl: 'In een langer spel is er ook een verdubbelsteen. Denk je dat je wint? Verdubbel dan voor je gooit. De ander geeft de punten tot nu toe weg, of speelt verder om het dubbele en mag als enige de volgende keer verdubbelen.',
    fr: 'Dans une partie plus longue, il y a aussi un videau. Vous pensez gagner ? Doublez avant de lancer. L’adversaire cède les points en jeu, ou continue pour le double et sera le seul à pouvoir redoubler.',
    de: 'In einem längeren Spiel gibt es auch einen Dopplerwürfel. Glaubst du, dass du gewinnst? Dann verdopple vor dem Wurf. Der andere gibt die Punkte ab, oder spielt um das Doppelte weiter und darf als Einziger das nächste Mal verdoppeln.'
  },
  ruleCrawford: {
    en: 'Nobody may double in the first round in which someone needs only one more point.',
    nl: 'In de eerste ronde waarin iemand nog maar één punt nodig heeft, mag niemand verdubbelen.',
    fr: 'Personne ne peut doubler dans la première manche où il ne manque qu’un point à un joueur.',
    de: 'In der ersten Runde, in der jemandem nur noch ein Punkt fehlt, darf niemand verdoppeln.'
  }
};
