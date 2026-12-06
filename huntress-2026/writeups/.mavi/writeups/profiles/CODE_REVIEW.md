# Secure Code Review — profil technique CODE_REVIEW

## Quand le charger
Audit de code source, dataflow, validation, erreurs de logique et frontières.

## Unité de preuve
Entrée, source, transformations, sink, contrôle, branche et conséquence.

## Démonstration propre à cette discipline
Suivre appels et branches, types et validation, annoter les lignes exactes, expliquer les préconditions. Séparer une suspicion statique, le chemin atteignable démontré et le résultat d’un test autorisé.

## Axes selon la famille réelle
- **Dataflow** : Entrée, transformations, sink et validation.
- **Contrôle de flux** : Condition, branche, état et portée de l’appel.
- **Validation** : Cas nominal, cas limite et résultat de test si disponible.

## Interprétations à éviter
Nom de fonction ≠ vulnérabilité ; code mort ; test unitaire ne prouve pas toute l’application.

## Notes réutilisables / EXPERT
Règle de validation, frontière de confiance, test et correction.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `pipeline, decision` dans `reference/diagrams.html`. Entrée, transformations, validation et sortie ; ligne de code et branche réellement concernée. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
