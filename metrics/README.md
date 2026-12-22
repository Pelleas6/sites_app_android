# Audience OVNIS.APP

Le compteur couvre les deux éditions Game OverTime, la page de crédits de Pixel Rétro
et Anatomias. La racine redirige sans enregistrer une deuxième vue. Le premier relevé
Game OverTime date du 6 décembre 2026. Le champ `split_since` indique le début du
comptage séparé et de la mesure d’Anatomias.

## Lecture des rapports

| Indicateur | Définition |
|---|---|
| `view` | Un chargement visible du document. Un rechargement compte à nouveau. |
| `store_click` | Chaque clic vers une fiche Google Play, y compris depuis le bilan du quiz. |
| `test_click` | Chaque clic sur un lien Google Play d’accès au test. |
| `email_prepare` | Clic sur le lien de préparation du message de candidature. Ouvrir la fenêtre ou copier l’adresse ne compte pas. |
| `contact_click` | Autre lien e-mail, par exemple l’assistance. |
| `quiz_result` | Bilan affiché à la fin d’une série Anatomias. Restaurer un score enregistré ne déclenche aucun nouveau bilan. |
| `quiz_store_click` | Clic depuis le bilan Anatomias, déjà inclus dans `store_click`. |
| `google_play_click` | Ancien indicateur limité à une fois par document. Les anciens scripts y incluaient les tests. Les nouveaux y comptent la fiche seule. |
| `google_play_ctr_percent` | Ancien indicateur divisé par les vues, en pourcentage. Prudence sur les périodes qui recouvrent le changement de script. |
| `engaged_10s` | Au moins dix secondes de visibilité cumulée. |
| `scroll_50`, `scroll_90` | Seuil de lecture franchi sur une page plus haute que 1,2 écran. |
| `video_open` | Activation d’un lien portant `data-film`. |

Comparer les clics d’un emplacement entre périodes de même durée. Ne pas additionner
le sous-ensemble des clics du bilan aux clics fiche. Plusieurs clics sont possibles
sur un même écran. Ces indicateurs ne confirment ni envoi d’un e-mail, ni inscription,
ni installation, ni achat. Les vues ne représentent pas des visiteurs uniques.
Les bloqueurs, les refus et les robots peuvent influencer les résultats.

Les fenêtres de 1, 7 et 28 jours suivent le calendrier de Paris et incluent la
journée en cours, incomplète. Les chiffres précédents couvrent autant de jours.
Utiliser les données quotidiennes pour comparer deux semaines terminées. Les
anciens clics groupés ne sont jamais réaffectés aux nouvelles catégories.

## Campagnes et confidentialité

Les paramètres validés de la campagne entrante restent sur le lien d’une édition
à l’autre et vers Play. Sans campagne entrante, le lien reçoit un nom lié à son
emplacement. Les liens de test et les messages ne reçoivent aucun marquage.
Le collecteur conserve une source, un support et le nom de campagne public
`ovnis-[a-z0-9-]{1,40}`. Un libellé public de contenu peut être transmis à Play.
Il reste absent des rapports. Ne pas placer de données personnelles dans les UTM.

Exemples pour deux chemins YouTube organiques distincts vers Anatomias

- [Fiche directe](https://play.google.com/store/apps/details?id=fr.pelleas.anatomias&utm_source=youtube&utm_medium=organic&utm_campaign=ovnis-anatomias-profil-direct&referrer=utm_source%3Dyoutube%26utm_medium%3Dorganic%26utm_campaign%3Dovnis-anatomias-profil-direct)
- [Quiz sur le site](https://pelleas6.github.io/sites_app_android/anatomias/?utm_source=youtube&utm_medium=organic&utm_campaign=ovnis-anatomias-profil-quiz#quiz)

Un lien direct vers Play ne traverse pas le compteur web. Examiner les campagnes
dans Play Console pour retrouver les visites de la fiche. Les QR et défis partagés
utilisent leurs propres campagnes, par exemple `ovnis-n-qr` et
`ovnis-s-defi-partage`. Ils gardent l’ancre utile et retirent les paramètres du
premier visiteur. Les images `mobile.png` sans campagne servent de repli.
Les versions `mobile-qr.png` comportent uniquement la source `ovnis-site`, le
support `qr` et la campagne propre à chaque édition.

Un jeton en mémoire est renouvelé par document. Son numéro de séquence distingue
deux actions volontaires d’une retransmission de la même action. Ces marqueurs
de déduplication expirent après 24 h. Le service ne conserve aucun score, réponse,
contenu d’e-mail, URL, recherche, adresse IP ou agent utilisateur. L’IP contribue
uniquement à une limite en mémoire, avec une clé aléatoire renouvelée chaque minute.
Aucun cookie de suivi ou identifiant partagé entre pages.

La notice et le bouton de refus sont accessibles en bas de page. Le refus
`ovnisAudienceOff`, DNT et Global Privacy Control désactivent la collecte et
les campagnes sortantes. Le choix vaut pour les trois vitrines dans ce navigateur.
Le fonctionnement du quiz reste indépendant de cette préférence. Les agrégats
détaillés sont conservés environ 13 mois et le total des vues par page est durable.

## Exploitation et lecture par Nod

Le service Python et SQLite `ovnis-web-metrics` utilise le VPS existant, avec 128 Mo
et 0,5 CPU maximum, utilisateur 1000, racine du conteneur en lecture seule et aucune
capacité Linux. Traefik fournit le TLS. Les routes publiques sont `GET /health`,
`GET /counter/{nintendo,sega,sega-credits,anatomias}` et `POST /collect`.
La collecte accepte l’origine du site et les événements prévus, dans une limite de
1 Ko. Les rapports détaillés restent privés.

Le volume `ovnis-web-metrics-data` conserve SQLite et les sept dernières sauvegardes
quotidiennes sur le même VPS. Une sauvegarde est aussi réalisée au démarrage.
Le service régénère `shared/web-metrics/latest.json` et `latest.md` chaque minute
pour Nod. Seul ce sous-dossier du répertoire de Nod est monté en écriture. Un
rapport de plus de cinq minutes est périmé. Une panne ne vaut pas audience nulle.

Pour une mise à jour, tester le serveur puis compresser les octets de `server.py`
avec zlib au niveau 9, encodés en base64. Remplacer le contenu encodé du point
d’entrée Python du seul service de mesure, sans changer le reste du projet
Compose. Conserver les volumes, le routage et les variables existantes.
Vérifier la santé du conteneur, le schéma 2 de `/health`, le compteur Anatomias
et l’actualisation des rapports avant de diffuser le nouveau script web.

## Contrôles hors production

```sh
python -m unittest discover -s metrics -p 'test_*.py'
node --check metrics/audience.js
```

La suite serveur utilise une base temporaire. Ajouter `?audience_test=1` à
l’adresse des pages pour les essais manuels sans collecte. Vérifier la navigation
entre éditions, les deux QR et les liens de défi, deux bilans successifs, les
liens Play et la désactivation dans deux onglets. Ne transmettre aucun message
lors du contrôle des liens e-mail.

## Game OverTime · Parcours de téléchargement

- Les événements « cta_accueil », « cta_menu », « cta_mobile », « cta_console »,
  « cta_demo », « cta_defi », « cta_faq » et « cta_android » ventilent les clics
  par emplacement. Sur Pixel Rétro ces clics ouvrent le formulaire de sortie.
  Ne pas les additionner aux clics boutique, qui restent mesurés séparément.
- « video_complete » indique que la démo principale a atteint la fin. Le joueur
  peut avoir avancé jusqu’au dernier chapitre. Les boucles sont exclues.
- « alert_registered » compte une demande acceptée par le service de sortie.
  Le compteur ignore l’adresse, le choix des offres et le contenu du formulaire.
  Ce total ne dénombre ni des personnes uniques ni les messages délivrés.
- Utiliser les champs « daily » et « windows » du rapport JSON privé. Comparer
  les clics vers Play et les demandes acceptées pour 100 vues de chaque site,
  à provenance comparable sur des semaines complètes. Vérifier les achats dans
  Play Console. Un changement simultané des deux pages ne constitue pas un test A/B.
