# Hardware / Firmware Security — profil technique FIRMWARE

## Quand le charger
Images firmware, bootloader, flash, bus et interfaces de debug de lab.

## Unité de preuve
Image/partition, architecture, structure, composant, donnée ou instruction, effet démontré.

## Démonstration propre à cette discipline
Décrire découpage, compression, système de fichiers et chaîne de boot utiles. Relier adresse physique, offset et représentation. Pour matériel, expliquer mesures capturées ou schéma fourni.

## Axes selon la famille réelle
- **Image** : Header, partitions, compression et filesystem.
- **Boot** : Chaîne de chargement, intégrité, architecture et hypothèses.
- **Interfaces** : Relier schéma, captures de bus ou données de debug autorisées.

## Interprétations à éviter
Offset flash ≠ adresse RAM ; chaînes résiduelles ≠ fonctions actives ; pas de manipulation sur matériel non autorisé.

## Notes réutilisables / EXPERT
Vérification d’intégrité, chaîne de boot, isolation et provenance.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `layout, pipeline` dans `reference/diagrams.html`. Offsets, tailles, partitions, boot et interfaces ; distinguer disposition du fichier et flash physique. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
