# Incident Response — profil technique INCIDENT_RESPONSE

## Quand le charger
Triage, containment, eradication, recovery et retour d’expérience.

## Unité de preuve
Événement, impact, décision, action attestée, état après action.

## Démonstration propre à cette discipline
Documenter chronologie, scope, justification des priorités, preuves d’état et dépendances. Distinguer recommandation, action réellement réalisée et mesure de récupération.

## Axes selon la famille réelle
- **Scope** : Entités affectées, preuves, temporalité et inconnues.
- **Containment** : Justification de l’action, dépendances et preuve d’état.
- **Recovery** : Critère de reprise, validation et risque résiduel.

## Interprétations à éviter
Ne pas inventer un containment ; restauration ≠ intégrité prouvée ; préserver les traces.

## Notes réutilisables / EXPERT
Runbook raisonné, preuve de reprise, limites et actions préventives.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `timeline, graph` dans `reference/diagrams.html`. Triage, observations, décisions et actions attestées ; ne pas combler les périodes sans logs. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
