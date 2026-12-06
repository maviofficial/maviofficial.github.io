# Detection Engineering — profil technique DETECTION

## Quand le charger
Règles Sigma/YARA, SIEM, EDR, requêtes de détection.

## Unité de preuve
Événement/échantillon, champs, règle, correspondance, faux positifs, couverture.

## Démonstration propre à cette discipline
Expliquer chaque condition et champ, groupe logique, fenêtre et mapping de source ; comparer exemples positifs/négatifs disponibles. Montrer résultat réel et limites de détection.

## Axes selon la famille réelle
- **Sigma / SIEM** : Logsource, sélection, condition et correspondance de champs.
- **YARA** : Chaînes, conditions, offsets et contexte de fichier/mémoire.
- **Évaluation** : Jeux positif/négatif, faux positifs, couverture et limites.

## Interprétations à éviter
Une règle syntaxiquement valide ≠ détection efficace ; absence d’événement ; mapping de champs variable.

## Notes réutilisables / EXPERT
Tests de règles, tuning, couverture et maintenance.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `decision, matrix, timeline` dans `reference/diagrams.html`. Événement, champs, règle, match/non-match, faux positifs ; représenter les conditions plutôt que la seule alerte. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
