# Cloud Security — profil technique CLOUD

## Quand le charger
Services cloud, stockage, workloads, réseau cloud et politiques d’accès.

## Unité de preuve
Compte/tenant de lab, ressource, principal, policy, requête ou événement, décision et portée.

## Démonstration propre à cette discipline
Expliquer le modèle de responsabilité, permissions effectives, politique ressource/identité et conditions. Relier configuration ou événement à la ressource et au contexte de compte ; distinguer plan contrôle et données.

## Axes selon la famille réelle
- **Stockage** : Policy ressource, identité et opération effective.
- **Identité** : Principal, conditions, permissions combinées et compte/tenant.
- **Événements** : Journal plan de contrôle vs accès données, identifiants neutralisés.

## Interprétations à éviter
Un nom de bucket ne prouve pas exposition ; policy isolée ne donne pas les droits effectifs ; secrets et IDs privés masqués.

## Notes réutilisables / EXPERT
Least privilege, conditions, visibilité et frontières de tenant.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `topology, matrix, graph` dans `reference/diagrams.html`. Identité, ressource, policy, réseau et permission effective ; ne pas déduire une route d’une seule policy. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
