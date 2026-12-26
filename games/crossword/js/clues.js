/*
  Crossword, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  clues.js: the words of the crosswords with their clues. A line is one thing in four languages:
    level | English word | clue | Dutch word | clue | French word | clue | German word | clue
  level: 1 is a word for every puzzle, 2 only for the harder ones. A word is written with its accents, has 3 to 11
  letters, and no spaces or hyphens. Write - for the word and the clue if a language has no good word.
  All words and clues were written for this game. Changing the list changes the puzzles of the day; that is fine.

  Dutch and English: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const CLUES = `
1|dog|Pet that barks|hond|Huisdier dat blaft|chien|Il aboie|Hund|Haustier, das bellt
1|cat|Pet that purrs|kat|Huisdier dat spint|chat|Il ronronne|Katze|Haustier, das schnurrt
1|cow|It gives milk and says moo|koe|Ze geeft melk en loeit|vache|Elle donne du lait et meugle|Kuh|Sie gibt Milch und muht
1|horse|You can ride it|paard|Je kunt erop rijden|cheval|On le monte avec une selle|Pferd|Man reitet darauf
1|sheep|It gives wool|schaap|Het geeft wol|mouton|Il donne de la laine|Schaf|Es liefert Wolle
1|pig|Pink farm animal|varken|Roze boerderijdier|cochon|Animal rose de la ferme|Schwein|Rosa Tier auf dem Bauernhof
1|duck|It says quack|eend|Ze kwaakt en zwemt|canard|Il fait coin-coin|Ente|Sie schnattert und schwimmt
1|bear|It sleeps through the winter|beer|Hij houdt een winterslaap|ours|Il dort tout l’hiver|Bär|Er hält Winterruhe
1|wolf|Wild relative of the dog|wolf|Wilde verwant van de hond|loup|Cousin sauvage du chien|Wolf|Wilder Verwandter des Hundes
1|fox|Sly animal with a red coat|vos|Sluw dier met een rode vacht|renard|Animal rusé au pelage roux|Fuchs|Schlaues Tier mit rotem Fell
1|mouse|Small animal that likes cheese|muis|Klein dier dat van kaas houdt|souris|Petit animal qui aime le fromage|Maus|Kleines Tier, das Käse mag
1|lion|King of the animals|leeuw|Koning van de dieren|lion|Roi des animaux|Löwe|König der Tiere
1|tiger|Big cat with stripes|tijger|Grote kat met strepen|tigre|Grand félin rayé|Tiger|Große Katze mit Streifen
1|monkey|It climbs and eats bananas|aap|Hij klimt en eet bananen|singe|Il grimpe et mange des bananes|Affe|Er klettert und frisst Bananen
1|elephant|Animal with a trunk|olifant|Dier met een slurf|éléphant|Animal avec une trompe|Elefant|Tier mit Rüssel
1|giraffe|Animal with a very long neck|giraf|Dier met een heel lange nek|girafe|Animal au très long cou|Giraffe|Tier mit sehr langem Hals
1|rabbit|Pet with long ears|konijn|Huisdier met lange oren|lapin|Il a de longues oreilles|Kaninchen|Haustier mit langen Ohren
1|bee|It makes honey|bij|Ze maakt honing|abeille|Elle fait du miel|Biene|Sie macht Honig
1|ant|Tiny insect that lives in a hill|mier|Piepklein insect in een hoop|fourmi|Petit insecte très travailleur|Ameise|Winziges Insekt mit eigenem Hügel
1|spider|It spins a web|spin|Ze maakt een web|araignée|Elle tisse une toile|Spinne|Sie baut ein Netz
1|snake|Animal without legs|slang|Dier zonder poten|serpent|Animal sans pattes|Schlange|Tier ohne Beine
1|frog|Green jumper near a pond|kikker|Groene springer bij de vijver|grenouille|Sauteuse verte de l’étang|Frosch|Grüner Springer am Teich
1|fish|It swims and has fins|vis|Zwemt en heeft vinnen|poisson|Il nage et a des nageoires|Fisch|Er schwimmt und hat Flossen
1|bird|Animal with feathers|vogel|Dier met veren|oiseau|Animal à plumes|Vogel|Tier mit Federn
1|chicken|It lays eggs|kip|Ze legt eieren|poule|Elle pond des œufs|Huhn|Es legt Eier
1|donkey|Grey animal with long ears|ezel|Grijs dier dat balkt|âne|Animal gris qui brait|Esel|Graues Tier, das i-a ruft
1|goat|Farm animal with horns and a beard|geit|Boerderijdier met horens en een sik|chèvre|Animal à cornes et à barbichette|Ziege|Tier mit Hörnern und Bart
1|owl|Bird of the night|uil|Vogel van de nacht|hibou|Oiseau de la nuit|Eule|Vogel der Nacht
1|snail|Slow animal with a house|slak|Traag dier met een huisje|escargot|Animal lent avec sa maison|Schnecke|Langsames Tier mit Haus
1|butterfly|It was once a caterpillar|vlinder|Was eerst een rups|papillon|C’était une chenille|-|-
1|house|You live in it|huis|Je woont erin|maison|On y habite|Haus|Man wohnt darin
1|door|You go in through it|deur|Daardoor ga je naar binnen|porte|On l’ouvre pour entrer|Tür|Man öffnet sie, um einzutreten
1|window|You look outside through it|raam|Je kijkt erdoor naar buiten|fenêtre|On regarde dehors par elle|Fenster|Man schaut hindurch nach draußen
1|roof|On top of a house|dak|Boven op een huis|toit|Tout en haut de la maison|Dach|Ganz oben auf dem Haus
1|wall|Side of a room|muur|Zijkant van een kamer|mur|Côté d’une pièce|Wand|Seite eines Zimmers
1|kitchen|You cook there|keuken|Daar kook je|cuisine|On y prépare les repas|Küche|Dort wird gekocht
1|bed|You sleep in it|bed|Je slaapt erin|lit|On y dort|Bett|Man schläft darin
1|table|You eat at it|tafel|Je eet eraan|table|On mange autour d’elle|Tisch|Man isst daran
1|chair|Seat for one|stoel|Zitplaats voor één|chaise|Siège pour une personne|Stuhl|Sitzplatz für eine Person
1|lamp|It gives light|lamp|Geeft licht|lampe|Elle éclaire|Lampe|Sie gibt Licht
1|clock|It tells the time|klok|Zegt hoe laat het is|horloge|Elle donne l’heure|Uhr|Sie zeigt die Zeit
1|mirror|You see yourself in it|spiegel|Daarin zie je jezelf|miroir|On s’y voit|Spiegel|Darin siehst du dich selbst
1|key|It opens a lock|sleutel|Opent een slot|clé|Elle ouvre une serrure|Schlüssel|Er öffnet ein Schloss
1|stairs|You climb them to go up|trap|Langs hier ga je naar boven|escalier|On y monte marche par marche|Treppe|Über sie kommst du nach oben
1|garden|Flowers grow there, behind the house|tuin|Groen stuk grond bij je huis|jardin|On y plante des fleurs|Garten|Grünes Stück Land am Haus
1|bath|You wash in it|bad|Je wast je erin|bain|On le prend pour se laver|Bad|Man nimmt es in der Wanne
1|soap|It foams when you wash|zeep|Schuimt als je je wast|savon|Il mousse quand on se lave|Seife|Sie schäumt beim Waschen
1|towel|You dry yourself with it|handdoek|Je droogt je ermee af|serviette|On se sèche avec|Handtuch|Damit trocknest du dich ab
1|spoon|You eat soup with it|lepel|Je eet er soep mee|cuillère|On mange la soupe avec|Löffel|Damit isst man Suppe
1|fork|It has prongs and lies beside your plate|vork|Heeft tanden en ligt naast je bord|fourchette|Elle a des dents et sert à manger|Gabel|Sie hat Zinken und liegt am Teller
1|knife|You cut with it|mes|Je snijdt ermee|couteau|On coupe avec|Messer|Damit schneidet man
1|plate|Your food lies on it|bord|Je eten ligt erop|assiette|On y met son repas|Teller|Darauf liegt dein Essen
1|cup|You drink coffee from it|kop|Je drinkt er koffie uit|tasse|On y boit le café|Tasse|Daraus trinkt man Kaffee
1|glass|You drink water from it|glas|Je drinkt er water uit|verre|On y boit de l’eau|Glas|Daraus trinkt man Wasser
1|bottle|Wine is sold in it|fles|Er zit wijn of water in|bouteille|On y garde le vin|Flasche|Darin kauft man Wein
1|bread|The baker makes it|brood|De bakker maakt het|pain|Le boulanger le fait|Brot|Der Bäcker macht es
1|cheese|Made from milk, sometimes with holes|kaas|Van melk gemaakt, soms met gaten|fromage|Fait avec du lait|Käse|Aus Milch, manchmal mit Löchern
1|butter|You spread it on bread|boter|Je smeert het op brood|beurre|On le tartine|Butter|Man streicht sie aufs Brot
1|egg|A hen lays it|-|-|œuf|La poule le pond|-|-
1|milk|White drink from a cow|melk|Witte drank van de koe|lait|Boisson blanche de la vache|Milch|Weißes Getränk von der Kuh
1|water|It comes out of the tap|water|Het komt uit de kraan|eau|Elle coule du robinet|Wasser|Es kommt aus dem Hahn
1|apple|Fruit that Snow White ate|appel|Vrucht die Sneeuwwitje at|pomme|Blanche-Neige en a croqué une|Apfel|Frucht, in die Schneewittchen biss
1|pear|Fruit with a wide bottom|peer|Vrucht met een brede onderkant|poire|Fruit plus large en bas|Birne|Frucht, die unten breiter ist
1|banana|Yellow and curved|banaan|Geel en krom|banane|Jaune et courbée|Banane|Gelb und krumm
1|cherry|Small red fruit with a stone|kers|Rode vrucht met een pit|cerise|Petit fruit rouge à noyau|Kirsche|Rote Frucht mit Kern
1|lemon|Yellow and sour|citroen|Geel en zuur|citron|Jaune et acide|Zitrone|Gelb und sauer
1|orange|Fruit for breakfast juice|sinaasappel|Vrucht voor sap bij het ontbijt|orange|Son jus se boit au petit déjeuner|Orange|Frucht für den Saft am Morgen
1|grape|Wine is made from it|druif|Er wordt wijn van gemaakt|raisin|On en fait du vin|Traube|Daraus wird Wein gemacht
1|carrot|Orange food for a rabbit|wortel|Oranje, en konijnen lusten het|carotte|Légume orange du lapin|Karotte|Orange, und Kaninchen mögen sie
1|onion|It makes you cry|-|-|oignon|Il fait pleurer|Zwiebel|Beim Schneiden muss man weinen
1|potato|Chips are made from it|aardappel|Er worden frieten van gemaakt|patate|On en fait des frites|Kartoffel|Daraus macht man Pommes
1|tomato|Red, and in ketchup|tomaat|Rood, en zit in ketchup|tomate|Rouge, dans le ketchup|Tomate|Rot, und im Ketchup
1|soup|You eat it with a spoon|soep|Vaak het eerste gerecht|soupe|Elle se mange à la cuillère|Suppe|Oft die Vorspeise
1|salt|White, on your chips|zout|Wit, en het zit in de zee|sel|Blanc, dans l’eau de mer|Salz|Weiß, und es ist im Meer
1|sugar|It is sweet|suiker|Het is zoet|sucre|Il est doux au goût|Zucker|Er ist süß
1|honey|Sweet stuff from the hive|honing|Zoet spul uit de korf|miel|Douceur de la ruche|Honig|Süßes aus dem Bienenstock
1|cake|For a birthday, with candles|taart|Voor een verjaardag, met kaarsjes|gâteau|Il porte les bougies|Torte|Zum Geburtstag, mit Kerzen
1|rice|Small white grains from Asia|rijst|Witte korrels uit Azië|riz|Petits grains blancs d’Asie|Reis|Weiße Körner aus Asien
1|coffee|Black drink in the morning|koffie|Zwarte drank in de ochtend|café|Boisson noire du matin|Kaffee|Schwarzes Getränk am Morgen
1|tea|Hot drink from leaves|thee|Warme drank van blaadjes|thé|Boisson chaude faite de feuilles|Tee|Heißes Getränk aus Blättern
1|chocolate|Sweet, brown and made from cocoa|chocolade|Zoet, bruin en van cacao|chocolat|Il est fait avec du cacao|Schokolade|Süß, braun und aus Kakao
1|head|Your hat goes on it|hoofd|Je hoed staat erop|tête|Le chapeau se met dessus|Kopf|Darauf sitzt der Hut
1|eye|You see with it|oog|Je ziet ermee|œil|On voit avec|Auge|Damit sieht man
1|ear|You listen with it|oor|Je luistert ermee|oreille|On entend avec|Ohr|Damit hört man
1|nose|You smell with it|neus|Je ruikt ermee|nez|On sent avec|Nase|Damit riecht man
1|mouth|You eat and talk with it|mond|Je eet en praat ermee|bouche|On mange et on parle avec|Mund|Damit isst und spricht man
1|tooth|You brush it every day|tand|Je poetst hem elke dag|dent|On la brosse chaque jour|Zahn|Man putzt ihn jeden Tag
1|hand|It has five fingers|hand|Heeft vijf vingers|main|Elle a cinq doigts|Hand|Sie hat fünf Finger
1|foot|It goes into a shoe|voet|Zit in een schoen|pied|Il entre dans la chaussure|Fuß|Er steckt im Schuh
1|arm|Between shoulder and hand|arm|Tussen schouder en hand|bras|Entre l’épaule et la main|Arm|Zwischen Schulter und Hand
1|leg|You stand on it|been|Je staat erop|jambe|On marche avec|Bein|Man steht darauf
1|knee|Halfway down your leg|knie|Halverwege je been|genou|Au milieu de la jambe|Knie|In der Mitte des Beins
1|heart|It beats in your chest|hart|Klopt in je borst|cœur|Il bat dans la poitrine|Herz|Es schlägt in der Brust
1|hair|A comb goes through it|haar|Daar gaat de kam door|cheveu|Il pousse sur la tête|Haar|Da geht der Kamm durch
1|finger|A ring goes round it|vinger|Daar past een ring om|doigt|On y met une bague|Finger|Daran steckt der Ring
1|sun|It shines during the day|zon|Schijnt overdag|soleil|Il brille le jour|Sonne|Sie scheint am Tag
1|moon|You see it at night|maan|Je ziet hem ’s nachts|lune|On la voit la nuit|Mond|Man sieht ihn in der Nacht
1|star|Bright dot in the night sky|ster|Lichtpuntje aan de hemel|étoile|Point brillant dans la nuit|Stern|Heller Punkt am Nachthimmel
1|rain|You need an umbrella for it|regen|Daarvoor heb je een paraplu nodig|pluie|Elle tombe des nuages|Regen|Dafür brauchst du einen Schirm
1|snow|White, and you ski on it|sneeuw|Wit, en je skiet erop|neige|On y fait du ski|Schnee|Weiß, und man fährt Ski darauf
1|wind|It makes a kite fly|wind|Doet een vlieger vliegen|vent|Il fait voler le cerf-volant|Wind|Er lässt den Drachen steigen
1|cloud|Rain falls out of it|wolk|Daar valt regen uit|nuage|La pluie en tombe|Wolke|Daraus fällt Regen
1|sea|Big salt water|zee|Groot zout water|mer|Grande étendue d’eau salée|Meer|Großes salziges Wasser
1|river|It flows to the sea|rivier|Stroomt naar zee|fleuve|Il coule vers la mer|Fluss|Er fließt ins Meer
1|mountain|Climbers go to its top|berg|Klimmers gaan naar de top|montagne|On grimpe à son sommet|Berg|Kletterer wollen auf seinen Gipfel
1|forest|Many trees together|bos|Veel bomen samen|forêt|Beaucoup d’arbres ensemble|Wald|Viele Bäume zusammen
1|tree|It has a trunk and branches|boom|Heeft een stam en takken|arbre|Il a un tronc et des branches|Baum|Er hat Stamm und Äste
1|flower|You give it in a vase or a bunch|bloem|Je geeft ze in een boeket|fleur|On l’offre en bouquet|Blume|Man schenkt sie im Strauß
1|rose|Flower with thorns|roos|Bloem met doornen|rose|Fleur à épines|Rose|Blume mit Dornen
1|leaf|It falls from a tree in autumn|blad|Valt in de herfst van een boom|feuille|Elle tombe en automne|Blatt|Es fällt im Herbst vom Baum
1|grass|Green, and a cow eats it|gras|Groen, en de koe eet het|herbe|Verte, la vache en mange|Gras|Grün, und die Kuh frisst es
1|beach|Sandy place by the sea|strand|Zand aan zee|plage|Du sable au bord de la mer|Strand|Sand am Meer
1|island|Land with water all around|eiland|Land met water eromheen|île|Terre entourée d’eau|Insel|Land mit Wasser ringsum
1|fire|It is hot and gives flames|vuur|Heet, met vlammen|feu|Il brûle et fait des flammes|Feuer|Heiß, mit Flammen
1|ice|Frozen water|ijs|Bevroren water|glace|Eau gelée|Eis|Gefrorenes Wasser
1|car|It has four wheels and an engine|auto|Heeft vier wielen en een motor|voiture|Elle a quatre roues et un moteur|Auto|Es hat vier Räder und einen Motor
1|bicycle|It has two wheels and pedals|fiets|Heeft twee wielen en trappers|vélo|Il a deux roues et des pédales|Fahrrad|Es hat zwei Räder und Pedale
1|train|It rides on rails|trein|Rijdt op sporen|train|Il roule sur des rails|Zug|Er fährt auf Schienen
1|bus|Many people ride in it through town|bus|Rijdt met veel mensen door de stad|bus|Il transporte les gens en ville|Bus|Er fährt viele Leute durch die Stadt
1|boat|It floats on the water|boot|Drijft op het water|bateau|Il flotte sur l’eau|Boot|Es schwimmt auf dem Wasser
1|plane|It lands at an airport|vliegtuig|Landt op een luchthaven|avion|Il atterrit à l’aéroport|Flugzeug|Es landet am Flughafen
1|bridge|You cross a river on it|brug|Daarmee steek je de rivier over|pont|On traverse la rivière dessus|Brücke|Darauf überquerst du den Fluss
1|street|Houses stand along it|straat|Er staan huizen langs|rue|Des maisons la bordent|Straße|An ihr stehen Häuser
1|school|Children learn there|school|Daar leren kinderen|école|Les enfants y apprennent|Schule|Dort lernen Kinder
1|book|You read it|boek|Je leest het|livre|On le lit|Buch|Man liest es
1|pencil|You draw with it|potlood|Je tekent ermee|crayon|On dessine avec|Bleistift|Damit zeichnet man
1|paper|You write on it|papier|Je schrijft erop|papier|On écrit dessus|Papier|Man schreibt darauf
1|letter|The postman brings it|brief|De postbode brengt hem|lettre|Le facteur l’apporte|Brief|Der Postbote bringt ihn
1|teacher|Works in front of the class|leraar|Staat voor de klas|professeur|Il fait la classe|Lehrer|Er steht vor der Klasse
1|doctor|You go there when you are ill|dokter|Daar ga je heen als je ziek bent|médecin|On va chez lui quand on est malade|Arzt|Zu ihm gehst du, wenn du krank bist
1|baker|Bakes bread|bakker|Bakt brood|boulanger|Il fait le pain|Bäcker|Er macht Brot
1|farmer|Drives a tractor|boer|Rijdt met een tractor|fermier|Il conduit un tracteur|Bauer|Er fährt Traktor
1|king|He wears a crown|koning|Hij draagt een kroon|roi|Il porte une couronne|König|Er trägt eine Krone
1|queen|She wears a crown|koningin|Zij draagt een kroon|reine|Elle porte une couronne|Königin|Sie trägt eine Krone
1|knight|He wore armour|ridder|Hij droeg een harnas|chevalier|Il portait une armure|Ritter|Er trug eine Rüstung
1|castle|Home of a knight|kasteel|Woning van een ridder|château|Demeure d’un seigneur|Burg|Wohnsitz eines Ritters
1|pirate|He looks for treasure at sea|piraat|Zoekt schatten op zee|pirate|Il cherche un trésor en mer|Pirat|Er sucht Schätze auf dem Meer
1|witch|She flies on a broom|heks|Vliegt op een bezem|sorcière|Elle vole sur un balai|Hexe|Sie fliegt auf einem Besen
1|dragon|It breathes fire|draak|Spuwt vuur|dragon|Il crache du feu|Drache|Er speit Feuer
1|ghost|It says boo|spook|Zegt boe|fantôme|Il hante la maison|Geist|Er spukt im Schloss
1|shoe|You tie its laces|schoen|Daar horen veters bij|chaussure|Elle a des lacets|Schuh|Er hat Schnürsenkel
1|sock|You wear it inside a shoe|sok|Zit in je schoen|chaussette|On la met au pied, avant la botte|Socke|Sie steckt im Schuh
1|shirt|It has a collar and buttons|hemd|Heeft een kraag en knopen|chemise|Elle a un col et des boutons|Hemd|Es hat Kragen und Knöpfe
1|trousers|They have two legs|broek|Heeft twee pijpen|pantalon|Il a deux jambes|Hose|Sie hat zwei Beine
1|dress|A bride wears a white one|jurk|De bruid draagt een witte|robe|La mariée en porte une blanche|Kleid|Die Braut trägt ein weißes
1|coat|You wear it outside when it is cold|jas|Draag je buiten als het koud is|manteau|On le met dehors en hiver|Mantel|Man trägt ihn draußen im Winter
1|hat|You wear it on your head|hoed|Je zet hem op je hoofd|chapeau|Il se porte sur la tête|Hut|Man trägt ihn auf dem Kopf
1|glove|It keeps your hand warm|-|-|gant|Il garde la main au chaud|Handschuh|Er hält die Finger warm
1|bag|You carry things in it|tas|Je draagt er spullen in|sac|On y met ses affaires|Tasche|Darin trägt man Sachen
1|money|You pay with it|geld|Je betaalt ermee|argent|On paie avec|Geld|Damit bezahlt man
1|ball|You kick it or throw it|bal|Je trapt of gooit ermee|ballon|On tape dedans au foot|Ball|Man tritt oder wirft ihn
1|doll|Toy that looks like a baby|pop|Speelgoed dat op een kind lijkt|poupée|Jouet qui ressemble à un bébé|Puppe|Spielzeug, das wie ein Kind aussieht
1|game|You win or lose it|spel|Je wint of verliest het|jeu|On le gagne ou on le perd|Spiel|Man gewinnt oder verliert es
1|music|You listen and dance to it|muziek|Je luistert en danst erop|musique|On l’écoute et on danse|Musik|Man hört sie und tanzt dazu
1|guitar|Instrument with six strings|gitaar|Instrument met zes snaren|guitare|Instrument à six cordes|Gitarre|Instrument mit sechs Saiten
1|piano|It has black and white keys|piano|Heeft zwarte en witte toetsen|piano|Il a des touches noires et blanches|Klavier|Es hat schwarze und weiße Tasten
1|drum|You hit it with sticks|trommel|Je slaat erop met stokjes|tambour|On tape dessus avec des baguettes|Trommel|Man schlägt sie mit Stöcken
1|red|Colour of a fire engine|rood|Kleur van een brandweerwagen|rouge|Couleur du camion de pompiers|rot|Farbe der Feuerwehr
1|blue|Colour of a clear sky|blauw|Kleur van een heldere hemel|bleu|Couleur du ciel d’été|blau|Farbe des klaren Himmels
1|green|Colour of grass|groen|Kleur van gras|vert|Couleur de l’herbe|grün|Farbe von Gras
1|yellow|Colour of a canary|geel|Kleur van een kanarie|jaune|Couleur du canari|gelb|Farbe des Kanarienvogels
1|white|Colour of snow|wit|Kleur van sneeuw|blanc|Couleur de la neige|weiß|Farbe von Schnee
1|black|Colour of coal|zwart|Kleur van kolen|noir|Couleur du charbon|schwarz|Farbe von Kohle
1|brown|Colour of chocolate|bruin|Kleur van chocolade|brun|Couleur du chocolat|braun|Farbe von Schokolade
1|one|First number when you count|een|Eerste getal als je telt|-|-|eins|Erste Zahl beim Zählen
1|two|Number of eyes you have|twee|Zoveel ogen heb je|deux|Nombre de nos yeux|zwei|So viele Augen hat man
1|three|Sides of a triangle|drie|Goud, zilver en brons samen|trois|Côtés d’un triangle|drei|Gold, Silber und Bronze zusammen
1|four|Legs of a table|vier|Zoveel poten heeft een tafel|quatre|Pieds d’une table|vier|Beine eines Tisches
1|seven|Days in a week|zeven|Dagen in een week|sept|Jours de la semaine|sieben|Tage einer Woche
1|eight|Legs of a spider|acht|Poten van een spin|huit|Pattes de l’araignée|acht|Beine einer Spinne
1|ten|All your fingers|tien|Al je vingers samen|dix|Tous nos doigts|zehn|Alle Finger zusammen
1|day|It follows the night|dag|Komt na de nacht|jour|Il suit la nuit|Tag|Er folgt auf die Nacht
1|night|It is dark then|nacht|Dan is het donker|nuit|Il fait noir alors|Nacht|Dann ist es dunkel
1|week|It has seven days|week|Duurt zeven dagen|semaine|Elle a sept jours|Woche|Sie hat sieben Tage
1|month|One of the twelve in a calendar|maand|Er zitten er twaalf in een kalender|mois|Il y en a douze au calendrier|Monat|Zwölf davon hat der Kalender
1|year|It has twelve months|jaar|Telt twaalf maanden|année|Elle a douze mois|Jahr|Es hat zwölf Monate
1|summer|Warm season|zomer|Warm seizoen|été|Saison chaude|Sommer|Warme Jahreszeit
1|winter|Cold season|winter|Koud seizoen|hiver|Saison froide|Winter|Kalte Jahreszeit
1|spring|Season after winter|lente|Seizoen na de winter|printemps|Saison après l’hiver|Frühling|Jahreszeit nach dem Winter
1|autumn|Season of falling leaves|herfst|Seizoen van vallende bladeren|automne|Saison des feuilles mortes|Herbst|Jahreszeit der bunten Blätter
1|monday|First day of the working week|maandag|Eerste dag van de werkweek|lundi|Premier jour de la semaine|Montag|Erster Tag der Arbeitswoche
1|friday|Last day before the weekend|vrijdag|Laatste dag voor het weekend|vendredi|Jour avant le week-end|Freitag|Letzter Tag vor dem Wochenende
1|mother|She has children|moeder|Zij heeft kinderen|mère|Elle a des enfants|Mutter|Sie hat Kinder
1|father|Man with children|vader|Man met kinderen|père|Homme qui a des enfants|Vater|Mann mit Kindern
1|brother|Boy with the same parents|broer|Jongen met dezelfde ouders|frère|Garçon de la même famille|Bruder|Junge mit denselben Eltern
1|sister|Girl with the same parents|zus|Meisje met dezelfde ouders|sœur|Fille de la même famille|Schwester|Mädchen mit denselben Eltern
1|uncle|Brother of your father|oom|Broer van je vader|oncle|Frère du père|Onkel|Bruder des Vaters
1|aunt|Sister of your mother|tante|Zus van je moeder|tante|Sœur de la mère|Tante|Schwester der Mutter
1|baby|It cries and drinks milk|baby|Huilt en drinkt melk|bébé|Il pleure et boit du lait|Baby|Es weint und trinkt Milch
1|friend|You like to play with him or her|vriend|Daar speel je graag mee|ami|On aime jouer avec lui|Freund|Mit ihm spielt man gern
1|happy|Not sad|blij|Niet verdrietig|content|Pas triste|froh|Nicht traurig
1|big|Not small|groot|Niet klein|grand|Pas petit|groß|Nicht klein
1|small|Not big|klein|Niet groot|petit|Pas grand|klein|Nicht groß
1|old|Not young|oud|Niet jong|vieux|Pas jeune|alt|Nicht jung
1|new|Not used yet|nieuw|Nog niet gebruikt|neuf|Pas encore utilisé|neu|Noch nicht benutzt
1|hot|Not cold|heet|Heel erg warm|chaud|Pas froid|heiß|Sehr, sehr warm
1|cold|Like ice|koud|Zoals ijs|froid|Comme la glace|kalt|Wie Eis
1|long|Not short|lang|Niet kort|long|Pas court|lang|Nicht kurz
1|fast|Not slow|snel|Niet traag|rapide|Pas lent|schnell|Nicht langsam
1|sleep|What you do at night|slapen|Doe je ’s nachts|dormir|Ce qu’on fait la nuit|schlafen|Das macht man nachts
1|eat|What you do with food|eten|Doe je aan tafel|manger|Ce qu’on fait à table|essen|Das macht man am Tisch
1|drink|What you do when you are thirsty|drinken|Doe je als je dorst hebt|boire|On le fait quand on a soif|trinken|Das macht man bei Durst
1|swim|What a fish does|zwemmen|Doet een vis|nager|Ce que fait un poisson|schwimmen|Das macht ein Fisch
1|sing|What a choir does|zingen|Doet een koor|chanter|Ce que fait une chorale|singen|Das macht ein Chor
1|laugh|What you do after a joke|lachen|Doe je na een mop|rire|On le fait après une blague|lachen|Das macht man nach einem Witz
1|read|What you do with a book|lezen|Doe je met een boek|lire|Ce qu’on fait avec un livre|lesen|Das macht man mit einem Buch
1|dance|Move to music|dansen|Bewegen op muziek|danser|Bouger en musique|tanzen|Sich zur Musik bewegen
2|squirrel|It hides nuts for the winter|eekhoorn|Verstopt noten voor de winter|écureuil|Il cache des noisettes|-|-
2|hedgehog|It rolls up in its spines|egel|Rolt zich op in zijn stekels|hérisson|Il se met en boule|Igel|Er rollt sich zur Stachelkugel ein
2|eagle|Large bird of prey|arend|Grote roofvogel|aigle|Grand oiseau de proie|Adler|Großer Greifvogel
2|swan|White bird with a long neck|zwaan|Witte vogel met een lange hals|cygne|Oiseau blanc au long cou|Schwan|Weißer Vogel mit langem Hals
2|stork|In stories it brings babies|ooievaar|Brengt in verhalen de baby’s|cigogne|Dans les contes, elle apporte les bébés|Storch|Bringt im Märchen die Babys
2|whale|Largest animal in the sea|walvis|Grootste dier in de zee|baleine|Le plus grand animal des mers|Wal|Größtes Tier im Meer
2|shark|Fish with many sharp teeth|haai|Vis met veel scherpe tanden|requin|Poisson aux dents pointues|Hai|Fisch mit vielen scharfen Zähnen
2|dolphin|Clever swimmer that jumps out of the water|dolfijn|Slimme zwemmer die uit het water springt|dauphin|Mammifère marin très joueur|Delfin|Kluger Schwimmer, der gern springt
2|crab|It walks sideways|krab|Loopt zijwaarts|crabe|Il marche de côté|Krabbe|Sie läuft seitwärts
2|camel|It has humps and lives in the desert|kameel|Heeft bulten en leeft in de woestijn|chameau|Il a deux bosses|Kamel|Es hat Höcker und lebt in der Wüste
2|otter|It swims in rivers and eats fish|otter|Zwemt in rivieren en eet vis|loutre|Elle nage et mange du poisson|Otter|Er schwimmt im Fluss und frisst Fisch
2|mole|It digs tunnels under the lawn|mol|Graaft gangen onder het gazon|taupe|Elle creuse sous la pelouse|Maulwurf|Er gräbt Gänge unter der Wiese
2|bat|It hangs upside down to sleep|vleermuis|Slaapt ondersteboven|-|-|Fledermaus|Sie schläft kopfüber
2|goose|Bird that flies in a V|gans|Vogel die in een V vliegt|oie|Oiseau qui vole en V|Gans|Vogel, der in V-Form fliegt
2|calf|Young of a cow|kalf|Jong van een koe|veau|Petit de la vache|Kalb|Junges der Kuh
2|lamb|Young of a sheep|lam|Jong van een schaap|agneau|Petit de la brebis|Lamm|Junges vom Schaf
2|nest|Bird’s home|nest|Woning van een vogel|nid|Maison d’oiseau|Nest|Wohnung eines Vogels
2|feather|Light as a...|veer|Zo licht als een...|plume|Léger comme une...|Feder|Leicht wie eine...
2|desert|Very dry place with sand|woestijn|Heel droge plek met zand|désert|Lieu très sec et sablonneux|Wüste|Sehr trockener Ort mit Sand
2|volcano|Mountain that spits lava|vulkaan|Berg die lava spuwt|volcan|Montagne qui crache de la lave|Vulkan|Berg, der Lava spuckt
2|earthquake|The ground shakes|aardbeving|De grond trilt|séisme|La terre tremble|Erdbeben|Der Boden wackelt
2|storm|Very strong wind|storm|Heel harde wind|tempête|Vent très violent|Sturm|Sehr starker Wind
2|thunder|You hear it after lightning|donder|Hoor je na de bliksem|tonnerre|On l’entend après l’éclair|Donner|Man hört ihn nach dem Blitz
2|fog|You cannot see far through it|mist|Daardoor zie je niet ver|brume|On n’y voit pas loin|Nebel|Darin sieht man nicht weit
2|rainbow|It has seven colours|regenboog|Heeft zeven kleuren|-|-|Regenbogen|Er hat sieben Farben
2|lake|Water with land all around|meer|Water met land eromheen|lac|Eau entourée de terre|See|Wasser mit Land ringsum
2|coast|Where land meets sea|kust|Waar het land de zee raakt|côte|Là où la terre touche la mer|Küste|Wo das Land ans Meer grenzt
2|dune|Hill of sand|duin|Heuvel van zand|dune|Colline de sable|Düne|Hügel aus Sand
2|valley|Low land between mountains|vallei|Laag land tussen bergen|vallée|Terre basse entre les montagnes|Tal|Tiefes Land zwischen Bergen
2|cave|Hole in a rock where bears sleep|grot|Holte in een rots|grotte|Cavité dans la roche|Höhle|Hohlraum im Fels
2|planet|Mars is one|planeet|Mars is er een|planète|Mars en est une|Planet|Mars ist einer
2|comet|It travels through space with a tail|komeet|Reist met een staart door de ruimte|comète|Elle a une queue dans l’espace|Komet|Er fliegt mit Schweif durchs All
2|oak|Tree with acorns|eik|Boom waar eekhoorns van houden|chêne|Arbre à glands|Eiche|Baum mit hartem Holz und runden Blattlappen
2|root|Underground part of a plant|-|-|racine|Partie de la plante sous terre|Wurzel|Teil der Pflanze unter der Erde
2|branch|Birds sit on it|tak|Vogels zitten erop|branche|L’oiseau s’y pose|Ast|Vögel sitzen darauf
2|seed|A plant grows out of it|zaad|Daaruit groeit een plant|graine|Une plante en sort|Samen|Daraus wächst eine Pflanze
2|tulip|Flower from Dutch fields|tulp|Bloem van Hollandse velden|tulipe|Fleur des champs hollandais|Tulpe|Blume von Hollands Feldern
2|mushroom|It has a cap but no head|paddenstoel|Heeft een hoed maar geen hoofd|champignon|Il a un chapeau mais pas de tête|Pilz|Er hat einen Hut, aber keinen Kopf
2|moss|Soft and green on stones|mos|Zacht en groen op stenen|mousse|Douce et verte sur les pierres|Moos|Weich und grün auf Steinen
2|gold|Metal for the winner|goud|Metaal voor de winnaar|-|-|Gold|Metall für den Sieger
2|silver|Metal for second place|zilver|Metaal voor de tweede plaats|-|-|Silber|Metall für den zweiten Platz
2|iron|Metal that rusts|ijzer|Metaal dat roest|fer|Métal qui rouille|Eisen|Metall, das rostet
2|stone|Hard thing on the path|steen|Hard ding op het pad|pierre|Dure, sur le chemin|Stein|Hart und auf dem Weg
2|wood|Material from trees|hout|Materiaal van bomen|bois|Matière des arbres|Holz|Material vom Baum
2|glue|It sticks things together|lijm|Plakt dingen aan elkaar|colle|Elle fait tenir deux choses ensemble|-|-
2|nail|You hit it with a hammer|spijker|Daar sla je op met een hamer|clou|On tape dessus avec un marteau|Nagel|Man schlägt ihn mit dem Hammer
2|hammer|Tool for nails|hamer|Gereedschap voor spijkers|marteau|Outil pour les clous|Hammer|Werkzeug für Nägel
2|saw|Tool with teeth|zaag|Gereedschap met tanden|scie|Outil à dents|Säge|Werkzeug mit Zähnen
2|ladder|You climb it to reach the roof|ladder|Daarmee klim je op het dak|échelle|On y grimpe jusqu’au toit|Leiter|Damit steigt man aufs Dach
2|needle|Sewing tool with an eye|naald|Heeft een oog en dient om te naaien|aiguille|Elle a un chas et sert à coudre|Nadel|Sie hat ein Öhr und näht
2|thread|It goes through the eye of a needle|draad|Gaat door het oog van een naald|fil|Il passe dans l’aiguille|Faden|Er geht durchs Nadelöhr
2|button|It closes your shirt|knoop|Sluit je hemd|bouton|Il ferme la chemise|Knopf|Er schließt das Hemd
2|scarf|Warm thing around your neck|sjaal|Warm ding om je hals|écharpe|Elle tient chaud au cou|Schal|Er wärmt den Hals
2|belt|It holds up your trousers|riem|Houdt je broek op|ceinture|Elle retient le pantalon|Gürtel|Er hält die Hose
2|boots|Shoes for the mud|laarzen|Schoenen voor in de modder|bottes|On les met dans la boue|Stiefel|Schuhe für den Matsch
2|ring|Jewel for a wedding|ring|Sieraad voor een huwelijk|bague|Bijou pour le doigt|Ring|Schmuck für die Hochzeit
2|crown|Jewel for a king|kroon|Sieraad voor een koning|couronne|Bijou de roi|Krone|Schmuck für einen König
2|sword|Weapon of a knight|zwaard|Wapen van een ridder|épée|Arme de chevalier|Schwert|Waffe eines Ritters
2|shield|It protects a knight|schild|Beschermt een ridder|bouclier|Il protège le chevalier|Schild|Er schützt den Ritter
2|arrow|You shoot it with a bow|pijl|Je schiet hem met een boog|flèche|On la tire avec un arc|Pfeil|Man schießt ihn mit dem Bogen
2|tower|Tall building in Pisa that leans|toren|Hoog gebouw dat in Pisa scheef staat|tour|À Pise, elle penche|Turm|In Pisa steht er schief
2|church|Building with a bell|kerk|Gebouw met een klok|église|Elle a un clocher|Kirche|Gebäude mit Glocken
2|museum|You look at paintings there|museum|Daar bekijk je schilderijen|musée|On y admire des tableaux|Museum|Dort sieht man Gemälde
2|market|Stalls on the square|markt|Kraampjes op het plein|marché|Des étals sur la place|Markt|Stände auf dem Platz
2|hospital|Nurses work there|ziekenhuis|Daar werken verplegers|hôpital|Les infirmiers y travaillent|-|-
2|hotel|You sleep there on holiday|hotel|Daar slaap je op reis|hôtel|On y dort en voyage|Hotel|Dort schläft man auf Reisen
2|library|You borrow books there|bibliotheek|Daar leen je boeken|-|-|Bücherei|Dort leiht man Romane aus
2|theatre|You see plays there|theater|Daar zie je toneel|théâtre|On y voit des pièces|Theater|Dort sieht man Schauspieler
2|circus|Clowns work there|circus|Daar werken clowns|cirque|Les clowns y travaillent|Zirkus|Dort arbeiten Clowns
2|airport|Planes land there|luchthaven|Daar landen vliegtuigen|aéroport|Les avions s’y posent|Flughafen|Dort landen Flugzeuge
2|harbour|Safe place for ships|haven|Veilige plek voor schepen|port|Abri pour les bateaux|Hafen|Sicherer Ort für Schiffe
2|tunnel|Road through a mountain|tunnel|Weg door een berg|tunnel|Route sous la montagne|Tunnel|Weg durch einen Berg
2|ship|A captain is in charge of it|schip|De kapitein is er de baas|navire|Un capitaine le commande|Schiff|Der Kapitän steuert es
2|sail|The wind pushes it|zeil|De wind blaast erin|voile|Le vent la gonfle|Segel|Der Wind bläst hinein
2|anchor|It keeps a ship in place|anker|Houdt een schip op zijn plaats|ancre|Elle retient le navire|Anker|Er hält das Schiff fest
2|wheel|Round thing under a car|wiel|Rond ding onder een auto|roue|Ronde, sous la voiture|Rad|Rundes Ding am Auto
2|engine|It makes a car go|motor|Doet een auto rijden|moteur|Il fait avancer la voiture|Motor|Er treibt das Auto an
2|tractor|Farmer’s vehicle|tractor|Voertuig van de boer|tracteur|Véhicule du fermier|Traktor|Fahrzeug des Bauern
2|rocket|It flies to space|raket|Vliegt naar de ruimte|fusée|Elle part dans l’espace|Rakete|Sie fliegt ins Weltall
2|suitcase|You pack it for a trip|koffer|Je pakt hem voor een reis|valise|On la fait avant de partir|Koffer|Man packt ihn vor der Reise
2|map|It shows where the roads are|kaart|Toont waar de wegen zijn|carte|Elle montre les routes|Karte|Sie zeigt, wo die Wege sind
2|compass|It points north|kompas|Wijst naar het noorden|boussole|Elle indique le nord|Kompass|Er zeigt nach Norden
2|tent|You sleep in it at a campsite|tent|Daar slaap je in op de camping|tente|On y dort au camping|Zelt|Darin schläft man beim Camping
2|judge|Works in a court|rechter|Geeft een dief zijn straf|juge|Il travaille au tribunal|Richter|Er verurteilt den Dieb
2|sailor|Works on a ship|matroos|Werkt op een schip|marin|Il travaille sur un bateau|Matrose|Er arbeitet auf dem Schiff
2|soldier|Works in the army|soldaat|Werkt in het leger|soldat|Il est dans l’armée|Soldat|Er ist bei der Armee
2|painter|Rembrandt was one|schilder|Rembrandt was er een|peintre|Rembrandt en était un|Maler|Rembrandt war einer
2|cook|Works in a restaurant kitchen|kok|Staat achter het fornuis|chef|Il dirige le restaurant ou l’équipe|Koch|Er steht am Herd
2|dentist|Looks after your teeth|tandarts|Zorgt voor je gebit|dentiste|Il soigne vos molaires|Zahnarzt|Er kümmert sich ums Gebiss
2|clown|He has a red nose|clown|Heeft een rode neus|clown|Il a un nez rouge|Clown|Er hat eine rote Nase
2|thief|He steals|dief|Steelt|voleur|Il prend ce qui n’est pas à lui|Dieb|Er stiehlt
2|giant|Very tall person in a fairy tale|reus|Heel groot persoon in een sprookje|géant|Très grand, dans les contes|Riese|Sehr großer Mann im Märchen
2|dwarf|Snow White had seven of them|dwerg|Sneeuwwitje had er zeven|nain|Blanche-Neige en avait sept|Zwerg|Schneewittchen hatte sieben davon
2|prince|Son of a king|prins|Zoon van een koning|prince|Fils du roi|Prinz|Sohn eines Königs
2|angel|It has wings and a halo|engel|Heeft vleugels en een aureool|ange|Il a des ailes et une auréole|Engel|Er hat Flügel und Heiligenschein
2|treasure|Pirates bury it|schat|Piraten begraven hem|trésor|Les pirates l’enterrent|Schatz|Piraten vergraben ihn
2|dream|You have it while you sleep|droom|Heb je als je slaapt|rêve|On le fait en dormant|Traum|Man hat ihn im Schlaf
2|secret|You must not tell it|geheim|Je mag het niet vertellen|secret|Il ne faut pas le dire|Geheimnis|Man darf es nicht verraten
2|joke|It makes you laugh|mop|Doet je lachen|blague|Elle fait rire|Witz|Er bringt dich zum Lachen
2|party|You celebrate there|feest|Daar vier je iets|fête|On y danse et on s’amuse|Fest|Dort wird gefeiert
2|gift|You unwrap it|cadeau|Je pakt het uit|cadeau|On le déballe|Geschenk|Man packt es aus
2|candle|It has a wick|kaars|Heeft een lont|bougie|Elle a une mèche|Kerze|Sie hat einen Docht
2|wedding|Day of the bride and groom|bruiloft|Dag van bruid en bruidegom|mariage|Le jour des époux|Hochzeit|Tag von Braut und Bräutigam
2|song|You sing it|lied|Je zingt het|chanson|On la chante|Lied|Man singt es
2|violin|You play it with a bow|viool|Je speelt erop met een strijkstok|violon|On en joue avec un archet|Geige|Man spielt sie mit dem Bogen
2|flute|You blow into it|fluit|Je blaast erin|flûte|On souffle dedans|Flöte|Man bläst hinein
2|trumpet|Brass instrument with three valves|trompet|Koperen instrument met drie ventielen|trompette|Instrument de cuivre à trois pistons|Trompete|Blechinstrument mit drei Ventilen
2|poem|It often rhymes|gedicht|Rijmt vaak|poème|Il rime souvent|Gedicht|Es reimt sich oft
2|newspaper|News printed on paper|krant|Nieuws op papier|journal|Des nouvelles sur papier|Zeitung|Nachrichten auf Papier
2|word|You make it with letters|woord|Je maakt het met letters|mot|Il est fait de lettres|Wort|Es besteht aus Buchstaben
2|answer|It follows a question|antwoord|Volgt op een vraag|réponse|Elle suit la question|Antwort|Sie folgt auf eine Frage
2|question|It ends with a curly mark|vraag|Daarop wil je antwoord|question|On attend une réponse|Frage|Darauf will man eine Antwort
2|number|Twelve is one|getal|Twaalf is er een|nombre|Douze en est un|Zahl|Zwölf ist eine
2|circle|Round shape|cirkel|Ronde vorm|cercle|Forme ronde|Kreis|Runde Form
2|square|It has four equal sides|vierkant|Heeft vier gelijke zijden|carré|Il a quatre côtés égaux|Quadrat|Es hat vier gleiche Seiten
2|triangle|Shape with three corners|driehoek|Vorm met drie hoeken|triangle|Il a trois côtés|Dreieck|Form mit drei Seiten
2|half|One of two equal parts|helft|Eén van twee gelijke delen|moitié|Une part sur deux égales|Hälfte|Einer von zwei gleichen Teilen
2|hour|Sixty minutes|uur|Zestig minuten|heure|Soixante minutes|Stunde|Sechzig Minuten
2|minute|Sixty seconds|minuut|Zestig seconden|minute|Soixante secondes|Minute|Sechzig Sekunden
2|century|A hundred years|eeuw|Honderd jaar|siècle|Cent ans|-|-
2|january|First month|januari|Eerste maand|janvier|Premier mois|Januar|Erster Monat
2|april|Month that begins with a joke|april|Maand die met een grap begint|avril|Mois qui commence par un poisson|April|Monat, der mit einem Scherz beginnt
2|may|Fifth month|mei|Vijfde maand|mai|Cinquième mois|Mai|Fünfter Monat
2|sunday|Day of rest|zondag|Rustdag|dimanche|Jour de repos|Sonntag|Ruhetag
2|morning|The day starts with it|ochtend|Begin van de dag|matin|Début de la journée|Morgen|Anfang des Tages
2|evening|After the afternoon|avond|Na de middag|soir|Après la journée|Abend|Nach dem Nachmittag
2|north|A compass points to it|noorden|Daar wijst een kompas heen|nord|La boussole l’indique|Norden|Dorthin zeigt der Kompass
2|east|The sun comes up there|oosten|Daar komt de zon op|est|Le soleil s’y lève|Osten|Dort geht die Sonne auf
2|west|The sun goes down there|westen|Daar gaat de zon onder|ouest|Le soleil s’y couche|Westen|Dort geht die Sonne unter
2|bone|A dog likes to chew it|bot|Een hond kauwt er graag op|-|-|Knochen|Ein Hund kaut gern darauf
2|blood|It runs through your veins|bloed|Stroomt door je aderen|sang|Il coule dans les veines|Blut|Es fließt durch die Adern
2|skin|It covers your whole body|huid|Bedekt je hele lichaam|peau|Elle couvre tout le corps|Haut|Sie bedeckt den ganzen Körper
2|brain|You think with it|hersenen|Je denkt ermee|cerveau|On pense avec|Gehirn|Damit denkt man
2|tongue|You taste with it|tong|Je proeft ermee|langue|On goûte avec|Zunge|Damit schmeckt man
2|beard|Hair on a chin|baard|Haar op een kin|barbe|Poils sur le menton|Bart|Haare am Kinn
2|shoulder|Your arm hangs on it|schouder|Daar hangt je arm aan|épaule|Le bras y est attaché|Schulter|Daran hängt der Arm
2|elbow|Your arm bends there|elleboog|Daar buigt je arm|coude|Le bras s’y plie|Ellbogen|Dort biegt sich der Arm
2|stomach|Your food goes there|maag|Daar gaat je eten naartoe|estomac|Les aliments y arrivent|Magen|Dort landet das Essen
2|tear|It rolls down your cheek|traan|Rolt over je wang|larme|Elle coule sur la joue|Träne|Sie rollt über die Wange
2|pumpkin|Orange, with a face at Halloween|pompoen|Oranje, met een gezicht op Halloween|citrouille|Le carrosse de Cendrillon|Kürbis|Orange, an Halloween mit Gesicht
2|strawberry|Red fruit with seeds on the outside|aardbei|Rode vrucht met pitjes aan de buitenkant|fraise|Fruit rouge, bon avec la crème|Erdbeere|Rote Frucht, gut mit Sahne
2|peach|Fruit with a soft fuzzy skin|perzik|Vrucht met een donzig velletje|pêche|Fruit à la peau de velours|Pfirsich|Frucht mit samtiger Haut
2|plum|Purple fruit with a stone|pruim|Paarse vrucht met een pit|prune|Fruit violet à noyau|Pflaume|Lila Frucht mit Kern
2|melon|Large juicy fruit for the summer|meloen|Grote sappige vrucht voor de zomer|melon|Gros fruit juteux de l’été|Melone|Große saftige Sommerfrucht
2|nut|A squirrel cracks it|noot|Een eekhoorn kraakt hem|noix|On la casse pour la manger|Nuss|Ein Eichhörnchen knackt sie
2|pea|Small green ball in a pod|erwt|Groen bolletje in een peul|pois|Petite boule verte|Erbse|Grüne Kugel in der Schote
2|bean|Jack climbed its stalk|boon|Groente in een lange peul|haricot|Légume vert, long et fin|Bohne|Gemüse in langer Schote
2|garlic|Vampires hate it|look|Vampieren haten het|ail|Les vampires le détestent|Knoblauch|Vampire hassen ihn
2|pepper|It makes you sneeze|peper|Doet je niezen|poivre|Il fait éternuer|Pfeffer|Er bringt dich zum Niesen
2|vinegar|Sour liquid on a salad|azijn|Zure vloeistof op sla|vinaigre|Liquide acide de la salade|Essig|Saure Flüssigkeit am Salat
2|flour|White powder for bread|-|-|farine|Poudre blanche pour le pain|Mehl|Weißes Pulver für Brot
2|jam|Fruit on your bread|confituur|Fruit op je boterham|confiture|Des fruits sur la tartine|Marmelade|Frucht auf dem Brot
2|waffle|Belgian treat with squares|wafel|Belgische lekkernij met ruitjes|gaufre|Régal belge à carreaux|Waffel|Belgische Leckerei mit Karos
2|pancake|You flip it in the air|pannenkoek|Je gooit hem in de lucht om|crêpe|On la fait sauter dans la poêle|-|-
2|breakfast|Meal in the morning|ontbijt|Maaltijd in de ochtend|-|-|Frühstück|Mahlzeit am Morgen
2|beer|It has a head of foam|pils|Heeft een schuimkraag|bière|Elle a un col de mousse|Bier|Es hat eine Schaumkrone
2|wine|Red or white, from grapes|wijn|Rood of wit, van druiven|vin|Rouge ou blanc, du raisin|Wein|Rot oder weiß, aus Trauben
2|juice|Drink from fruit|sap|Drank uit fruit|jus|Boisson de fruits|Saft|Getränk aus Obst
2|oven|You bake a cake in it|oven|Daar bak je een taart in|four|On y cuit le gâteau|Ofen|Darin backt man Kuchen
2|pan|You fry an egg in it|pan|Daar bak je een ei in|poêle|On y cuit un œuf|Pfanne|Darin brät man ein Ei
2|fridge|It keeps food cold|koelkast|Houdt eten koud|frigo|Il garde les aliments au froid|-|-
2|pillow|Your head lies on it in bed|kussen|Daar ligt je hoofd op|oreiller|On y pose la tête au lit|Kissen|Darauf liegt der Kopf
2|carpet|In stories it can fly|tapijt|Kan vliegen in sprookjes|tapis|Il vole dans les contes|Teppich|Im Märchen kann er fliegen
2|curtain|It hangs in front of a window|gordijn|Hangt voor het raam|rideau|Il pend devant la fenêtre|Vorhang|Er hängt vor dem Fenster
2|cupboard|You keep plates in it|kast|Daar staan de borden in|armoire|On y range ses habits|Schrank|Darin hängen die Kleider
2|broom|You sweep the floor with it|bezem|Daar veeg je de vloer mee|balai|On nettoie le sol avec|Besen|Damit kehrt man den Boden
2|umbrella|You open it when it rains|paraplu|Klap je open bij een bui|parapluie|On l’ouvre quand il pleut|-|-
2|camera|You take photos with it|camera|Je maakt er foto’s mee|caméra|On filme avec|Kamera|Damit macht man Fotos
2|telephone|You call somebody with it|telefoon|Je belt ermee|téléphone|Il sonne et on répond|Telefon|Es klingelt, und man geht ran
2|computer|It has a screen and a keyboard|computer|Heeft een scherm en een toetsenbord|ordinateur|Il a un écran et un clavier|Computer|Er hat Bildschirm und Tastatur
2|robot|Machine that looks like a person|robot|Machine die op een mens lijkt|robot|Machine qui imite l’homme|Roboter|Maschine, die einem Menschen gleicht
2|balloon|It pops when you prick it|ballon|Knalt als je erin prikt|-|-|Ballon|Er platzt, wenn man hineinsticht
2|kite|It flies on a string|vlieger|Danst aan een touw in de wind|-|-|Drachen|Er fliegt an einer Schnur
2|puzzle|You are solving one now|puzzel|Je lost er nu een op|puzzle|Il faut assembler ses pièces|Rätsel|Du löst gerade eins
2|chess|Game with a king and pawns|schaak|Spel met een koning en pionnen|échecs|Jeu avec un roi et des pions|Schach|Spiel mit König und Bauern
2|dice|You throw it and it has six sides|dobbelsteen|Heeft zes kanten en je gooit ermee|-|-|Würfel|Er hat sechs Seiten, und man wirft ihn
2|goal|A keeper stands in it|doel|Daar staat de keeper in|but|Le gardien le défend|Tor|Dort will der Stürmer den Ball haben
2|medal|A winner wears it|medaille|Hangt om de hals van een winnaar|médaille|Le gagnant la porte|Medaille|Der Sieger trägt sie
2|team|Eleven players in football|ploeg|Elf spelers bij voetbal|équipe|Onze joueurs au football|Team|Elf Spieler beim Fußball
2|war|Not peace|oorlog|Geen vrede|guerre|Pas la paix|Krieg|Kein Frieden
2|peace|A dove stands for it|vrede|De duif staat ervoor|paix|La colombe en est le symbole|Frieden|Die Taube steht dafür
2|flag|It flies on a pole|vlag|Hangt aan een mast|drapeau|Il flotte sur un mât|Flagge|Sie weht am Mast
2|law|Everybody must obey it|wet|Iedereen moet zich eraan houden|loi|Tout le monde doit la respecter|Gesetz|Alle müssen sich daran halten
2|shadow|It follows you in the sun|schaduw|Volgt je in de zon|ombre|Elle vous suit au soleil|Schatten|Er folgt dir in der Sonne
2|echo|It repeats what you shout|echo|Herhaalt wat je roept|écho|Il répète vos cris|Echo|Es wiederholt, was du rufst
2|dust|It lies on old cupboards|stof|Ligt op oude kasten|poussière|Elle se pose sur les meubles|Staub|Er liegt auf alten Schränken
2|empty|Nothing in it|leeg|Er zit niets in|vide|Il n’y a rien dedans|leer|Nichts drin
2|heavy|Hard to lift|zwaar|Moeilijk op te tillen|lourd|Difficile à soulever|schwer|Kaum zu heben
2|soft|Like a pillow|zacht|Zoals een kussen|doux|Comme le velours|weich|Wie ein Kissen
2|sweet|Like sugar|zoet|Zoals suiker|-|-|süß|Wie Zucker
2|sour|Like a lemon|zuur|Zoals een citroen|acide|Comme le citron|sauer|Wie eine Zitrone
2|brave|Not afraid|dapper|Niet bang|courageux|Sans peur|mutig|Ohne Angst
2|hungry|You are this before dinner|-|-|affamé|Il a très faim|hungrig|So ist man vor dem Essen
2|write|What you do with a pen|schrijven|Doe je met een pen|écrire|Ce qu’on fait avec un stylo|schreiben|Das macht man mit einem Stift
2|climb|Go up a mountain|klimmen|Een berg op gaan|grimper|Monter à un arbre|klettern|Auf einen Baum steigen
2|build|Make a house|bouwen|Een huis maken|bâtir|Faire une maison|bauen|Ein Haus machen
2|think|Use your head|denken|Je hoofd gebruiken|penser|Se servir de sa tête|denken|Den Kopf benutzen
2|travel|Go to other countries|reizen|Naar andere landen gaan|voyager|Aller dans d’autres pays|reisen|In andere Länder fahren
2|win|Come first|winnen|Als eerste eindigen|gagner|Arriver premier|siegen|Erster werden
2|snore|Make noise while you sleep|snurken|Lawaai maken in je slaap|ronfler|Faire du bruit en dormant|-|-
2|whistle|Make a tune with your lips|fluiten|Een wijsje maken met je lippen|siffler|Faire un air avec les lèvres|pfeifen|Mit den Lippen eine Melodie machen
`;
