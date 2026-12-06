# Virtualization Security — profil technique VIRTUALIZATION

## Quand le charger
Hyperviseur, VM, virtual networking, stockage et séparation guest/hôte.

## Unité de preuve
VM/hyperviseur, configuration, ressource, frontière, observation et portée.

## Démonstration propre à cette discipline
Identifier couche de virtualisation et configuration réseau/stockage ; expliquer contexte, permissions et partage de ressources réellement en jeu. Comparer les observations côté guest et hôte si disponibles.

## Axes selon la famille réelle
- **Compute** : Hyperviseur, VM, droits et isolation.
- **Réseau** : Switch virtuel, port group, VLAN et observation.
- **Stockage** : Volume, partage, snapshot et relation de confiance.

## Interprétations à éviter
Root guest ≠ hyperviseur ; snapshot ≠ backup ; réseau virtuel ne garantit pas cloisonnement.

## Notes réutilisables / EXPERT
Séparation des couches, configuration de partage et sécurité des images.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `topology, layout` dans `reference/diagrams.html`. Hôte, guest, vNIC, stockage et frontières ; cartographier les relations réelles et pas un hyperviseur supposé. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
