# Network Security — profil technique NETWORK

## Quand le charger
TCP/IP, routage, DNS, TLS, firewall, VPN et flux réseau.

## Unité de preuve
Topologie, paquet/flow, protocole et état, règle, observation, conséquence.

## Démonstration propre à cette discipline
Lire les champs et couches utiles, expliquer filtre, interface, adresse, port et état. Pour capture, relier stream et direction ; distinguer transport chiffré, métadonnées et contenu disponible.

## Axes selon la famille réelle
- **PCAP** : Paquet, numéro de trame, direction et stream.
- **DNS/TLS** : Résolution, SNI/certificat si disponibles, transport et limites.
- **Filtrage/routage** : Règle, ordre, interface, état et conséquence.

## Interprétations à éviter
Port ouvert ≠ service vulnérable ; NAT modifie attribution ; retransmission ≠ requête nouvelle.

## Notes réutilisables / EXPERT
Lecture de flux, segmentation, états et limites de visibilité.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `topology, sequence, layout` dans `reference/diagrams.html`. Paquets, encapsulation, endpoints, routes et états ; préciser direction, protocole et champs réellement capturés. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
