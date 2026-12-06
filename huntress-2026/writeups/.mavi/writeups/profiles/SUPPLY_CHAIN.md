# Software Supply Chain Security — profil technique SUPPLY_CHAIN

## Quand le charger
Dépendances, artefacts build, provenance, signatures, packages.

## Unité de preuve
Dépendance/version, source, résolution, artefact, intégrité/provenance, conséquence.

## Démonstration propre à cette discipline
Lire lockfile, manifests, métadonnées et chaîne de build ; expliquer ce qui détermine version et source réellement consommées. Comparer hashes/signatures et distinguer intégrité de confiance.

## Axes selon la famille réelle
- **Dépendances** : Lockfile, registre, version et résolution réelle.
- **Provenance** : Digest, signature, identité signataire et chaîne de confiance.
- **Build** : Source, étape, artefact et environnement d’exécution.

## Interprétations à éviter
Hash valide ≠ éditeur fiable ; version déclarée ≠ version chargée ; aucun package hostile exécuté.

## Notes réutilisables / EXPERT
Pinning, provenance, SBOM, vérification et isolation build.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, pipeline` dans `reference/diagrams.html`. Dépendances, build, provenance, digest, signature et frontière de confiance ; distinguer package et artefact. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
