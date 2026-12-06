# OT / ICS Security — profil technique OT_ICS

## Quand le charger
Automates, SCADA, HMI, protocoles industriels, modèle de zone et conduit.

## Unité de preuve
Architecture, équipement logique, protocole/fonction, donnée ou événement, conséquence simulée.

## Démonstration propre à cette discipline
Identifier système, rôle et frontière ; expliquer registre/tag, unité, ordre des octets et signification opérationnelle. Exploiter captures ou lab explicitement isolé ; séparer observation réseau et effet physique.

## Axes selon la famille réelle
- **Protocole** : Fonction, adresse/tag, valeur, unité, ordre des octets.
- **Architecture** : Zone, conduit, automate, HMI et flux de données.
- **Sûreté** : Distinguer valeur observée, effet simulé et effet physique non démontré.

## Interprétations à éviter
Aucune action sur équipement réel ; disponibilité et sûreté prioritaires ; écriture possible ≠ effet physique attesté.

## Notes réutilisables / EXPERT
Segmentation, contrôle d’accès, sûreté et limites du modèle.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `topology, layout, sequence` dans `reference/diagrams.html`. Zones, conduits, équipements et champs de protocole ; distinguer données observées et état physique non vérifié. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
