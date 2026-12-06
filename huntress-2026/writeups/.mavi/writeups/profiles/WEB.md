# Web Exploitation — profil technique WEB

## Démonstration approfondie V10.1 — à appliquer avant le PoC
Commencer par l'interface, le problème ou le contrat réellement observé ; montrer ce que le client envoie, comment les données sont représentées et comment la réponse ou l'état permet de comprendre la décision. Les sources HTTP conservées (HAR, Burp, DevTools, curl, logs, chats) priment sur un résumé du code. Pour chaque échange déterminant, présenter une paire requête/réponse réelle si disponible, et expliquer les champs significatifs, la différence de comportement et la conséquence. Les requêtes historiques peuvent être retranscrites avec hôte neutralisé et secrets masqués ; le corps et statut non attestés ne sont jamais inventés. Une trace de validation ne se substitue pas à une trace HTTP. Si la cible n'existe plus, développer l'explication à partir des données et du code authentiques ; une petite expérience de protocole ou de parsing sur des valeurs inoffensives peut éclairer la théorie sans prétendre reproduire le serveur du concours. ARCHIVE_FIRST : la disparition d'une cible ou d'un corps HTTP n'est pas un défaut bloquant. Développer le contrat et la requête que le vrai code construit, les champs et transformations, les contrôles clients et leurs limites, puis les résultats attestés. Montrer l'équivalent de la requête seulement comme représentation ou méthode si non exécuté ; jamais de statut/corps inventé. Si la route est dynamique et non conservée, montrer la variable ou la source dans le code. Ne pas prétendre connaître la logique interne du serveur au-delà des preuves. Demander uniquement une donnée centrale irremplaçable après recherche, et terminer les autres parties. Le code réel du PoC explique ensuite son entrée, sa branche, ses contrôles et les sorties qui sont attestées. Ne pas démarrer MES NOTES par une liste de grep ou de fonctions. Figures utiles : anatomie de message HTTP (`http-message`), différence de décisions (`http-compare`), frontière entre identité et objet (`trust-boundary`), état (`state-transition`), encodage (`encoding-layers`), association résultat/validation (`evidence-chain`). Choisir celles qui expliquent réellement une découverte, pas une figure générique par article. Montrer la réponse ou proof finale exacte autorisée et le verdict attesté séparément. N'introduire ni instructions éditoriales ni fausse chronologie.

## Quand le charger
Application HTTP, navigateur, logique serveur, session, contrôle d’accès hors API spécialisée.

## Unité de preuve
Requête et réponse corrélées, état de session, entrée, traitement, décision serveur, conséquence.

## Démonstration propre à cette discipline
Décrire la surface réellement observée ; comparer le comportement normal au cas qui change la décision. Lire méthode, route, paramètres, headers utiles, statut et corps s’ils sont conservés. Expliquer l’origine de chaque valeur et le passage d’une requête à la suivante. Suivre la branche du PoC qui correspond à la preuve.

## Axes selon la famille réelle
- **Contrôle d’accès** : Comparer sujet, ressource et décision réellement observée ; expliquer ce que le serveur vérifie et ce qui manque.
- **Injection et interprétation** : Distinguer donnée et syntaxe du moteur concerné, expliquer le contexte de parsing et la différence observée ; pas de payload universel.
- **Session, état, concurrence** : Montrer les transitions, préconditions, jetons masqués, ordre ou horodatage attesté ; ne pas supposer une course sans preuve.
- **Navigateur / serveur** : Situer DOM, cookies, origine et traitement serveur ; séparer réflexion, persistance et exécution attestée.

## Interprétations à éviter
Un 200 ne prouve pas une autorisation ; une réponse de navigateur n’est pas nécessairement celle du serveur ; ne pas inventer de corps ou de reconnaissance.

## Notes réutilisables / EXPERT
Frontière de confiance, cause, comportement attendu, contrôle négatif, correctif contextualisé.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
L'outil dépend de l'observation : navigateur/DevTools, Burp ou curl sur un lab autorisé, analyse de code et traces archivées quand la cible n'existe plus. Expliquer méthode, URL, paramètres, headers utiles, corps, statut et différence d'état ; ne pas inventer une réponse. Montrer une paire requête/réponse par observation décisive, la comparaison utile et ce qui change la stratégie. Un schéma client/proxy/serveur ou tableau de comportements peut clarifier la cause. Pas de scanners interdits, pas de recette universelle ni de nouveau réseau en rédaction.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `sequence, decision` dans `reference/diagrams.html`. Flux client/serveur avec requête/réponse attestées ; branche de contrôle et différence observée. Ne pas inventer l’architecture interne. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
