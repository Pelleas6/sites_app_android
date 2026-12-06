# Audience OVNIS.APP

Mesure démarrée le 6 décembre 2026, sans reprise de chiffres historiques inventés.

Les trois pages publiques des sites Nintendo et SEGA chargent `audience.js` et
`audience.css`. Le compteur dans le pied de page indique les **vues de cette page**.
Le point d’entrée racine redirige vers le site Nintendo et n’est pas compté deux fois.

## Mesures et limites

| Indicateur | Définition |
|---|---|
| Vues | Une ouverture mesurée du document ; un rechargement compte à nouveau |
| Clic Google Play | Au plus un clic par document, y compris les liens de test Google Play |
| Taux de clic | Documents avec clic Google Play / vues ; ce ne sont pas des installations |
| Lecture 10 s | Au moins dix secondes de visibilité cumulée du document |
| Défilement 50 % / 90 % | Seuil atteint sur les pages de plus de 1,2 écran |
| Vidéo ouverte | Ouverture du lecteur par un lien portant `data-film` |
| Source | Catégorie : Instagram, YouTube, Telegram, Google, Bing, Facebook, interne, autre, direct |
| Campagne | Seulement les libellés publics `ovnis-[a-z0-9-]{1,40}` |

Pas de visiteurs uniques, sessions, chiffre d’affaires, téléchargements ou ventes
déduits de ces mesures. Le trafic est approximatif : bloqueurs, refus de mesure,
robots non reconnus et requêtes forgées peuvent affecter les chiffres. La source
directe peut aussi désigner une visite dont le référent a été masqué.

Les fenêtres 1/7/28 jours suivent les jours calendaires de Paris, journée courante
incomplète comprise. La période précédente porte sur autant de jours précédents :
ne pas comparer une journée incomplète à une journée entière comme des durées égales.

## Confidentialité

Pas de cookie de suivi ni identifiant persistant ou partagé entre pages. Un UUID
en mémoire, propre à un seul document, assure uniquement la déduplication des
événements ; il expire côté serveur après 24 h. Les URL complètes, recherches,
fragments, IP et agents utilisateurs ne sont pas enregistrés par le service.
L’IP sert seulement à un plafond anti-abus en mémoire pendant une minute, avec
une clé aléatoire renouvelée. Aucun profil ni empreinte du navigateur.

Le refus local, DNT et Global Privacy Control désactivent la collecte. Le refus
est une préférence locale, pas un identifiant. Le compteur public reste lisible.
La notice et le bouton de refus sont accessibles sur chaque page.
Agrégats détaillés : 395 jours maximum. Totaux par page : conservés dans le temps.

## Exploitation

Service `ovnis-web-metrics` sur le VPS existant, Python standard + SQLite, 128 Mo
et 0,5 CPU maximum, utilisateur 1000, racine du conteneur en lecture seule,
aucune capacité Linux. Redémarrage automatique. TLS fourni par le Traefik existant.
Aucun abonnement analytique, compte tiers, jeton temporaire ou renouvellement
manuel supplémentaire. Le VPS existant reste nécessaire.

Routes publiques : `GET /health`, `GET /counter/{nintendo,sega,sega-credits}` et
`POST /collect`. Collecte limitée à l’origine du site et aux pages/événements
autorisés, corps de 1 Ko au maximum. Aucun accès public aux rapports détaillés.
Les refus et robots reconnus ne sont pas comptés. Les contrôles automatiques des
pages doivent employer `?audience_test=1`.

Volume durable : `ovnis-web-metrics-data`. Sauvegarde SQLite cohérente au démarrage
puis chaque jour, sept sauvegardes conservées sur ce même VPS ; ce n’est pas une
sauvegarde hors machine. Le rapport est régénéré chaque minute, sans requête IA.

## Accès Nod

Nod lit directement `shared/web-metrics/latest.json` et `latest.md` dans son espace
de travail existant. Ce chemin est mis à jour automatiquement ; pas de secret
d’API ou de connexion OAuth à renouveler. Seul ce sous-dossier est monté en écriture
dans le conteneur analytique. Un rapport âgé de plus de cinq minutes est périmé ;
une panne n’est pas une audience nulle.

Le JSON fournit les définitions, la date de démarrage, les totaux, les fenêtres
1/7/28 jours et les agrégats journaliers par page/source/campagne. Garder Nintendo
et SEGA séparés, consulter les données dans les bilans marketing existants et
éviter une conclusion sur un faible volume ou une attribution non démontrée.

Liens à utiliser pour les futures campagnes, en gardant un nom public sans donnée
personnelle et distinct pour chaque contenu :

```
https://pelleas6.github.io/sites_app_android/game-overtime/?utm_source=instagram&utm_campaign=ovnis-n-20261206
https://pelleas6.github.io/sites_app_android/game-overtime-siga/?utm_source=youtube&utm_campaign=ovnis-s-20261206
```

Le service déployé embarque le `server.py` de ce dépôt, compressé dans la commande
Compose pour respecter la taille maximale de l’API Hostinger. Pour une évolution,
tester la source, la compresser avec zlib/base64 et remplacer uniquement la commande
du service existant, en préservant les deux volumes et le routage.

## Vérification

`python -m unittest discover -s metrics -p 'test_*.py'` ;
`node --check metrics/audience.js`. Les tests emploient une base temporaire, sans
augmenter les compteurs publics. Vérifier également l’affichage mobile et bureau,
le refus, le mode de test, la disponibilité HTTPS et la lecture effective par Nod.
