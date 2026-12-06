# Reverse Engineering — profil technique REVERSE

## Quand le charger
Compréhension de binaires, bytecode, algorithme, contrôle de flux et structures.

## Unité de preuve
Format/architecture, fonction, instruction ou branche, donnée, transformation, résultat.

## Démonstration propre à cette discipline
Identifier architecture, endianness et format ; suivre les références, lire les instructions et expliquer registres, offsets, types et appels utiles. Montrer les valeurs intermédiaires ; distinguer désassemblage, pseudo-code décompilé et comportement exécuté. Si pertinent, contrôle indépendant sûr.

## Axes selon la famille réelle
- **Code natif** : Architecture, convention d’appel, CFG, instruction, valeur intermédiaire.
- **Bytecode / runtime** : Décrire opcodes, types, résolution de méthodes et représentation des données.
- **Format packé** : Séparer enveloppe, code et donnée ; préciser ce qui est statiquement lisible.

## Interprétations à éviter
Une chaîne n’est pas une réponse ; VA/RVA/offset distincts ; un résultat de décompilateur peut être approximatif.

## Notes réutilisables / EXPERT
Lecture des conventions d’appel, structures, conversions et invariants algorithmiques.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Choisir selon le format : `file`, `readelf`, `objdump`, `strings`, `xxd`, Ghidra/jadx pour la relation code/donnée ; ne pas les lancer tous par habitude. Montrer où commence le champ, combien d'octets, endian, représentation, adresse virtuelle vs offset fichier, puis relation avec la fonction. Annoter un extrait d'assembleur et ses registres avec valeurs réellement établies ; montrer les conversions plutôt que paraphraser le pseudo-code. Pas d'exécution d'échantillon hostile sous WSL.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `layout, memory, decision` dans `reference/diagrams.html`. Offsets de fichier vs adresses virtuelles, instructions, registres ou branches, valeurs réellement lues. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
