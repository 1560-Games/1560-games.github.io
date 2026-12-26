/*
  Ludo, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.

  Never use the names under which toy makers sell this game, such as the Dutch and German names that
  say you should not get angry. Those are trademarks. Ludo is free to use.
*/

const TEXTS = {
  gameName: { en: 'Ludo', nl: 'Ludo', fr: 'Ludo', de: 'Ludo' },

  // Ways to play
  classicAbout: { en: 'Bring your four pieces home first', nl: 'Breng als eerste je vier pionnen thuis', fr: 'Ramenez vos quatre pions en premier', de: 'Bring deine vier Figuren als Erster ins Ziel' },
  european: { en: 'Forty squares', nl: 'Veertig vakjes', fr: 'Quarante cases', de: 'Vierzig Felder' },
  europeanAbout: { en: 'The board most Europeans know, no safe squares', nl: 'Het bord dat wij het best kennen, zonder veilige vakjes', fr: 'Le plateau d’Europe du Nord, sans cases sûres', de: 'Das Brett, das hier alle kennen, ohne sichere Felder' },
  quick: { en: 'Quick', nl: 'Snel', fr: 'Rapide', de: 'Schnell' },
  quickAbout: { en: 'Two pieces each, and one is already out', nl: 'Twee pionnen elk, en een staat al buiten', fr: 'Deux pions chacun, dont un déjà sorti', de: 'Je zwei Figuren, eine steht schon draußen' },
  hunt: { en: 'Hunt', nl: 'Jacht', fr: 'Chasse', de: 'Jagd' },
  huntAbout: { en: 'Nowhere is safe, and a hit throws again', nl: 'Nergens veilig, en wie slaat gooit nog eens', fr: 'Aucun abri, et qui prend relance', de: 'Nirgends sicher, und wer schlägt, würfelt noch einmal' },
  peaceful: { en: 'Friendly', nl: 'Vriendelijk', fr: 'Amical', de: 'Friedlich' },
  peacefulAbout: { en: 'Nobody is sent home, nice with small children', nl: 'Niemand moet terug, leuk met kleine kinderen', fr: 'Personne ne recule, idéal avec les petits', de: 'Niemand muss zurück, schön mit kleinen Kindern' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two, home together', nl: 'Twee tegen twee, samen naar huis', fr: 'Deux contre deux, on rentre ensemble', de: 'Zwei gegen zwei, gemeinsam ins Ziel' },

  // Levels
  easyInfo: { en: 'Just picks a piece and rarely hits', nl: 'Kiest zomaar een pion en slaat zelden', fr: 'Choisit un pion au hasard et prend rarement', de: 'Nimmt irgendeine Figur und schlägt selten' },
  mediumInfo: { en: 'Hits when it can and hurries home', nl: 'Slaat als het kan en haast zich naar huis', fr: 'Prend dès qu’il peut et se dépêche', de: 'Schlägt, wenn es geht, und beeilt sich' },
  hardInfo: { en: 'Also watches out for your pieces', nl: 'Let ook op voor jouw pionnen', fr: 'Se méfie aussi de vos pions', de: 'Nimmt sich auch vor deinen Figuren in Acht' },
  fairPlay: { en: 'The die is equally fair for everyone. The computer cannot see the next throw.', nl: 'De dobbelsteen is voor iedereen even eerlijk. De computer kent de volgende worp niet.', fr: 'Le dé est équitable pour tous. L’ordinateur ne connaît pas le prochain lancer.', de: 'Der Würfel ist für alle gleich fair. Der Computer kennt den nächsten Wurf nicht.' },

  // Players
  red: { en: 'Red', nl: 'Rood', fr: 'Rouge', de: 'Rot' },
  green: { en: 'Green', nl: 'Groen', fr: 'Vert', de: 'Grün' },
  yellow: { en: 'Yellow', nl: 'Geel', fr: 'Jaune', de: 'Gelb' },
  blue: { en: 'Blue', nl: 'Blauw', fr: 'Bleu', de: 'Blau' },

  // During the game
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  throwDie: { en: 'Tap the die to throw', nl: 'Tik op de dobbelsteen om te gooien', fr: 'Touchez le dé pour le lancer', de: 'Tippe auf den Würfel, um zu würfeln' },
  throwAgain: { en: 'Throw again!', nl: 'Gooi nog eens!', fr: 'Relancez le dé !', de: 'Noch einmal würfeln!' },
  tryAgain: { en: 'Nobody out yet: you may try again', nl: 'Nog niemand buiten: je mag nog eens proberen', fr: 'Aucun pion sorti : encore un essai', de: 'Noch niemand draußen: Versuch es noch einmal' },
  cannotMove: { en: 'Nothing can move with a {n}', nl: 'Met een {n} kan er niets bewegen', fr: 'Aucun coup possible avec un {n}', de: 'Mit einer {n} kann nichts ziehen' },
  threeSixes: { en: 'Three sixes in a row: your turn is over', nl: 'Drie zessen na elkaar: je beurt is voorbij', fr: 'Trois six de suite : votre tour est fini', de: 'Drei Sechsen hintereinander: Dein Zug ist vorbei' },
  tapPiece: { en: 'Tap the piece you want to move', nl: 'Tik op de pion die je wilt verzetten', fr: 'Touchez le pion à avancer', de: 'Tippe auf die Figur, die ziehen soll' },
  tapPartner: { en: 'All home! Now move a piece of your partner', nl: 'Alles thuis! Verzet nu een pion van je partner', fr: 'Tous rentrés ! Avancez un pion de votre partenaire', de: 'Alle im Ziel! Zieh jetzt eine Figur deines Partners' },
  tryPiece: { en: 'Try the marked piece', nl: 'Probeer de gemarkeerde pion', fr: 'Essayez le pion marqué', de: 'Versuch die markierte Figur' },

  // For screen readers
  dieShows: { en: 'Die: {n}', nl: 'Dobbelsteen: {n}', fr: 'Dé : {n}', de: 'Würfel: {n}' },
  pieceLabel: { en: '{name}, piece {n}, {where}', nl: '{name}, pion {n}, {where}', fr: '{name}, pion {n}, {where}', de: '{name}, Figur {n}, {where}' },
  atHome: { en: 'waiting to start', nl: 'wacht om te beginnen', fr: 'attend de sortir', de: 'wartet auf den Start' },
  finished: { en: 'finished', nl: 'thuis', fr: 'arrivé', de: 'im Ziel' },
  steps: { en: ['{n} step from the start', '{n} steps from the start'], nl: ['{n} stap van de start', '{n} stappen van de start'], fr: ['{n} pas du départ', '{n} pas du départ'], de: ['{n} Schritt vom Start', '{n} Schritte vom Start'] },
  homeCount: { en: '{n} of {all} home', nl: '{n} van {all} thuis', fr: '{n} sur {all} arrivés', de: '{n} von {all} im Ziel' },

  // The end
  endHome: { en: 'All {n} pieces are home.', nl: 'Alle {n} pionnen zijn thuis.', fr: 'Les {n} pions sont rentrés.', de: 'Alle {n} Figuren sind im Ziel.' },
  endPartners: { en: 'All pieces of both partners are home.', nl: 'Alle pionnen van beide partners zijn thuis.', fr: 'Tous les pions des deux partenaires sont rentrés.', de: 'Alle Figuren beider Partner sind im Ziel.' },

  place1: { en: '1st', nl: '1e', fr: '1er', de: '1.' },
  place2: { en: '2nd', nl: '2e', fr: '2e', de: '2.' },
  place3: { en: '3rd', nl: '3e', fr: '3e', de: '3.' },
  place4: { en: '4th', nl: '4e', fr: '4e', de: '4.' },

  // Statistics
  statHits: { en: 'Pieces sent back', nl: 'Pionnen geslagen', fr: 'Pions renvoyés', de: 'Figuren geschlagen' },
  statSixes: { en: 'Your sixes (17% is average)', nl: 'Jouw zessen (17% is gemiddeld)', fr: 'Vos six (moyenne : 17 %)', de: 'Deine Sechsen (17 % ist normal)' },

  // Options
  autoMove: { en: 'Move by itself', nl: 'Vanzelf verzetten', fr: 'Avancer tout seul', de: 'Von selbst ziehen' },
  autoMoveInfo: { en: 'When only one piece can move', nl: 'Als er maar één pion kan bewegen', fr: 'Quand un seul pion peut avancer', de: 'Wenn nur eine Figur ziehen kann' },

  // The extra rule in the pop-up for a new game
  playOn: { en: 'Play on for the places', nl: 'Doorspelen voor de plaatsen', fr: 'Jouer pour les places', de: 'Um die Plätze weiterspielen' },
  playOnInfo: { en: 'After the winner, the others go on', nl: 'Na de winnaar spelen de anderen verder', fr: 'Après le gagnant, les autres continuent', de: 'Nach dem Sieger spielen die anderen weiter' },

  // Rules
  ruleStart: {
    en: 'Throw a six to bring a piece out. Your pieces go round the board clockwise, and then up the lane of your own colour.',
    nl: 'Gooi een zes om een pion buiten te zetten. Je pionnen gaan met de klok mee rond het bord, en dan de baan van je eigen kleur in.',
    fr: 'Faites un six pour sortir un pion. Vos pions font le tour du plateau dans le sens des aiguilles d’une montre, puis montent l’allée de votre couleur.',
    de: 'Würfle eine Sechs, um eine Figur herauszubringen. Deine Figuren laufen im Uhrzeigersinn um das Brett und dann in die Bahn deiner Farbe.'
  },
  ruleQuick: {
    en: 'You have two pieces and one is already out. The other one comes out with a one or a six. Your pieces go round the board clockwise, and then up the lane of your own colour.',
    nl: 'Je hebt twee pionnen en een staat al buiten. De andere komt buiten met een een of een zes. Je pionnen gaan met de klok mee rond het bord, en dan de baan van je eigen kleur in.',
    fr: 'Vous avez deux pions, dont un déjà sorti. L’autre sort avec un un ou un six. Vos pions font le tour du plateau dans le sens des aiguilles d’une montre, puis montent l’allée de votre couleur.',
    de: 'Du hast zwei Figuren, eine steht schon draußen. Die andere kommt mit einer Eins oder Sechs heraus. Deine Figuren laufen im Uhrzeigersinn um das Brett und dann in die Bahn deiner Farbe.'
  },
  ruleSix: {
    en: 'After a six you throw again. Three sixes in a row end your turn, and the third one does not count.',
    nl: 'Na een zes gooi je nog eens. Drie zessen na elkaar beëindigen je beurt, en de derde telt niet.',
    fr: 'Après un six, vous relancez. Trois six de suite terminent votre tour, et le troisième ne compte pas.',
    de: 'Nach einer Sechs würfelst du noch einmal. Drei Sechsen hintereinander beenden deinen Zug, und die dritte zählt nicht.'
  },
  ruleSixHunt: {
    en: 'After a six, or after sending a piece back, you throw again. Three sixes in a row end your turn, and the third one does not count.',
    nl: 'Na een zes, of als je een pion terugstuurt, gooi je nog eens. Drie zessen na elkaar beëindigen je beurt, en de derde telt niet.',
    fr: 'Après un six, ou après avoir renvoyé un pion, vous relancez. Trois six de suite terminent votre tour, et le troisième ne compte pas.',
    de: 'Nach einer Sechs oder wenn du eine Figur schlägst, würfelst du noch einmal. Drei Sechsen hintereinander beenden deinen Zug, und die dritte zählt nicht.'
  },
  ruleHit: {
    en: 'If you land on a piece of another colour, it goes back to its start and has to begin again.',
    nl: 'Kom je op een pion van een andere kleur, dan gaat die terug naar zijn begin en moet hij opnieuw starten.',
    fr: 'Si vous tombez sur un pion d’une autre couleur, il retourne à son départ et doit recommencer.',
    de: 'Triffst du auf eine Figur einer anderen Farbe, muss sie zurück und von vorn beginnen.'
  },
  ruleSafe: {
    en: 'Pieces are safe on a star and on the coloured first squares. Two pieces of one colour on the same square are safe too: nobody else can land there.',
    nl: 'Op een ster en op de gekleurde eerste vakjes zijn pionnen veilig. Twee pionnen van één kleur op hetzelfde vakje zijn ook veilig: niemand anders kan daar komen.',
    fr: 'Les pions sont à l’abri sur une étoile et sur les premières cases colorées. Deux pions d’une même couleur sur une case sont aussi à l’abri : personne d’autre ne peut s’y poser.',
    de: 'Auf einem Stern und auf den farbigen ersten Feldern sind Figuren sicher. Zwei Figuren einer Farbe auf demselben Feld sind auch sicher: Dort kann niemand sonst landen.'
  },
  ruleHunt: {
    en: 'There are no safe squares, and two pieces together can be hit as well.',
    nl: 'Er zijn geen veilige vakjes, en ook twee pionnen samen kun je slaan.',
    fr: 'Il n’y a pas de cases sûres, et deux pions ensemble peuvent aussi être renvoyés.',
    de: 'Es gibt keine sicheren Felder, und auch zwei Figuren zusammen können geschlagen werden.'
  },
  rulePeaceful: {
    en: 'Nobody is sent back. Any number of pieces can share a square.',
    nl: 'Niemand wordt teruggestuurd. Op een vakje mogen zoveel pionnen staan als je wilt.',
    fr: 'Personne n’est renvoyé. Autant de pions que l’on veut peuvent partager une case.',
    de: 'Niemand wird zurückgeschickt. Auf einem Feld dürfen beliebig viele Figuren stehen.'
  },
  ruleFinish: {
    en: 'You reach the middle only with the exact number. Whoever has all pieces there first, wins.',
    nl: 'In het midden kom je alleen met het juiste aantal. Wie daar als eerste al zijn pionnen heeft, wint.',
    fr: 'On n’atteint le centre qu’avec le nombre exact. Le premier qui y a tous ses pions gagne.',
    de: 'Die Mitte erreichst du nur mit der genauen Zahl. Wer zuerst alle Figuren dort hat, gewinnt.'
  },
  rulePartners: {
    en: 'The players opposite each other are partners. You do not send each other back. When your own pieces are home, you move those of your partner. You win together, when all eight are home.',
    nl: 'Wie tegenover elkaar zit, speelt samen. Je stuurt elkaar niet terug. Zijn je eigen pionnen thuis, dan verzet je die van je partner. Jullie winnen samen, als alle acht thuis zijn.',
    fr: 'Les joueurs face à face sont partenaires. Vous ne vous renvoyez pas. Quand vos pions sont rentrés, vous avancez ceux de votre partenaire. Vous gagnez ensemble, quand les huit sont rentrés.',
    de: 'Wer sich gegenübersitzt, spielt zusammen. Ihr schlagt euch nicht. Sind deine Figuren im Ziel, ziehst du die deines Partners. Ihr gewinnt zusammen, wenn alle acht im Ziel sind.'
  },
  ruleEuropeanStart: {
    en: 'Throw a six to bring a piece out. As long as none of your pieces is on its way, you may try three times. Your pieces go round the board clockwise.',
    nl: 'Gooi een zes om een pion buiten te zetten. Zolang er geen pion van jou onderweg is, mag je drie keer proberen. Je pionnen gaan met de klok mee rond het bord.',
    fr: 'Faites un six pour sortir un pion. Tant qu’aucun de vos pions n’est en route, vous avez trois essais. Vos pions font le tour du plateau dans le sens des aiguilles d’une montre.',
    de: 'Würfle eine Sechs, um eine Figur herauszubringen. Solange keine deiner Figuren unterwegs ist, darfst du dreimal würfeln. Deine Figuren laufen im Uhrzeigersinn um das Brett.'
  },
  ruleEuropeanLeave: {
    en: 'With a six you must bring a piece out if you can, and then you throw again. After that you first have to leave your first square, as long as others are waiting. Two of your own pieces never share a square.',
    nl: 'Met een zes moet je een pion buiten zetten als dat kan, en daarna gooi je nog eens. Je moet dan eerst je beginvakje vrijmaken, zolang er nog pionnen wachten. Twee eigen pionnen staan nooit op hetzelfde vakje.',
    fr: 'Avec un six, vous devez sortir un pion si c’est possible, puis vous relancez. Vous devez ensuite libérer votre première case, tant que d’autres pions attendent. Deux de vos pions ne partagent jamais une case.',
    de: 'Mit einer Sechs musst du eine Figur herausbringen, wenn es geht, und würfelst dann noch einmal. Danach musst du zuerst dein Startfeld frei machen, solange noch Figuren warten. Zwei eigene Figuren stehen nie auf demselben Feld.'
  },
  ruleEuropeanFinish: {
    en: 'At the end there is a place for each of your four pieces. You need the exact number for it, and you may jump over your own pieces. Whoever fills all four places first, wins.',
    nl: 'Op het einde is er een plaats voor elk van je vier pionnen. Je hebt daarvoor het juiste aantal nodig, en je mag over je eigen pionnen springen. Wie als eerste alle vier de plaatsen vult, wint.',
    fr: 'À la fin, il y a une place pour chacun de vos quatre pions. Il faut le nombre exact, et vous pouvez sauter par-dessus vos propres pions. Le premier qui remplit les quatre places gagne.',
    de: 'Am Ende gibt es für jede deiner vier Figuren einen Platz. Dafür brauchst du die genaue Zahl, und du darfst über eigene Figuren springen. Wer zuerst alle vier Plätze füllt, gewinnt.'
  },
  rulePlayOn: {
    en: 'Extra rule: the others play on for second place and further, until only one player is left.',
    nl: 'Extra regel: de anderen spelen verder voor de tweede plaats en de volgende, tot er één speler overblijft.',
    fr: 'Règle en plus : les autres continuent pour la deuxième place et les suivantes, jusqu’à ce qu’il reste un seul joueur.',
    de: 'Zusatzregel: Die anderen spielen um den zweiten Platz und die folgenden weiter, bis nur noch einer übrig ist.'
  },
  ruleDie: {
    en: 'The die is fair: every number comes up equally often, for you and for the computer. Undo does not change what you throw next.',
    nl: 'De dobbelsteen is eerlijk: elk getal komt even vaak voor, bij jou en bij de computer. Een zet ongedaan maken verandert je volgende worp niet.',
    fr: 'Le dé est équitable : chaque nombre sort aussi souvent, pour vous comme pour l’ordinateur. Annuler un coup ne change pas le lancer suivant.',
    de: 'Der Würfel ist fair: Jede Zahl kommt gleich oft, bei dir und beim Computer. Ein zurückgenommener Zug ändert den nächsten Wurf nicht.'
  }
};
