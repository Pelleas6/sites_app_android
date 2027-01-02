"""Specific diagnostic for M30 Bluetooth in Blue Revolver on Bazzite, not a verified fix."""
from content import routes
paths = ('/m30-bazzite-croix-blue-revolver/', '/en/m30-bazzite-blue-revolver-dpad/')
labels = ('M30 et Bazzite', 'M30 and Bazzite')
section_titles = ('Compare les entrées sans quitter inutilement D-input', 'Compare inputs without unnecessarily leaving D-input')
fr = (
    '8BitDo M30 : croix inactive dans Blue Revolver sur Bazzite',
    'M30 : la croix ne répond pas dans Blue Revolver sur Bazzite ?',
    'Diagnostic documenté — résolution physique non confirmée. Si le M30 Bluetooth fonctionne sous Linux Mint, mais que sa croix reste inactive dans Blue Revolver sous Bazzite en D-input, localise d’abord où le signal cesse d’être reconnu.',
    [
        ('1. Vérifie la variante et garde le mode de départ', 'Le M30 Bluetooth n’est pas le M30 à récepteur 2,4 GHz. Vérifie la référence et les témoins du mode d’après la FAQ 8BitDo. Garde D-input si c’est le mode que tu souhaites utiliser. Note la liaison, le système, le jeu et le profil Steam actuel ; ne réinitialise pas tous les réglages.'),
        ('2. Compare dans Steam et dans le jeu', 'Dans les réglages de manette de Steam, vérifie que le M30 apparaît. Si le test des entrées est disponible, examine haut, bas, gauche et droite séparément, avec retour au repos. Puis répète dans Blue Revolver et note ce qui diffère. Consulte le profil Steam Input du jeu et distingue la configuration propre à ce titre des réglages généraux. Ne suppose pas qu’un profil différent réparera le problème.'),
        ('3. Observe le signal dans le navigateur', 'Sur le même PC, dans l’onglet actif du test, sélectionne la manette détectée. Vérifie les quatre directions et le relâchement. En mode brut, regarde si un bouton numéroté ou un axe varie ; la disposition peut différer de celle de Steam. Note les valeurs avant de quitter l’onglet. Une réaction ici montre seulement ce que le navigateur reçoit, pas que le jeu reçoit la même entrée.'),
        ('4. Compare une seule différence à la fois', 'Si la notice et ton appareil permettent une liaison USB de données, refais les mêmes gestes par câble après avoir noté la liaison initiale. Vérifie que le mode reste comparable. Puis compare sous Mint en gardant autant que possible la même manette, le même mode, le même jeu et le même profil. Si seules certaines directions manquent dans un environnement, transmets ces observations à l’assistance du logiciel ou du fabricant. Aucune cause matérielle, correction de pilote ou solution Steam/Bazzite n’est confirmée.'),
    ],
)
en = (
    '8BitDo M30 D-pad not working in Blue Revolver on Bazzite',
    'M30 D-pad not responding in Blue Revolver on Bazzite?',
    'Documented troubleshooting — physical resolution unconfirmed. If the M30 Bluetooth works on Linux Mint but its D-pad is inactive in Blue Revolver on Bazzite in D-input mode, first identify where the input stops being recognised.',
    [
        ('1. Identify the variant and keep the original mode', 'M30 Bluetooth is not the M30 with a 2.4 GHz receiver. Check the model and mode indicators against the 8BitDo FAQ. Keep D-input if that is the mode you need. Note the connection, system, game and current Steam profile; do not reset every setting.'),
        ('2. Compare Steam and the game', 'In Steam’s controller settings, verify that the M30 appears. If input testing is available, check up, down, left and right separately, releasing after each press. Repeat inside Blue Revolver and note the difference. Review that game’s Steam Input profile and distinguish its configuration from general settings. Do not assume another profile will fix the issue.'),
        ('3. Observe browser-visible input', 'On the same PC, open the test in the active tab and select the detected controller. Check all four directions and release each one. With raw mapping, look for a numbered button or axis change; its mapping may differ from Steam. Write down the readings before leaving the tab. A response here only establishes what the browser receives, not that the game receives the same input.'),
        ('4. Change only one variable at a time', 'If the manual and your device support a USB data connection, record the original connection and repeat the same movements by cable. Check whether the mode stays comparable. Then compare on Mint, keeping the controller, mode, game and profile as similar as possible. If particular directions fail only in one environment, share those findings with the software or manufacturer’s support. No hardware diagnosis, driver fix or Steam/Bazzite solution has been confirmed.'),
    ],
)
sources = {
    'fr': [('8BitDo — FAQ M30 Bluetooth','https://support.8bitdo.com/faq/m30-bluetooth-controller.html'),('Steam — configuration par jeu','https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_players?l=french'),('MDN — API Gamepad','https://developer.mozilla.org/fr/docs/Web/API/Gamepad_API/Using_the_Gamepad_API')],
    'en': [('8BitDo — M30 Bluetooth FAQ','https://support.8bitdo.com/faq/m30-bluetooth-controller.html'),('Steam — per-game configuration','https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_players'),('MDN — Gamepad API','https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API')],
}
next_steps = {'fr': [('Test complet',routes['home'][0]),('Guide connexion','/manette-bluetooth-non-detectee/'),('Solutions manettes','/solutions/')], 'en':[('All controls',routes['home'][1]),('Connection guide','/en/controller-not-detected/'),('Controller troubleshooting','/en/solutions/')]}
