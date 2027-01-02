"""Bilingual symptom-oriented library: all destinations are existing dedicated routes."""
from content import routes
import connection_guide as connection
import trigger_guide as trigger
import right_stick_guide as stick
import switch2_guide as switch2
import m30_guide as m30

paths = ('/solutions/', '/en/solutions/')
labels = ('Solutions manettes', 'Controller troubleshooting')
seo_titles = ('Dépannage manette : tests et solutions', 'Controller troubleshooting: tests & guides')
descriptions = (
    'Choisis le symptôme de ta manette pour trouver le test ou le guide adapté : connexion, sticks, boutons, gâchettes et achat d’occasion.',
    'Choose your controller symptom to find the appropriate test or guide: connection, sticks, buttons, triggers and used-controller checks.'
)
def cards(i):
    return [
        (routes['home'][i], ('Tester toutes les commandes','Check all controls')[i], ('Observe les boutons, sticks et gâchettes reçus par le navigateur.','See the buttons, sticks and triggers detected by the browser.')[i]),
        (connection.paths[i], ('Manette non détectée','Controller not detected')[i], ('Vérifie la connexion USB ou Bluetooth et le mode de la manette.','Check USB or Bluetooth connection and controller mode.')[i]),
        (routes['drift'][i], ('Stick qui dérive','Stick drift')[i], ('Compare le retour au centre de tes sticks.','Compare how your sticks return to centre.')[i]),
        (routes['press'][i], ('Un bouton fait deux appuis','One press gives two inputs')[i], ('Compte les pressions et vérifie les répétitions.','Count presses and check for repetitions.')[i]),
        (trigger.paths[i], ('Gâchette inactive ou bloquée','Trigger inactive or stuck')[i], ('Observe le signal reçu et distingue les modes numériques et analogiques.','Observe the input and distinguish digital from analog modes.')[i]),
        (trigger.paths[i]+'#'+trigger.edge_anchors[i], ('DualSense Edge : effet de gâchette absent','DualSense Edge: no trigger effect')[i], ('L’entrée réagit, mais la résistance a disparu : vérifie la course et le jeu compatible.','Input responds but resistance is gone: check trigger travel and game support.')[i]),
        (routes['used'][i], ('Manette d’occasion','Buying a used controller')[i], ('Contrôle les commandes et garde une fiche à partager avec le vendeur.','Check the controls and keep a checklist to share with the seller.')[i]),
        (stick.paths[i], ('Stick droit figé sous Windows','Right stick stuck on Windows')[i], ('Compare avec Android et vérifie le mode. Diagnostic documenté, résolution non confirmée.','Compare with Android and check the mode. Documented troubleshooting, resolution unconfirmed.')[i]),
        (switch2.paths[i], ('Ultimate 2C : boutons absents sur Switch 2','Ultimate 2C: missing buttons on Switch 2')[i], ('Compare les commandes PC et le test natif avec l’adaptateur USB 2. Résolution non confirmée.','Compare PC inputs and the native test with USB Adapter 2. Resolution unconfirmed.')[i]),
        (m30.paths[i], ('M30 : croix inactive sous Bazzite','M30: D-pad inactive on Bazzite')[i], ('Compare Steam, Blue Revolver et Linux Mint en gardant le mode. Résolution non confirmée.','Compare Steam, Blue Revolver and Linux Mint without changing mode. Resolution unconfirmed.')[i]),
    ]
