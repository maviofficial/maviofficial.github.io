# Security Architecture / Hardening — profil technique HARDENING

## Quand le charger
Architecture, configuration sécurisée, segmentation, contrôle de conformité.

## Unité de preuve
Exigence, configuration, menace, contrôle, preuve d’état, risque résiduel.

## Démonstration propre à cette discipline
Expliquer architecture et frontière, lire paramètres effectifs, comparer état attendu/observé et conséquence. Séparer contrôle configuré, appliqué et vérifié.

## Axes selon la famille réelle
- **Architecture** : Frontières, flux autorisés et dépendances.
- **Configuration** : Valeur attendue vs effective et contrôle associé.
- **Assurance** : Preuve de fonctionnement, test et risque résiduel.

## Interprétations à éviter
Conformité ≠ sécurité absolue ; scanner seul ≠ preuve ; ne pas modifier systèmes hors lab.

## Notes réutilisables / EXPERT
Principe de défense, preuve de configuration, limites et maintenance.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `topology, matrix` dans `reference/diagrams.html`. Frontières de confiance, contrôle attendu/observé et flux autorisé ; pas de conformité globale sans preuve. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
