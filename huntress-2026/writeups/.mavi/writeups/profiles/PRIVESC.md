# Privilege Escalation — profil technique PRIVESC

## Quand le charger
Changement de privilèges local Linux ou Windows, droits indirects, délégation.

## Unité de preuve
Identité initiale, permission ou configuration, frontière franchie, identité finale attestée.

## Démonstration propre à cette discipline
Montrer le point de départ, la propriété précise qui autorise la transition, les prérequis, les preuves avant/après et les restrictions. Expliquer pourquoi le chemin retenu est valable dans ce lab, pas un catalogue générique de techniques.

## Axes selon la famille réelle
- **Permissions directes** : Montrer le droit qui permet l’opération et son périmètre.
- **Délégation / service** : Montrer l’identité qui exécute, la configuration et la conséquence constatée.
- **Validation** : Comparer identité et droits effectifs avant/après, pas seulement l’invite.

## Interprétations à éviter
Ne pas confondre accès à un fichier sensible et élévation ; invite root stylisée ne prouve rien ; distinguer privilèges hôte et conteneur.

## Notes réutilisables / EXPERT
Modèle de droits minimal, chaîne causale, contrôle de configuration et remédiation.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, matrix` dans `reference/diagrams.html`. Identité initiale, droit précis, transition attestée et identité finale ; séparer potentiel et privilège vérifié. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
