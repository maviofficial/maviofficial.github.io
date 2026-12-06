# Steganography — profil technique STEGO

## Quand le charger
Données dissimulées dans images, sons, conteneurs ou représentations.

## Unité de preuve
Support, structure ou canal, indice, ordre d’extraction, données et validation.

## Démonstration propre à cette discipline
Identifier format et dimensions utiles, justifier canal/bit-plane/chunk/offset, montrer un fragment intermédiaire et l’ordre de reconstitution. Distinguer extraction de données et déduction de leur signification.

## Axes selon la famille réelle
- **Image** : Canaux, plans de bits, dimensions et ordre de parcours.
- **Audio / signal** : Échantillons, spectre, motif et transformation.
- **Conteneur** : Chunks, données ajoutées, limites et signature du contenu extrait.

## Interprétations à éviter
Une entropie élevée n’est pas une preuve de contenu caché ; un motif fortuit n’est pas un message ; ne pas altérer l’original.

## Notes réutilisables / EXPERT
Repères de format, extraction contrôlée, limites et contre-exemples.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `pixels, signal, layout` dans `reference/diagrams.html`. Canal, plan de bits, ordre des pixels ou échantillons, relation support/donnée ; capture ou représentation réelle. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
