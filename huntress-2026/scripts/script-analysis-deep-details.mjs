// Day-specific technical notes. This is the part that must not collapse into
// one generic "read, decode, validate" paragraph. It describes the exact
// static reader, the question families and the Mastery routing without
// copying specimen values.
export const deepDetails = {
  2: {
    mechanics: 'PowerShell et JScript ne sont pas lus de la même façon. PowerShell repère les littéraux passés à FromBase64String, décode Base64 vers UTF-8 puis exige un descripteur structuré. JScript est lu par ses tableaux numériques, ses chaînes, la fonction recover et la fonction inspect ; la déclaration de fonction, la forme d’invocation et l’accès propriété restent trois observations séparées.',
    transformations: ['PowerShell : Base64 → UTF-8 → structure de descripteur', 'JScript : tableau d’octets → XOR/arithmétique bornée → texte', 'JScript : Base64, reverse, octets décimaux, hexadécimal, percent et fragments concaténés selon le chemin observé', 'Sémantique : steps → action terminale → rôle et technique'],
    questionMap: 'Les questions PowerShell portent sur scénario, technique et indicateurs secondaires. Les questions JScript ajoutent rôle, technique, adaptateur, campagne, host/path/URL, étape suivante et les trois styles function/invocation/property.',
    masteryFlow: 'Je construis un index set → membre → descripteur. Je traite d’abord les trois PS1, puis les familles JScript, sans utiliser l’ordre de l’archive. Chaque champ de syntaxe vient de inspect, pas d’une affectation voisine.',
    rejection: ['un JSON Base64 valide sans appel consommateur', 'un rôle choisi dans le nom du fichier', 'une réponse de style prise dans une autre fonction', 'une chaîne de relay classée sans regarder le dernier nœud du graphe']
  },
  3: {
    mechanics: 'Le nouveau lecteur Batch ne fait pas tourner cmd.exe. Il maintient un état de variables, applique l’expansion percent dans le contexte du bloc, l’expansion retardée, la seconde passe de CALL, puis l’indirection créée par FOR. Les labels, IF, GOTO et SET sont ensuite réduits à leurs branches atteignables.',
    transformations: ['SET → expansion %VAR%', 'bloc parenthésé → delayed expansion !VAR!', 'CALL → réanalyse de la ligne produite', 'FOR /L ou FOR indirect → variable reconstruite', 'branche atteinte → descriptor → steps/graph terminal'],
    questionMap: 'Les champs communs restent scénario, technique, indicateurs et descripteur. Batch ajoute expansion, contrôle, graph et les profils percent/delayed/call_double/for_indirect ; le terminal décide avant le premier verbe rencontré.',
    masteryFlow: 'Je classe d’abord par namespace jscript ou batch, puis par set trouvé dans l’arborescence. Pour chaque source je conserve l’état d’expansion, la branche atteinte et le descripteur reconstruit. Une variable du set voisin ne peut jamais compléter la réponse.',
    rejection: ['prendre %VAR% comme une valeur déjà finale', 'compter un label sans démontrer qu’il est atteint', 'oublier la seconde passe de CALL', 'prendre un commentaire HUNTRESS-CODEC pour la sortie']
  },
  4: {
    mechanics: 'VBScript oblige à changer de lecteur. Le corps de Load/Decode/Chr est extrait séparément, puis l’offset, l’opération arithmétique et le Mod 256 sont validés. Une regex JScript ou Batch ne peut pas servir de parseur de secours.',
    transformations: ['signature du contenu → langage réel', 'Load → tableau/chaîne source', 'Decode → accès octet + offset/clé + Mod 256', 'Chr/concaténation → descripteur', 'descripteur → rôle terminal et champ demandé'],
    questionMap: 'Le contrat mélange les mêmes champs entre PS1, JScript, Batch et VBScript. Le lecteur doit donc restituer la famille, la représentation VBScript, la transformation et le comportement sans perdre le source.',
    masteryFlow: 'Je traite les quatre familles dans un index commun mais avec quatre parseurs. La question est routée par source, langage et champ avant tout décodage ; le texte produit n’est jamais utilisé pour deviner le langage.',
    rejection: ['choisir le parseur sur le suffixe seul', 'appliquer la règle percent à un VBScript', 'accepter un offset annoncé mais absent du corps de Decode', 'classer sur une chaîne commune sans opération terminale']
  },
  5: {
    mechanics: 'Python introduit une lecture AST. Les constantes, listes, opérations entières et appels autorisés sont reliés aux fonctions load/decode. Le carrier n’est jamais importé : import dynamique, eval, exec et appels de fonctions du specimen sortent du modèle.',
    transformations: ['source Python → AST borné', 'constante/liste → binding consommé', 'load → decode → octets', 'carrier → windows-chain/syntax/obfuscation', 'descripteur → action et champs réguliers'],
    questionMap: 'Python ajoute les champs de syntax, carrier et windows-chain aux rôles et indicateurs déjà appris. Une constante ne répond à une question que si son nœud AST est relié au chemin qui la consomme.',
    masteryFlow: 'Je crée un index par famille puis par nœud de binding. Les carriers Python, les Batch et les JScript peuvent produire un texte similaire, mais leurs preuves restent séparées jusqu’au routage du champ.',
    rejection: ['exécuter le carrier pour voir la chaîne', 'prendre toutes les constantes comme candidates', 'accepter un codec indiqué dans un commentaire mais absent de l’AST', 'réutiliser le carrier d’une autre enveloppe']
  },
  6: {
    mechanics: 'Bash ajoute un état de transformation. Le lecteur distingue clé XOR répétée, XOR roulant, expressions arithmétiques et réduction modulo 256. Il conserve l’octet stocké, l’octet clair et l’état suivant, puis construit le graphe dans l’ordre des opérations.',
    transformations: ['readonly/tableau → clé et matériau', 'XOR périodique → index modulo longueur de clé', 'XOR roulant → état dépendant de l’octet précédent', 'arithmétique $((...)) → valeur bornée modulo 256', 'écriture/relais/collecte/impact → terminal du graphe'],
    questionMap: 'Les questions peuvent viser codec, représentation, steps, graph, rôle ou technique. Le résultat décodé n’est pas suffisant : l’ordre des transformations et le dernier effet doivent aussi être conservés.',
    masteryFlow: 'Je cache les octets déjà lus par source et non par réponse. Chaque ligne de Mastery reprend la même matière avec un champ différent ; je ne recalcule pas une autre histoire et je ne partage pas le terminal d’un fichier voisin.',
    rejection: ['confondre XOR périodique et roulant', 'oublier le modulo sur un octet', 'classer dès la présence d’une URL', 'lire la première commande comme action finale']
  },
  7: {
    mechanics: 'Node impose une signature distincte de JScript : Material, Buffer.from, recover et inspect forment le chemin de preuve. Le lecteur réduit les expressions arithmétiques et les boucles bornées, puis lit la Map du descripteur. Bash gagne en parallèle les codecs percent/hex, le nameref et le descripteur de fichier dynamique.',
    transformations: ['Material → Buffer.from/bytes', 'recover → expression arithmétique allowlistée', 'inspect → Map/descriptor', 'Node → schedule/attack et graphe terminal', 'Bash avancé → percent/hex ou hex compact → dispatch réel'],
    questionMap: 'Node sépare matériau, fonction de récupération, inspect, représentation et graphe. Bash demande en plus le profil de dispatch, le nameref ou le dynamic FD quand ces mécanismes sont présents.',
    masteryFlow: 'Je distingue Node de JScript avant de réduire l’AST. L’index porte langage, scope, fonction consommatrice et champ. Un tableau décodable mais jamais remis à inspect reste une candidate rejetée.',
    rejection: ['utiliser eval ou Node pour calculer l’expression', 'confondre Buffer.from avec un simple texte JScript', 'déduire nameref/dynamic FD d’un nom de variable', 'prendre une fonction non appelée comme preuve']
  },
  8: {
    mechanics: 'Le format V3 devient une enveloppe de transport commune. Un commentaire de codec doit être unique, son littéral doit réellement exister dans le source et la chaîne de transformations doit correspondre à HEX, B64, HB64 ou FRAG. Le résultat doit former un schéma pipe key=value cohérent avec version, langage, rôle, attaque, URL, étapes et profil d’obfuscation.',
    transformations: ['commentaire de transport → codec annoncé + littéral', 'HEX/B64/HEX→B64/hex fragmenté → octets', 'pipe key=value → descripteur V3', 'profil d’obfuscation → transformations réellement observées', 'host/enveloppe → langage déclaré et source compatible'],
    questionMap: 'Les champs V3 couvrent adapter, campagne, URL, chemin, host-profile, obfuscation, stage-profile, next-language, steps et stage-count. La corrélation inter-langages arrive après la validation de chaque producteur.',
    masteryFlow: 'Je parcours tous les membres, y compris les noms opaques et les enveloppes WSF/HTA. Je décode chaque source une seule fois, garde son host-profile et ne fusionne les IOC qu’après avoir conservé leur producteur.',
    rejection: ['commentaire sans littéral assigné', 'codec annoncé différent de la chaîne observée', 'schéma V3 ambigu ou incomplet', 'dédupliquer deux producteurs sur la seule valeur commune']
  },
  9: {
    mechanics: 'La valeur centrale devient le graphe de stages. Le descripteur fournit une liste steps, un stage-count et un next-language ; le lecteur vérifie que le nombre et l’ordre sont cohérents. L’arborescence de livraison est utilisée pour rattacher le parent et l’enfant, jamais pour inventer l’ordre.',
    transformations: ['source → descripteur V3', 'steps → nœuds ordonnés', 'stage-count → contrôle de cardinalité', 'next-language → relation de handoff', 'parent/enfant → graphe de livraison'],
    questionMap: 'Le contrat demande des étapes, un nombre de stages, un profil suivant ou un rôle de relais. Les champs dérivés ne sont pas relus dans le texte : ils sont calculés à partir du descripteur validé.',
    masteryFlow: 'Je crée une ligne par occurrence de stage, avec conteneur, membre, index et parent. Les chaînes qui se ressemblent restent indépendantes jusqu’à ce que la référence source démontre la transition.',
    rejection: ['trier les membres alphabétiquement', 'prendre stage-count dans un nom de fichier', 'confondre acquisition et handoff', 'rattacher un enfant par son nom seulement']
  },
  10: {
    mechanics: 'WMI transforme le graphe en relation de persistance. Je relève le namespace, la classe ou le filtre, le consumer, l’action déclarée et le binding qui les relie. Un objet isolé n’est pas une persistance complète.',
    transformations: ['source → objets WMI déclarés', 'filter → condition de déclenchement', 'consumer → action exécutée par le mécanisme', 'binding → relation filter/consumer', 'triplet cohérent → technique et rôle'],
    questionMap: 'Les questions peuvent viser le filtre, le consumer, le binding, le namespace ou la technique. La réponse doit rester attachée au même descripteur et au même source.',
    masteryFlow: 'Je construis un index relationnel filter → consumer → binding, puis je route chaque champ dans son scope. Deux objets qui portent le même nom mais viennent de deux fichiers ne peuvent pas fermer le triplet.',
    rejection: ['confondre nom de classe et persistance', 'créer mentalement un binding absent', 'mélanger namespace et consumer de sources différentes', 'conclure sur un événement sans action liée']
  },
  11: {
    mechanics: 'Le jour 11 mélange scripts actifs et formats déclaratifs TypeScript, Lua et MOF. Pour les API natives, le nom de fonction est seulement un point d’entrée : paramètres, valeur de retour et transition suivante donnent la sémantique. Les déclarations MOF ne sont pas exécutées.',
    transformations: ['hôte/signature → parseur TypeScript/Lua/MOF', 'appel API → paramètres et retour', 'déclaration → relation ou absence d’effet', 'transition suivante → comportement terminal', 'sémantique → rôle/technique'],
    questionMap: 'Le contrat peut demander un format, une représentation, des paramètres, un effet ou une technique. Le nom d’API ne remplace jamais les arguments et le consommateur.',
    masteryFlow: 'Je garde une branche “script actif” et une branche “déclaratif”. Chaque question est routée vers son hôte avant l’interprétation du champ, ce qui évite de traiter une déclaration comme une exécution.',
    rejection: ['classer sur le seul nom de DLL/API', 'charger une bibliothèque native', 'démarrer Lua', 'traiter un MOF comme une action déjà réalisée']
  },
  12: {
    mechanics: 'AutoIt arrive sous forme de paire de workflows proches. Je repère les variables, concaténations, appels et branchements, puis je compare le chemin terminal de chaque variante. Le même décodeur peut être partagé ; le return ou le handoff final ne l’est pas forcément.',
    transformations: ['constantes/variables → chaîne transportée', 'concaténation → argument d’appel', 'fonction AutoIt → décodeur', 'condition/branche → workflow', 'terminal → rôle et technique'],
    questionMap: 'Les champs portent sur la variante, le workflow, le codec, l’action et parfois le profil de branche. La paire est une unité de comparaison, pas une invitation à fusionner les sorties.',
    masteryFlow: 'Je garde paire, fichier, fonction et branche dans la provenance. Je compare les deux workflows après leur reconstruction et je remplis uniquement le champ du membre courant.',
    rejection: ['copier la sortie de la première variante', 'comparer uniquement le texte décodé', 'ignorer une branche terminale', 'classer AutoIt sur une chaîne d’interface']
  },
  13: {
    mechanics: 'La livraison devient récursive : archive externe, membre, archive interne, puis script feuille. AppleScript est ajouté à la détection, mais la règle de provenance ne change pas. Chaque niveau est ouvert en mémoire et la profondeur reste bornée.',
    transformations: ['archive externe → membre', 'membre ZIP → archive interne éventuelle', 'archive interne → script et host', 'codec du script → descripteur', 'feuille → stage et champ demandé'],
    questionMap: 'Les questions différencient niveau d’archive, membre, host-profile, codec, chemin et stage. Un même basename n’est jamais une identité suffisante.',
    masteryFlow: 'Je maintiens une clé conteneur!membre!sous-membre. Le Mastery peut contenir plusieurs chaînes imbriquées ; je ferme une chaîne complète avant de passer à la suivante.',
    rejection: ['aplatir les archives', 'extraire un membre vers un chemin non contrôlé', 'choisir l’archive extérieure comme source finale', 'perdre le parent lors du décodage interne']
  },
  14: {
    mechanics: 'MSBuild est lu comme un XML de reachability. Je distingue PropertyGroup, Import, Target, Condition et Task, puis je vérifie qu’une propriété et une tâche appartiennent bien au chemin atteignable demandé. Le XML est parsé sans invoquer MSBuild.',
    transformations: ['Project XML → propriétés et imports', 'PropertyGroup → valeur dans sa portée', 'Target/Condition → reachability', 'Task → action déclarée', 'chemin atteignable → rôle et technique'],
    questionMap: 'Le contrat demande propriété, import, target, condition, task ou effet. Un Exec trouvé dans un commentaire, une target non atteinte ou un import hors scope ne répond pas.',
    masteryFlow: 'Je crée un graphe par projet : nœud de propriété, arête d’import, target conditionnelle, tâche et effet. Les projets proches restent séparés par fichier et portée XML.',
    rejection: ['lancer MSBuild', 'prendre une tâche décorative pour une tâche atteignable', 'évaluer une condition avec un état extérieur', 'confondre Import et exécution de l’import']
  },
  15: {
    mechanics: 'Le jour 15 demande de raisonner sur un credential store sans ouvrir un profil. Je distingue backend, chemin, clé, catégorie et opération. Un mot comme password ou token est seulement un indice lexical tant qu’il n’est pas relié à une lecture précise.',
    transformations: ['source → backend/profil', 'path/key → emplacement logique', 'category → type de secret', 'operation → lecture/énumération/usage', 'relation complète → indicateur et rôle'],
    questionMap: 'Les champs relient source, chemin, clé, catégorie, opération et parfois la technique. Le profil réel de la machine reste entièrement hors du raisonnement.',
    masteryFlow: 'Je construis une fiche par store et par script producteur, puis je route les champs. Deux backends peuvent partager un chemin apparent mais pas la même clé ni la même opération.',
    rejection: ['ouvrir le profil local', 'classer sur password seul', 'confondre chemin de navigateur et backend', 'détacher une clé de son opération']
  },
  16: {
    mechanics: 'L’équivalence d’obfuscation se prouve par des arbres d’opérations. Je normalise les formes autorisées, conserve l’ordre, compare les octets ou le descripteur final et vérifie que le terminal du graphe reste identique. L’apparence textuelle ne suffit ni dans un sens ni dans l’autre.',
    transformations: ['source A/B → arbres d’opérations', 'normalisation des opérations équivalentes', 'ordre et état → sortie logique', 'sortie → terminal', 'équivalence locale → champ demandé'],
    questionMap: 'Les réponses portent sur représentation, codec, ordre, sortie, rôle et équivalence. Une variante peut être équivalente pour le décodage mais différente pour le comportement terminal.',
    masteryFlow: 'Je construis une matrice variante × étape × sortie. Je peux réutiliser un résultat de normalisation, jamais une réponse complète ni la provenance d’un autre fichier.',
    rejection: ['diff textuel ligne à ligne', 'ignorer l’ordre des opérations', 'fusionner deux terminaux différents', 'déclarer équivalentes deux sorties seulement parce qu’elles ont la même longueur']
  },
  17: {
    mechanics: 'AutoHotkey ajoute une syntaxe d’automatisation, mais la difficulté réelle est le graphe URL → appel → écriture/stockage → dispatch → handoff. Une URL littérale n’est pas un téléchargement tant qu’aucun appel ne la consomme.',
    transformations: ['littéral URL/host/path → nœud de transport', 'appel réseau → consommateur', 'fichier/variable → stockage', 'dispatch → étape suivante', 'handoff → rôle terminal'],
    questionMap: 'Les champs distinguent host, path, méthode, fichier écrit, stage suivant et technique. L’upload, le download et le relais sont trois arêtes différentes.',
    masteryFlow: 'Je crée un graphe séparé par source et par occurrence. Les URLs restent des indicateurs statiques ; je ne contacte rien et je ne déduis pas un edge depuis l’ordre des lignes.',
    rejection: ['visiter l’URL', 'confondre URL mentionnée et appel consommateur', 'classer upload comme download', 'rattacher un handoff au mauvais parent']
  },
  18: {
    mechanics: 'Perl, Ruby et Google Apps Script élargissent les formes de lancement. La preuve suit parent, création, arguments, environnement, enfant et effet. Le lecteur remet les transitions dans l’ordre causal, même si le fichier les présente autrement.',
    transformations: ['parent → primitive de création', 'arguments/environnement → contexte enfant', 'enfant → commande ou interpréteur', 'sortie → effet', 'récit causal → champ demandé'],
    questionMap: 'Le contrat peut demander parent, commande, arguments, environnement, descendant, effet ou profil de langage. Les informations de configuration seules ne prouvent pas une création.',
    masteryFlow: 'Chaque histoire reçoit un identifiant de source et une liste de transitions. Les commandes similaires restent dans leur processus parent ; aucun enfant n’est inventé pour compléter un récit.',
    rejection: ['créer un processus', 'lire l’ordre des lignes comme ordre d’exécution', 'confondre configuration et lancement', 'prendre le même argument dans une autre histoire']
  },
  19: {
    mechanics: 'Roslyn C# Script et ASPX ajoutent une frontière gérée/native. Le lecteur relie le littéral statique, la méthode, la signature d’interop ou P/Invoke et le retour du descripteur. ASPX est l’hôte ; le C# inline est le code à rattacher.',
    transformations: ['CSX/ASPX → source et hôte', 'littéral → binding statique', 'méthode/interop → paramètres et boundary', 'return/dictionary → descriptor', 'boundary → action terminale'],
    questionMap: 'Les champs séparent assembly, méthode, arguments, interop, hôte ASPX et action. Une DLL ou un nom de méthode isolé ne répond pas.',
    masteryFlow: 'Je maintiens deux niveaux de provenance : hôte et membre C#. Je route le champ après avoir relié la méthode au retour du descripteur et non à une chaîne voisine.',
    rejection: ['charger l’assembly', 'attribuer une action au nom de DLL seul', 'confondre ASPX et C# autonome', 'perdre les arguments entre méthode et boundary']
  },
  20: {
    mechanics: 'Jenkins répartit une action entre pipeline, stage, steps, interpolation Groovy, outil shell et credential. Le lecteur analyse les blocs déclaratifs et conserve la portée de la variable ; il ne lance ni Jenkins ni une commande shell.',
    transformations: ['Jenkinsfile → pipeline/stages', 'stage → steps réellement contenus', 'interpolation Groovy → valeur de contexte', 'credential/tool → consommateur', 'step → artefact ou effet'],
    questionMap: 'Les questions ciblent stage, step, outil, variable, credential, interpolation et artefact. Le même mot peut désigner une variable Groovy et une variable shell : leur portée tranche.',
    masteryFlow: 'Je crée un chemin workflow → stage → step → argument → effet. Chaque Jenkinsfile reste isolé ; un nom de stage répété n’autorise pas la fusion.',
    rejection: ['lancer Jenkins', 'confondre interpolation Groovy et shell', 'attribuer une credential à tout le pipeline', 'prendre une commande non reliée à un step']
  },
  21: {
    mechanics: 'GitHub Actions est traité comme un YAML borné. Je lis on, jobs, permissions, env, action et effet avec l’indentation réelle. Les expressions, secrets et templates ne sont pas évalués par GitHub ; seule la liaison statique est acceptée.',
    transformations: ['workflow YAML → event/jobs', 'job → permissions et env', 'action/step → effet déclaré', 'secret → portée de consommation', 'event + job + action → persistance'],
    questionMap: 'Le contrat relie trigger, job, permissions, action, secret et effet. Un schedule seul, un job seul ou un nom d’action seul ne ferme pas la preuve.',
    masteryFlow: 'Je garde repository/workflow/job/event dans chaque ligne. Je construis le chemin par indentation, puis je vérifie que l’action est dans le job déclenché et autorisé.',
    rejection: ['déclencher le workflow', 'confondre schedule et persistance', 'ignorer permissions', 'suivre une action hors du job demandé']
  },
  22: {
    mechanics: 'L’installateur est un wrapper statique. Pour NSIS, je contrôle les directives de base, la section unique et l’unique StrCpy qui transporte le descripteur, puis je refuse includes, macros, Function, Call, Exec et nsExec. Le payload ne devient pas une action parce qu’il est copié.',
    transformations: ['wrapper → configuration et section', 'StrCpy → payload lié', 'payload → descripteur', 'configuration → prochaine étape', 'relais → rôle terminal'],
    questionMap: 'Les champs suivent wrapper, payload, configuration, prochain stage, codec et rôle. La relation source→payload est plus importante que le nom de l’installateur.',
    masteryFlow: 'Je traite chaque wrapper et son payload comme une paire, avec son chemin de re-entry. Les configurations de plusieurs installateurs ne se croisent pas.',
    rejection: ['lancer l’installateur', 'prendre un fichier copié pour le stage final', 'accepter un commentaire sans StrCpy lié', 'ignorer une macro ou un include']
  },
  23: {
    mechanics: 'GDScript ajoute un loader de ressource. Le lecteur vérifie la constante String typée, la fonction qui retourne le Dictionary descriptor et la relation manifest/key/path/codec. Le fichier trouvé dans le paquet n’est pas considéré comme chargé sans cette chaîne.',
    transformations: ['manifest → clé de ressource', 'clé → chemin', 'chemin → codec', 'codec → ressource', 'fonction GDScript → descriptor consommé'],
    questionMap: 'Les champs distinguent manifest, key, path, codec, ressource, loader et profil. Le chemin de fichier seul ne répond pas.',
    masteryFlow: 'Je garde la paire manifest/key pour chaque ressource. Les loaders semblables sont indexés par source et la sortie ne peut venir d’un paquet voisin.',
    rejection: ['démarrer le moteur de jeu', 'prendre le premier fichier compatible', 'confondre manifest et ressource', 'oublier le return du loader']
  },
  24: {
    mechanics: 'JSP est un hôte et non une réponse. Je sépare paramètre d’entrée, scriptlet/Java, interpréteur de commande et flux de sortie. Le lien utile est celui qui part du paramètre, atteint la commande et revient dans la réponse.',
    transformations: ['JSP → paramètre', 'paramètre → commande/argument', 'commande → interpréteur', 'interpréteur → sortie', 'sortie → preuve de contrôle'],
    questionMap: 'Les questions portent sur paramètre, commande, moteur, sortie, host-profile et effet. Une chaîne placée dans le HTML ou un import isolé ne suffit pas.',
    masteryFlow: 'Je crée une fiche page → paramètre → commande → sortie. Les paramètres de plusieurs pages restent séparés, même lorsque le nom de commande est identique.',
    rejection: ['déployer la JSP', 'envoyer une requête', 'confondre HTML et scriptlet', 'attribuer la sortie à un paramètre non consommé']
  },
  25: {
    mechanics: 'Phoenix ajoute la ré-entrée. Le lecteur ne déduplique pas les stages par leur nom : il conserve chaque occurrence, son parent, son codec et l’arête de retour. Stage-count et steps sont des propriétés du graphe final.',
    transformations: ['seed → descripteur', 'decode → stage', 'write/dispatch → arête', 're-entry → occurrence nouvelle', 'graphe → count/steps/next stage'],
    questionMap: 'Le contrat suit seed, stages, re-entry, stage-count, steps et rôle terminal. Une référence à un nom connu ne prouve pas que le même stage est réutilisé.',
    masteryFlow: 'Je construis un graphe avec identifiant d’occurrence. Les cycles sont validés arête par arête ; la longueur finale est recalculée depuis le graphe et non recopiée depuis le texte.',
    rejection: ['fusionner deux occurrences', 'confondre re-entry et simple mention', 'compter les fichiers au lieu des stages', 'perdre le parent du retour']
  },
  26: {
    mechanics: 'BEAM/Erlang déplace le chemin dans les messages. Je vérifie module/export, émetteur, destination, tag, payload, pattern match et clause handler. Le lien statique Erlang accepté reste inert : une fonction exportée sans zéro-argument ou avec du code supplémentaire ne ferme pas le transport.',
    transformations: ['process → message', 'message tag/payload → pattern', 'pattern → clause handler', 'handler → effet', 'effet → rôle et champ'],
    questionMap: 'Les questions demandent process, message, tag, destination, pattern, handler et effet. Le nom du process ne prédit pas la clause choisie.',
    masteryFlow: 'Je crée une table émetteur → destination → message → clause. Plusieurs process peuvent partager un tag ; seule la clause et son effet ferment la ligne courante.',
    rejection: ['démarrer la VM Erlang', 'classer sur le nom du process', 'oublier la destination', 'accepter un commentaire sans fonction retour liée']
  },
  27: {
    mechanics: 'Docker ajoute la provenance de layer. Je lis FROM, ARG, ENV, RUN et COPY avec le contexte de build, puis je rattache l’artefact à la bonne instruction. ARG et ENV ont des portées différentes ; le même texte de commande peut produire une autre preuve dans une autre layer.',
    transformations: ['Dockerfile/context → instructions', 'ARG/ENV → variables et portée', 'RUN/COPY → action et source', 'instruction → layer', 'layer → artefact logique'],
    questionMap: 'Les champs distinguent instruction, variable, contexte, layer, source COPY et artefact. Le contrat vise la provenance du build, pas le résultat d’une construction locale.',
    masteryFlow: 'Je crée un index build → contexte → instruction → layer → artefact. Plusieurs Dockerfiles restent séparés, même si leurs RUN se ressemblent.',
    rejection: ['builder l’image', 'confondre ARG et ENV', 'déplacer une commande dans une layer voisine', 'prendre un fichier du contexte pour un artefact produit']
  },
  28: {
    mechanics: 'Terraform Cloud demande une timeline causale. Je sépare workspace, run, plan, apply, resource, state et secret, puis j’ordonne les événements par dépendance. Le dernier événement visible n’est pas nécessairement la cause.',
    transformations: ['HCL/configuration → workspace et resource', 'workspace → run', 'run → plan/apply/status', 'resource/state/secret → effet', 'dépendances → timeline causale'],
    questionMap: 'Les questions demandent l’événement causal, son statut, sa phase et son effet. Plan et apply restent distincts ; state et secret gardent leur portée.',
    masteryFlow: 'Je construis une timeline indépendante par workspace, puis je compare les runs. Aucun événement d’un workspace ne complète celui d’un autre.',
    rejection: ['interroger Terraform Cloud', 'trier uniquement par timestamp', 'confondre plan et apply', 'prendre un effet secondaire pour l’événement causal']
  },
  29: {
    mechanics: 'Makefile ajoute un DAG de build. Je résous les variables, target, prerequisites, includes et recipe, puis je compare la sortie logique des variantes. Les commentaires, .PHONY et noms de fichiers ne deviennent des preuves qu’une fois rattachés à une cible.',
    transformations: ['Makefile → targets', 'variables/includes → valeurs dans la portée', 'prerequisites → arêtes du DAG', 'recipe → effet logique', 'DAG variant A/B → différence sémantique'],
    questionMap: 'Le contrat demande target, prerequisite, variable, recipe, artefact ou différence de variante. La bonne réponse est celle qui change le graphe ou l’effet, pas le formatage.',
    masteryFlow: 'Je construis un DAG par fichier et garde le nom de livraison uniquement comme provenance externe. Les lignes identiques peuvent être mises en cache ; leurs routes ne sont pas fusionnées.',
    rejection: ['lancer make', 'ignorer une variable avant le diff', 'prendre un commentaire comme recette', 'comparer seulement les lignes visibles']
  },
  30: {
    mechanics: 'BeanShell ajoute un second langage dans l’hôte JSP. Je vérifie le champ statique, le script embarqué, les imports, la Map qui construit le descriptor et le return-flow vers la page. La présence du nom bsh.Interpreter ne suffit jamais et le moteur n’est pas instancié.',
    transformations: ['JSP → champ statique/texte BeanShell', 'imports → types réellement utilisables', 'BeanShell → Map/descriptor', 'return-flow → page JSP', 'descriptor → rôle et champs'],
    questionMap: 'Les réponses séparent host JSP, langage BeanShell, champ, Map, descriptor et retour. Les champs réguliers et dérivés doivent rester liés à la page courante.',
    masteryFlow: 'Je crée un index archive → JSP → membre BeanShell → descriptor. Les pages proches sont analysées une fois par source, mais le routage reste propre à chaque page.',
    rejection: ['instancier bsh.Interpreter', 'confondre l’hôte JSP et le langage embarqué', 'prendre un import pour un appel', 'oublier le return qui expose la Map']
  },
  31: {
    mechanics: 'XSLT ferme la progression en ajoutant un parseur XML sûr et une frontière commentaire/transport versus texte réellement émis. Je vérifie stylesheet, template racine, variable/littéral, transformation autorisée et descriptor final, tout en refusant DTD et entités externes.',
    transformations: ['XML/XSLT → structure sûre', 'stylesheet/template racine → chemin de transformation', 'commentaire ou transport → littéral réellement lié', 'template → descriptor émis', 'descriptor → champs réguliers et dérivés'],
    questionMap: 'Le contrat peut revenir à une famille historique et demander language, role, attack, adapter, campaign, URL, host, obfuscation, steps, stage-count, next-language ou les champs dérivés. La source et le membre restent la clé de routage.',
    masteryFlow: 'Je prépare un index source → membre → famille → descripteur. Pour chaque set courant, je résous uniquement les références de ce set, marque l’answer_id vu, puis contrôle missing, duplicates et unrouted avant de considérer la couverture complète.',
    rejection: ['transformer le XML avec un moteur XSLT', 'accepter une DTD ou une entité externe', 'prendre un commentaire pour le texte produit', 'scanner toute la livraison pour chaque question', 'déclarer complet sans contrôle de couverture']
  }
};
