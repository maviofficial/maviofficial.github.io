# Script Analysis / Deobfuscation — profil technique SCRIPT

## Quand le charger
Scripts, obfuscation, transformations et analyse de logique indépendamment du caractère malveillant.

## Unité de preuve
Ligne/source, donnée, opération, intermédiaire, texte clair ou résultat, interprétation.

## Démonstration propre à cette discipline
Suivre les couches dans leur ordre réel, montrer entrée/sortie et expliquer les fonctions, comparer avec un parseur sûr si utile. Lire le clair et sa structure, ne pas exécuter eval ni script hostile.

## Axes selon la famille réelle
- **Texte / encodage** : Alphabet, échappements, opérations successives et sortie.
- **Arithmétique** : Taille, modulo, XOR ou ordre des opérations attesté.
- **Logique** : Branche, valeur, action possible et distinction exécution/analyse.

## Interprétations à éviter
Nom de codec ≠ explication ; repr Python ≠ texte décodé ; ne pas confondre déobfuscation et exécution.

## Notes réutilisables / EXPERT
Extraction sûre, grammaire, ordre des transformations et garde-fous.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Lire le source d'abord (`less`, `sed`, `grep` ou éditeur) et relever les lignes qui portent les données. Utiliser un outil natif de décodage par couche quand lisible, expliquer son entrée et sortie ; une opération mathématique peut demander un court script de données, sans eval/exec ni lancement du sample. Représenter la chaîne et les valeurs intermédiaires avant d'expliquer le solveur complet. Le clair final ne doit pas être dupliqué. Garder les sources longues dépliables.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `pipeline, assembly, decision` dans `reference/diagrams.html`. Expression source, couches inversées, intermédiaires, assemblage, branche de contrôle ; pas de décodeur opaque. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
