"""Localized controller troubleshooting guide. Validated sources, not a hardware diagnosis.
Integrate with the canonical page generator and existing no-count analytics; do not
publish new route events as 'home'. Preserve the current production and metrics.
"""
paths = ('/manette-bluetooth-non-detectee/', '/en/controller-not-detected/')
fr = (
    'Manette Bluetooth non détectée sur Android ou PC',
    'Ta manette <em>ne répond pas ?</em>',
    'Connectée mais invisible dans le jeu ? Vérifie la connexion, puis les commandes dans ton navigateur, sans application ni compte.',
    (
        ('1. Ton téléphone ou ton PC ne voit pas la manette',
         'Charge ta manette. Active le Bluetooth et rapproche-la de ton appareil. Mets-la dans le mode d’association indiqué par son fabricant. Sur Android, ouvre les paramètres Bluetooth et cherche un nouvel appareil. Sur Windows, ouvre Paramètres, puis Bluetooth et appareils, et ajoute un appareil. Si la manette était déjà associée mais ne se reconnecte pas, oublie uniquement cette manette, puis associe-la de nouveau. Les intitulés varient selon le système.'),
        ('2. Elle apparaît connectée, mais PadClair ne la détecte pas',
         'Ouvre le test gratuit dans un onglet au premier plan. Appuie franchement sur un bouton, puis bouge un stick. La connexion Bluetooth seule ne suffit pas toujours à rendre les commandes accessibles au navigateur. Si rien ne réagit, vérifie le mode PC ou Android prévu pour ta manette, puis essaie un autre navigateur compatible. Sur une console portable Windows, si le stick déplace le pointeur mais que le test ne réagit pas, vérifie si l’appareil propose un mode Manette de jeu. Sur les ROG Ally, essaie temporairement ce mode dans le Centre de commande, reviens à l’onglet du test et appuie sur un bouton. Remets le mode Auto ensuite si tu utilisais des profils par jeu.'),
        ('3. Essaie aussi le câble USB',
         'Si ton modèle le permet, utilise un câble USB qui transmet des données, pas seulement la charge. Sur téléphone, le port ou l’adaptateur doit prendre en charge les accessoires USB. Si une coque gêne une manette à branchement direct, retire-la sans forcer le connecteur. Compare USB et Bluetooth, une liaison à la fois, puis recommence le test.'),
        ('4. PadClair réagit, mais pas ton jeu',
         'Teste chaque direction, les boutons et les gâchettes. Si les commandes réagissent ici, le navigateur les reçoit. Vérifie alors les commandes et le profil de manette dans le jeu ou l’émulateur : certaines applications ne reconnaissent pas tous les modes. Dans Steam, vérifie d’abord que la manette apparaît dans les réglages de manette, puis consulte la configuration Steam Input du jeu concerné. Les profils peuvent être différents d’un jeu à l’autre. Ce résultat ne garantit ni la compatibilité avec un jeu ni le fonctionnement de toutes les fonctions de la manette.'),
        ('Exemple : DualSense de PS5',
         'Pour la première association avec un appareil compatible, éteins la manette et débranche le câble USB. Maintiens Création et PS jusqu’au clignotement lumineux, puis sélectionne la manette dans les paramètres Bluetooth. Les systèmes et fonctions pris en charge varient : consulte le guide officiel PlayStation ci-dessous.')
    )
)
en = (
    'Bluetooth controller not detected on Android or PC',
    'Controller <em>not responding?</em>',
    'Connected but invisible to your game? Check the connection, then test inputs in your browser. Free, no app or account.',
    (
        ('1. Your phone or PC cannot find the controller',
         'Charge the controller. Turn on Bluetooth and keep the devices close together. Use the pairing mode described by the manufacturer. On Android, open Bluetooth settings and look for a new device. On Windows, open Settings, then Bluetooth & devices, and add a device. If a previously paired controller will not reconnect, remove only that controller and pair it again. Menu names vary by system.'),
        ('2. It shows as connected but PadClair cannot detect it',
         'Open the free test in a foreground browser tab. Press a button firmly, then move a stick. Bluetooth pairing alone may not expose controller inputs to a browser. If nothing responds, check the manufacturer’s PC or Android mode, then try another compatible browser. On a Windows handheld, if the stick moves the pointer but the test does not respond, check whether the device has a Gamepad mode. On ROG Ally devices, try it temporarily in Command Center, return to the test tab, and press a button. Switch back to Auto afterwards if you use per-game profiles.'),
        ('3. Try USB too',
         'If the controller supports it, use a USB data cable rather than a charge-only cable. A phone port or adapter must support USB accessories. If a phone case obstructs a direct plug-in controller, remove the case without forcing the connector. Compare USB and Bluetooth separately, then repeat the test.'),
        ('4. PadClair responds but your game does not',
         'Check each direction, button and trigger. If inputs respond here, the browser receives them. Next, check the controller profile and mappings in the game or emulator: some apps do not understand every input mode. In Steam, first check whether the controller appears in its controller settings, then review the Steam Input configuration for the affected game. Profiles may differ between games. This is not a guarantee of game compatibility or of every controller feature.'),
        ('Example: PS5 DualSense',
         'For an initial pairing with a compatible device, switch the controller off and unplug its USB cable. Hold Create and PS until the light flashes, then select the controller in Bluetooth settings. Supported systems and features vary; see the official PlayStation guide below.')
    )
)
sources = {
    'fr': (
        ('Aide Android : appareils Bluetooth', 'https://support.google.com/android/answer/9417604?hl=fr'),
        ('Microsoft : résolution des problèmes Bluetooth', 'https://support.microsoft.com/fr-fr/windows/hardware/bluetooth/fix-bluetooth-problems-in-windows'),
        ('PlayStation : associer une DualSense', 'https://www.playstation.com/fr-fr/support/hardware/pair-dualsense-controller-bluetooth/'),
        ('MDN : accès du navigateur aux commandes', 'https://developer.mozilla.org/fr/docs/Web/API/Gamepad_API/Using_the_Gamepad_API'),
        ('ASUS : questions fréquentes ROG Ally', 'https://rog.asus.com/fr/support/faq/1050046/'),
        ('ASUS : Armoury Crate SE et modes de contrôle', 'https://rog.asus.com/fr/support/faq/1050220/'),
        ('Steamworks : guide Steam Input pour les joueurs', 'https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_players?l=french'),
    ),
    'en': (
        ('Android Help: Bluetooth devices', 'https://support.google.com/android/answer/9417604?hl=en'),
        ('Microsoft: fix Bluetooth problems in Windows', 'https://support.microsoft.com/en-us/windows/hardware/bluetooth/fix-bluetooth-problems-in-windows'),
        ('PlayStation: pair your DualSense controller', 'https://www.playstation.com/en-us/support/hardware/pair-dualsense-controller-bluetooth/'),
        ('MDN: browser access to gamepad inputs', 'https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API'),
        ('ASUS: ROG Ally frequently asked questions', 'https://rog.asus.com/us/support/faq/1050046/'),
        ('ASUS: Armoury Crate SE and control modes', 'https://rog.asus.com/us/support/faq/1050220/'),
        ('Steamworks: Steam Input getting started for players', 'https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_players'),
    )
}
next_steps = {
    'fr': (('Tester toutes les commandes gratuitement', '/'), ('Mesurer un stick qui dérive', '/test-drift-manette/'), ('Vérifier les doubles appuis', '/double-appui-manette/'), ('Contrôler une manette d’occasion', '/tester-manette-occasion/')),
    'en': (('Test all controller inputs for free', '/en/'), ('Check stick drift', '/en/stick-drift-test/'), ('Check double inputs', '/en/double-input-test/'), ('Inspect a used controller', '/en/used-controller-check/'))
}
