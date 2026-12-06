# Threat Intelligence — profil technique THREAT_INTEL

## Quand le charger
IOC, TTP, campagnes et corrélation de renseignement.

## Unité de preuve
Source/date, indicateur, contexte, relation, corroboration, confiance.

## Démonstration propre à cette discipline
Qualifier la source et sa temporalité, expliquer l’association d’un IOC ou TTP au scénario, distinguer relation directe et similarité. Défanger les IOC selon la politique.

## Axes selon la famille réelle
- **IOC** : Type, date, source, contexte et durée de pertinence.
- **TTP** : Technique, élément justificatif et limites de classification.
- **Attribution** : Convergences et contradictions, niveau de confiance sans spéculation.

## Interprétations à éviter
Infrastructure partagée ≠ attribution ; IOC périmé ; labels de campagnes non preuve.

## Notes réutilisables / EXPERT
Qualité des sources, durée de validité et usage défensif.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, timeline` dans `reference/diagrams.html`. IOC, TTP, sources et attribution avec niveau de confiance et dates ; pas de certitude sur corrélation seule. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
