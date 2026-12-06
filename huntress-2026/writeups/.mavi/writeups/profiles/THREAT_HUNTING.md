# Threat Hunting — profil technique THREAT_HUNTING

## Quand le charger
Recherche proactive à partir d’hypothèses et de télémétrie.

## Unité de preuve
Hypothèse, population, requête, résultats, enrichissement, validation, couverture.

## Démonstration propre à cette discipline
Expliquer source/index, fenêtre, filtre, agrégation et baseline ; lire anomalies et faux positifs, préciser ce que le hunt couvre. Relier une conclusion à des événements indépendants lorsque disponibles.

## Axes selon la famille réelle
- **Hypothèse** : Comportement recherché et signal disponible.
- **Requête** : Champs, fenêtre, agrégation, filtres et population.
- **Conclusion** : Faux positifs, enrichissement, couverture et lacunes.

## Interprétations à éviter
Zéro résultat peut être un trou de télémétrie ; anomalie ≠ malveillance ; ATT&CK ne remplace pas le signal.

## Notes réutilisables / EXPERT
Hypothèse testable, baseline, requête lisible et couverture.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `timeline, matrix, graph` dans `reference/diagrams.html`. Hypothèse, télémétrie, filtre, résultat et contre-exemple ; ne pas attribuer une attaque à un seul IOC. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
