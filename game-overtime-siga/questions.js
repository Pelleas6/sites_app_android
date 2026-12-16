/* Une question par groupe. La bonne réponse est placée en premier avant mélange.
   Sources : SEGA Hardware Encyclopedia, manuels SEGA et fiches de l’application. */
window.retroQuestions = [
  [
    ["gg", "Quelle console se cache dans l’ombre ?", ["Game Gear", "Master System", "Mega Drive"],
      "Le grand écran couleur entre les deux mains trahit la Game Gear. Même en balade, on jouait avec les boutons 1 et 2.", "Console portable monobloc, avec un écran entre les deux mains."],
    ["dc", "À quelle console appartient cette manette ?", ["Dreamcast", "Sega Saturn", "Mega Drive"],
      "En haut de la manette Dreamcast, une fenêtre permet de voir le petit écran de la carte mémoire.", "Une console carrée et une manette à deux grandes poignées, avec une fenêtre au centre."],
    ["md", "Tu reconnais cette console de salon ?", ["Mega Drive", "Master System", "Dreamcast"],
      "Le premier modèle de Mega Drive a ce grand cercle autour du port cartouche. La version nord-américaine porte un autre nom.", "Large boîtier rectangulaire, manette en forme de haricot et cercle autour du port cartouche."],
    ["sms", "Quelle machine a cette silhouette anguleuse ?", ["Master System", "Dreamcast", "Sega Saturn"],
      "La Master System associe une façade anguleuse à une petite manette rectangulaire. Deux boutons suffisent pour se lancer.", "Un grand boîtier à pans coupés avec une manette rectangulaire très fine."],
    ["sat", "Quelle console se cache derrière cette silhouette ?", ["Sega Saturn", "Game Gear", "Dreamcast"],
      "Sur la Saturn, les six boutons de façade de la manette s’accompagnent de deux gâchettes. Idéal pour les jeux d’arcade.", "Console de salon au boîtier large et incurvé. Sa manette compte six boutons en façade."]
  ],
  [
    ["md", "Dans Sonic 2, quel animal est Tails ?", ["Un renard", "Un écureuil", "Un hérisson"],
      "Miles Prower, dit Tails, est un renard. Il fait tourner ses deux queues comme un rotor pour voler."],
    ["dc", "Graffitis, rollers et musique. Dans quel jeu croise-t-on Beat ?", ["Jet Set Radio", "Crazy Taxi", "Sega Rally"],
      "Dans Jet Set Radio, Beat parcourt la ville en rollers pour la couvrir de graffitis."],
    ["sat", "Quel jeu de combat était là dès le lancement japonais de la Saturn ?", ["Virtua Fighter", "Soulcalibur", "Virtua Fighter 2"],
      "Virtua Fighter passe de la borne d’arcade à la Saturn dès le lancement japonais en novembre 1994."],
    ["md", "Dans Sonic 2 sur Mega Drive, combien d’anneaux faut-il au minimum au poteau pour accéder au stage spécial ?", ["50", "30", "100"],
      "Avec au moins 50 anneaux, un cercle d’étoiles apparaît au-dessus du poteau. Il reste à sauter dedans."],
    ["dc", "Quel jeu de conduite passé de l’arcade à la Dreamcast fait entendre The Offspring et Bad Religion ?", ["Crazy Taxi", "Daytona USA", "Sega Rally 2"],
      "La version Dreamcast de Crazy Taxi a repris les deux groupes. Difficile de garder le pied léger avec cette bande-son."]
  ],
  [
    ["gg", "Combien de piles AA fallait-il à la Game Gear d’origine ?", ["6 piles", "2 piles", "4 piles"],
      "Il en fallait six pour alimenter la portable et son écran couleur rétroéclairé. Un adaptateur secteur existait aussi."],
    ["md", "Quel nom la Mega Drive portait-elle en Amérique du Nord ?", ["Genesis", "Nomad", "Master System"],
      "Là-bas, la 16 bits de SEGA est devenue la Genesis. D’où l’extension .gen de certains fichiers de jeu."],
    ["dc", "À quoi servait le modem livré avec la Dreamcast ?", ["À se connecter à Internet", "À lire les DVD", "À recevoir la télévision"],
      "Le modem permettait notamment de naviguer sur le Web et de jouer en ligne depuis la console."],
    ["gg", "Avec un accessoire de l’époque, en quoi pouvait-on transformer sa Game Gear ?", ["En téléviseur de poche", "En lecteur de CD", "En appareil photo instantané"],
      "Le tuner TV se fixait sur la portable pour regarder les émissions de télévision analogique."],
    ["md", "Quelle extension permettait à la Mega Drive de lire des jeux sur CD ?", ["Mega-CD", "32X", "Visual Memory"],
      "Le Mega-CD ajoute un lecteur de CD-ROM à la Mega Drive. Il possède aussi son propre processeur."]
  ],
  [
    ["@1998", "Quelle console est sortie au Japon cette année-là ?", ["Dreamcast", "Sega Saturn", "Game Gear"],
      "La Dreamcast a été lancée au Japon le 27 novembre 1998. La Saturn y était arrivée quatre ans plus tôt."],
    ["@VMU", "Quelle particularité avait la carte mémoire VMU de la Dreamcast ?", ["Son petit écran LCD", "Un lecteur CD intégré", "Une caméra couleur"],
      "Visible au milieu de la manette, l’écran pouvait servir de boussole ou afficher des informations propres au jeu."],
    ["@GD-ROM", "Quelle machine de salon utilise ce format de disque ?", ["Dreamcast", "Sega Saturn", "Mega Drive"],
      "Les GD-ROM de la Dreamcast pouvaient contenir environ un gigaoctet grâce à une gravure plus dense."],
    ["sat", "Pourquoi la Saturn porte-t-elle le nom de cette planète ?", ["C’était la sixième console de salon de SEGA", "Elle lisait des disques à anneaux", "Son lancement était prévu en juin"],
      "Saturne est la sixième planète à partir du Soleil. SEGA a fait le parallèle avec sa sixième machine de salon."],
    ["md", "Dans Sonic 2 sur Mega Drive, que gagnes-tu en atteignant 100 anneaux ?", ["Une vie supplémentaire", "Un bouclier permanent", "Une nouvelle zone"],
      "Cent anneaux donnent une vie. Si tu continues sans les perdre, tu en gagnes une autre à 200."]
  ],
  [
    ["@.GDI", "Un fichier .gdi et ses pistes t’attendent. Quelle console sélectionnes-tu ?", ["Dreamcast", "Sega Saturn", "Game Gear"],
      "Dans Game OverTime, garde les pistes dans le même dossier que le fichier .gdi pour retrouver le disque complet."],
    ["@.SMD", "Dans cette édition, quelle console accepte un fichier .smd ?", ["Mega Drive", "Game Gear", "Sega Saturn"],
      "La Mega Drive accepte aussi les extensions .md et .gen. Tu peux les essayer dans la barre de recherche du site."],
    ["@.CHD", "Quelles consoles de cette édition reconnaissent toutes les deux le format .chd ?", ["Saturn et Dreamcast", "Mega Drive et Game Gear", "Master System et Saturn"],
      "Les deux consoles à disques de cette sélection reconnaissent le .chd. Cherche cette extension pour voir leurs deux fiches."],
    ["@.SMS", "Dans quelle bibliothèque vas-tu retrouver un fichier .sms ?", ["Master System", "Sega Saturn", "Mega Drive"],
      "L’extension .sms désigne la Master System. Le champ de recherche du site reconnaît aussi le nom de la console."],
    ["gg", "Sur Game Gear, quels boutons d’action retrouves-tu à droite de l’écran dans l’appli ?", ["1 et 2", "A et B", "X et Y"],
      "Le pavé directionnel est à gauche. À droite, on retrouve les boutons numérotés de la portable et la touche Start."]
  ]
];

// Same daily draw, answers and scoring in either language.
window.retroQuestionsEN = [
  [
    ["gg", "Which console is hiding in the shadows?", ["Game Gear", "Master System", "Mega Drive"], "The big color screen between your hands gives away the Game Gear. You could take buttons 1 and 2 wherever you went.", "A one-piece handheld with a screen between your hands."],
    ["dc", "Which console came with this controller?", ["Dreamcast", "Sega Saturn", "Mega Drive"], "A window in the Dreamcast controller lets you see the little screen on the memory card.", "A square console with a two-grip controller and a window in the middle."],
    ["md", "Do you recognize this home console?", ["Mega Drive", "Master System", "Dreamcast"], "The original Mega Drive had a big circle around the cartridge slot. It went by a different name in North America.", "Wide rectangular case, bean-shaped controller and a circle around the cartridge slot."],
    ["sms", "Which machine has this angular silhouette?", ["Master System", "Dreamcast", "Sega Saturn"], "The angular front panel and small rectangular controller belong to the Master System. Two buttons are all you need to get started.", "A large case with slanted corners and a slim rectangular controller."],
    ["sat", "Which console is behind this silhouette?", ["Sega Saturn", "Game Gear", "Dreamcast"], "The Saturn controller has six face buttons and two shoulder buttons. Just right for arcade games.", "A home console with a broad, curved case. Its controller has six face buttons."]
  ],
  [
    ["md", "What kind of animal is Tails in Sonic 2?", ["A fox", "A squirrel", "A hedgehog"], "Miles Prower, better known as Tails, is a fox. He spins his two tails like a rotor to fly."],
    ["dc", "Graffiti, inline skates and music. Which game features Beat?", ["Jet Set Radio", "Crazy Taxi", "Sega Rally"], "In Jet Set Radio, Beat skates around the city spraying graffiti."],
    ["sat", "Which fighting game was available at the Japanese launch of the Saturn?", ["Virtua Fighter", "Soulcalibur", "Virtua Fighter 2"], "Virtua Fighter came straight from the arcades to the Saturn when the console launched in Japan in November 1994."],
    ["md", "In Sonic 2 on Mega Drive, how many rings do you need at a checkpoint to reach a Special Stage?", ["50", "30", "100"], "Pass a checkpoint with at least 50 rings and a circle of stars appears above it. Jump in!"],
    ["dc", "Which arcade driving game brought The Offspring and Bad Religion to the Dreamcast?", ["Crazy Taxi", "Daytona USA", "Sega Rally 2"], "The Dreamcast version of Crazy Taxi kept both bands on the soundtrack. Good luck easing off the gas!"]
  ],
  [
    ["gg", "How many AA batteries did the original Game Gear take?", ["6 batteries", "2 batteries", "4 batteries"], "Six AA batteries powered the handheld and its backlit color screen. You could also use an AC adapter."],
    ["md", "What was the Mega Drive called in North America?", ["Genesis", "Nomad", "Master System"], "SEGA’s 16-bit console was the Genesis there. That’s where the .gen file extension comes from."],
    ["dc", "What was the modem that came with the Dreamcast for?", ["Connecting to the internet", "Playing DVDs", "Watching TV"], "The modem let you browse the web and play online from your console."],
    ["gg", "With the right accessory, what could you turn your Game Gear into?", ["A pocket TV", "A CD player", "An instant camera"], "The TV tuner plugged into the handheld so you could watch analog television on the go."],
    ["md", "Which add-on let the Mega Drive play games on CD?", ["Mega-CD", "32X", "Visual Memory"], "The Mega-CD added a CD-ROM drive to the Mega Drive. It even had its own processor."]
  ],
  [
    ["@1998", "Which console launched in Japan that year?", ["Dreamcast", "Sega Saturn", "Game Gear"], "The Dreamcast launched in Japan on November 27, 1998. The Saturn had arrived four years earlier."],
    ["@VMU", "What made the Dreamcast VMU memory card special?", ["A small LCD screen", "A built-in CD drive", "A color camera"], "You could see its screen through the controller. Some games used it as a compass or to display extra information."],
    ["@GD-ROM", "Which home console used this disc format?", ["Dreamcast", "Sega Saturn", "Mega Drive"], "Dreamcast GD-ROMs packed about a gigabyte onto a disc by recording data more densely."],
    ["sat", "Why did SEGA name the Saturn after this planet?", ["It was SEGA’s sixth home console", "It read discs with rings", "It was set to launch in June"], "Saturn is the sixth planet from the Sun. SEGA chose the name for its sixth home console."],
    ["md", "In Sonic 2 on Mega Drive, what do you get for collecting 100 rings?", ["An extra life", "A permanent shield", "A new zone"], "A hundred rings earn you an extra life. Keep them all and you’ll get another at 200."]
  ],
  [
    ["@.GDI", "You have a .gdi file and its tracks. Which console should you pick?", ["Dreamcast", "Sega Saturn", "Game Gear"], "Keep the tracks in the same folder as the .gdi file so Game OverTime can read the entire disc."],
    ["@.SMD", "Which console in this edition supports .smd files?", ["Mega Drive", "Game Gear", "Sega Saturn"], "Mega Drive games also use .md and .gen. Try searching for either extension on this site."],
    ["@.CHD", "Which two consoles in this edition both support .chd files?", ["Saturn and Dreamcast", "Mega Drive and Game Gear", "Master System and Saturn"], "Both disc-based consoles in this edition support .chd. Search for the extension to see both consoles."],
    ["@.SMS", "Which library does an .sms file belong in?", ["Master System", "Sega Saturn", "Mega Drive"], "The .sms extension is for the Master System. You can also search this site by console name."],
    ["gg", "Which action buttons are on the right of the Game Gear screen in the app?", ["1 and 2", "A and B", "X and Y"], "The D-pad is on the left. The two numbered action buttons and Start are on the right."]
  ]
];
