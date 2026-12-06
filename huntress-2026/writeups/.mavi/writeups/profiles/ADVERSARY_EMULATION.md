# Adversary Emulation / Purple Team — profil technique ADVERSARY_EMULATION

## Quand le charger
Exercice autorisé de simulation et validation de contrôles, télémétrie associée.

## Unité de preuve
Objectif, scénario autorisé, action attestée, signal, contrôle, résultat et limite.

## Démonstration propre à cette discipline
Relier chaque activité réellement menée dans le lab à la télémétrie et à l’objectif défensif. Documenter préconditions, comportement observé, contrôle et lacunes sans extrapoler hors périmètre.

## Axes selon la famille réelle
- **Scénario** : Objectif, périmètre autorisé, conditions et activité attestée.
- **Télémétrie** : Source, événement, mapping et observation.
- **Contrôle** : Mesure attendue vs effective, écart et amélioration.

## Interprétations à éviter
Une technique ATT&CK n’est pas une preuve d’exécution ; pas de simulation non autorisée ; pas de score de couverture inventé.

## Notes réutilisables / EXPERT
Lien action/signal/contrôle, amélioration mesurable et limites.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `timeline, matrix` dans `reference/diagrams.html`. Action autorisée, contrôle testé, télémétrie et résultat ; distinguer simulation et incident réel. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
