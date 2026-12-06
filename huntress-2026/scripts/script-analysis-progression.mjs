// Cumulative Script Analysis surface. This is deliberately separate from the
// prose: the writeup generator can explain what the new day adds without
// repeating one generic chapter for every challenge.
export const scriptProgression = {
  2: {
    title: 'socle PS1 / JScript',
    families: 'PowerShell et JScript',
    added: 'Le premier moteur doit déjà ouvrir un ZIP AES en mémoire, reconnaître les deux langages, reconstruire un descripteur et séparer rôle, technique, indicateurs et style de syntaxe.',
    questions: 'PowerShell demande le scénario, la technique et ses indicateurs. JScript ajoute le rôle, le transport, la campagne, le host/path et la forme exacte de la fonction.',
    mastery: 'Le Mastery reste dans ces deux familles, mais les mêmes champs apparaissent dans plusieurs sets. Je garde donc le namespace, le membre source et le champ demandés avant de regarder la valeur.',
    guards: ['un codec prouvé par le chemin d’appel, jamais eval', 'un seul descripteur valide par source', 'un champ PS1 ne doit jamais être lu dans une ligne JScript'],
    metrics: [['PS1 + JS', 'familles lues'], ['LITTÉRAUX', 'transformations bornées'], ['SETS', 'provenance séparée'], ['RUNTIME', 'aucun lancement']]
  },
  3: {
    title: 'socle + expansion Batch',
    families: 'PowerShell, JScript et Batch',
    added: 'Batch ajoute quatre lectures qui ne sont pas interchangeables : expansion percent, delayed expansion, second passage de CALL et indirection par FOR. Le texte visible n’est donc plus le texte consommé.',
    questions: 'Les champs de rôle et de comportement restent ceux du socle, mais Batch ajoute expansion, contrôle et graphe. La technique vient de la dernière transition du graphe, pas de la première commande rencontrée.',
    mastery: 'Le Mastery double la difficulté : plusieurs groupes JScript et Batch cohabitent dans le même lot. Chaque réponse est ramenée au bon scope avant toute comparaison ; une réponse Batch ne peut pas se servir d’un candidat JScript voisin.',
    guards: ['réévaluer CALL une seconde fois, sans lancer cmd', 'suivre FOR et sa variable produite', 'séparer expansion, contrôle et graphe', 'ne pas classer un téléchargement avant le handoff terminal'],
    metrics: [['PS1 / JS', 'socle conservé'], ['BATCH', 'nouvelle famille'], ['EXPANSION', '4 chemins'], ['GRAPH', 'terminal observé']]
  },
  4: {
    title: 'contraste des shells',
    families: 'PowerShell, JScript, Batch et VBScript',
    added: 'VBScript impose une lecture différente : le corps du décodeur, son offset modulo et son descripteur ne se reconstruisent pas avec les regex JavaScript ou les règles Batch.',
    questions: 'Le même contrat traverse désormais plusieurs syntaxes. Le parseur doit choisir par signature et par appels observables avant d’appliquer le décodeur correspondant.',
    mastery: 'Le Mastery mélange les quatre familles. Le piège n’est plus seulement de rater un script : c’est de prendre la bonne réponse d’une famille pour la question d’une autre parce que le texte décodé se ressemble.',
    guards: ['classifier par octets et signature forte', 'garder l’offset et le codec VBScript ensemble', 'refuser une regex de langage appliquée à un autre shell'],
    metrics: [['4', 'familles de scripts'], ['SNIFF', 'langage par octets'], ['CODECS', 'un décodeur par famille'], ['ROUTAGE', 'source conservée']]
  },
  5: {
    title: 'carrier Python',
    families: 'PowerShell, JScript, Batch, VBScript et Python',
    added: 'Python apporte l’AST. Les constantes, les appels et la chaîne de transport sont lus dans l’arbre syntaxique ; import dynamique, eval et exécution du carrier restent hors du raisonnement.',
    questions: 'Python ajoute syntax, obfuscation, carrier et windows-chain aux champs de comportement déjà présents. Un résultat ne vaut que si la forme AST attendue et le chemin de décodage sont tous deux prouvés.',
    mastery: 'Dans le Mastery, le même corpus peut contenir un carrier Python à côté d’un Batch ou d’un JScript. Je route d’abord par langage et famille, puis seulement par champ.',
    guards: ['parser l’AST sans importer le module', 'relier la constante au call qui la consomme', 'refuser une chaîne Python trouvée hors du carrier demandé'],
    metrics: [['PYTHON', 'AST borné'], ['CARRIER', 'source → charge'], ['SÉMANTIQUE', 'famille conservée'], ['RUNTIME', 'aucune importation']]
  },
  6: {
    title: 'graphes de comportement Bash',
    families: 'PS1, JScript, Batch, VBScript, Python et Bash',
    added: 'Bash introduit le raisonnement par transformations successives : XOR à clé répétée, XOR roulant, modulo 256, expressions arithmétiques et action terminale.',
    questions: 'Le champ demandé peut être un rôle, une technique, un codec, une représentation ou un graphe. Bash exige de garder l’ordre des étapes au lieu de retenir le premier indice lisible.',
    mastery: 'Le Mastery fait cohabiter plusieurs graphes Bash avec les familles précédentes. Le bon candidat se distingue par son ordre de transformations et son terminal ; une même chaîne décodée n’efface pas sa provenance.',
    guards: ['distinguer XOR périodique et XOR roulant', 'ramener chaque opération dans l’octet modulo 256', 'classer sur l’effet terminal et non sur le premier appel'],
    metrics: [['BASH', 'nouveau graphe'], ['XOR', 'périodique / roulant'], ['MOD 256', 'octets contrôlés'], ['TERMINAL', 'rôle final']]
  },
  7: {
    title: 'graphes Node et dispatch Bash',
    families: 'PS1, JScript, Batch, VBScript, Python, Bash et Node',
    added: 'Node ajoute les tableaux, les fonctions de récupération et les expressions arithmétiques JavaScript. Bash reçoit aussi des variantes avancées avec percent/hex, nameref et descripteurs dynamiques.',
    questions: 'Node distingue le tableau de matière, la fonction de décodage, la transformation et le graphe final. Les questions Bash avancées demandent en plus de prouver le dispatch réel.',
    mastery: 'C’est le premier Mastery où plusieurs moteurs spécialisés doivent travailler dans la même livraison. Je constitue un index par langage, puis je choisis le candidat par scope, famille et champ ; jamais par proximité textuelle.',
    guards: ['évaluer l’arbre entier allowlisté, pas JavaScript', 'ne pas confondre Node et JScript', 'prouver nameref et dynamic FD avant de retenir le profil Bash'],
    metrics: [['NODE', 'AST arithmétique'], ['BASH', 'dispatch avancé'], ['INDEX', 'famille + scope'], ['PROOF', 'appel consommateur']]
  },
  8: {
    title: 'corrélation inter-langages',
    families: 'PS1, JScript, Batch, VBScript, Python, Bash, Node, PHP et enveloppes WSF/HTA',
    added: 'Le lecteur couvre maintenant les carriers et enveloppes supplémentaires. Le même indicateur peut être produit par plusieurs langages, mais chaque producteur garde son codec, son chemin et son rôle.',
    questions: 'Le contrat demande autant des valeurs régulières que des champs dérivés de syntaxe, de carrier ou de surface. La corrélation intervient après l’analyse, jamais à la place de l’analyse.',
    mastery: 'Le Mastery devient une table de correspondances entre plusieurs familles. Je décode chaque membre, puis je corrèle les résultats par rôle et provenance ; une URL ou un nom commun ne suffit pas à fusionner deux sources.',
    guards: ['corréler après décodage', 'conserver WSF/HTA comme enveloppe, pas comme nouveau runtime', 'ne pas dédupliquer sur une chaîne seule'],
    metrics: [['SURFACES', 'langages + enveloppes'], ['IOC', 'producteur conservé'], ['CORRÉLATION', 'après parsing'], ['CACHE', 'octets réutilisables']]
  },
  9: {
    title: 'relations entre stages',
    families: 'toutes les familles précédentes + graphe de livraison',
    added: 'Le résultat n’est plus une collection de fiches indépendantes. Les étapes d’acquisition, d’écriture, de dispatch et de handoff deviennent des arêtes entre sources.',
    questions: 'Les champs stage-count, steps, next-stage et rôles de relais demandent de reconstruire la relation parent/enfant. Le nom du fichier n’est qu’un indice tant que le descripteur ne le confirme pas.',
    mastery: 'Le Mastery fait apparaître plusieurs chaînes qui se ressemblent. Je conserve le conteneur, le membre et l’occurrence, puis je vérifie que le stage suivant est réellement référencé par le parent.',
    guards: ['ne pas trier les fichiers pour inventer un ordre', 'distinguer acquisition et handoff', 'ne pas rattacher un stage par nom seulement'],
    metrics: [['STAGES', 'parents / enfants'], ['EDGES', 'handoff prouvé'], ['ORDER', 'causalité du graphe'], ['ROUTAGE', 'occurrence conservée']]
  },
  10: {
    title: 'persistance WMI',
    families: 'familles précédentes + filtre, consumer et binding WMI',
    added: 'WMI transforme le graphe en relation de persistance : namespace, filtre, consumer et binding doivent exister ensemble. Une classe ou un événement isolé ne ferme rien.',
    questions: 'Le champ peut décrire le filtre, l’action du consumer, la liaison ou la technique déclarée. La relation entre les trois objets est plus importante que leur présence séparée.',
    mastery: 'Plusieurs scripts et plusieurs relations WMI sont analysés dans le même set. Je garde le triplet complet par source et je refuse une liaison construite à partir d’objets de fichiers différents.',
    guards: ['ne pas créer le consumer', 'ne pas confondre classe et persistance', 'prouver filtre → consumer → binding'],
    metrics: [['WMI', 'nouvelle relation'], ['FILTER', 'déclencheur'], ['CONSUMER', 'action déclarée'], ['BINDING', 'liaison requise']]
  },
  11: {
    title: 'API native et formats déclaratifs',
    families: 'familles précédentes + TypeScript, Lua et MOF',
    added: 'La sémantique d’une API native se déduit des paramètres, du retour et de la transition suivante. TypeScript, Lua et MOF ajoutent des hôtes où une chaîne n’est pas encore un comportement.',
    questions: 'Le contrat peut demander un rôle, une technique, une représentation ou une propriété issue d’un format déclaratif. Les paramètres d’appel servent à distinguer l’intention réelle du simple nom d’API.',
    mastery: 'Le Mastery superpose scripts actifs et déclarations inertes. Je vérifie d’abord l’hôte et l’usage, puis la transformation ; je ne lance ni DLL, ni moteur Lua, ni fournisseur MOF.',
    guards: ['classer sur paramètres et transitions', 'séparer nom d’API et effet observé', 'ne pas traiter une déclaration MOF comme une exécution'],
    metrics: [['API', 'paramètres + retour'], ['TYPES', 'hôtes multiples'], ['MOF', 'déclaration inerte'], ['EFFECT', 'transition terminale']]
  },
  12: {
    title: 'paire de workflows AutoIt',
    families: 'familles précédentes + AutoIt',
    added: 'AutoIt introduit une paire de workflows proches : variables, concaténations et appels peuvent partager le même décodeur puis diverger sur la branche terminale.',
    questions: 'Le contrat compare des propriétés du workflow et la technique finale. Il faut conserver l’identité de la variante au lieu de réduire les deux sources à leur chaîne décodée.',
    mastery: 'Dans le Mastery, le moteur sépare les sets et les variantes déjà acceptées. Une preuve de workflow n’est valable que si le chemin de branche et le champ demandé appartiennent à la même paire.',
    guards: ['comparer le flux, pas seulement le texte', 'garder les appels et la branche terminale', 'ne pas fusionner deux variantes proches'],
    metrics: [['AUTOIT', 'nouvel hôte'], ['PAIR', 'deux workflows'], ['BRANCH', 'terminal distinct'], ['PROVENANCE', 'variante conservée']]
  },
  13: {
    title: 'chaîne de livraison d’archives',
    families: 'familles précédentes + AppleScript et archives imbriquées',
    added: 'La livraison devient récursive : archive externe, membre interne, archive suivante et script final doivent rester dans un même chemin de provenance. AppleScript ajoute une syntaxe de plus à classer.',
    questions: 'Les réponses portent sur le membre, le niveau d’archive, le codec et le rôle final. Une extraction sur disque ferait perdre la relation entre les niveaux.',
    mastery: 'Le Mastery peut contenir plusieurs chaînes imbriquées. Je garde un identifiant de conteneur et de membre pour chaque association, puis je route la question vers la feuille réellement attribuée.',
    guards: ['ne pas aplatir les archives', 'limiter profondeur, taille et chemins', 'ne pas confondre archive extérieure et script final'],
    metrics: [['ARCHIVES', 'niveaux conservés'], ['APPLESCRIPT', 'nouvelle syntaxe'], ['MEMBRE', 'chemin complet'], ['DEPTH', 'borne explicite']]
  },
  14: {
    title: 'projet MSBuild de confiance',
    families: 'familles précédentes + XML MSBuild',
    added: 'MSBuild ajoute des propriétés, imports, conditions, targets et tasks. La preuve est un chemin de reachability dans le projet, pas le mot “Exec” trouvé dans un commentaire.',
    questions: 'Le contrat demande de relier propriété, import, target et effet déclaré. Le XML doit être résolu statiquement avec sa portée et ses conditions.',
    mastery: 'Plusieurs projets proches partagent des targets et des propriétés. Je conserve le fichier, l’import et la condition du candidat avant de conclure qu’une tâche est atteignable.',
    guards: ['ne pas invoquer MSBuild', 'évaluer les conditions littérales', 'exiger le lien import → target → task'],
    metrics: [['XML', 'projet parsé'], ['GRAPH', 'reachability'], ['IMPORT', 'portée conservée'], ['TASK', 'effet déclaré']]
  },
  15: {
    title: 'indices de credential store',
    families: 'familles précédentes + profils et stores de credentials',
    added: 'Le lecteur doit distinguer un chemin de profil, une clé de store, une catégorie et une action de lecture. L’existence d’un mot sensible ne suffit pas à prouver une collecte.',
    questions: 'Les champs relient source, emplacement, catégorie et opération. Les profils ne sont jamais ouverts localement : ils restent des références dans le code analysé.',
    mastery: 'Le Mastery mélange plusieurs familles de stores et plusieurs scripts producteurs. La provenance doit empêcher de prendre un chemin de navigateur pour un autre backend.',
    guards: ['ne pas lire le profil réel', 'relier clé et opération', 'ne pas classer sur le mot password seul'],
    metrics: [['STORE', 'backend identifié'], ['KEY', 'emplacement lié'], ['ACTION', 'lecture prouvée'], ['PRIVACY', 'aucun profil ouvert']]
  },
  16: {
    title: 'équivalence d’obfuscation',
    families: 'familles précédentes + comparaison d’arbres d’opérations',
    added: 'Deux sources peuvent être textuellement différentes et produire le même chemin. À l’inverse, un changement discret dans l’ordre ou le terminal peut changer la réponse.',
    questions: 'Le contrat demande de comparer représentation, transformations, sortie et rôle. La comparaison doit porter sur le comportement statique, pas sur les chaînes brutes.',
    mastery: 'Le Mastery transforme la comparaison en matrice : chaque variante doit être reliée à son graphe et à son champ. Une équivalence locale ne permet pas de fusionner les preuves.',
    guards: ['normaliser seulement les opérations autorisées', 'conserver l’ordre et le terminal', 'ignorer le formatage sans ignorer une vraie branche'],
    metrics: [['DIFF', 'arbres comparés'], ['ORDER', 'séquence conservée'], ['ROLE', 'terminal séparé'], ['MATRIX', 'variantes routées']]
  },
  17: {
    title: 'graphe de téléchargement',
    families: 'familles précédentes + AutoHotkey et transport réseau statique',
    added: 'Une URL devient une arête seulement si le code la passe à un appel, l’écrit ou la remet à une étape suivante. Le lecteur suit URL, appel, stockage, dispatch et handoff.',
    questions: 'Les champs demandent de séparer host, path, méthode d’acquisition, fichier écrit et stage suivant. La présence d’une URL seule n’est jamais la réponse complète.',
    mastery: 'Plusieurs graphes d’acquisition sont présents en même temps. Je garde les parentés et les écritures par source, sans réseau et sans déduire une chaîne depuis l’ordre des membres.',
    guards: ['ne pas visiter l’URL', 'relier URL et appel consommateur', 'distinguer téléchargement, upload et handoff'],
    metrics: [['URL', 'nœud du graphe'], ['CALL', 'consommateur'], ['WRITE', 'sortie locale'], ['HANDOFF', 'étape suivante']]
  },
  18: {
    title: 'histoire des processus',
    families: 'familles précédentes + Perl, Ruby et Google Apps Script',
    added: 'Le lecteur raconte maintenant une causalité parent → création → arguments/environnement → enfant → effet. Perl, Ruby et Apps Script élargissent les formes de lancement à reconnaître.',
    questions: 'Le champ demandé peut être le parent, la commande, l’environnement, le descendant ou l’effet final. La dernière ligne du fichier ne donne pas forcément l’ordre d’exécution.',
    mastery: 'Le Mastery aligne plusieurs histoires de processus. Chaque transition doit conserver son parent et ses arguments ; une commande similaire dans un autre workflow ne peut pas être réutilisée.',
    guards: ['ne pas créer de processus', 'remettre les transitions dans l’ordre causal', 'distinguer configuration et lancement'],
    metrics: [['PROCESS', 'parent → enfant'], ['ARGS', 'ligne reconstruite'], ['ENV', 'contexte conservé'], ['EFFECT', 'causalité finale']]
  },
  19: {
    title: 'pont assembly géré / natif',
    families: 'familles précédentes + Roslyn C# Script et ASPX inline C#',
    added: 'Le passage entre code géré, assembly, méthode, P/Invoke et frontière native devient une chaîne de valeurs. ASPX ajoute un hôte de script qui doit rester lié au C# embarqué.',
    questions: 'Le contrat distingue métadonnées assembly, méthode, arguments, interop et action. Une DLL nommée dans une chaîne n’est pas une preuve d’appel.',
    mastery: 'Le Mastery juxtapose scripts gérés, hôtes ASPX et familles historiques. Je garde les frontières de langage et le point de consommation dans chaque preuve.',
    guards: ['ne pas charger l’assembly', 'relier méthode, arguments et boundary', 'séparer hôte ASPX et code C#'],
    metrics: [['MANAGED', 'assembly lu'], ['BRIDGE', 'boundary prouvée'], ['ASPX', 'hôte inline'], ['CALL', 'arguments liés']]
  },
  20: {
    title: 'pipeline Jenkins',
    families: 'familles précédentes + Jenkinsfile/Groovy',
    added: 'Jenkins distribue l’action entre pipeline, stage, step, interpolation, credential et outil shell. La preuve est un chemin de pipeline, pas une commande isolée.',
    questions: 'Les champs suivent le stage, le step, l’outil, la variable et l’artefact. Les interpolations Groovy et shell ne doivent pas être confondues.',
    mastery: 'Plusieurs Jenkinsfiles et plusieurs stages sont lus ensemble. Le routage conserve pipeline, stage et step avant d’associer l’effet au champ demandé.',
    guards: ['ne pas lancer Jenkins', 'séparer interpolation Groovy et shell', 'relier credential, step et artefact'],
    metrics: [['JENKINS', 'pipeline parsé'], ['STAGE', 'contexte conservé'], ['STEP', 'action liée'], ['CREDS', 'portée contrôlée']]
  },
  21: {
    title: 'persistance GitHub Actions',
    families: 'familles précédentes + workflows YAML GitHub Actions',
    added: 'La persistance se lit dans l’intersection événement, job, permissions, action et effet. Un schedule isolé n’est pas encore une preuve de persistance.',
    questions: 'Le contrat demande de relier trigger, job, permissions, action et effet. YAML, expressions et secrets sont lus comme des structures, pas interpolés par GitHub.',
    mastery: 'Le Mastery met plusieurs workflows en parallèle. Je garde repository, workflow, job et événement dans la provenance, même quand les noms d’actions se répètent.',
    guards: ['ne pas déclencher le workflow', 'distinguer schedule et effet persistant', 'suivre permissions et action'],
    metrics: [['YAML', 'workflow structuré'], ['EVENT', 'déclencheur'], ['JOB', 'portée'], ['EFFECT', 'persistance prouvée']]
  },
  22: {
    title: 'chaîne d’installation',
    families: 'familles précédentes + wrappers d’installateurs',
    added: 'L’installateur devient une succession de relais : wrapper, payload, configuration et nouvelle étape. Chaque transition doit être explicite.',
    questions: 'Les champs suivent le nom du wrapper, le payload, la configuration, le prochain script et le rôle. L’ordre du dossier ne remplace pas les références internes.',
    mastery: 'Plusieurs chaînes d’installation sont livrées ensemble. Je sépare les conteneurs et les re-entrées, puis je ferme chaque chaîne avant de remplir le champ demandé.',
    guards: ['ne pas lancer l’installateur', 'ne pas confondre payload et wrapper', 'prouver chaque relais'],
    metrics: [['WRAPPER', 'entrée'], ['PAYLOAD', 'charge liée'], ['CONFIG', 'paramètres'], ['RELAY', 'étape suivante']]
  },
  23: {
    title: 'loader de ressources de jeu',
    families: 'familles précédentes + GDScript et manifest de ressources',
    added: 'Le loader suit manifest, clé, chemin, codec et ressource. Un fichier trouvé dans le paquet n’est pas chargé tant que le manifest ne le référence pas.',
    questions: 'Le contrat demande la relation entre clé, chemin, codec et ressource. Les références relatives et les formats de jeu sont conservés dans le graphe.',
    mastery: 'Le Mastery contient plusieurs manifests et plusieurs ressources semblables. Je garde la paire manifest/clé et je n’utilise pas le premier fichier compatible.',
    guards: ['ne pas démarrer le moteur de jeu', 'suivre le manifest plutôt que le listing', 'prouver clé → chemin → codec'],
    metrics: [['MANIFEST', 'source de vérité'], ['KEY', 'entrée du loader'], ['CODEC', 'transformation'], ['RESOURCE', 'consommation']]
  },
  24: {
    title: 'source JSP et webshell',
    families: 'familles précédentes + JSP et scriptlet embarqué',
    added: 'La page JSP devient un hôte : paramètre, commande, interpréteur et sortie doivent être distingués du code Java qui les entoure.',
    questions: 'Les champs demandent le paramètre d’entrée, le chemin de commande, le moteur et la sortie. Aucun serveur ne doit être démarré pour prouver le flux.',
    mastery: 'Plusieurs pages et plusieurs paramètres vivent dans le même set. Je rattache chaque commande à son paramètre et à sa sortie, sans faire passer une chaîne du HTML pour une action.',
    guards: ['ne pas déployer la JSP', 'séparer hôte et langage embarqué', 'suivre paramètre → commande → sortie'],
    metrics: [['JSP', 'hôte statique'], ['PARAM', 'entrée'], ['COMMAND', 'interprétation'], ['OUTPUT', 'flux retour']]
  },
  25: {
    title: 'chaîne Phoenix',
    families: 'familles précédentes + ré-entrée des stages Phoenix',
    added: 'Phoenix ajoute le retour vers un stage déjà vu. Les occurrences de même nom doivent rester séparées jusqu’à ce que la preuve montre la ré-entrée.',
    questions: 'Le contrat suit seed, décodage, écriture/dispatch, re-entry et stage suivant. Le nombre d’étapes est une propriété du graphe, pas du nom du fichier.',
    mastery: 'Le Mastery multiplie les chaînes et les retours. Je conserve une occurrence par chemin et je vérifie que la re-entrée vient bien du parent analysé.',
    guards: ['ne pas fusionner deux occurrences', 'distinguer re-entry et simple référence', 'compter les stages sur le graphe'],
    metrics: [['SEED', 'entrée du stage'], ['RE-ENTRY', 'retour prouvé'], ['GRAPH', 'occurrences séparées'], ['COUNT', 'longueur vérifiée']]
  },
  26: {
    title: 'flux de messages BEAM',
    families: 'familles précédentes + Erlang/BEAM',
    added: 'BEAM déplace la causalité dans les messages, les patterns et les clauses de handler. Le nom du process ne donne pas son effet.',
    questions: 'Les champs suivent process, tag, payload, pattern match, handler et effet. La VM Erlang reste arrêtée.',
    mastery: 'Plusieurs process et messages se croisent dans la livraison. Je garde l’émetteur, la destination et la clause qui accepte le message avant de conclure.',
    guards: ['ne pas démarrer la VM', 'ne pas classer au nom du process', 'prouver message → clause → handler'],
    metrics: [['PROCESS', 'origine / destination'], ['MESSAGE', 'tag + payload'], ['CLAUSE', 'pattern match'], ['HANDLER', 'effet final']]
  },
  27: {
    title: 'attribution Docker',
    families: 'familles précédentes + Dockerfile et contexte de build',
    added: 'Docker introduit la provenance de layer : ARG, ENV, RUN et COPY doivent être reliés au contexte et à l’artefact qu’ils produisent.',
    questions: 'Le contrat distingue instruction, variable, source du contexte, layer et artefact. ARG et ENV ne se confondent pas et la commande ne suffit pas sans sa layer.',
    mastery: 'Plusieurs Dockerfiles et contextes sont attribués ensemble. Je garde le contexte par build, puis j’associe chaque instruction à la bonne layer sans construire d’image.',
    guards: ['ne pas builder l’image', 'séparer ARG et ENV', 'ne pas déplacer une commande dans une autre layer'],
    metrics: [['DOCKERFILE', 'instructions'], ['CONTEXT', 'source COPY'], ['LAYER', 'provenance'], ['ARTIFACT', 'sortie logique']]
  },
  28: {
    title: 'timeline Terraform Cloud',
    families: 'familles précédentes + HCL et runs Terraform',
    added: 'La chronologie devient causale : workspace, run, plan, apply, ressource, state et secret sont reliés par leurs dépendances, pas seulement par timestamp.',
    questions: 'Le contrat demande l’événement causal, son statut et son effet. Un plan n’est pas un apply, et un événement récent peut être une conséquence.',
    mastery: 'Plusieurs workspaces et runs sont présents. Je construis une timeline par workspace avant de comparer les événements, sinon les causes de deux histoires se mélangent.',
    guards: ['ne pas interroger Terraform Cloud', 'ne pas trier uniquement par heure', 'séparer plan, apply et state'],
    metrics: [['WORKSPACE', 'portée'], ['RUN', 'statut'], ['PHASE', 'plan / apply'], ['CAUSE', 'dépendance']]
  },
  29: {
    title: 'différence de variantes Makefile',
    families: 'familles précédentes + Makefile et DAG de targets',
    added: 'Makefile ajoute un graphe de build : target, prerequisites, variables, includes et recipe. Les commentaires ne prouvent rien s’ils ne sont pas liés à une cible.',
    questions: 'Le contrat compare les graphes de targets et les effets logiques. .PHONY et le descripteur donnent du contexte, mais ne remplacent pas la recette.',
    mastery: 'Le Mastery compare plusieurs variantes proches. Je construis un DAG par fichier et je ne retiens que les différences qui changent réellement la cible, la dépendance ou l’artefact.',
    guards: ['ne pas lancer make', 'résoudre les variables avant le diff', 'ne pas prendre un commentaire pour une preuve'],
    metrics: [['TARGET', 'cible'], ['DAG', 'prerequisites'], ['RECIPE', 'effet logique'], ['DIFF', 'changement sémantique']]
  },
  30: {
    title: 'BeanShell dans JSP',
    families: 'familles précédentes + BeanShell hébergé dans JSP',
    added: 'BeanShell ajoute un second langage dans un hôte JSP. Il faut extraire le champ statique, vérifier l’import, suivre la Map et prouver le return-flow vers la page.',
    questions: 'Le contrat sépare hôte JSP, script BeanShell, descriptor, Map et retour. Le nom de l’interpréteur n’est pas l’effet final.',
    mastery: 'La volumétrie et les pages proches imposent un index par archive et specimen. Je réutilise les analyses statiques identiques, mais jamais le routage d’une page vers une autre.',
    guards: ['ne pas instancier bsh.Interpreter', 'ne pas confondre JSP et BeanShell', 'exiger un champ statique réellement retourné'],
    metrics: [['JSP', 'hôte'], ['BSH', 'langage embarqué'], ['MAP', 'descriptor construit'], ['RETURN', 'flow vérifié']]
  },
  31: {
    title: 'gauntlet XSLT final',
    families: 'toutes les familles précédentes + XML/XSLT',
    added: 'XSLT ferme la progression : XML sûr, stylesheet, template racine, transport, descriptor réellement émis et routage du corpus complet doivent être prouvés ensemble.',
    questions: 'Le contrat peut revenir sur n’importe quelle famille historique et ajouter les relations XSLT. Le lecteur choisit par signature et source liée, puis contrôle les champs réguliers et dérivés.',
    mastery: 'Le Mastery est une chaîne de lots, de familles et de types d’analyse. Je prépare l’index, traite chaque set dans sa portée, contrôle vus/manquants/doublons/non-routés et ne publie pas le contenu des réponses.',
    guards: ['refuser DTD et entités externes', 'ne pas confondre commentaire et texte transformé', 'ne pas analyser un lot sans son chemin de source', 'ne déclarer complet qu’après le contrôle de couverture'],
    metrics: [['XML/XSLT', 'nouvel hôte'], ['FAMILLES', 'routage cumulatif'], ['INDEX', 'cache + provenance'], ['COVERAGE', 'aucun trou']]
  }
};
