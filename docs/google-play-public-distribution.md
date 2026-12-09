# Passage Google Play public — 2026-12-09

Ne pas fusionner de changement de CTA avant validation indépendante de chaque package dans Play Console (production active, conformité, disponibilité France, installation avec compte non testeur). L'approbation d'une fiche ou d'une soumission n'est pas une preuve de distribution publique.

| Site | Package | Test à préserver | Public à activer après validation |
|---|---|---|---|
| game-overtime/index.html | app.cartouche.player | https://play.google.com/apps/testing/app.cartouche.player | https://play.google.com/store/apps/details?id=app.cartouche.player |
| game-overtime-siga/index.html | app.gameovertime.sega | https://play.google.com/apps/testing/app.gameovertime.sega | https://play.google.com/store/apps/details?id=app.gameovertime.sega |

## Modifications préparées
Conserver chaque ancre actuelle et sa destination test. Après validation du package correspondant seulement, insérer juste avant l'ancre test :
```html
<a class="btn btn-dark" href="https://play.google.com/store/apps/details?id=app.cartouche.player"><i class="ico android-icon" aria-hidden="true"></i>Télécharger sur Google Play</a>
```
Pour SEGA remplacer le package par app.gameovertime.sega. Donner priorité visuelle au nouveau bouton, garder l'accès testeur secondaire. Ne retirer aucun accès testeur sans décision explicite. Ne pas modifier les scripts, compteurs, endpoint ou historique. Le script audience.js détecte les deux types de lien via hostname play.google.com et déduplique google_play_click par document. Ce total reste un total de clics, pas d'installations. Une distinction éventuelle test/public nécessitera une évolution coordonnée du collecteur et des rapports Nod, avec maintien du total historique.

## Campagnes
Pages vitrine avec utm_source parmi instagram, youtube, telegram, google, bing, facebook ; utm_campaign conforme à ^ovnis-[a-z0-9-]{1,40}$. utm_medium facultatif, non collecté actuellement. Exemples :
- https://pelleas6.github.io/sites_app_android/game-overtime/?utm_source=instagram&utm_medium=social&utm_campaign=ovnis-nintendo-lancement
- https://pelleas6.github.io/sites_app_android/game-overtime-siga/?utm_source=youtube&utm_medium=social&utm_campaign=ovnis-sega-lancement
- Telegram : remplacer source par telegram et medium par messaging.
- Après ouverture publique, si attribution d'installation souhaitée, ajouter un paramètre referrer encodé au lien Play public (exemple referrer=utm_source%3Dinstagram%26utm_medium%3Dsocial%26utm_campaign%3Dovnis-nintendo-lancement). Vérifier au préalable la collecte Install Referrer côté application ; ne pas prétendre que les installations sont déjà mesurées.

## Recette bloquante par application
- [ ] Play Console : production active, publication gérée terminée, conformité, pays France, version distribuée.
- [ ] Compte Android non inscrit aux tests : fiche accessible, installation et premier lancement.
- [ ] Compte testeur : ancien lien et installation/mise à jour toujours fonctionnels.
- [ ] Vérifier toutes les langues et variantes des CTA, mobile et bureau, clavier, largeur 360 px.
- [ ] Ouvrir page avec audience_test=1 : aucune collecte POST réelle ; compteur en lecture seule.
- [ ] Test navigateur avec interception locale de /collect et /counter : simuler réponse réussie ; vérifier page, source, campaign, google_play_click sur chaque lien, déduplication ; attendre les promesses et vérifier navigation rapide.
- [ ] Tester DNT, GPC, préférence de refus : aucun POST ; campagne non conforme rejetée ; absence d'UTM gérée.
- [ ] Après validation, contrôle réel d'un clic volontaire identifié, séparé du QA ; vérifier métriques et rapport Nod, sans gonfler les compteurs.
- [ ] Retour arrière : revert du seul commit CTA de l'application concernée, sans toucher aux données.
