"""Original bilingual guide to browser-visible trigger inputs, not mechanical diagnosis."""
paths = ('/gachette-manette-ne-repond-pas/', '/en/controller-trigger-test-guide/')
labels = ('Guide gâchettes', 'Trigger guide')
section_titles = ('Vérifie les gâchettes étape par étape', 'Check the triggers step by step')
fr = (
    'Gâchette de manette qui ne répond pas : test L2/R2 et LT/RT',
    'Une gâchette qui ne répond pas ?',
    'Vérifie les entrées L2/R2 ou LT/RT reçues par ton navigateur, pas la résistance physique de la gâchette. Test gratuit, sans compte.',
    (
        ('1. Observe les valeurs réellement reçues',
         'Lance le test complet avec ta manette réelle, l’onglet au premier plan. Appuie sur un bouton et sélectionne le bon appareil si plusieurs sont détectés. En disposition standard, repère les jauges L2/R2 dans le test. Presse lentement chaque gâchette jusqu’à sa position habituelle de pression complète, puis relâche-la. Répète trois fois et note toi-même les valeurs affichées au repos, en pression complète et pendant le mouvement. PadClair affiche la valeur actuelle normalisée en pourcentage, pas un historique automatique. En mode brut, repère le numéro du bouton actif ou l’axe qui varie, sans supposer qu’il représente L2/R2. Si tu ne peux pas identifier l’entrée, consulte l’outil ou la documentation du fabricant.'),
        ('2. Une gâchette numérique peut afficher seulement 0 ou 100',
         'Une entrée numérique indique surtout l’activation et le relâchement ; une entrée analogique peut varier progressivement. Un passage direct de 0 à 100 peut être normal selon le modèle, la liaison et le mode choisis. Par exemple, SCUF distingue les gâchettes adaptatives des Reflex/Pro et les gâchettes instantanées du Reflex FPS. Sur l’Ultimate 2 Wireless, 8BitDo propose un mode linéaire et un mode tactile. Vérifie la notice exacte de ta manette : ces exemples ne garantissent pas la manière dont ton navigateur recevra ses entrées.'),
        ('3. Si la valeur reste active, plafonne ou varie de façon inattendue',
         'Refais le contrôle avec le même appareil, la même connexion, le même navigateur et le même profil. Vérifie les modes et, si ton modèle en possède, les butées de gâchettes conformément à la notice. Sur DualSense Edge, PlayStation Accessories permet notamment de régler la zone inerte des gâchettes et de changer de profil. Si un profil par défaut est prévu, tu peux comparer sans écraser ton profil habituel ; rétablis-le ensuite. Avant de quitter l’onglet pour modifier un réglage, note les valeurs ou fais une capture. Reviens ensuite dans le test et répète les mêmes gestes avec le même appareil et le même mode de connexion. Il n’existe pas de seuil universel permettant de déclarer une gâchette en panne à partir de cette seule jauge.'),
        ('4. La jauge réagit, mais pas ton jeu',
         'Vérifie les commandes et le profil du jeu, notamment Steam Input le cas échéant (voir le guide de connexion ci-dessous). Essaie aussi un jeu compatible distinct. Le navigateur n’évalue ni la course physique, ni la résistance, ni les effets haptiques. Si le problème se reproduit sur plusieurs appareils ou liaisons compatibles, consulte l’assistance du constructeur. Ce test n’établit pas un diagnostic mécanique ni une compatibilité garantie.'),
    )
)
en = (
    'Controller trigger not responding: L2/R2 and LT/RT check',
    'Trigger not responding?',
    'Check L2/R2 or LT/RT inputs received by your browser, not the physical trigger resistance. Free test, no account.',
    (
        ('1. Observe the actual input values',
         'Start the full test with your real controller and keep the tab in the foreground. Press a button and select the correct device if several are detected. With a standard layout, find the L2/R2 gauges in the test. Squeeze each trigger slowly to its usual fully pressed position, then release it. Repeat three times and manually note the displayed values at rest, fully pressed and throughout the movement. PadClair shows the current normalized value as a percentage, not an automatic history. In raw mode, look for the active button number or changing numbered axis without assuming it represents L2/R2. If you cannot identify the input, consult the manufacturer’s tool or documentation.'),
        ('2. Digital triggers may show only 0 or 100',
         'A digital input primarily shows activation and release; an analog input can change gradually. A jump from 0 to 100 may be normal depending on the model, connection and selected mode. For example, SCUF distinguishes the adaptive triggers of the Reflex/Pro from the instant triggers of the Reflex FPS. The 8BitDo Ultimate 2 Wireless offers a linear and a tactile trigger mode. Check your exact model’s instructions: these examples do not guarantee what your browser will receive.'),
        ('3. If the value stays active, plateaus or changes unexpectedly',
         'Repeat the check with the same device, connection, browser and profile. Check the trigger modes and any trigger stops according to your model’s instructions. For DualSense Edge, PlayStation Accessories offers trigger deadzone settings and profile switching. If a default profile is available, compare without overwriting your usual profile, then restore it afterwards. Before leaving the tab to change a setting, write down the readings or take a screenshot. Then return to the test and repeat the same movements on the same device and connection mode. There is no universal threshold for declaring a trigger faulty from this gauge alone.'),
        ('4. The gauge responds but your game does not',
         'Review the game’s controls and profile, including Steam Input where appropriate (see the connection guide below). Try another compatible game separately. The browser does not measure physical travel, resistance or haptic effects. If the symptom persists across compatible devices or connections, consult the manufacturer’s support. This test is not a mechanical diagnosis or guarantee of compatibility.'),
    )
)
sources = {
    'fr': (
        ('MDN : valeur normalisée de GamepadButton (anglais)', 'https://developer.mozilla.org/en-US/docs/Web/API/GamepadButton/value'),
        ('PlayStation : paramètres et profils DualSense Edge', 'https://www.playstation.com/fr-fr/support/hardware/set-up-edge-pc/'),
        ('8BitDo : modes de gâchettes Ultimate 2 Wireless (anglais)', 'https://www.8bitdo.com/ultimate-2-wireless-controller/'),
        ('SCUF : types de gâchettes Reflex (anglais)', 'https://customercare.scufgaming.com/hc/en-us/articles/4415749026061-FAQ-Are-the-triggers-on-SCUF-Reflex-adjustable'),
    ),
    'en': (
        ('MDN: normalized GamepadButton value', 'https://developer.mozilla.org/en-US/docs/Web/API/GamepadButton/value'),
        ('PlayStation: DualSense Edge settings and profiles', 'https://www.playstation.com/en-us/support/hardware/set-up-edge-pc/'),
        ('8BitDo: Ultimate 2 Wireless trigger modes', 'https://www.8bitdo.com/ultimate-2-wireless-controller/'),
        ('SCUF: Reflex trigger types', 'https://customercare.scufgaming.com/hc/en-us/articles/4415749026061-FAQ-Are-the-triggers-on-SCUF-Reflex-adjustable'),
    )
}
next_steps = {
    'fr': (('Tester toutes les commandes gratuitement', '/'), ('Manette non détectée : guide de connexion', '/manette-bluetooth-non-detectee/'), ('Contrôler une manette d’occasion', '/tester-manette-occasion/')),
    'en': (('Test all controller inputs for free', '/en/'), ('Controller not detected: connection guide', '/en/controller-not-detected/'), ('Inspect a used controller', '/en/used-controller-check/'))
}
link_labels = ('Gâchette qui ne répond pas : comment la tester ?', 'Trigger not responding: how to check it?')

# Manufacturer-documented behaviour, not a physical test of an individual unit.
edge_anchors = ('dualsense-edge-effet-gachette', 'dualsense-edge-trigger-effect')
edge_titles = ('DualSense Edge : effet adaptatif absent', 'DualSense Edge: no adaptive trigger effect')
edge_notes = (
    'Si la jauge L2/R2 réagit mais que tu ne ressens plus d’effet adaptatif, vérifie les curseurs arrière de ta DualSense Edge. En course courte ou moyenne, l’effet est désactivé. Essaie la course longue dans un jeu compatible. PadClair montre l’entrée, pas la résistance.',
    'If the L2/R2 gauge responds but you no longer feel the adaptive effect, check the rear trigger stop sliders on your DualSense Edge. The effect is disabled in the short or medium travel position. Try the long travel position in a compatible game. PadClair shows the input, not the resistance.'
)
