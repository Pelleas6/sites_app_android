"""Documented troubleshooting, not a confirmed hardware fix."""
paths = ('/stick-droit-fige-windows-android/', '/en/right-stick-stuck-windows-android/')
labels = ('Stick figé sur Windows', 'Right stick stuck on Windows')
section_titles = ('Diagnostic documenté — résolution physique non confirmée', 'Documented troubleshooting — physical resolution unconfirmed')
fr = (
    'Stick droit figé sur Windows mais normal sur Android : vérifier le mode',
    'Stick droit figé sur Windows, mais normal sur Android ?',
    'Un écart entre deux appareils invite à vérifier le mode de la manette et la manière dont ses entrées sont reçues, avant de conclure à une panne. Ce diagnostic documenté ne constitue pas une réparation vérifiée.',
    (
        ('1. Comparer les mêmes mouvements',
         'Ouvre le test complet sur Android puis sur Windows, en gardant l’onglet au premier plan. Appuie sur un bouton et choisis la même manette. Déplace doucement le stick droit dans les quatre directions et relâche-le. Note les axes qui réagissent ou restent figés, la liaison utilisée et le mode de la manette. Avant de quitter l’onglet, note les valeurs ou prends une capture ; les mesures ne sont pas conservées automatiquement. Répète le même geste sur chaque appareil.'),
        ('2. Vérifier le mode du modèle exact',
         'Lis le modèle sur l’étiquette puis consulte sa notice. Si c’est bien une Outlaw Nava, la page 2 de sa notice décrit un changement de mode par deux pressions sur Power : vert pour le mode standard iOS/Android/Xbox, bleu pour Direct Play Android avec application, rouge pour Switch. Pour remettre la manette en appairage, la notice indique de maintenir les boutons Windows et Share jusqu’au clignotement. Elle ne précise pas quel mode corrige ce symptôme sous Windows. Note le mode initial, ne change que le mode ou la liaison à la fois, puis recommence le test. La fiche du modèle annonce la compatibilité PC mais ne garantit pas ce résultat dans ton navigateur.'),
        ('3. Comparer la réception sous Windows',
         'Ferme temporairement les outils de remappage ouverts si tu peux les rétablir ensuite. Si les contrôles de manette de Windows sont disponibles, observe aussi les mouvements dans cet outil. Windows peut exposer des contrôles différemment selon l’interface utilisée, notamment XInput et DirectInput. Dans PadClair, vérifie si la disposition est standard ; en mode brut, compare les axes numérotés qui varient sans leur attribuer un stick par défaut. Reviens au mode habituel après l’essai.'),
        ('4. Décider de la suite sans conclure trop vite',
         'Si le stick répond dans le navigateur, mais pas dans le jeu, consulte les réglages de ce jeu et le guide de connexion. Si une entrée reste figée dans plusieurs contrôles compatibles, même après vérification de la notice, communique tes observations au support du fabricant ou au vendeur pour la garantie. Ce parcours n’a pas été validé physiquement sur la Nava ; aucun correctif de firmware, démontage ni calibrage spécifique n’a été testé.'),
    )
)
en = (
    'Right stick stuck on Windows but normal on Android? Check the controller mode',
    'Right stick stuck on Windows but normal on Android?',
    'A difference between devices is a reason to compare the controller mode and received inputs before assuming hardware failure. This documented troubleshooting is not a verified repair.',
    (
        ('1. Compare the same movements',
         'Open the full test on Android and then Windows, keeping the tab in the foreground. Press a button and select the same controller. Slowly move the right stick in four directions and release it. Record the axes that respond or remain stuck, the connection and the controller mode. Write down readings or take a screenshot before leaving the tab; readings are not saved automatically. Repeat the same movement on each device.'),
        ('2. Check the mode of the exact model',
         'Read the model on the label and consult its instructions. If it is indeed an Outlaw Nava, page 2 of its manual describes switching modes by pressing Power twice: green is the standard iOS/Android/Xbox mode, blue is Android Direct Play with an app, and red is Switch mode. For pairing, the manual says to hold Windows and Share until the indicator flashes. It does not specify which mode fixes this Windows symptom. Note your initial mode, change only the mode or connection at a time, then repeat the test. The product page lists PC compatibility but does not guarantee this outcome in your browser.'),
        ('3. Compare the inputs received by Windows',
         'Temporarily close any remapping tools you can restore afterwards. If Windows controller controls are available, observe the movements there too. Windows may expose inputs differently depending on the interface, including XInput and DirectInput. In PadClair, check whether the layout is standard; in raw mode, compare the numbered axes that change without assigning them to a stick by default. Restore your usual mode after the trial.'),
        ('4. Decide what to do next without jumping to conclusions',
         'If the stick works in the browser but not in the game, check that game’s settings and the connection guide. If the input remains stuck in multiple compatible checks after reviewing the manual, share your observations with manufacturer support or the seller for warranty help. This procedure has not been physically validated on a Nava; no model-specific firmware fix, disassembly or calibration has been tested.'),
    )
)
sources = {
    lang: [(manual, 'https://cdn.outlawgaming.in/docs/outlaw_nava_manual.pdf'),
           (product, 'https://www.outlawgamingindia.com/products/nava'),
           ('MDN — Gamepad API', 'https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API'),
           ('Microsoft — DirectInput / XUSB', 'https://learn.microsoft.com/en-us/windows/win32/xinput/directinput-and-xusb-devices')]
    for lang, manual, product in [('fr','Outlaw — notice Nava (page 2)','Outlaw — fiche Nava'),('en','Outlaw — Nava manual (page 2)','Outlaw — Nava product information')]
}
next_steps = {
    'fr': [('Test complet','/'),('Guide de connexion','/manette-bluetooth-non-detectee/'),('Test du drift','/test-drift-manette/'),('Solutions manettes','/solutions/')],
    'en': [('All controls','/en/'),('Connection guide','/en/controller-not-detected/'),('Stick drift test','/en/stick-drift-test/'),('Controller troubleshooting','/en/solutions/')]
}
