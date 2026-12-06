# Identity / IAM Security — profil technique IAM

## Quand le charger
Fédération, OAuth/OIDC, SAML, identité, sessions, délégations et MFA.

## Unité de preuve
Acteur, jeton/assertion, audience/issuer, contrôle, décision et périmètre.

## Démonstration propre à cette discipline
Lire claims et métadonnées publiques, distinguer authentification, autorisation et fédération. Expliquer rôles, audience, issuer, expiration et validation pertinente, sans reproduire secrets ni tokens réutilisables.

## Axes selon la famille réelle
- **OAuth/OIDC** : Flux, rôles, claims, audience, issuer et contrôle pertinent.
- **SAML** : Assertion, audience, signature et état de validation.
- **MFA/session** : Facteurs, transition, état et décision réellement observée.

## Interprétations à éviter
JWT décodé ≠ signature valide ; identité et droits distincts ; ne pas confondre ID token et access token.

## Notes réutilisables / EXPERT
Validation d’identité et de session, least privilege et frontières de confiance.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `sequence, matrix, graph` dans `reference/diagrams.html`. Principal, jeton, audience, issuer et décision ; comparer droits déclarés et effectifs. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
