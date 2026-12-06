# Blockchain / Smart Contract Security — profil technique BLOCKCHAIN

## Quand le charger
Contrats intelligents, état, transactions, permissions et logique on-chain.

## Unité de preuve
Réseau de lab, contrat/version, état, appel, transition, invariant et résultat.

## Démonstration propre à cette discipline
Lire code/ABI et état pertinent, distinguer simulation, transaction et confirmation. Expliquer types, appels, autorisation et invariant économique ou logique du scénario.

## Axes selon la famille réelle
- **État** : Storage, variables et état avant/après dans le lab.
- **Contrat** : ABI, fonction, autorisation et invariant.
- **Transaction** : Simulation, trace, confirmation et contexte réseau distingués.

## Interprétations à éviter
Simulation ≠ transaction ; réseau/chain ID distincts ; pas d’interaction avec fonds ou contrats réels.

## Notes réutilisables / EXPERT
Invariants, contrôle d’accès, gestion d’état et tests.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, timeline, decision` dans `reference/diagrams.html`. Transaction, état, appel et changement d’état ; valeurs et unités, relation à une transaction attestée. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
