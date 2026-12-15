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
