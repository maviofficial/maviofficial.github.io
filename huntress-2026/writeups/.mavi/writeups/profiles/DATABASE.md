# Database Security — profil technique DATABASE

## Quand le charger
SQL/NoSQL, bases, droits, schémas, intégrité et logique de requête.

## Unité de preuve
Moteur/version, identité, requête/donnée, interprétation, contrôle et résultat.

## Démonstration propre à cette discipline
Expliquer types, requête, préparation, transactions, droits ou format de fichier selon sujet. Relier le comportement observé à la logique de la base, distinguer application et serveur de données.

## Axes selon la famille réelle
- **Relationnel** : Types, schéma, paramétrage, droits, transaction.
- **NoSQL** : Objet, opérateur, sérialisation et logique de filtre.
- **Forensique de base** : Pages, WAL/journal, ligne active ou résiduelle et provenance.

## Interprétations à éviter
Erreur SQL ≠ injection prouvée ; absence de ligne ≠ absence de donnée ; ne pas divulguer données privées.

## Notes réutilisables / EXPERT
Paramétrage, permissions, transactions et validation des entrées.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, matrix, decision` dans `reference/diagrams.html`. Schéma, relations, requête et droits ; résultats attestés et effet logique précis. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
