# Digital Forensics — profil technique FORENSICS

## Quand le charger
Disque, fichiers, registre, traces système, timeline et investigation numérique.

## Unité de preuve
Identité de l’artefact, structure/source, événement, horodatage et corrélation, réponse.

## Démonstration propre à cette discipline
Préserver original, identifier format, préciser UTC/fuseau, outil et filtre, rattacher chaque événement à un champ ou record. Expliquer les différences entre création, modification, accès et observation ; corroborer lorsque possible.

## Axes selon la famille réelle
- **Disque / fichier** : Offset, partition, inode/record, copie et hash.
- **Timeline** : Type d’événement, source temporelle, conversion, corrélation.
- **Artefacts applicatifs** : Schéma ou structure, champ et interprétation, préciser rétention.

## Interprétations à éviter
Horodatages peuvent être convertis ; absence de trace ≠ absence d’action ; un hash de copie n’est pas le hash d’origine.

## Notes réutilisables / EXPERT
Chaîne de provenance, timeline et limites d’interprétation.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Montrer ce qui est observé (fichier, événement, paquet, secteur, métadonnée) puis ce que cela établit. Choisir outil de lecture adapté (tshark/Wireshark, outils d'image disque, journaux) selon le matériau ; expliquer filtres et champs. Table chronologique seulement avec fuseau et provenance connus. Ne pas confondre absence de résultat et absence d'événement.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `timeline, layout` dans `reference/diagrams.html`. Horodatages avec fuseau et provenance, structures de fichier et offsets exacts, corrélation distincte de causalité. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
