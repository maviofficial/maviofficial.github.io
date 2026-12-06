# Memory Forensics — profil technique MEMORY

## Quand le charger
Dump mémoire, processus, modules, objets noyau, régions mémoire.

## Unité de preuve
Image et OS/architecture, symboles, objet, adresse/contexte, résultat plugin et corroboration.

## Démonstration propre à cette discipline
Identifier format et profil de symboles compatible, expliquer plugin, liste et scan, PID/PPID et régions réellement observés. Relier offsets, adresses et processus au contexte ; contrôler les incohérences par méthode indépendante si possible.

## Axes selon la famille réelle
- **Processus** : Objet, PID, parent, état, listes et scan.
- **Régions** : Protection, mapping, provenance de l’adresse et contexte.
- **Réseau / modules** : Relier artefact mémoire à processus et temporalité sans surinterpréter un résidu.

## Interprétations à éviter
Un artefact résiduel n’est pas un processus actif ; symboles erronés donnent de faux résultats ; ne pas publier secrets extraits.

## Notes réutilisables / EXPERT
Lecture des objets mémoire, corroboration et temporalité du dump.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Utiliser un outil d'analyse mémoire pertinent, expliquer plugin, symboles, type d'objet et colonnes utiles. Relier processus, PID, parent, région ou module au dump et au contexte temporel ; schéma d'objets ou de mémoire si utile. Un artefact résiduel n'établit pas à lui seul un processus actif. Ne pas exécuter les binaires extraits.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `memory, graph` dans `reference/diagrams.html`. Régions virtuelles, processus, objets mémoire et modules ; préciser architecture et provenance des adresses. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
