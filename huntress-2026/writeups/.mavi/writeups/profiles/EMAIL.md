# Email / Phishing Analysis — profil technique EMAIL

## Quand le charger
Messagerie, EML, MIME, headers, SPF/DKIM/DMARC et pièces jointes.

## Unité de preuve
Message, headers, chaîne Received, authentification, contenu/URL et observation.

## Démonstration propre à cette discipline
Lire direction et ordre des headers, distinguer enveloppe et From, expliquer résultats d’authentification et décodage MIME. Examiner les pièces en statique et défanger les liens.

## Axes selon la famille réelle
- **Headers** : Received, Return-Path, From, Message-ID et chaîne de transport.
- **Authentification** : SPF, DKIM, DMARC, alignement et source du résultat.
- **Contenu** : MIME, encodage, pièces et liens défangés ; analyse sans contact.

## Interprétations à éviter
From affiché ≠ expéditeur authentifié ; SPF pass seul ≠ confiance ; ne pas ouvrir les liens.

## Notes réutilisables / EXPERT
Lecture des headers, alignement, provenance et signaux de phishing.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `sequence, layout` dans `reference/diagrams.html`. Chaîne Received, MIME, en-têtes et résultats SPF/DKIM/DMARC ; séparer identité déclarée et authentifiée. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
