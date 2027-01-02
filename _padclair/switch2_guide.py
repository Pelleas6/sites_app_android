"""Specific diagnostic for Ultimate 2C Wireless + USB Wireless Adapter 2, not a confirmed fix."""
from content import routes
paths = ('/ultimate-2c-switch-2-boutons-absents/', '/en/ultimate-2c-switch-2-missing-buttons/')
labels = ('Ultimate 2C / Switch 2', 'Ultimate 2C / Switch 2')
section_titles = ('Isole le problème, une liaison à la fois', 'Isolate the issue one connection at a time')
fr = (
    '8BitDo Ultimate 2C sur Switch 2 : boutons absents avec Adapter 2',
    'Ultimate 2C sur Switch 2 : certains boutons sont absents ?',
    'Diagnostic documenté — résolution physique non confirmée. Si les commandes de menu ne répondent pas via le USB Wireless Adapter 2, compare les entrées sur PC et la console avant de conclure à un défaut ou de modifier un profil.',
    [
        ('1. Identifie les deux appareils', 'Vérifie les inscriptions : Ultimate 2C Wireless (pas Ultimate 2C Bluetooth ni Ultimate 2 Wireless) et USB Wireless Adapter 2, distinct du récepteur 2,4 GHz livré avec la manette. La fiche de la manette annonce Windows et Android ; celle de l’adaptateur annonce Switch 2 à partir de la version système 20.1.1. Cela ne garantit pas chaque combinaison de mode et de bouton. Note le mode de liaison et les versions connues.'),
        ('2. Vérifie les boutons sur PC', 'Branche la manette directement avec un câble de données sur Windows, ouvre le test gratuit dans l’onglet actif et appuie sur un bouton pour la détecter. Presse séparément View et Menu, puis relâche. Note les commandes affichées. Si le navigateur présente un mapping brut, observe les numéros qui changent sans leur attribuer un nom physique. Ne conclus pas à une panne si une commande système n’est pas exposée au navigateur.'),
        ('3. Compare les commandes sur Switch 2', 'Avec la liaison via l’adaptateur, ouvre les paramètres de la console, rubrique Manettes et accessoires, puis le test des boutons dans les tests des dispositifs d’entrée. Vérifie + et −. HOME et Capture sont exclus de ce test Nintendo : essaie leurs fonctions normales séparément, sans diffuser de capture. Note ce qui répond réellement. Un bouton absent du test Nintendo n’est pas une preuve de défaut.'),
        ('4. Distingue logiciel de manette et logiciel de l’adaptateur', 'Le logiciel Ultimate dédié au USB Adapter 2 ne reconnaît pas nécessairement toutes les manettes associées ; sa documentation cite des modèles Xbox, PlayStation et Switch Pro et précise que les fonctions varient. Ne suppose pas que l’Ultimate 2C dispose du remappage logiciel des quatre commandes. Consulte les notices des deux références. Si la manette fonctionne directement sur PC mais que les fonctions ne sont pas disponibles sur la console, conserve les résultats et consulte le support 8BitDo avec les modèles et modes exacts. Aucune mise à jour, calibration ou réparation n’a été validée ici.'),
    ],
)
en = (
    '8BitDo Ultimate 2C on Switch 2: missing buttons with Adapter 2',
    'Ultimate 2C on Switch 2: missing buttons?',
    'Documented troubleshooting — physical resolution unconfirmed. When menu controls do not respond through USB Wireless Adapter 2, compare PC and console inputs before assuming a defect or changing a profile.',
    [
        ('1. Identify both devices', 'Check the labels: Ultimate 2C Wireless (not Ultimate 2C Bluetooth or Ultimate 2 Wireless) and USB Wireless Adapter 2, separate from the controller’s included 2.4 GHz receiver. The controller page lists Windows and Android; the adapter page lists Switch 2 from system version 20.1.1. This is not a guarantee for every button and connection mode. Note the connection mode and known versions.'),
        ('2. Check the buttons on PC', 'Connect the controller directly to Windows with a data cable, open the free test in the active tab and press a button to detect it. Press View and Menu separately, then release them. Note the displayed inputs. If the browser shows raw mapping, observe the numbers that change without assigning physical labels. A system control missing from the browser is not proof of failure.'),
        ('3. Compare controls on Switch 2', 'With the adapter connected, open the console’s controller and accessory settings and find the controller button test within the input-device tests. Check + and −. Nintendo excludes HOME and Capture from that test: try their ordinary system functions separately, without sharing a capture. Note which controls actually respond. Absence from the native test does not prove a defect.'),
        ('4. Distinguish controller and adapter software', 'Ultimate Software for USB Adapter 2 may not recognise every paired controller; its documentation lists Xbox, PlayStation and Switch Pro models and says functions vary. Do not assume that Ultimate 2C supports software remapping of the four controls. Check the documentation for both exact models. If direct PC input works but console functions are missing, retain the findings and consult 8BitDo support with the exact models and modes. No firmware update, calibration or repair has been validated here.'),
    ],
)
sources = {
    'fr': [('8BitDo — Ultimate 2C Wireless','https://www.8bitdo.com/ultimate-2c-wireless-controller/'),('8BitDo — USB Wireless Adapter 2','https://www.8bitdo.com/usb-wireless-adapter-2/'),('8BitDo — logiciel de l’adaptateur','https://support.8bitdo.com/ultimate/usb-adapter-2.html'),('Nintendo — test des boutons Switch 2','https://www.nintendo.com/fr-be/Assistance/Depannage/Comment-tester-les-boutons-de-la-manette-sur-la-Nintendo-Switch-2-2888008.html')],
    'en': [('8BitDo — Ultimate 2C Wireless','https://www.8bitdo.com/ultimate-2c-wireless-controller/'),('8BitDo — USB Wireless Adapter 2','https://www.8bitdo.com/usb-wireless-adapter-2/'),('8BitDo — adapter software','https://support.8bitdo.com/ultimate/usb-adapter-2.html'),('Nintendo — Switch 2 button test','https://www.nintendo.com/en-gb/Support/Troubleshooting/How-to-Test-the-Controller-Buttons-on-Nintendo-Switch-2-2888008.html')],
}
next_steps = {'fr': [('Test complet',routes['home'][0]),('Guide connexion','/manette-bluetooth-non-detectee/'),('Solutions manettes','/solutions/')], 'en':[('All controls',routes['home'][1]),('Connection guide','/en/controller-not-detected/'),('Controller troubleshooting','/en/solutions/')]}
