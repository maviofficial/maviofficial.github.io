# Binary Exploitation — profil technique PWN

## Quand le charger
Corruption mémoire, propriétés de sécurité des binaires et comportement d’un programme de lab.

## Unité de preuve
Entrée, représentation mémoire, primitive ou défaut, protections, conséquence observée et limite.

## Démonstration propre à cette discipline
Décrire le code et les frontières des buffers, les types, la disposition mémoire attestée et les protections réellement présentes. Expliquer les observations de crash ou de changement de flux sur le lab autorisé, leurs prérequis, puis les correctifs.

## Axes selon la famille réelle
- **Corruption mémoire** : Expliquer durée de vie, limites de buffer, taille et preuve de corruption.
- **Protections** : Distinguer ASLR, PIE, NX, canaries et effets réels constatés.
- **Validation** : Différencier crash, comportement reproductible et conséquence attestée ; pas d’extension hors lab.

## Interprétations à éviter
Un crash ne prouve pas le contrôle du flot ; adresse dépendante de la session ; ne pas extrapoler une exploitation hors lab.

## Notes réutilisables / EXPERT
Sûreté mémoire, contrôles de taille, rôle des mitigations et preuve de l’impact.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `memory, layout` dans `reference/diagrams.html`. Structure mémoire, taille et limites du buffer, protections constatées et conséquence observée dans le lab. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
