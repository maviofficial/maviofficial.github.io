# Windows Security — profil technique WINDOWS

## Quand le charger
Windows, services, registre, ACL, processus et sécurité locale.

## Unité de preuve
Identité/SID, jeton, objet, ACL ou règle, opération, résultat.

## Démonstration propre à cette discipline
Relier les sorties PowerShell ou outils réellement utilisés au service, chemin, clé ou objet. Expliquer DACL, droits effectifs, héritage, contexte d’exécution et architecture si utiles.

## Axes selon la famille réelle
- **Services** : Compte de service, configuration, binaire et ACL.
- **Registre** : Hive, clé, type, architecture et représentation de la valeur.
- **Processus** : Token, SID, niveau d’intégrité et contexte utilisateur.

## Interprétations à éviter
Groupe Administrateurs ≠ jeton élevé ; registre 32/64 bits ; droits affichés ≠ opération réussie.

## Notes réutilisables / EXPERT
Vérification du contexte Windows, lecture des droits et durcissement.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Privilégier les outils Windows adaptés (PowerShell, commandes natives, observateur, analyse statique des exports) plutôt qu'imposer Bash. Montrer les relations SID, ACL, processus, service et registre effectivement utiles. Une sortie d'analyse de ruche n'est pas un événement live. Ne pas inventer l'environnement.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, timeline` dans `reference/diagrams.html`. Processus parent/enfant, SID, jeton, ACL, clés de registre ou événements avec sources. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
