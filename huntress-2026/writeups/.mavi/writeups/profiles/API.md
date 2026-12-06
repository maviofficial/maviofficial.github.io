# API Security — profil technique API

## Démonstration approfondie V10.1 — à appliquer avant le PoC
Commencer par l'interface, le problème ou le contrat réellement observé ; montrer ce que le client envoie, comment les données sont représentées et comment la réponse ou l'état permet de comprendre la décision. Les sources HTTP conservées (HAR, Burp, DevTools, curl, logs, chats) priment sur un résumé du code. Pour chaque échange déterminant, présenter une paire requête/réponse réelle si disponible, et expliquer les champs significatifs, la différence de comportement et la conséquence. Les requêtes historiques peuvent être retranscrites avec hôte neutralisé et secrets masqués ; le corps et statut non attestés ne sont jamais inventés. Une trace de validation ne se substitue pas à une trace HTTP. Si la cible n'existe plus, développer l'explication à partir des données et du code authentiques ; une petite expérience de protocole ou de parsing sur des valeurs inoffensives peut éclairer la théorie sans prétendre reproduire le serveur du concours. ARCHIVE_FIRST : la disparition d'une cible ou d'un corps HTTP n'est pas un défaut bloquant. Développer le contrat et la requête que le vrai code construit, les champs et transformations, les contrôles clients et leurs limites, puis les résultats attestés. Montrer l'équivalent de la requête seulement comme représentation ou méthode si non exécuté ; jamais de statut/corps inventé. Si la route est dynamique et non conservée, montrer la variable ou la source dans le code. Ne pas prétendre connaître la logique interne du serveur au-delà des preuves. Demander uniquement une donnée centrale irremplaçable après recherche, et terminer les autres parties. Le code réel du PoC explique ensuite son entrée, sa branche, ses contrôles et les sorties qui sont attestées. Ne pas démarrer MES NOTES par une liste de grep ou de fonctions. Figures utiles : anatomie de message HTTP (`http-message`), différence de décisions (`http-compare`), frontière entre identité et objet (`trust-boundary`), état (`state-transition`), encodage (`encoding-layers`), association résultat/validation (`evidence-chain`). Choisir celles qui expliquent réellement une découverte, pas une figure générique par article. Montrer la réponse ou proof finale exacte autorisée et le verdict attesté séparément. N'introduire ni instructions éditoriales ni fausse chronologie.

## Quand le charger
REST, GraphQL, SOAP, RPC, API métier ou service à contrat structuré.

## Unité de preuve
Identité et rôle, objet/opération, requête, schéma, décision d’autorisation, réponse et impact.

## Démonstration propre à cette discipline
Lire contrat ou schéma s’il existe, distinguer authentification et autorisation objet/fonction/champ, expliquer la sérialisation, les paramètres et le code consommateur. Relier la preuve à une identité de test et à un objet autorisé du lab ; comparer les décisions attestées.

## Axes selon la famille réelle
- **REST** : Ressource, méthode, identifiant, statut et autorisation objet.
- **GraphQL** : Operation, resolver, champs, données et errors ; réponse partielle et HTTP distingués.
- **RPC / SOAP** : Contrat, sérialisation, opération et décision au niveau métier.

## Interprétations à éviter
Pas de déduction de BOLA depuis un identifiant numérique seul ; erreur GraphQL et statut HTTP distincts ; ne pas exposer tokens ni données de tiers.

## Notes réutilisables / EXPERT
Matrice sujet/objet/action, validation de schéma, contrôle serveur par opération.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Lire le contrat, un objet ou une réponse avant d'automatiser. Choisir curl/jq ou interface existante si c'est suffisant et autorisé ; préciser méthode, identifiants, champs et états. Comparer les relations identité/objet/action plutôt que la seule valeur HTTP. Montrer la différence authentification/autorisation et le rôle de la logique métier lorsqu'elle est centrale. Ne pas générer de requêtes historiques manquantes ni contacter une cible expirée.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `sequence, graph, matrix` dans `reference/diagrams.html`. Objet, identité, autorisation et réponse ; matrice rôle/objet/opération, distinguer ce que le statut HTTP établit. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
