// The first answer is correct in the authoring format only.
// Questions and answer positions are mixed separately for each round.
const AnatomiasQuiz = (() => {
  'use strict';
  const bank = {
    coeur: [
      ['Quelle cavité du cœur envoie le sang dans l’aorte ?', 'Le ventricule gauche', 'L’oreillette droite', 'Le ventricule droit', 'L’oreillette gauche', 'La contraction du ventricule gauche ouvre la valve aortique. Le sang rejoint alors les organes.'],
      ['Pourquoi le sang ne fait-il pas demi-tour entre deux battements ?', 'Grâce aux valves', 'Grâce aux alvéoles', 'Grâce aux globules', 'Grâce au diaphragme', 'Les valves s’ouvrent dans un sens, puis se referment pour empêcher le reflux.'],
      ['Le sang quitte le ventricule droit. Quelle est sa prochaine destination ?', 'Les poumons', 'Le foie', 'Les reins', 'Le cerveau', 'Les artères pulmonaires conduisent le sang vers les poumons, où il se charge en oxygène.'],
      ['Où débouchent les deux veines caves ?', 'Dans l’oreillette droite', 'Dans le ventricule droit', 'Dans l’oreillette gauche', 'Dans le ventricule gauche', 'Le sang qui revient des organes arrive dans l’oreillette droite avant de passer dans le ventricule droit.'],
      ['Quelle valve sépare les deux cavités gauches du cœur ?', 'La mitrale', 'La tricuspide', 'L’aortique', 'La pulmonaire', 'La mitrale s’ouvre entre l’oreillette et le ventricule gauches. À droite, la tricuspide joue ce rôle.']
    ],
    cerveau: [
      ['Tu attrapes une balle en plein vol. Quelle structure affine la précision de ton geste ?', 'Le cervelet', 'L’hippocampe', 'La rétine', 'La cochlée', 'Le cervelet aide à coordonner les mouvements. Il participe aussi à l’équilibre et au maintien de la posture.'],
      ['Où ton cerveau traite-t-il les images que tu vois ?', 'Dans le lobe occipital', 'Dans le bulbe olfactif', 'Dans le cervelet', 'Dans l’hippocampe', 'Les signaux envoyés par tes yeux atteignent notamment le lobe occipital, à l’arrière du cerveau.'],
      ['Quelle structure joue un rôle clé pour former de nouveaux souvenirs ?', 'L’hippocampe', 'Le tympan', 'Le nerf optique', 'La moelle épinière', 'Situé dans le lobe temporal, l’hippocampe participe à l’apprentissage et à la mémorisation.'],
      ['Quel lobe se trouve juste derrière ton front ?', 'Le frontal', 'Le temporal', 'L’occipital', 'Le pariétal', 'Le lobe frontal occupe l’avant du cerveau. Il intervient notamment dans la planification des mouvements.'],
      ['Quelle partie du cerveau porte le nom d’un fruit à coque et participe à la peur ?', 'L’amygdale', 'Le thalamus', 'Le cortex', 'Le cervelet', 'L’amygdale cérébrale doit son nom à sa forme d’amande. Elle contribue au traitement des émotions, en particulier de la peur.']
    ],
    poumons: [
      ['Où l’oxygène de l’air passe-t-il dans le sang ?', 'Dans les alvéoles', 'Dans la trachée', 'Dans le larynx', 'Dans les bronches', 'Les alvéoles sont de minuscules sacs d’air entourés de vaisseaux. Une paroi très fine sépare l’air du sang.'],
      ['Quel gaz passe du sang vers les alvéoles avant l’expiration ?', 'Le dioxyde de carbone', 'L’oxygène', 'L’hélium', 'L’ozone', 'Tes cellules produisent du dioxyde de carbone. Le sang le transporte jusqu’aux poumons, qui l’évacuent quand tu expires.'],
      ['En quoi la trachée se divise-t-elle à l’entrée des poumons ?', 'Deux bronches', 'Deux artères', 'Deux alvéoles', 'Deux lobes', 'Une bronche principale entre dans chaque poumon, puis se ramifie en conduits de plus en plus fins.'],
      ['Lequel de tes poumons a trois lobes ?', 'Le droit', 'Le gauche', 'Les deux', 'Aucun', 'Le poumon gauche a deux lobes. Plus petit, il laisse de la place au cœur.'],
      ['Quels minuscules vaisseaux entourent les alvéoles ?', 'Les capillaires', 'Les bronchioles', 'Les artères coronaires', 'Les veines caves', 'Les capillaires reçoivent l’oxygène. Les bronchioles, elles, apportent l’air aux alvéoles.']
    ],
    oeil: [
      ['Quelle partie colorée de l’œil règle la taille de la pupille ?', 'L’iris', 'La rétine', 'La cornée', 'Le cristallin', 'En faisant varier le diamètre de la pupille, l’iris adapte la quantité de lumière qui entre dans l’œil.'],
      ['Quelle ouverture laisse entrer la lumière au centre de l’iris ?', 'La pupille', 'La paupière', 'La rétine', 'La cornée', 'Le petit disque noir que tu vois au centre de ton œil est une ouverture, la pupille.'],
      ['Où la lumière devient-elle un signal électrique ?', 'Dans la rétine', 'Dans la pupille', 'Dans la cornée', 'Dans l’iris', 'Les photorécepteurs de la rétine, au fond de l’œil, réagissent à la lumière et la convertissent en signaux électriques.'],
      ['Par où le signal visuel voyage-t-il jusqu’au cerveau ?', 'Le nerf optique', 'Le cristallin', 'La paupière', 'Le nerf auditif', 'Les fibres du nerf optique transportent les informations de la rétine jusqu’au cerveau.'],
      ['Quel dôme transparent la lumière traverse-t-elle en premier ?', 'La cornée', 'Le cristallin', 'La rétine', 'L’iris', 'La cornée forme la surface transparente de l’avant de l’œil. Avec le cristallin, elle concentre la lumière sur la rétine.']
    ],
    rein: [
      ['Que filtrent tes reins en permanence ?', 'Le sang', 'L’air', 'La bile', 'La salive', 'Les reins éliminent des déchets et ajustent la quantité d’eau et de sels que conserve le corps.'],
      ['Quel conduit transporte l’urine du rein à la vessie ?', 'L’uretère', 'L’urètre', 'La veine rénale', 'Le canal biliaire', 'Il y a un uretère par rein. L’urètre intervient ensuite pour conduire l’urine de la vessie vers l’extérieur.'],
      ['Comment s’appelle la minuscule unité qui filtre le sang dans le rein ?', 'Le néphron', 'Le neurone', 'L’alvéole', 'Le lobule', 'Chaque rein contient environ un million de néphrons. Chacun associe un filtre et un petit tube.'],
      ['Où le premier filtrage a-t-il lieu dans un néphron ?', 'Le glomérule', 'L’uretère', 'La vessie', 'La veine rénale', 'Le glomérule est un bouquet de petits vaisseaux. Sa paroi laisse passer de l’eau et de petites molécules, mais retient les cellules du sang.'],
      ['Que devient une grande partie de l’eau qui passe le premier filtre du rein ?', 'Elle retourne au sang', 'Elle devient de la bile', 'Elle va dans l’estomac', 'Elle reste dans le rein', 'Le tubule récupère une grande partie de l’eau et des substances utiles. Le liquide restant forme l’urine.']
    ],
    estomac: [
      ['Après une bouchée, quel conduit mène les aliments à l’estomac ?', 'L’œsophage', 'La trachée', 'Le côlon', 'L’uretère', 'Des contractions successives poussent la bouchée le long de l’œsophage. Ce mouvement s’appelle le péristaltisme.'],
      ['Qu’est-ce qui brasse les aliments dans l’estomac ?', 'Sa paroi musculaire', 'La gravité seule', 'Les cils de la trachée', 'Les dents', 'Les muscles de la paroi se contractent pour mélanger les aliments aux sucs gastriques.'],
      ['Où les aliments vont-ils juste après l’estomac ?', 'Dans l’intestin grêle', 'Dans le foie', 'Dans le côlon', 'Dans le pancréas', 'L’estomac se vide petit à petit dans le début de l’intestin grêle, le duodénum.'],
      ['Comment appelle-t-on le mélange qui quitte l’estomac ?', 'Le chyme', 'La bile', 'Le plasma', 'La lymphe', 'Le chyme est le mélange semi-liquide d’aliments partiellement digérés et de sucs gastriques.'],
      ['Quels nutriments l’estomac commence-t-il à décomposer grâce à l’acide et aux enzymes ?', 'Les protéines', 'Les minéraux', 'L’eau', 'Les fibres insolubles', 'L’acidité de l’estomac aide à modifier la forme des protéines et permet aux enzymes de les fragmenter.']
    ],
    foie: [
      ['De quel côté se situe la majeure partie de ton foie ?', 'En haut à droite du ventre', 'En bas à droite du ventre', 'En haut à gauche du ventre', 'En bas à gauche du ventre', 'Le foie se loge principalement sous les côtes droites, juste en dessous du diaphragme.'],
      ['Quel liquide digestif le foie fabrique-t-il ?', 'La bile', 'La salive', 'Le suc gastrique', 'Le suc pancréatique', 'Le foie produit la bile. Elle rejoint ensuite l’intestin grêle par les voies biliaires.'],
      ['Quel aliment la bile aide-t-elle surtout à digérer ?', 'L’huile', 'Le sucre en poudre', 'Le sel', 'L’eau', 'La bile disperse les graisses en fines gouttelettes. Les enzymes digestives peuvent alors agir sur une plus grande surface.'],
      ['Quelle poche sous le foie stocke la bile entre les repas ?', 'La vésicule biliaire', 'La vessie', 'L’estomac', 'La rate', 'La vésicule biliaire conserve une partie de la bile et la libère dans l’intestin au moment de la digestion.'],
      ['Sous quelle forme le foie met-il du glucose en réserve ?', 'Le glycogène', 'L’hémoglobine', 'La kératine', 'Le calcium', 'Après un repas, le foie peut assembler le glucose en glycogène. Plus tard, il peut libérer à nouveau du glucose dans le sang.']
    ],
    oreille: [
      ['Quelle partie de l’oreille ressemble à une coquille d’escargot ?', 'La cochlée', 'Le tympan', 'Le pavillon', 'Le marteau', 'Cette spirale de l’oreille interne est remplie de liquide. Les vibrations sonores y mettent en mouvement des cellules sensorielles.'],
      ['Quand tu tournes la tête, quelles structures de l’oreille interne détectent la rotation ?', 'Les canaux semi-circulaires', 'Les osselets', 'Les pavillons', 'Les tympans', 'Le mouvement du liquide dans les trois canaux de chaque oreille stimule des capteurs qui signalent la rotation au cerveau.'],
      ['Quelle membrane vibre au fond du conduit auditif ?', 'Le tympan', 'La cornée', 'La plèvre', 'La rétine', 'Les sons font vibrer le tympan qui transmet le mouvement aux osselets de l’oreille moyenne.'],
      ['Combien d’osselets forment la chaîne de chaque oreille moyenne ?', 'Trois', 'Deux', 'Quatre', 'Cinq', 'Le marteau, l’enclume et l’étrier transmettent et amplifient les vibrations vers l’oreille interne.'],
      ['Quelles cellules de la cochlée transforment le mouvement en signal électrique ?', 'Les cellules ciliées', 'Les globules blancs', 'Les photorécepteurs', 'Les cellules musculaires', 'Quand les minuscules cils se courbent, un signal électrique apparaît. Le nerf auditif relaie ensuite l’information au cerveau.']
    ],
    muscles: [
      ['Quel muscle sens-tu durcir sur ta joue quand tu serres les dents ?', 'Le masséter', 'Le biceps', 'Le diaphragme', 'Le trapèze', 'Ce puissant muscle de la mastication rejoint la mandibule sous la pommette. En se contractant, il ferme la mâchoire.'],
      ['Où se trouve le muscle temporal ?', 'Sur la tempe', 'Sous le menton', 'Dans le bras', 'Derrière le genou', 'Ce muscle en éventail couvre la tempe. Il rejoint la mâchoire inférieure pour aider à la soulever.'],
      ['Quel geste le temporal et le masséter font-ils ensemble ?', 'Fermer la mâchoire', 'Lever les sourcils', 'Cligner des yeux', 'Tourner la tête', 'Ils soulèvent tous deux la mandibule. Tu les utilises à chaque bouchée.'],
      ['Le sterno-cléido-mastoïdien droit se contracte seul. De quel côté aide-t-il à tourner le visage ?', 'À gauche', 'À droite', 'Vers le haut seulement', 'Il n’agit que sur les dents', 'Ce muscle oblique du cou participe à la rotation de la tête du côté opposé et à son inclinaison du même côté.'],
      ['Quel os le masséter soulève-t-il quand tu croques une pomme ?', 'La mandibule', 'La clavicule', 'Le sternum', 'L’os frontal', 'La mandibule porte les dents du bas. En la soulevant, le masséter rapproche les deux rangées de dents.']
    ],
    squelette: [
      ['Quel os donne sa forme à ton front ?', 'L’os frontal', 'L’os occipital', 'L’os nasal', 'La mandibule', 'L’os frontal se trouve à l’avant du crâne. Il forme aussi une partie du toit des orbites.'],
      ['Quel os porte tes dents du bas ?', 'La mandibule', 'Le maxillaire', 'L’os temporal', 'La clavicule', 'La mandibule forme la mâchoire inférieure mobile. Les dents du haut sont implantées dans les maxillaires.'],
      ['Combien de vertèbres composent le cou humain ?', 'Sept', 'Cinq', 'Neuf', 'Douze', 'Les vertèbres cervicales sont numérotées de C1 à C7. Elles soutiennent la tête et entourent la moelle épinière.'],
      ['Quel nom porte la première vertèbre cervicale ?', 'L’atlas', 'L’axis', 'Le sacrum', 'Le coccyx', 'L’atlas est juste sous le crâne. La deuxième vertèbre, l’axis, sert de pivot pour tourner la tête.'],
      ['Que sont les lignes en zigzag entre les os de la voûte du crâne ?', 'Des sutures', 'Des tendons', 'Des nerfs', 'Des cartilages du nez', 'Les sutures sont des articulations fibreuses qui unissent les os du crâne. Elles permettent au crâne de grandir pendant l’enfance.']
    ],
    nerfs: [
      ['Comment appelle-t-on une cellule qui transmet des messages nerveux ?', 'Un neurone', 'Un néphron', 'Une plaquette', 'Un globule rouge', 'Le neurone reçoit et transmet des messages. Son prolongement, l’axone, peut transporter un signal sur une longue distance.'],
      ['Quelles fibres conduisent l’ordre de bouger jusqu’à tes muscles ?', 'Les fibres motrices', 'Les fibres sensitives', 'Les fibres alimentaires', 'Les fibres de collagène', 'Les fibres motrices transmettent des ordres aux muscles. Les fibres sensitives acheminent les sensations vers le système nerveux central.'],
      ['Tu sens une plume sur ta peau. Par quelles fibres cette information remonte-t-elle ?', 'Les fibres sensitives', 'Les fibres motrices', 'Les fibres musculaires', 'Les fibres élastiques', 'Des récepteurs dans la peau détectent le contact. Les fibres sensitives en transmettent le signal.'],
      ['Quelle structure à l’intérieur de la colonne peut déclencher un réflexe très rapide ?', 'La moelle épinière', 'La moelle osseuse', 'Un disque vertébral', 'Le sternum', 'La moelle épinière peut commander certains réflexes avant que tu prennes conscience de la sensation.'],
      ['Comment s’appelle la zone de communication entre deux neurones ?', 'Une synapse', 'Un tendon', 'Une suture', 'Une alvéole', 'À de nombreuses synapses, le premier neurone libère des molécules qui transmettent le message à la cellule suivante.']
    ],
    sang: [
      ['Quelle cellule transporte la majeure partie de l’oxygène dans ton sang ?', 'Le globule rouge', 'Le neurone', 'Le lymphocyte', 'La cellule musculaire', 'Les globules rouges captent l’oxygène dans les poumons et le libèrent dans les tissus grâce à leur hémoglobine.'],
      ['Quelle protéine donne au sang sa couleur rouge ?', 'L’hémoglobine', 'La kératine', 'La mélanine', 'Le collagène', 'L’hémoglobine est un pigment riche en fer présent dans les globules rouges. Sa couleur varie selon son chargement en oxygène.'],
      ['Comment s’appelle la partie liquide du sang ?', 'Le plasma', 'La bile', 'Le mucus', 'La lymphe', 'Le plasma est surtout constitué d’eau. Les cellules sanguines, les nutriments et les hormones y circulent.'],
      ['Quelles cellules sanguines participent à la défense contre les infections ?', 'Les globules blancs', 'Les globules rouges', 'Les cellules ciliées', 'Les photorécepteurs', 'Il existe plusieurs types de globules blancs. Certains reconnaissent des microbes, d’autres produisent des anticorps.'],
      ['Après une petite coupure, quels éléments du sang s’assemblent pour boucher la brèche ?', 'Les plaquettes', 'Les globules rouges', 'Les neurones', 'Les alvéoles', 'Les plaquettes sont de petits fragments de cellules. Elles adhèrent à la paroi abîmée et forment un premier bouchon.']
    ]
  };

  // Each challenge follows one scene in order. Only the answer order is shuffled.
  const references = {
    space: ['NASA · anglais', 'https://www.nasa.gov/stem-content/stemonstration-digestion-activity/'],
    sound: ['Cleveland Clinic · anglais', 'https://my.clevelandclinic.org/health/body/23073-cerebral-cortex'],
    eye: ['Manuel MSD', 'https://www.msdmanuals.com/fr/accueil/troubles-oculaires/biologie-de-l-%C5%93il/structure-et-fonction-des-yeux'],
    brain: ['Manuel MSD', 'https://www.msdmanuals.com/fr/accueil/troubles-du-cerveau-de-la-moelle-%C3%A9pini%C3%A8re-et-des-nerfs/biologie-du-syst%C3%A8me-nerveux/cerveau'],
    kidney: ['Manuel MSD', 'https://www.msdmanuals.com/fr/accueil/troubles-du-sang/biologie-du-sang/fabrication-des-cellules-du-sang'],
    digest: ['NIDDK · anglais', 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works'],
    food: ['Manuel MSD', 'https://www.msdmanuals.com/fr/accueil/troubles-du-foie-et-de-la-v%C3%A9sicule-biliaire/maladies-vasculaires-du-foie/pr%C3%A9sentation-des-maladies-vasculaires-du-foie'],
    heart: ['Manuel MSD', 'https://www.msdmanuals.com/fr/accueil/troubles-cardiaques-et-vasculaires/biologie-du-c%C5%93ur-et-des-vaisseaux-sanguins/biologie-du-c%C5%93ur'],
    muscle: ['Kenhub', 'https://www.kenhub.com/fr/library/anatomie/muscle-masseter'],
    neck: ['Cleveland Clinic · anglais', 'https://my.clevelandclinic.org/health/diseases/22278-cervical-spine'],
    touch: ['Cleveland Clinic · anglais', 'https://my.clevelandclinic.org/health/body/22584-nerves'],
    hear: ['NIDCD · anglais', 'https://www.nidcd.nih.gov/health/how-do-we-hear'],
    move: ['NIDCD · anglais', 'https://www.nidcd.nih.gov/health/balance-disorders'],
    blood: ['ASH · anglais', 'https://www.hematology.org/resources/patients/blood-basics'],
    air: ['NHLBI · anglais', 'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits']
  };
  const scenes = [
    ['Le dernier métro', [
      ['oeil', 'eye', 'Du panneau au loin, tu passes au plan sur ton téléphone. Que fait ton cristallin ?',
        'Il se bombe', 'Il s’aplatit', 'Il se décolore', 'Il pivote',
        'Pour lire de près, les muscles ciliaires permettent au cristallin de s’arrondir. Il dévie alors davantage la lumière pour garder le plan net.'],
      ['squelette', 'neck', 'Un ami t’appelle derrière toi. Sur quelle vertèbre pivote l’atlas quand tu tournes la tête ?',
        'L’axis, C2', 'La troisième, C3', 'La septième, C7', 'La première thoracique, T1',
        'L’atlas porte ton crâne. Juste en dessous, l’axis lui sert de pivot pour une bonne partie du geste qui permet de dire non.', 'vertebres'],
      ['poumons', 'air', 'Tu cours vers la rame. Au moment où tu inspires, comment bouge ton diaphragme ?',
        'Il se contracte et descend', 'Il se relâche et descend', 'Il se contracte et monte', 'Il se relâche et monte',
        'Le diaphragme s’abaisse et agrandit la cage thoracique. La pression baisse dans tes poumons, ce qui fait entrer l’air.'],
      ['oreille', 'move', 'La rame accélère en ligne droite. Quels capteurs de ton oreille interne le détectent ?',
        'L’utricule et le saccule', 'Les canaux semi-circulaires', 'Le marteau et l’enclume', 'Les cellules de la cochlée',
        'Dans ces deux poches, de minuscules cristaux se décalent et font plier des cils. Les canaux semi-circulaires détectent, eux, les rotations.'],
      ['cerveau', 'brain', 'Coup de frein. Tu attrapes la barre au vol. Quelle structure ajuste à la fois ton équilibre et ton geste ?',
        'Le cervelet', 'L’hippocampe', 'L’hypothalamus', 'Le lobe occipital',
        'Le cervelet combine des informations sur tes mouvements et ton équilibre. Il aide ta main à viser juste pendant que ton corps se redresse.']
    ]],
    ['La première bouchée', [
      ['muscles', 'muscle', 'Tu croques dans une pizza. Quel muscle relie ta pommette à l’angle de ta mâchoire ?',
        'Le masséter', 'Le temporal', 'Le grand zygomatique', 'Le digastrique',
        'Le masséter tire la mandibule vers le haut. Le temporal lui prête main-forte, mais il part de la tempe, plus haut sur le crâne.', 'masseter'],
      ['estomac', 'digest', 'Avant même d’avaler, tu digères déjà une partie de ta pizza. Laquelle ?',
        'L’amidon de la pâte', 'Le calcium du fromage', 'L’eau de la tomate', 'Le sel des olives',
        'Une enzyme de la salive commence à découper l’amidon en sucres plus petits. La digestion a déjà commencé quand la bouchée arrive dans ton estomac.'],
      ['poumons', 'digest', 'Quand tu avales, quel petit volet contribue à protéger l’entrée de tes voies respiratoires ?',
        'L’épiglotte', 'La luette', 'Le diaphragme', 'La plèvre',
        'L’épiglotte se rabat au-dessus de l’entrée du larynx. Elle aide ainsi à protéger la trachée pendant que la bouchée se dirige vers l’œsophage.'],
      ['estomac', 'space', 'Même en apesanteur, la bouchée arriverait dans ton estomac. Qu’est-ce qui la pousse ?',
        'Une onde de contractions', 'L’aspiration des poumons', 'La pression du cœur', 'Le mouvement de la langue seul',
        'L’œsophage se contracte derrière la bouchée et se relâche devant elle. Cette vague musculaire s’appelle le péristaltisme.'],
      ['foie', 'food', 'Le glucose de la pâte traverse ton intestin. Quel vaisseau le conduit directement au foie ?',
        'La veine porte', 'La veine cave inférieure', 'L’artère hépatique', 'Une veine hépatique',
        'La veine porte achemine le sang chargé de nutriments depuis l’intestin. Les veines hépatiques, elles, font sortir le sang du foie.']
    ]],
    ['Au premier rang', [
      ['oeil', 'eye', 'Les lumières s’éteignent. Quelles cellules te permettent de distinguer des silhouettes dans la pénombre ?',
        'Les bâtonnets', 'Les cônes', 'Les cellules de l’iris', 'Les cellules de la cornée',
        'Très sensibles à la lumière, les bâtonnets repèrent les formes dans la pénombre. Pour distinguer les couleurs, tu comptes surtout sur les cônes.'],
      ['oreille', 'hear', 'La basse et la flûte jouent ensemble. Où leurs notes graves et aiguës stimulent-elles des zones différentes ?',
        'Dans la cochlée', 'Dans le tympan', 'Dans le pavillon', 'Dans les canaux de l’équilibre',
        'À la base de la spirale, la membrane vibre surtout pour les aigus. Les graves la font vibrer davantage vers le sommet de la cochlée.'],
      ['nerfs', 'touch', 'La basse fait vibrer le sol. Quel trajet suit le signal qui part de la plante de tes pieds ?',
        'Fibres sensitives → moelle', 'Moelle → fibres motrices', 'Fibres motrices → peau', 'Cerveau → fibres sensitives',
        'Des capteurs de la peau détectent les vibrations. Les fibres sensitives transmettent leur message à la moelle épinière, puis le signal rejoint le cerveau.', 'moelle'],
      ['cerveau', 'sound', 'Le premier couplet commence. Dans quels lobes du cerveau se trouve le cortex auditif ?',
        'Les temporaux', 'Les occipitaux', 'Les pariétaux', 'Les frontaux',
        'Près de tes tempes, le cortex auditif traite les sons. Il collabore avec d’autres régions du cerveau pour donner un sens aux paroles.'],
      ['poumons', 'air', 'Tu reprends ton souffle après le refrain. Quel trajet suit le CO₂ pour quitter tes poumons ?',
        'Capillaire → alvéole → bronche', 'Alvéole → capillaire → bronche', 'Bronche → alvéole → sang', 'Alvéole → bronche → sang',
        'Le CO₂ passe du sang à l’air des alvéoles. Quand tu expires, il ressort par les bronchioles, les bronches puis la trachée.']
    ]],
    ['Cap sur le sommet', [
      ['coeur', 'heart', 'Tu attaques la montée. Quels vaisseaux apportent de l’oxygène au muscle de ton cœur lui-même ?',
        'Les artères coronaires', 'Les veines caves', 'Les artères pulmonaires', 'Les veines pulmonaires',
        'Le sang qui remplit les cavités du cœur ne suffit pas à nourrir sa paroi. Les coronaires partent de l’aorte et irriguent directement le muscle cardiaque.'],
      ['sang', 'heart', 'Un globule rouge vient de se charger en oxygène dans tes poumons. Par où regagne-t-il le cœur ?',
        'Une veine pulmonaire', 'Une artère pulmonaire', 'Une veine cave', 'Une artère coronaire',
        'Une veine ramène le sang au cœur, quelle que soit sa teneur en oxygène. Les veines pulmonaires arrivent dans l’oreillette gauche.'],
      ['cerveau', 'brain', 'Tu as chaud et tu as soif. Quelle petite région du cerveau participe à ces deux réglages ?',
        'L’hypothalamus', 'L’hippocampe', 'Le cervelet', 'Le cortex visuel',
        'L’hypothalamus intervient dans la régulation de la température et de la soif. Il participe aussi au contrôle de ton appétit et de ton sommeil.'],
      ['sang', 'blood', 'Une ronce t’égratigne. Quels petits fragments s’accrochent au vaisseau abîmé pour former un premier bouchon ?',
        'Les plaquettes', 'Les globules rouges', 'Les lymphocytes', 'Les anticorps',
        'Les plaquettes se regroupent sur la brèche. Un filet de protéines, la fibrine, vient ensuite renforcer ce bouchon.'],
      ['rein', 'kidney', 'Après plusieurs jours en altitude, quelle hormone des reins stimule la production de globules rouges ?',
        'L’érythropoïétine', 'L’insuline', 'La mélatonine', 'L’adrénaline',
        'Quand l’apport en oxygène baisse, tes reins libèrent de l’érythropoïétine, aussi appelée EPO. Elle stimule la fabrication de globules rouges dans la moelle osseuse.']
    ]]
  ];
  function challenge(seen = new Set()) {
    const candidates = scenes.filter(([title]) => !seen.has(title));
    let pool = candidates;
    if (!pool.length) {
      const previous = [...seen].pop();
      seen.clear();
      pool = scenes.filter(([title]) => title !== previous);
    }
    const [scene, rows] = pool[Math.floor(Math.random() * pool.length)];
    seen.add(scene);
    return rows.map(([key, ref, prompt, correct, a, b, c, why, view], i) => ({
      key, scene, id: 'challenge/' + scene + '/' + i, prompt, correct, why, view,
      choices: shuffle([correct, a, b, c]), reference: references[ref]
    }));
  }

  const pictures = {
    coeur: ['Le cœur', 46, 34, 'Je travaille sans pause, même quand tu dors.', 'Les gros vaisseaux au sommet et la pointe dirigée vers le bas permettent de reconnaître le cœur.'],
    cerveau: ['Le cerveau', 50, 37, 'Je rassemble tes souvenirs et tes sensations.', 'Les nombreux plis du cortex donnent au cerveau son relief caractéristique.'],
    poumons: ['Les poumons', 30, 45, 'Nous changeons de volume à chaque inspiration.', 'La trachée se divise en deux bronches, une pour chaque poumon.'],
    oeil: ['L’œil', 43, 40, 'Je m’adapte à la lumière qui entre en moi.', 'Dans cette coupe de rétine, les cellules sensibles à la lumière sont organisées en couches.'],
    rein: ['Le rein', 48, 41, 'Je filtre ton sang et règle la quantité d’eau que ton corps conserve.', 'La forme de haricot et les petits conduits qui convergent vers le centre sont des indices.'],
    estomac: ['L’estomac', 72, 53, 'Je brasse ce que tu viens d’avaler.', 'Sa forme de poche incurvée est caractéristique. Au-dessus, on distingue l’arrivée de l’œsophage.'],
    foie: ['Le foie', 51, 40, 'Je mets du glucose en réserve après les repas.', 'Ce grand organe brun rougeâtre présente un lobe droit plus volumineux que le gauche.'],
    oreille: ['L’oreille interne', 48, 44, 'Quand tu tournes la tête, je participe à ton équilibre.', 'La spirale de la cochlée et les trois boucles des canaux semi-circulaires appartiennent à l’oreille interne.']
  };

  const themes = Object.keys(bank);
  const organs = Object.keys(pictures);
  function shuffle(items, random = Math.random) {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function card(key, i, random = Math.random) {
    const row = bank[key][i];
    return {key, id: key + i, prompt: row[0], correct: row[1], why: row[5], choices: shuffle(row.slice(1, 5), random)};
  }
  function dayNumber(now = new Date()) {
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  }
  // Deal 12 daily rounds of 5 distinct themes. Every card appears once per cycle.
  function daily(day = dayNumber()) {
    const cycle = Math.floor(day / themes.length);
    let seed = cycle + 13;
    const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    const order = shuffle(themes, random);
    const decks = order.map(key => shuffle(bank[key].map((_, i) => card(key, i, random)), random));
    const start = (day % themes.length) * 5;
    return Array.from({length: 5}, (_, i) => {
      const n = start + i;
      return decks[n % themes.length][Math.floor(n / themes.length)];
    });
  }
  function themed(key) {
    return shuffle(bank[key].map((_, i) => card(key, i)));
  }
  function sample(pool, seen) {
    const fresh = [], used = [];
    for (const q of pool) (seen.has(q.id) ? used : fresh).push(q);
    if (fresh.length < 5) seen.clear();
    const round = [...shuffle(fresh), ...shuffle(used)].slice(0, 5);
    round.forEach(q => seen.add(q.id));
    return round;
  }
  function mixed(seen) {
    return sample(themes.flatMap(themed), seen);
  }
  function zoom(seen) {
    return sample(organs.map(key => {
      const [correct, x, y, clue, why] = pictures[key];
      const other = shuffle(organs.filter(k => k !== key)).slice(0, 3).map(k => pictures[k][0]);
      return {id: key, key, correct, x, y, why, clue, prompt: 'Quel organe se cache derrière ce détail ?', choices: shuffle([correct, ...other])};
    }), seen);
  }
  function review(errors) {
    return shuffle(errors).map(q => ({...q, choices: shuffle(q.choices)}));
  }
  return {themes, organs, daily, dayNumber, themed, mixed, zoom, challenge, review};
})();
