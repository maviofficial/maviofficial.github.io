# Radio / SDR Security — profil technique RADIO

## Quand le charger
Signaux RF, modulation, captures IQ, trames et décodage.

## Unité de preuve
Capture, paramètres d’échantillonnage, modulation, synchronisation, bits, champ et contrôle.

## Démonstration propre à cette discipline
Expliquer fréquence/échantillonnage, représentation IQ, démodulation et framing observés ; montrer intermédiaires et checksum si pertinent. Analyse de captures ou lab autorisé uniquement.

## Axes selon la famille réelle
- **Signal** : Fréquence, taux d’échantillonnage, IQ, spectre.
- **Démodulation** : Hypothèse, symboles, synchronisation et résultat.
- **Trame** : Bit order, framing, champ, checksum et validation.

## Interprétations à éviter
Spectre ≠ identification certaine ; bit order et symboles ; aucune émission non autorisée.

## Notes réutilisables / EXPERT
Lecture signal, décodage, validation et limites de capture.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `signal, layout` dans `reference/diagrams.html`. Temps/fréquence, modulation et trame, axes et unités réels ; ne pas inventer un spectrogramme. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
