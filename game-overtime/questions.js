/* Une question par groupe. La bonne réponse est placée en premier avant mélange.
   Sources : fiches matériel et jeux Nintendo FR, historique Nintendo, fiches de l’application. */
window.retroQuestions = [
  [
    ["n64", "Tu reconnais cette silhouette ?", ["Nintendo 64", "Super NES", "GameCube"],
      "Trois poignées sur la manette et quatre prises en façade. De quoi remplir le canapé à l’heure de Mario Kart 64.", "Console de salon à la manette à trois branches."],
    ["gba", "Quelle portable se cache dans l’ombre ?", ["Game Boy Advance", "Game Boy", "Nintendo DS"],
      "Sur le premier modèle, l’écran est au milieu et les mains de chaque côté. Les gâchettes L et R tombent sous les index.", "Une portable tout en largeur avec un seul écran au centre."],
    ["gcm", "Quelle console a cette forme ?", ["GameCube", "Nintendo 64", "NES"],
      "La GameCube se reconnaît à son boîtier presque cubique. Ses disques mesurent seulement huit centimètres.", "Boîtier presque cubique et manette aux poignées arrondies."],
    ["nds", "À qui appartient cette silhouette ?", ["Nintendo DS", "Game Boy Advance", "Game Boy Color"],
      "La Nintendo DS s’ouvre comme un livre. On peut dessiner sur l’écran du bas et garder un œil sur l’autre.", "Une portable ouverte, deux écrans l’un au-dessus de l’autre."],
    ["nes", "À quelle console appartient cette manette ?", ["NES", "Super NES", "Nintendo 64"],
      "Les coins carrés de la manette NES la trahissent. Sa petite sœur, la Super NES, a arrondi les angles.", "Boîtier rectangulaire et manette étroite aux angles droits."]
  ],
  [
    ["gb", "Dans Tetris, combien de lignes dois-tu effacer pour finir le mode B sur Game Boy ?", ["25", "10", "50"],
      "Le mode B impose 25 lignes. En mode A, les pièces continuent de tomber tant que tu as de la place."],
    ["gcm", "Dans Luigi’s Mansion, avec quoi Luigi capture-t-il les fantômes ?", ["Un aspirateur", "Un appareil photo", "Un filet"],
      "Il les fige avec sa lampe torche, puis il les aspire. Un drôle de ménage pour sa première aventure sur GameCube."],
    ["sfc", "Quel pilote est associé aux courses futuristes de F-Zero ?", ["Captain Falcon", "Fox McCloud", "Olimar"],
      "Captain Falcon existait déjà dans les illustrations du premier F-Zero, même si on ne le voyait pas sortir de son bolide."],
    ["sfc", "Quelle technique donne l’impression que le circuit tourne dans Super Mario Kart ?", ["Le Mode 7", "Le son stéréo", "L’écran partagé"],
      "Le Mode 7 fait pivoter et change l’échelle d’un décor plat. Une piste dessinée en 2D semble filer en profondeur."],
    ["gb", "À l’époque de Pokémon Rouge et Bleu, comment échangeait-on ses Pokémon entre deux Game Boy ?", ["Avec le câble Link", "Avec une carte mémoire", "Par infrarouge sur la Game Boy grise"],
      "Il fallait relier les deux consoles par un câble Link et disposer d’un jeu de chaque côté."]
  ],
  [
    ["gb", "Combien de piles AA fallait-il pour la toute première Game Boy ?", ["4 piles", "2 piles", "6 piles"],
      "La première prenait quatre piles AA. La Game Boy Pocket se contentera de deux petites piles AAA."],
    ["nds", "Sur la première Nintendo DS, quelle appli permettait d’envoyer des dessins à ses voisins ?", ["PictoChat", "Flipnote Studio", "Miiverse"],
      "PictoChat était intégré à la console. Jusqu’à 16 personnes pouvaient discuter dans le même salon."],
    ["gcm", "Quelle manette officielle permettait de jouer sans fil sur GameCube ?", ["WaveBird", "Rumble Pak", "Game Link"],
      "La WaveBird utilisait les ondes radio. Inutile de viser la console ou de demander aux copains de se pousser."],
    ["gba", "Avec les câbles Link adaptés, combien de Game Boy Advance pouvait-on relier pour jouer ensemble ?", ["4", "2", "8"],
      "Certains titres permettaient de réunir quatre joueurs autour d’une seule cartouche."],
    ["n64", "Combien de manettes peut-on brancher directement sur la Nintendo 64 ?", ["4", "2", "6"],
      "Les quatre prises étaient en façade. Pour jouer à quatre, chacun pouvait venir avec sa manette."]
  ],
  [
    ["@1989", "Quelle portable de cette sélection arrive au Japon en 1989 ?", ["Game Boy", "Game Boy Color", "Game Boy Advance"],
      "La Game Boy d’origine sort au Japon en 1989. Tetris arrive sur la machine la même année."],
    ["@SUPER FX", "Quel jeu a inauguré la puce Super FX sur Super NES ?", ["Starwing", "Super Mario Kart", "F-Zero"],
      "La cartouche de Starwing embarquait cette puce pour calculer des formes en 3D."],
    ["gbc", "Combien de couleurs la Game Boy Color peut-elle afficher simultanément en mode standard ?", ["56", "4", "32 000"],
      "Elle pioche jusqu’à 56 couleurs à la fois dans une palette de plus de 32 000 couleurs."],
    ["@160 × 144", "À quel écran correspondent ces dimensions en pixels ?", ["Game Boy", "Game Boy Advance", "Un écran de Nintendo DS"],
      "Un écran de Game Boy, c’est 160 pixels sur 144. La Pocket et la Color ont conservé cette définition."],
    ["nds", "Quelles autres cartouches la toute première Nintendo DS accepte-t-elle directement ?", ["Game Boy Advance", "Game Boy Color", "Super NES"],
      "Sous le premier modèle de DS, un second port accueille les cartouches de Game Boy Advance."]
  ],
  [
    ["@.GBA", "Tu retrouves ce fichier sur ton téléphone. Dans quelle bibliothèque va-t-il ?", ["Game Boy Advance", "Game Boy Color", "GameCube"],
      "Dans Game OverTime, cherche .gba dans la liste des consoles. L’extension .gbc, elle, désigne la Game Boy Color."],
    ["@.Z64", "Un jeu porte cette extension. Quelle console choisis-tu ?", ["Nintendo 64", "GameCube", "Super NES"],
      "Pour la Nintendo 64, Game OverTime reconnaît aussi les fichiers .n64 et .v64."],
    ["@.SMC", "Tu retrouves un fichier .smc. À quelle console est-il associé ici ?", ["Super NES", "NES", "Game Boy"],
      "Les fichiers .smc et .sfc sont associés à la Super NES. Un jeu NES utilise généralement .nes."],
    ["nds", "Dans l’appli, où poses-tu le doigt pour remplacer le stylet de la DS ?", ["Sur l’écran du bas", "Sur l’écran du haut", "Sur la croix"],
      "La zone tactile reste en bas. Tu peux viser au doigt et garder les informations de l’écran du haut sous les yeux."],
    ["gcm", "Dans Game OverTime, quel stick de la GameCube sert souvent à orienter la caméra ?", ["Le stick C", "Le bouton Z", "La gâchette R"],
      "Le second stick, appelé stick C, permet de déplacer la caméra dans les jeux qui utilisent cette commande."]
  ]
];

// Same daily draw, answers and scoring in either language.
window.retroQuestionsEN = [
  [
    ["n64", "Can you recognize this silhouette?", ["Nintendo 64", "Super NES", "GameCube"], "Three grips on the controller, four ports on the front. That’s a full couch for Mario Kart 64.", "Home console with a three-pronged controller."],
    ["gba", "Which handheld is hiding in the shadows?", ["Game Boy Advance", "Game Boy", "Nintendo DS"], "The original model put the screen between your hands, with the L and R buttons right under your index fingers.", "A wide handheld with a single screen in the middle."],
    ["gcm", "Which console has this shape?", ["GameCube", "Nintendo 64", "NES"], "The GameCube lives up to its name with a nearly cube-shaped case. Its discs are just eight centimeters across.", "An almost cubic case and a controller with rounded grips."],
    ["nds", "Whose silhouette is this?", ["Nintendo DS", "Game Boy Advance", "Game Boy Color"], "The Nintendo DS opens like a book. You can draw on the lower screen while keeping an eye on the top one.", "An open handheld with two screens, one above the other."],
    ["nes", "Which console came with this controller?", ["NES", "Super NES", "Nintendo 64"], "Those square corners give the NES controller away. The Super NES rounded them off.", "A rectangular console with a narrow, square-edged controller."]
  ],
  [
    ["gb", "In Tetris on Game Boy, how many lines do you need to clear to finish B-Type?", ["25", "10", "50"], "B-Type gives you 25 lines to clear. In A-Type, the blocks keep falling as long as you have room."],
    ["gcm", "In Luigi’s Mansion, what does Luigi use to catch ghosts?", ["A vacuum cleaner", "A camera", "A net"], "First he freezes them with his flashlight, then he sucks them up. Quite a cleanup job for his first GameCube adventure!"],
    ["sfc", "Which driver is famous for racing in F-Zero?", ["Captain Falcon", "Fox McCloud", "Olimar"], "Captain Falcon was already in the artwork for the first F-Zero, even though you never saw him get out of his machine."],
    ["sfc", "What makes the track look like it’s turning in Super Mario Kart?", ["Mode 7", "Stereo sound", "Split screen"], "Mode 7 rotates and scales a flat background so a 2D track looks like it stretches into the distance."],
    ["gb", "How did players trade Pokémon between two Game Boys in Pokémon Red and Blue?", ["A Game Link Cable", "A memory card", "Infrared on the original gray Game Boy"], "Each player needed a copy of the game. A Game Link Cable connected the two systems."]
  ],
  [
    ["gb", "How many AA batteries did the original Game Boy take?", ["4 batteries", "2 batteries", "6 batteries"], "The original used four AA batteries. The Game Boy Pocket got by with two smaller AAA batteries."],
    ["nds", "Which app let you send drawings to nearby friends on the original Nintendo DS?", ["PictoChat", "Flipnote Studio", "Miiverse"], "PictoChat came built in. Up to 16 people could chat in the same room."],
    ["gcm", "Which official controller let you play wirelessly on GameCube?", ["WaveBird", "Rumble Pak", "Game Link"], "The WaveBird used radio waves. You could keep playing even if a friend walked between you and the console."],
    ["gba", "With the right link cables, how many Game Boy Advance systems could you connect to play together?", ["4", "2", "8"], "Some games let four players share a single cartridge."],
    ["n64", "How many controllers can you plug straight into a Nintendo 64?", ["4", "2", "6"], "All four ports were on the front. Each friend could bring a controller for a four-player game."]
  ],
  [
    ["@1989", "Which of these handhelds launched in Japan in 1989?", ["Game Boy", "Game Boy Color", "Game Boy Advance"], "The original Game Boy launched in Japan in 1989. Tetris came to the handheld that same year."],
    ["@SUPER FX", "Which Super NES game was the first to use the Super FX chip?", ["Star Fox (Starwing)", "Super Mario Kart", "F-Zero"], "Star Fox, known as Starwing in Europe, used the chip in its cartridge to draw 3D shapes."],
    ["gbc", "How many colors can a Game Boy Color display at once in standard mode?", ["56", "4", "32,000"], "It can display up to 56 at once from a palette of over 32,000 colors."],
    ["@160 × 144", "Which screen has this resolution in pixels?", ["Game Boy", "Game Boy Advance", "One Nintendo DS screen"], "The Game Boy screen is 160 pixels wide and 144 high. The Pocket and Color kept that resolution."],
    ["nds", "Which other cartridges can you plug directly into the original Nintendo DS?", ["Game Boy Advance", "Game Boy Color", "Super NES"], "The original DS had a second slot at the bottom for Game Boy Advance cartridges."]
  ],
  [
    ["@.GBA", "You find this file on your phone. Which library does it belong in?", ["Game Boy Advance", "Game Boy Color", "GameCube"], "Search for .gba in the console list. The .gbc extension is for Game Boy Color."],
    ["@.Z64", "Which console should you choose for a game with this extension?", ["Nintendo 64", "GameCube", "Super NES"], "Game OverTime also recognizes .n64 and .v64 files for Nintendo 64."],
    ["@.SMC", "You find an .smc file. Which console is it for?", ["Super NES", "NES", "Game Boy"], "Super NES games use .smc or .sfc. NES games usually use .nes."],
    ["nds", "Where do you tap to use your finger as the DS stylus?", ["The bottom screen", "The top screen", "The D-pad"], "The touch area is on the bottom screen, leaving the top screen in view."],
    ["gcm", "In Game OverTime, which GameCube stick is often used to move the camera?", ["The C stick", "The Z button", "The R trigger"], "The second stick is called the C stick. Many games use it to move the camera."]
  ]
];
