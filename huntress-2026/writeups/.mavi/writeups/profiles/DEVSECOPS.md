# DevSecOps / CI/CD Security — profil technique DEVSECOPS

## Quand le charger
Pipelines, runners, IaC, politiques et secrets de build/déploiement.

## Unité de preuve
Commit/config, identité de job, étape, permission, donnée/artefact, décision.

## Démonstration propre à cette discipline
Lire pipeline réel, héritage, variables, conditions et scope du runner ; expliquer où s’applique le contrôle. Relier code et logs à la même exécution.

## Axes selon la famille réelle
- **Pipeline** : Job, condition, variables, runner et permissions.
- **IaC** : Configuration, plan, état et différence effective.
- **Secrets** : Scope, accès et traces neutralisées ; aucune valeur réelle publiée.

## Interprétations à éviter
YAML déclaré ≠ job exécuté ; secret masqué ≠ secret inaccessible ; build réussi ≠ contrôle passé.

## Notes réutilisables / EXPERT
Séparation des runners, politiques, secrets, chaîne de validation.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `pipeline, graph` dans `reference/diagrams.html`. Étapes CI/CD, artefacts, contrôles et identité de runner ; permissions et décisions effectives. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
