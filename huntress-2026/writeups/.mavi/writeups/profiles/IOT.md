# IoT Security — profil technique IOT

## Quand le charger
Objet connecté, firmware, interfaces locales, application et protocole.

## Unité de preuve
Modèle/version, interface, composant, configuration/donnée, frontière, preuve.

## Démonstration propre à cette discipline
Relier firmware, service, application et matériel représentés dans le challenge ; expliquer formats, transport et confiance. Montrer des observations sur l’artefact ou le lab, sans supposer le comportement de la gamme entière.

## Axes selon la famille réelle
- **Firmware** : Version, partitions, services ou configurations.
- **Interface** : Canal local, protocole, identité et contrôle.
- **Écosystème** : Relation appareil/app/cloud, permissions et portée réelle.

## Interprétations à éviter
Même modèle commercial peut avoir plusieurs firmwares ; interface visible ≠ accès ; pas de scan d’appareils réels.

## Notes réutilisables / EXPERT
Cycle de vie, mises à jour, accès et isolation des objets.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `topology, layout, pipeline` dans `reference/diagrams.html`. Objet, interface, firmware, application et protocole ; flux et limites de confiance attestés. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
