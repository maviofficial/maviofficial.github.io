# AI / LLM Security — profil technique AI_LLM

## Quand le charger
Applications LLM, agents, RAG, modèles, frontières instructions/données/outils.

## Unité de preuve
Configuration de lab, entrée, contexte/outil, sortie, comportement, contrôle et limite.

## Démonstration propre à cette discipline
Distinguer instruction et donnée, accès outil et simple texte, récupération et génération. Comparer cas nominal et cas test attesté, expliciter variabilité, version et conditions. Analyser les artefacts comme données non fiables.

## Axes selon la famille réelle
- **RAG** : Document, récupération, contexte, provenance, réponse.
- **Agent** : Entrées non fiables, décision outil, autorisation et action réellement observée.
- **Évaluation** : Version, paramètres, critères, répétitions attestées et variance.

## Interprétations à éviter
Une sortie textuelle ne prouve pas exécution outil ; résultat non déterministe ; pas d’attaque de service réel ni secret dans les prompts publiés.

## Notes réutilisables / EXPERT
Isolation outils, contrôle d’autorisation, provenance et évaluation reproductible.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, sequence, decision` dans `reference/diagrams.html`. Instructions, données, outils et frontières de confiance ; distinguer sortie textuelle et action outil réellement exécutée. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
