# Wireless Security — profil technique WIRELESS

## Quand le charger
Wi-Fi, Bluetooth et réseaux radio de proximité au sein de captures/labs.

## Unité de preuve
Trame, canal/protocole, paire d’identités neutralisées, état de sécurité et observation.

## Démonstration propre à cette discipline
Expliquer type de trame, mécanisme d’association ou de négociation, chiffrement et métadonnées. Lire uniquement captures attribuées et essais autorisés ; situer portée et contexte.

## Axes selon la famille réelle
- **Wi-Fi** : BSSID, type de trame, association et sécurité, identités masquées.
- **Bluetooth** : Type de paquet, rôle et données disponibles.
- **Mesures** : Canal, capture, signal et limites de portée.

## Interprétations à éviter
RSSI ne donne pas une distance exacte ; SSID ≠ identité ; pas d’interaction avec réseaux tiers.

## Notes réutilisables / EXPERT
Configuration sécurisée, lecture de trames et limites du signal.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `signal, sequence, topology` dans `reference/diagrams.html`. Trames, canaux et association ; fréquence, unités, direction et qualité de capture. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
