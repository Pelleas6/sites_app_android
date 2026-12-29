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
| `quiz_start` | Première réponse d’une série Anatomias. Aucune réponse ou note n’est transmise. |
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
Aucun cookie de suivi. Anatomias et les deux éditions de Game OverTime emploient des clés locales distinctes pour leur audience (voir ci-dessous).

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
d’entrée Python du seul service de mesure (5 400 premiers caractères) et la variable
`OVNIS_METRICS_CODE_TAIL` (suffixe restant). Conserver le reste du projet Compose,
les volumes, le routage et les autres variables. Vérifier la décompression avant envoi.
Vérifier la santé du conteneur, le schéma 2 de `/health`, le compteur Anatomias
et l’actualisation des rapports avant de diffuser le nouveau script web.

## Contrôles hors production

```sh
python -m unittest discover -s metrics -p 'test_*.py'
node --check metrics/audience.js
node --test metrics/test_audience.cjs
```

La suite serveur utilise une base temporaire. Ajouter `?audience_test=1` à
l’adresse des pages pour les essais manuels sans collecte. Vérifier la navigation
entre éditions, les deux QR et les liens de défi, deux bilans successifs, les
liens Play et la désactivation dans deux onglets. Ne transmettre aucun message
lors du contrôle des liens e-mail.

## Game OverTime et Anatomias · Audience et parcours vers Google Play

Nintendo et SEGA Pixel Rétro sont disponibles sur Google Play. Les boutons
des deux éditions ouvrent la fiche boutique. Seuls les retraits d’anciennes
listes restent accessibles. Les anciennes demandes enregistrées
(`alert_registered`) ne sont plus un objectif. Conserver leur historique.
Les compteurs par emplacement `cta_*` ventilent les sollicitations de boutons.
Ne pas les ajouter aux clics vers la fiche.

Les compteurs publics des trois vitrines affichent les navigateurs distincts
aujourd’hui et sur les 28 derniers jours calendaires de Paris, journée courante
incluse. Pendant le démarrage, afficher la date réelle de début.
Une consultation de ces totaux en lecture seule n’enregistre aucune visite,
même avec Global Privacy Control ou un refus. Les vues antérieures restent
consultables dans le détail. Elles ne sont jamais transformées en personnes.

Chaque navigateur éligible tire une clé aléatoire UUID v4 propre à l’édition,
commune à FR et EN, avec une échéance fixe de 90 jours sans prolongation.
Seule la vue transmet la clé. Stockage indisponible, tests et refus ne créent
aucune clé de remplacement. Le retrait manuel efface les clés locales.
Aucun rapprochement entre éditions, avec une adresse IP, une adresse e-mail,
une commande ou une application. Seuls les paramètres de campagne publics
peuvent aller vers Play. Une personne peut avoir plusieurs appareils et un
navigateur peut être partagé. Les refus, blocages, expirations et effacements
limitent la mesure.

Côté serveur, une empreinte par édition sert à la déduplication. Les marqueurs
de document expirent après 24 h. La première entrée du jour, le nombre de vues
et les indicateurs journaliers sont purgés au-delà de 58 jours calendaires,
avec sept sauvegardes quotidiennes. Les rapports privés de Nod ne contiennent
que les agrégats. Les vues historiques et les autres vitrines restent distinctes.

### Lecture Business

Dans `shared/web-metrics/latest.json`, utiliser `business.days` pour le suivi
provisoire et `business.closed` pour les périodes terminées à J−2, après
expiration des documents. Fenêtres `1`, `7`, `28` par édition (`nintendo`, `sega`, `anatomias`).
Comparer `current` et `previous` à couverture complète (`full_coverage`).
Une période antérieure à l’activation vaut null. Écarter un rapport de plus de cinq minutes.

- `unique_visitors` dédoublonne toute la période par édition, jamais par somme
  de jours. `eligible_views` compte les pages vues de ce périmètre et
  `multi_day_visitors` les navigateurs vus au moins deux jours différents.
- `play_visitors` compte les visiteurs ayant cliqué vers la fiche au moins une fois.
  `play_rate_pct` vaut 100 × visiteurs vers Play / visiteurs uniques ou null
  sans dénominateur. Un clic ne confirme ni ouverture de fiche, ni achat.
- `by_entry` attribue chaque navigateur à sa première entrée observée dans la
  fenêtre (source, support, campagne publique, langue). Il s’agit d’une répartition
  descriptive. Distinguer paid, organic, les autres supports et les inconnus.
- `game_start` indique le premier passage en jeu après le décompte,
  `retro_start` la première réponse au quiz et `*_result` le bilan affiché.
  `video_open` comprend les tutoriels, `video_complete` peut suivre une avance
  rapide. Dans le bloc Business, tous ces indicateurs comptent des navigateurs
  distincts. Les `play_after_*` exigent une étape avant un clic sur le même document.
  Les parcours peuvent se recouper. Ne pas additionner ces groupes.
- Les actions sont rattachées au jour de la vue initiale. Vérifier séparément
  les acquisitions et les ventes dans Play Console, sans liaison individuelle.


### Suivi Anatomias

La date de début du compteur de navigateurs d’Anatomias est enregistrée séparément
dans `business.anatomias_start`. Chaque fenêtre indique `measured_from` et
`full_coverage`. Les vues antérieures ne deviennent jamais des navigateurs uniques.
Les anciennes éditions gardent leur date de démarrage et les valeurs stockées.

Le script du quiz appelle `window.ovnisAudience?.quizStart?.()` à la première réponse
et `window.ovnisAudience?.quizResult?.()` à l’arrivée au bilan. Aucune réponse,
aucun score et aucun organe choisi ne figurent dans la mesure. Les clics Play
contiennent leur emplacement public (menu, accueil, application, atlas, organes,
quiz, quiz-result, brochure, mobile ou faq). Le serveur calcule les sous-totaux
du même clic. Les événements `cta_*` et `quiz_store_click` sont déjà compris dans
`store_click` et ne s’y ajoutent jamais.

Les liens des campagnes e-mail utilisent la source et le support `email`. Le
détail du groupe de test reste dans le rapport d’événements agrégé. Pour le
comptage distinct des navigateurs, le nom de campagne devient
`ovnis-anatomias-mail`, sans variante ni créneau. Les tests de texte des boutons
de Game OverTime restent réservés à Nintendo et SEGA.

Mettre à niveau le serveur avant le script. Vérifier les tests Python et JS
ci-dessus ainsi que `node anatomias/tests/parcours.mjs`. Pour un contrôle sans
collecte, consulter uniquement le compteur public en GET ou utiliser
`?audience_test=1` sur la vitrine.
