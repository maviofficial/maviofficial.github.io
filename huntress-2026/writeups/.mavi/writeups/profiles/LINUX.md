# Linux Security — profil technique LINUX

## Quand le charger
Administration, services Linux, permissions, système de fichiers, processus, mécanismes de sécurité.

## Unité de preuve
Contexte utilisateur, service/processus, fichier ou règle, permissions effectives, observation et conséquence.

## Démonstration propre à cette discipline
Lire identité, groupes, mode, ACL, propriétaire, configuration et dépendances utiles ; expliquer le lien entre processus et fichier, différence entre permission DAC, capacité et contrôle MAC. Ne garder que les commandes pertinentes du parcours.

## Axes selon la famille réelle
- **Permissions** : UID/GID, bits de mode, ACL, capabilities et contexte MAC.
- **Services** : Unité, processus, environnement, dépendance et journal correspondant.
- **Stockage** : Mount, lien, namespace et fichier réellement lu.

## Interprétations à éviter
Un fichier lisible n’est pas forcément exécutable ; présence d’un service ne prouve pas son accessibilité ; conteneur et hôte distincts.

## Notes réutilisables / EXPERT
Lecture des permissions, contexte de processus et frontière de sécurité.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Lire l'état avec les commandes système pertinentes, montrer les champs des sorties et expliquer droits, propriétaires, identité, services et chemins du défi. Éviter les pipelines de collecte opaques et les wrappers quand une lecture directe suffit. Schéma de permissions ou processus si utile. N'ajouter aucune étape d'élévation fictive.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, memory` dans `reference/diagrams.html`. Processus, UID/GID, fichiers, permissions ou espace mémoire ; montrer les droits effectifs plutôt que des liens supposés. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
