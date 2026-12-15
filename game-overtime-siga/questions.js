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
