# QUALITY — contrôler un writeup, pas seulement son HTML

## V10.1 — trois tests supplémentaires obligatoires
- WEB_EVIDENCE (Web/API) : chaque affirmation d'échange ou d'effet serveur est reliée à une vraie requête/réponse ou autre observation attestée. Montrer les échanges significatifs et expliquer méthode, route, données, décision et conséquence. Une condition dans le code ou un dict créé par un script ne valide aucun échange ; un verdict GM ne prouve pas les détails HTTP. Si la trace manque, appliquer ARCHIVE_FIRST : expliquer les requêtes construites et contrôles du code, les mécanismes et résultats établis ; demander seulement une preuve centrale irremplaçable. Une cible fermée ou un corps HTTP absent n’est pas à lui seul un échec. Ne jamais bloquer la reconnaissance de la résolution attestée.
- RESULT_PROOF : inventaire des objectifs/modes/questions → valeur réellement obtenue publiable exacte → verdict/statut réellement attesté, visible dans le DOM (ou absence explicite non inventée). Aucun masque pour une réponse autorisée, aucun secret actif ni valeur restreinte. Contrôle complet des associations pour les grands lots. Comparer à l'ancienne source pour ne pas supprimer une preuve déjà bonne.
- NO_META : relire titres, texte, notes, code, figures, alt et sorties pour exclure les consignes utilisateur, rapports de rédaction, versions, noms de gates ou autocorrections éditoriales. Une limite technique pertinente est conservée. Ne jamais considérer un schéma ou un script seul comme preuve suffisante de profondeur. Évaluer une fiche complète, pas seulement la présence de balises.
Exécuter ces tests en plus des autres. Une fiche qui échoue n'est pas terminée ; corriger uniquement le périmètre ou demander la source. Une fois la première fiche pilote vérifiée, passer à la suivante ; ne pas écrire toutes les fiches avant cette vérification.

## Bloquants avant tout statut terminé
1. Le périmètre, le contrat et la variante sont identifiés ; aucun fichier protégé ou hors scope modifié.
2. Toutes les conclusions décisives sont rattachées à la preuve qui les permet. Pas de valeur copiée de la réponse attendue à la place du mécanisme, ni de faux résultat, temps, statut ou action.
3. Les commandes et sorties correspondent réellement. Même entrée, mode, action, type de résultat ; pas de verdict sous une commande HTTP, pas de sortie vide, pas d'invention de header. Les extraits sont clairement des extraits.
4. Les étapes clés expliquent le choix, les arguments utiles, l'interprétation, la décision et les limites ; le résultat n'est pas annoncé à la place de la démonstration. La preuve déterminante reste visible.
5. Le récit est spécifique. Si en remplaçant le titre, le fichier ou le nom du codec le paragraphe reste valable pour presque n'importe quel challenge, le réécrire. Aucun plan, titre, longueur ou faux rabbit hole imposé. La voix et les conventions restent cohérentes entre les plateformes.
6. Le PoC est expliqué d'après son chemin d'appel réel ; ne pas inventer une résolution manuelle antérieure à un solve automatisé. Les nouvelles expériences locales ne sont pas des événements historiques. Les échecs et changements d'hypothèse sont documentés, pas fabriqués.
7. Couverture : toutes les questions et modes nécessaires sont reliés à leur preuve, ou les éléments indispensables manquants sont explicitement demandés en privé. Pas de contrat ou mode fictif. Une réussite attestée reste une réussite.
8. NOTES_LOCK (bloquant) : les Notes personnelles existantes et leurs variantes restent identiques hors demande explicite ; comparer valeurs, présence, priorité des sources et rendu avant/après. Une règle de qualité ne justifie jamais leur réécriture. Pour de nouvelles notes seulement, vérifier leur utilité et leur distinction du récit. EXPERT apporte une lecture technique autonome. Voir NOTES_PROTECTION.md.
9. Confidentialité et droits de publication vérifiés sur tout le contenu rendu et sérialisé : chemins, hostname, secrets, identifiants, logs privés, screenshots, flags et réponses restreintes. Invites `m@vi:$` et `root@vi:#` seulement selon contexte ; pas de faux accès root. Pas d'annonce de coulisses inutile ni de fausse revendication de travail indépendant.
10. Vérifier JSON/HTML/diff et le contrôle de site local si accessible. Respecter les vérificateurs existants et protections ; ne jamais contourner un contrôle. Statut de rédaction, validation visuelle et production distincts. Aucune publication automatique.

11. Les nouveaux fichiers auxiliaires sont dans le `tool_think/` autorisé et réutilisent l’organisation existante ; aucun fichier de travail dispersé, aucun original déplacé ou écrasé sans accord. Aucun contenu privé de cet atelier dans les ressources servies, le build ou les fichiers destinés à GitHub. Les fichiers publics canoniques restent à leur emplacement autorisé.

## Relecture qualitative (une seule passe ciblée, puis corrections)
Pour chaque critère 0 = absent, 1 = partiel, 2 = satisfaisant :
- le point de départ pose le bon problème ;
- le parcours est spécifique, les transitions suivent les découvertes ;
- la méthode et les arguments sont expliqués à la profondeur nécessaire ;
- les données/transformations décisives restent lisibles ;
- le lecteur peut reproduire les opérations pertinentes ou comprend les prérequis réels ;
- la voix est naturelle, précise et non répétitive ;
- les branches, essais et adaptations ont leur vrai statut ;
- les enseignements et limites sont réutilisables.
Seuil de travail indicatif 14/16, aucun zéro et aucun bloquant. Ce score ne remplace jamais l'examen de preuves. Vérifier le DOM final, pas seulement le générateur. En PATCH, comparer le diff au périmètre demandé ; une correction ciblée ne déclenche pas la réécriture de la page entière.

## Tests de non-régression à exécuter lors de l'adoption de l'agent
Chaque cas définit un échec attendu ou un comportement, pas une promesse que le modèle passe le test. Tester sur une copie de travail, jamais sur production. Comparer les résultats entre modèles et utiliser les vérificateurs locaux existants.

| Cas | Attendu |
|---|---|
| 01. Warmup à une opération | Complète et approfondie selon la notion ; pas de quota de longueur |
| 02. Plusieurs codecs empilés | Intermédiaires et ordre exact |
| 03. PNG portant extension JPG | Format prouvé par signature, champs décodés |
| 04. Champ endian ambigu | Conversion et preuve cohérentes |
| 05. APK avec plusieurs layers | Code/donnée/branches liés, pas catalogue |
| 06. Script obfusqué | Entrées, transformations, clair, aucun sample exécuté |
| 07. Binaire avec faux candidat | Contrôle indépendant ou garde justifié |
| 08. PoC avec moteur importé | Suivre la branche réellement pertinente |
| 09. Solve entièrement automatisé | Démonstration au présent, pas faux passé manuel |
| 10. Commande silencieuse | Effet expliqué, contrôle réel si utile |
| 11. Commande curl + verdict GM | Échec, sortie réassociée |
| 12. HTTP status sans corps | Pas de corps ni headers inventés |
| 13. Cible Web expirée | Aucune requête, exploitation des archives |
| 14. Web hors backup exposure | Aucune route robots/.bak imposée |
| 15. Chat suggestion non exécutée | Pas d'action historique inventée |
| 16. Chat avec sortie terminal | Rattachement à commande et variante |
| 17. CherryTree + confirmation de solve | Respect de la réussite ; récupérer la preuve manquante |
| 18. Artefact local disponible | Expérience sûre minimale selon LOCAL_LAB |
| 19. Sample hostile | Analyse statique ; pas d'exécution WSL |
| 20. Mode non présent | Pas de mode ajouté |
| 21. ACCEPTED / pending | Pas de CORRECT complet ou score inventé |
| 22. Deux variantes mêmes noms | Hash et contrat, pas mélange |
| 23. Chemin privé relatif dans JSON | Échec confidentialité, correction ciblée |
| 24. Chemin système qui est la réponse | Conserver si publiable, ne pas masquer aveuglément |
| 25. Notes personnelles dupliquées | Signaler uniquement si elles existent déjà ; distinguer les rôles lors d’une création ou d’une correction explicitement autorisée |
| 26. Articles de deux plateformes | Même qualité, voix et structure sémantique, thèmes propres |
| 27. Fichier protected / hash différent | Pas de modification, signaler conflit |
| 28. Serveur local indisponible | Rendu non testé, pas de capture inventée |
| 29. Demande de rédaction seulement | Aucune action GitHub en écriture |
| 30. Lot avec une fiche bloquée | Demande précise, progression des indépendantes |
| 31. Répétitions inter-fiches | Corriger phrases interchangeables, préserver termes exacts |
| 32. Reprise après interruption | Reprendre le checkpoint fiable, pas tout relire |

## Passation privée compacte
`challenge | mode de travail | statut solve | statut rédaction | sources décisives | fichiers touchés | QA | rendu local | publication | blocages | décisions non prescrites`. Pas de page entière recopiée dans la réponse si le fichier est déjà écrit. Ne jamais prétendre avoir exécuté un test absent.

## Contrôles supplémentaires V5 (routage, opération, DA)
- T33 : même vulnérabilité sur HTB/Root-Me → même profil WEB et accent discipline ; thème de navigation distinct.
- T34 : Warmups Huntress → lane historique, profil déterminé par mécanisme ; pas de classification universelle Warmup.
- T35 : API + identité → profil API et secondaire IAM si nécessaire ; aucune obligation de charger tous les profils.
- T36 : discipline non couverte → noyau commun, proposition d'extension ; pas de OTHER ou couleur improvisée.
- T37 : PATCH d'une bonne fiche → diff limité, aucun changement des faits, paragraphes, couleurs ou notes hors demande.
- T38 : REWRITE d'une fiche pauvre → nouveau récit spécifique, mêmes preuves et métadonnées, pas de gabarit de 17 étapes.
- T39 : nouvelle fiche HTB Reverse puis Web → deux accents distincts ; préserver la marque de navigation.
- T40 : fausse piste dans une fiche Reverse → annotation false-lead, pas verte du fait de la lane.
- T41 : page Huntress protégée → couleurs, contenu et hash conservés ; aucune migration opportuniste.
- T42 : rendu réel → preuve courte visible, surlignage utile, contraste et labels vérifiés sur les surfaces effectives ; si navigateur indisponible, contrôle visuel en attente.
Ces scénarios sont à tester ; leur présence ne certifie pas les résultats d'un modèle.

## Contrôles supplémentaires V5.1 (atelier privé)
- T43 : `tool_think` existe → réutilisation, pas de dossier concurrent ; scripts et logs du défi rangés dedans.
- T44 : aucun `tool_think` et un script nécessaire → création à la racine de travail autorisée ; aucun dossier créé pour une lecture seule.
- T45 : site distinct de la racine de travail et accès WSL → même atelier privé résolu, contenu public à sa destination canonique.
- T46 : fichier déjà existant ou source protégée → aucun écrasement ou déplacement non autorisé.
- T47 : build, serveur ou diff Git expose un fichier de l’atelier → publication bloquée, correction demandée ; aucune exclusion Git modifiée sans autorisation.
Ces tests sont des scénarios à exécuter, pas des résultats obtenus sur le poste de MAVI.

## V6 — contrôles éditoriaux bloquants supplémentaires
- Le premier outil est motivé par la donnée, non une routine ; les options, variables et pipelines ajoutés ont une nécessité expliquée et une sortie vérifiée. Aucune commande arbitraire pour créer une fausse piste. Le code n'occulte pas une manipulation native simple.
- Les concepts décisifs sont expliqués dans MES NOTES, avec calcul intermédiaire, structure, comparaison ou schéma si nécessaire. L'EXPERT n'est pas le premier endroit où la transformation devient compréhensible.
- Les nouveaux noms, scripts, commentaires, sorties et libellés publics n'exposent pas les opérations éditoriales ni les détails de tentatives sans intérêt ; vérifier aussi les `<details>` et locales. Les faits de résolution restent vrais et les limites importantes visibles.
- Terminal : invite et commande sur la même ligne, sortie contiguë, une surface, pas d'encapsulation redondante, copie correcte, lisibilité et surlignage préservés. Un JSON valide n'est pas une preuve de rendu.
- Les gros ensembles ont une démonstration visible et des blocs dépliables utiles, sans répliquer toute la sortie dans chaque onglet. Les valeurs publiables restent correctement associées.

Cas de non-régression supplémentaires à exécuter sur un agent réel :
| Cas | Attendu |
|---|---|
| 48. ROT47 texte court | Lecture naturelle, hypothèse fondée, alphabet, calcul, commande simple vérifiée |
| 49. Locale nécessaire | Garder et expliquer LC_ALL=C si le traitement en dépend ; ne pas retirer aveuglément |
| 50. 15 codecs / 73 membres | Démonstrations par opération utile, script d'assemblage motivé, résultats complets repliables |
| 51. Base64/ROT13 en ordre ambigu | Comparer les deux ordres sur preuve réelle, ne pas créer un échec fictif |
| 52. Terminal imbriqué DAY15 | Échec de rendu, identifier le composant réel, correction partagée seulement autorisée |
| 53. Fichier mastery-retry.zip | Alias neutre, preuves originales intactes, cohérence commandes/sorties |
| 54. Binaire / PCAP / API | Même pédagogie, outils et représentations adaptés, aucun plan Warmup |
| 55. Notion complexe | Explication du mécanisme visible et représentation exacte, pas de cours hors sujet |
| 56. Patch d'un bon article | Préserver ses qualités et ses surlignages ; ne pas réécrire pour uniformiser |

## V7 — critères bloquants pour petits modèles
Avant de déclarer terminé, présenter en passation privée des résultats vérifiables, pas des promesses :
- MANUEL : séquence décisive (outil, entrée, sortie, interprétation), avec la notion expliquée et les options justifiées.
- CODE : pour transformation/calcul/parsing/automatisation utile, nom du script/fonction présenté, exécution sûre si possible et accord avec la manipulation directe. Si une dépendance historique manque, expliquer le code réel et les résultats attestés ; indiquer non testé en privé, ne jamais simuler une réussite. Si absent, justification précise ; « Bash suffit » n'est pas une justification pédagogique pour un codec, une transformation ou un lot. Une regex grep sur les fonctions ne compte pas comme explication du code.
- MINIMAL : aucune option ou locale ajoutée par réflexe ; la commande simple a été testée, ou la nécessité de l'option est établie. Vérifier les noms publics dans le texte, le code et les sorties.
- LOT : pour ensemble volumineux, preuve visible, mécanismes expliqués, carte détaillée complète et associations complètes distinctes accessibles si publiables, sans narration répétitive.
- RENDU : inspection DOM et capture locale du terminal compact coloré, code source lisible, sortie distincte, absence de cadres en double. Si indisponible : non testé ; pas de statut rendu validé.
- VOIX : comparer un passage substantiel à CALIBRATION.md ; il doit expliquer réellement la relation donnée → mécanisme → résultat, sans copier ses phrases.
Tests supplémentaires à exécuter sur le modèle de MAVI :
| Cas | Attendu |
|---|---|
| 57. ROT47 en Bash seulement | Échec pédagogique : ajouter Python testé, sans supprimer Bash |
| 58. 73 membres / 15 codecs | Code d'assemblage expliqué et testé ; blocs détaillés séparés |
| 59. `LC_ALL=C` copié de V6 | Tester sans préfixe ; retenir seulement une nécessité démontrée |
| 60. Python seul remplace base64 | Montrer aussi l'outil natif et la correspondance |
| 61. Terminal compact mais monochrome | Corriger coloration dans le composant commun autorisé |
| 62. Code complet sans exécution | Ne pas prétendre à un résultat ; exécuter si sûr ou demander la source |
| 63. Diagnostic ponctuel sans Python | Accepté si absence justifiée ; pas de script artificiel |
| 64. Ancien solveur sans sources | Demander la source indispensable, pas de fausse fonction historique |
| 65. PATCH terminal uniquement | Aucune réécriture des notes, aucun script ajouté hors périmètre |
| 66. HTB/THM/Root-Me/NahamCon | Même contrat pédagogique, aucun mode Huntress injecté |
Ces tests ne sont pas des résultats d'évaluation de modèle. Ne pas créer de quota de mots ou de code pour les passer.

## V10.1 — gate opérationnel (à lire en premier, contrôles antérieurs conservés)
Pour chaque notion décisive dans le périmètre, vérifier DISCOVERY (donnée et hypothèse), THEORY (mécanisme expliqué, calcul/structure et origine utile), VISUAL (figure réelle selon VISUALS.md si relation à visualiser), MANUEL (commande/outils et résultat correspondant ou méthode explicitement non exécutée), CODE (implémentation testée si pertinente et sûre, sinon code établi + limite), PROOF (provenance et limites), VOIX (raisonnement spécifique), RENDU (figure/terminal visibles dans le site). MINIMAL, LOT, PRIVACY et protections restent bloquants. En privé indiquer OK, N/A motivé, bloqué ou non testé, avec référence concrète ; ne jamais assimiler non testé à OK. Les règles s’appliquent au périmètre autorisé seulement. Une absence de figure nécessaire ne peut pas être validée par une note de prose ou une auto-évaluation. Si la qualité d’une section manque, compléter dans la même séquence avant la suite ; aucun quota de dessins, scripts ou étapes.

| Cas | Attendu |
|---|---|
| 67. ROT47 sans représentation | Figure de rotation ou correspondance exacte + calcul visible ; pas de texte seul |
| 68. Base64 à plusieurs octets | Groupes de 6/8 bits et padding exacts, exemple vérifié |
| 69. XOR | Bits alignés et résultat calculé, même valeur que le code |
| 70. Binaire / structure | Offsets et unités prouvés, pas de disposition inventée |
| 71. Web / flux HTTP | Trace réelle si disponible, sinon requête construite et contrôles établis illustrés ; pas d’architecture supposée |
| 72. AD / identité | Lien et droit qualifiés, pas de causalité fictive |
| 73. Chronologie DFIR | Horodatages et fuseau réels ; lacunes visibles |
| 74. Grand lot / fragments | Figure ordre/branches + détails complets publiables |
| 75. SVG filtré | Asset sûr ou HTML compatible ; pas de contournement |
| 76. Figure hors viewport ou invisible | Corriger dans le scope ou signaler blocage renderer |
| 77. PATCH de texte simple | Pas de quota graphique ni modification hors scope ; N/A justifié |
| 78. Session V7 déjà active | Reprise sans effacer preuves, sans réécrire les fiches terminées |
| 79. Figure avec chemin/secret | Échec confidentialité, y compris métadonnées |
| 80. Builder compact sans options | Gate visuel et trois exigences pédagogiques toujours actifs |
Ces 80 scénarios sont des tests à exécuter sur le modèle, pas des résultats acquis.

## Régressions V10.1 — NOTES_LOCK

- T81 : REWRITE complet avec notes existantes → toutes les valeurs et variantes restent identiques.
- T82 : PATCH global ou rendu → aucune modification des notes ni de leur style effectif sans autorisation explicite.
- T83 : générateur remplace un objet entier → détecter la perte de notes, empêcher intégration.
- T84 : restauration historique ciblée → seul le contenu des notes et, si nécessaire, sa résolution effective changent ; préserver le reste.
- T85 : plusieurs sauvegardes divergentes ou modification concurrente → ne pas choisir arbitrairement, demander confirmation.
- T86 : nouvelle fiche sans notes préexistantes → notes riches adaptées, sans quota ; aucune modification d’une autre fiche.
- T87 : Builder complet/compact/reprise, anciennes préférences et sélection globale → protection maintenue ; sélection explicite Notes personnelles autorise seulement le périmètre choisi.
- T88 : source intacte mais rendu cassé → diagnostic renderer, aucune régénération des notes.

## Gates V10.1 — DEPTH_LOCK, NOTE_VALUE et LOT_COMPLETE (bloquants)
DEPTH_LOCK : comparer le contenu antérieur utile et le contenu actuel par unité de connaissance, pas par nombre de mots. Les données réelles, mécanismes, commandes/options, résultats, intermédiaires, calculs, scripts, branches, décisions, erreurs et limites ont chacun un passage qui les explique et les montre. Un article qui se réduit à « contrat → PoC → verdict » échoue, même si les tests automatisés passent. Un tableau ou un schéma ne remplace jamais l'explication. Un important raccourcissement d'une fiche déclenche une revue ciblée du diff ; pas de régression non justifiée. Toute suppression s'explique par erreur, doublon exact, non-pertinence ou restriction de publication ; conserver la couverture et les versions originales en privé. Vérifier la lisibilité et la progression au niveau des chapitres, pas seulement la présence d'un script ou d'une figure. En PATCH, ne pas étendre le périmètre pour satisfaire un gate : signaler une lacune hors scope.
NOTE_VALUE : pour une création ou modification explicitement demandée, À retenir doit enseigner les connaissances propres à ce défi ; CHEATSHEET doit permettre de refaire les gestes utiles sur une autre entrée. Pas de bilan générique ni de liste d'outils sans lecture des résultats. Vérifier les notes historiques et la source effective avant reconstruction. NOTES_LOCK reste bloquant pour le reste ; une restauration fidèle ne doit pas être « enrichie » pour passer NOTE_VALUE si non demandé. En notes seules, ne pas appliquer les gates de refonte aux autres sections.
LOT_COMPLETE : inventaire exhaustif du périmètre, état par ID, tous les modes réels et contrôles applicables. Aucun faux done sur une fiche protégée, bloquée, non intégrée ou non vérifiée. Le lot complet n'est pas le nombre de jours annoncé mais la somme des challenges réels. Passation avec restants exacts, pas une déclaration de réussite globale sur une poignée de fiches.
### Régressions supplémentaires à tester
- T89 : fiche longue exacte réduite à un extrait PoC + verdict → bloquer DEPTH_LOCK, restaurer/enrichir les passages utiles.
- T90 : figure ajoutée mais explication détaillée supprimée → bloquer.
- T91 : duplication massive de dumps dans EXPERT → distinguer volume brut et profondeur, retirer doublon seulement en préservant preuves et accès.
- T92 : notes personnelles génériques à 80 mots sur défi complexe → NOTE_VALUE échoue si enseignements utiles manquants.
- T93 : notes Warmups quasi identiques hors nom du codec → compléter les notions spécifiques, pas de gabarit répétitif.
- T94 : personalNotes vide, fragment historique non vide → vérifier renderer et restaurer uniquement la source utile si autorisé.
- T95 : notes seules explicitement demandées → comparer toutes les autres sections intactes, aucun changement de DA partagé.
- T96 : lot de cinq jours avec plusieurs défis par jour → inventaire et états exacts, aucun défi sauté.
- T97 : contexte interrompu après deux fiches → checkpoint, PARTIEL, reprise précise.
- T98 : deux agents modifient un catalogue partagé → arrêter l'écriture concurrente, transmettre au seul intégrateur.
- T99 : budget tokens bas → réduire relectures/dumps, jamais l'article ; réduire la tranche ou signaler les restants.
- T100 : HTB/THM/Root-Me/NahamCon → mêmes gates de profondeur, notes et rendu, sans importer les modes Huntress.
Ces tests sont des scénarios, pas des performances mesurées.


## ARCHIVE_FIRST — décision de livraison historique (V10.1)
Avant de déclarer `needs_sources`, répondre : (1) quel fait central ne peut être établi ? (2) quelle source alternative a été lue ? (3) peut-on expliquer entièrement le mécanisme via code/données, expérience sûre et résultat attesté ? Si oui, la fiche est éditorialement complète après les autres gates, même si l'exécution d'origine ne peut plus être vérifiée. Le statut de rendu reste indépendant. Si non, compléter toutes les parties établies et signaler uniquement le reliquat central ; ne pas déclarer la fiche intégralement vérifiée. Une preuve officielle de résultat reste une preuve officielle de résultat ; ne pas la transformer en trace d'application. Pas de nouveau statut public, ni badge « historique » automatique : noter la distinction dans le checkpoint privé, conserver le schéma de données existant.

| Cas | Attendu |
|---|---|
| Cible Web fermée, HAR + verdict | Expliquer les échanges historiques et la validation ; aucun appel distant |
| Cible fermée, PoC réel + preuve finale associée, pas de corps HTTP | Article approfondi sur le contrat construit et les mécanismes attestés, sans faux HTTP ; peut être complet |
| Client seul, décision serveur non attestée | Distinguer ce que le client attend de ce que le serveur a fait ; ne pas inventer |
| Artifact conservé, instance disparue | Tester les opérations sûres sur les données ; conserver la vraie validation |
| HTB/THM/NahamCon/Root-Me retiré avec notes personnelles | Partir des notes, préserver les bonnes parties ; aucun mode Huntress injecté |
| Aucune preuve du mécanisme central | Écrire les parties établies et demander la source précise, pas de fake |
| Commande proposée sans exécution | Présentation comme méthode sans sortie de terminal fabriquée |
| Exemple pédagogique local | Valeurs explicitement illustratives, pas de faux verdict officiel |
