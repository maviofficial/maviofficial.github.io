# Blue Team / DFIR — profil technique BLUE_DFIR

## Quand le charger
Défense, investigation d’incident et corrélation multi-sources.

## Unité de preuve
Signal, source, chronologie, hypothèse, corroboration, scope et réponse.

## Démonstration propre à cette discipline
Partir d’une alerte ou question, sélectionner sources, lire champs et timestamps, reconstruire le chemin observable. Expliquer ce qui justifie containment ou remédiation dans le scénario et ce qui reste incertain.

## Axes selon la famille réelle
- **Triage** : Qualifier alerte, source, entité, gravité et inconnues.
- **Investigation** : Timeline multi-sources, corrélation, causalité limitée.
- **Réponse** : Scope, priorité, mesure envisagée ou effectivement réalisée.

## Interprétations à éviter
Un IOC isolé ne prouve pas compromission ; corrélation ≠ causalité ; éviter attribution spéculative.

## Notes réutilisables / EXPERT
Triage, corrélation, impact et décision défensive.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `timeline, graph` dans `reference/diagrams.html`. Corréler événements, hôtes, comptes, artefacts et décisions ; expliciter les trous de télémétrie. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
