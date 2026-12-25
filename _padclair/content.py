# title, headline, intro, headings and actionable instructions.
routes={'home':('/','/en/'),'drift':('/test-drift-manette/','/en/stick-drift-test/'),'press':('/double-appui-manette/','/en/double-input-test/'),'used':('/tester-manette-occasion/','/en/used-controller-check/')}
fr={
'home':('Test de manette en ligne sur Android et PC · Bluetooth et USB','Teste ta <em>manette.</em>','Teste les boutons, gâchettes, doubles appuis et le drift des sticks. Gratuit, sans compte ni installation.',()),
'drift':('Test de drift de manette · Mesurer le retour au centre','Un stick qui <em>dévie ?</em>','Mesure le décalage quand tu lâches les sticks. Compare les trois derniers essais sur le même appareil.',(
('Pars du repos','Pose la manette sur une table. Fais un tour lent avec le stick gauche, relâche-le et lance la mesure de deux secondes. Laisse la manette immobile.'),
('Vérifie la répétabilité','Recommence après avoir relâché le stick depuis la droite puis depuis la gauche. Fais ensuite la même chose avec le stick droit. Le tableau conserve les trois dernières mesures sur cette page.'),
('Lis les résultats','Si X vaut −4 % et Y vaut +2 %, le maximum retenu à cet instant est 4 %. Une pointe isolée ne mesure pas une dérive continue. Observe aussi si l’axe reste décalé dans le même sens au repos.'),
('Compare dans le jeu','Essaie plusieurs réglages de zone morte dans ton jeu. Monte d’un cran à la fois jusqu’à supprimer le mouvement involontaire. Garde le réglage le plus bas qui convient et vérifie que les petits mouvements sont toujours détectés.'))),
'press':('Test de double appui · Bouton de manette qui se répète','Un appui, <em>deux actions ?</em>','Maintiens une touche deux secondes, puis relâche-la. Le compteur de cette touche devrait augmenter d’une unité.',(
('Repars à zéro','Appuie sur une touche pour connecter la manette. Relâche tout, puis touche Effacer. Si tu as plusieurs manettes, sélectionne la bonne avant de commencer.'),
('Compte dix pressions','Presse dix fois la même touche, lentement et complètement. Attends environ une seconde entre les appuis. Vérifie le total de cette touche. Appuie sur Effacer, puis maintiens une seule pression pendant deux secondes. Le compteur doit passer de 0 à 1 et y rester pendant l’appui.'),
('Isole le problème','Un appui continu doit rester à un. S’il en donne plusieurs, désactive le mode turbo ou les macros si ta manette en propose. Refais la même série en USB et en Bluetooth dans le même navigateur.'),
('Interprète les écarts','Dix pressions ici et vingt actions dans un menu peuvent indiquer une répétition gérée par le jeu ou une double configuration. Un appui trop bref peut aussi passer entre deux lectures du navigateur. Essaie une autre touche avant de conclure.'))),
'used':('Tester une manette d’occasion avant achat · Fiche gratuite','Une manette <em>d’occasion ?</em>','Essaie les commandes avec le vendeur et garde une fiche de contrôle à imprimer ou à enregistrer en PDF, sans compte.',(
('Boîtier et prises','Regarde les fissures, l’état des capuchons et du port USB. Vérifie que le câble de données ne perd pas le contact pendant une utilisation normale.'),
('Croix et boutons','Essaie chaque direction sans toucher aux diagonales, puis les diagonales. Presse chaque bouton séparément, puis deux à la fois. Vérifie les clics des sticks et les boutons de tranche.'),
('Débattement et repos','Tourne les deux sticks lentement. Vérifie les quatre sens, relâche les sticks et mesure deux fois le retour au centre. Presse doucement chaque gâchette et vérifie que la jauge revient au repos si le modèle est analogique.'),
('Connexion et autonomie','Débranche puis reconnecte la manette. Essaie le mode de liaison que tu utiliseras chez toi. Un essai court ne valide ni l’autonomie réelle ni les vibrations. Confirme les fonctions importantes dans un jeu compatible.')))}
en={
'home':('Gamepad tester online for Android and PC · USB and Bluetooth','Test your <em>controller.</em>','Check buttons, triggers, double inputs and stick drift in your browser. Free, no signup or installation.',()),
'drift':('Stick drift test · Check joystick centring online','Does your stick <em>drift?</em>','Check your sticks at rest. Compare the last three readings on the same device.',(
('Start at rest','Place the pad on a flat surface. Slowly rotate the left stick once and let it go. Start the two-second check and keep your hands off.'),
('Repeat the test','Release the stick from the right and then from the left. Run another test after each release. Try the same sequence on the right stick. This page keeps your last three readings.'),
('Read each result','If X is −4% and Y is +2%, the larger absolute offset at that instant is 4%. A single spike is different from constant drift. Check whether a resting axis stays off-centre in the same direction.'),
('Check your game','Increase the game’s dead zone one step at a time until unwanted movement stops. Keep the lowest setting that works and make sure small intentional movements still register.'))),
'press':('Controller double input test · Check repeated button presses','One press, <em>two actions?</em>','Hold a button for two seconds and release it. Its counter should go up by one.',(
('Start at zero','Press a button to wake the controller. Release everything, then choose Reset. If you have more than one device, select the right one first.'),
('Count ten presses','Press and fully release the same button ten times, about one second apart. Check the count for that button. Reset, then hold it once for two seconds.'),
('Isolate the problem','The count should stay at one throughout a long hold. If it rises, switch off turbo or any macros on your pad. Run the same sequence over USB and Bluetooth in the same browser.'),
('Compare results','Ten presses here and twenty menu actions may point to automatic menu repeat or two active input mappings. Very short taps can fall between browser samples. Try another button before drawing a conclusion.'))),
'used':('Used controller test · Free gamepad inspection checklist','Buying a <em>used pad?</em>','Test it with the seller and keep a printable checklist or save it as a PDF. No account required.',(
('Case and ports','Look for cracks, worn thumb caps and damage to the USB port. Check that the data cable stays connected during normal handling.'),
('D-pad and buttons','Try each direction separately, then diagonals. Press each face button alone, then two together. Check the stick clicks and shoulder buttons.'),
('Travel and rest','Rotate both sticks slowly. Check every direction, let go and run two centring tests. Squeeze each trigger slowly. Check that the gauge returns to rest on models with analogue triggers.'),
('Connection and battery','Disconnect and reconnect the controller. Test the connection you plan to use at home. A short test cannot confirm battery life or vibration. Try important features in a compatible game.')))}
