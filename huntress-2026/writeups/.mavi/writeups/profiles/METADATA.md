# Metadata & File Formats — profil technique METADATA

## Quand le charger
Identification de format, métadonnées, champs, conteneurs et encodages structurés.

## Unité de preuve
Hash/membre, signature, structure, champ et offset, valeur, unité et contrôle.

## Démonstration propre à cette discipline
Distinguer conteneur/membre et extension/signature ; lire champ brut ou structure exacte, expliquer endian, longueur, unité et conversion ; comparer à un outil spécialisé si utile.

## Axes selon la famille réelle
- **En-tête** : Signature, champ, offset, taille et endian.
- **Conteneur** : Membre, structure, compression, taille et hash distincts.
- **Horodatage** : Valeur brute, unité, epoch et conversion explicite.

## Interprétations à éviter
Date locale vs UTC ; champ dérivé vs stocké ; copie réécrite ; absence non démontrée.

## Notes réutilisables / EXPERT
Structure, lecture croisée, conversions et provenance.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Utiliser l'outil spécialisé (exiftool, pdfinfo, ffprobe, readelf, unzip selon matériau) et ne descendre dans les octets que pour comprendre le champ réellement utile. Montrer signature, structure et relation à l'offset, taille, boutisme ou fuseau. Un tableau offset/taille/valeur est pertinent. Comparer la lecture brute et l'affichage interprété si une ambiguïté existe. Pas de hash/inventaire obligatoire quand ils ne changent rien.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `layout, matrix` dans `reference/diagrams.html`. Signature, offsets, longueur, type, valeur et endian ; distinguer métadonnée et contenu. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
