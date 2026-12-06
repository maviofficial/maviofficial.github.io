import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { richDetails } from './script-analysis-rich-details.mjs';
import { scriptProgression } from './script-analysis-progression.mjs';
import { deepDetails } from './script-analysis-deep-details.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const writeupsRoot = path.join(here, '..', 'writeups');

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const code = (command, output = 'lecture statique terminée · aucune exécution du contenu analysé') =>
  `<pre class="language-bash">${esc(command)}</pre><pre class="language-output">${esc(output)}</pre>`;

const bulletList = values => `<ul>${values.map(value => `<li>${esc(value)}</li>`).join('')}</ul>`;

const scriptMeta = {
  2: {
    title: 'Encoded Intent', focus: 'Relier une intention encodée à son comportement réel.',
    chain: 'ZIP attribué → encodage littéral → descripteur → intention → answer_id',
    manual: 'Repérer la représentation, décoder une copie en mémoire, puis comparer les étapes déclarées avec les opérations observables.',
    trap: 'Confondre le nom de la campagne avec la sémantique du script ou prendre une chaîne lisible pour une preuve suffisante.',
    proof: 'Un décodage n’est accepté que si la structure obtenue, le codec et la question demandée racontent la même histoire.'
  },
  3: {
    title: 'Batch Expansion', focus: 'Comprendre l’expansion indirecte et le contrôle de flux des fichiers Batch.',
    chain: 'archive → fragments → expansion → contrôle de flux → descripteur → mapping',
    manual: 'Lire les SET, FOR et GOTO comme une grammaire ; reconstruire les valeurs sans appeler cmd.exe.',
    trap: 'Exécuter le batch pour voir ce qu’il fait, ou croire qu’un label présent est forcément atteint.',
    proof: 'La double lecture du codec et du matériau reconstruit élimine les faux chemins et les labels non atteints.'
  },
  4: {
    title: 'Shell Contrast', focus: 'Comparer plusieurs langages de shell sans mélanger leurs règles lexicales.',
    chain: 'fichier → langage → représentation → transformation → rôle terminal',
    manual: 'Classifier par octets et signatures fortes, puis appeler uniquement le décodeur du langage identifié.',
    trap: 'Réutiliser une regex PowerShell sur du VBScript, du Batch ou du Python parce qu’une chaîne ressemble.',
    proof: 'La provenance conserve le langage, le membre source et le champ demandé avant toute soumission.'
  },
  5: {
    title: 'Python Carrier Lab', focus: 'Suivre une charge transportée par Python sans transformer l’analyse en exécution.',
    chain: 'carrier Python → AST borné → codec → charge décodée → rôle et indicateurs',
    manual: 'Parser les constantes, les appels et les expressions autorisées avec l’AST Python ; refuser eval et import dynamique.',
    trap: 'Lancer le script pour laisser Python révéler la chaîne, ou suivre une valeur provenant d’un chemin non questionné.',
    proof: 'Le moteur exige une correspondance entre syntaxe, codec, résultat et champ de la question.'
  },
  6: {
    title: 'Bash Behavior Graphs', focus: 'Passer d’un descripteur Bash à un graphe comportemental ordonné.',
    chain: 'Material/Codec → octets → étapes → opération terminale → rôle ATT&amp;CK',
    manual: 'Reproduire Load, Decode et Recover en Python ou à la main, sans exécuter Bash ; conserver l’ordre des étapes.',
    trap: 'Classer le script sur sa première action et oublier qu’un handoff, une écriture ou un upload termine le graphe.',
    proof: 'La classification terminale est séparée du décodage : les deux doivent être cohérents avant le mapping.'
  },
  7: {
    title: 'Node Operation Graphs', focus: 'Reconstruire un graphe JavaScript/Node à partir de constantes et de fonctions encodées.',
    chain: 'Material → tableau d’octets → recover → inspect → graphe → champ demandé',
    manual: 'Parser les littéraux et l’AST arithmétique allowlisté ; jamais eval, jamais Node, jamais réseau.',
    trap: 'Prendre eval(recover(...)) comme une invitation à exécuter, ou confondre Node, JScript et VBScript.',
    proof: 'Le type de script, le codec, le graphe et la question doivent pointer vers la même source.'
  },
  8: {
    title: 'Cross-Language IOCs', focus: 'Corréler les indicateurs décodés dans plusieurs langages et plusieurs représentations.',
    chain: 'famille de scripts → codec → indicateur → rôle → corrélation inter-langages',
    manual: 'Décoder chaque membre séparément, normaliser seulement ce que le contrat autorise, puis comparer les rôles.',
    trap: 'Dédupliquer sur une URL ou un nom seulement et perdre la relation entre l’IOC et son producteur.',
    proof: 'Chaque valeur conserve sa langue, son fichier et sa transformation ; une corrélation ne remplace pas la provenance.'
  },
  9: {
    title: 'Stager Relationships', focus: 'Reconstituer les relations entre stages plutôt qu’une suite de fichiers indépendants.',
    chain: 'stage source → acquisition → écriture/dispatch → handoff → next stage',
    manual: 'Construire un graphe de dépendances à partir des références explicites et vérifier les liens dans les octets décodés.',
    trap: 'Trier les fichiers alphabétiquement ou déduire le stage suivant depuis le nom du ZIP.',
    proof: 'Une relation n’est retenue que si le parent et l’enfant sont attestés par le descripteur.'
  },
  10: {
    title: 'WMI Persistence Reconstruction', focus: 'Reconstruire une persistance WMI sans créer de consumer ni toucher au système.',
    chain: 'script → classe/consumer → filtre → liaison → persistance déclarée',
    manual: 'Lire les chaînes WMI, les propriétés et les relations dans un modèle de données local.',
    trap: 'Interpréter une classe ou un namespace isolé comme une persistance complète.',
    proof: 'Le filtre, le consumer et la liaison doivent être présents et cohérents dans la même source.'
  },
  11: {
    title: 'Native API Semantics', focus: 'Distinguer le nom d’une API native de la sémantique réellement utilisée.',
    chain: 'appel/API → paramètres → effet → rôle → technique',
    manual: 'Relever les paramètres et le chemin de retour statiquement ; ne pas charger la DLL et ne pas appeler l’API.',
    trap: 'Classer sur le seul nom de fonction ou sur une chaîne de documentation.',
    proof: 'La valeur finale doit être corroborée par le contexte d’appel et par le comportement terminal.'
  },
  12: {
    title: 'AutoIt Workflow Pair', focus: 'Comparer deux workflows AutoIt qui partagent des briques mais divergent au dernier stage.',
    chain: 'variables → appels AutoIt → décodeur → workflow → sortie terminale',
    manual: 'Lire les fonctions, les concaténations et les constantes en mémoire ; ne jamais lancer AutoIt.',
    trap: 'Réutiliser le résultat du premier workflow pour le second ou ignorer la paire de sources.',
    proof: 'Le couple source/variant est conservé jusqu’au champ final ; toute ambiguïté arrête le solveur.'
  },
  13: {
    title: 'Archive Delivery Chain', focus: 'Suivre une chaîne de livraison imbriquée et ses frontières d’archive.',
    chain: 'archive externe → membre → archive interne → script → stage suivant',
    manual: 'Lister chaque couche, vérifier le hash de la livraison courante et décoder en mémoire niveau par niveau.',
    trap: 'Analyser uniquement l’archive externe ou extraire une archive étrangère à l’assignment.',
    proof: 'Le parent, le membre et la provenance du stage sont vérifiés ensemble.'
  },
  14: {
    title: 'MSBuild Trusted Project Abuse', focus: 'Lire un projet MSBuild comme un graphe de tâches et de propriétés.',
    chain: 'projet → propriété/tâche → import/target → exécution déclarée → intention',
    manual: 'Parser XML et attributs de projet sans appeler MSBuild ; vérifier les imports et les conditions.',
    trap: 'Lancer MSBuild ou confondre une tâche décorative avec un chemin réellement relié.',
    proof: 'Le target demandé doit être atteignable dans le graphe statique et rattaché au bon fichier.'
  },
  15: {
    title: 'Credential Store Clues', focus: 'Identifier des indices de credential store sans lire un poste réel.',
    chain: 'source → chemin/clé → catégorie de secret → action → indicateur',
    manual: 'Relever les chemins, clés et labels dans les descripteurs ; ne jamais consulter le profil local.',
    trap: 'Prendre n’importe quel mot de passe ou chemin de navigateur pour une preuve de collecte.',
    proof: 'L’indice est accepté seulement quand la source et l’action attendue concordent.'
  },
  16: {
    title: 'Obfuscation Equivalence', focus: 'Prouver que deux obfuscations produisent une sémantique équivalente.',
    chain: 'forme A/B → normalisation → transformation → valeur logique → équivalence',
    manual: 'Comparer des arbres d’opérations et des octets, pas des chaînes visuellement similaires.',
    trap: 'Comparer le texte brut ou supposer qu’une transformation différente implique un comportement différent.',
    proof: 'L’équivalence est déclarée seulement après égalité de la sortie et des étapes utiles.'
  },
  17: {
    title: 'Download Graph', focus: 'Reconstituer les chemins de téléchargement, d’écriture et de relais.',
    chain: 'acquisition → transport → écriture → dispatch → handoff',
    manual: 'Tracer les arêtes depuis les constantes décodées et produire un graphe sans contacter les domaines.',
    trap: 'Confondre une URL mentionnée avec un téléchargement effectivement relié au stage.',
    proof: 'Une arête doit avoir une source, un sens et une opération compatible avec la question.'
  },
  18: {
    title: 'Process Story', focus: 'Raconter l’histoire d’un processus à partir des transitions observables.',
    chain: 'parent → création → argument/environnement → enfant → effet final',
    manual: 'Reconstituer les transitions dans une table locale ; ne créer aucun processus.',
    trap: 'Lire les appels dans l’ordre du fichier plutôt que dans l’ordre du contrôle.',
    proof: 'Le récit final doit rester possible sans inventer de transition absente.'
  },
  19: {
    title: 'Managed Assembly Bridge', focus: 'Analyser le pont entre code géré et API/native sans charger l’assembly.',
    chain: 'assembly → méthode/interop → paramètres → boundary → action',
    manual: 'Lire les métadonnées, signatures et chaînes de l’assembly comme un conteneur.',
    trap: 'Exécuter le runtime ou attribuer l’action à la mauvaise frontière.',
    proof: 'Le type de boundary et la méthode appelée doivent être rattachés au même membre source.'
  },
  20: {
    title: 'Jenkins Pipeline Intrusion', focus: 'Déplier une pipeline Jenkins et repérer le point de transfert de contrôle.',
    chain: 'Jenkinsfile → stage → step → shell/tool → artefact ou credential',
    manual: 'Lire les blocs Groovy, les variables et les steps sans connecter Jenkins.',
    trap: 'Se laisser guider par le nom du stage ou oublier les interpolations de variables.',
    proof: 'Le chemin retenu doit relier le stage, la commande et l’effet observé.'
  },
  21: {
    title: 'GitHub Actions Persistence', focus: 'Analyser une persistance dans les workflows CI sans pousser ni déclencher de run.',
    chain: 'workflow → event → job → action/secret → persistance',
    manual: 'Parser YAML, permissions, triggers et actions ; aucun appel GitHub n’est nécessaire.',
    trap: 'Confondre un job planifié avec une persistance ou ignorer les permissions effectives.',
    proof: 'L’événement, les permissions et l’action doivent être présents dans le même workflow.'
  },
  22: {
    title: 'Installer Script Chain', focus: 'Dérouler une chaîne d’installation multi-script et ses relances.',
    chain: 'installer → wrapper → payload → configuration → next stage',
    manual: 'Inventorier les scripts, les arguments et les références de fichiers, puis construire le DAG.',
    trap: 'Exécuter l’installateur ou prendre un fichier temporaire pour le stage final.',
    proof: 'Les transitions sont prouvées par une référence explicite et une source décodée.'
  },
  23: {
    title: 'Game Resource Loader', focus: 'Déterminer comment un loader charge et transforme une ressource de jeu.',
    chain: 'manifest/resource → décodage → chemin → loader → ressource finale',
    manual: 'Lire les manifests et les chargeurs, vérifier les chemins et les codecs sans démarrer le jeu.',
    trap: 'Confondre une ressource disponible avec une ressource effectivement chargée.',
    proof: 'Le lien entre clé, codec, chemin et appel de loader doit être unique.'
  },
  24: {
    title: 'JSP Webshell Source', focus: 'Lire un webshell JSP depuis le source sans déployer de servlet.',
    chain: 'JSP → paramètre → commande/interpréteur → sortie → preuve de contrôle',
    manual: 'Parser scriptlets, imports et paramètres ; conserver le flux de sortie dans un modèle local.',
    trap: 'Envoyer une requête au serveur ou confondre une chaîne d’interface avec une exécution.',
    proof: 'La chaîne de contrôle doit être démontrée par le code source et non par une réponse réseau.'
  },
  25: {
    title: 'Phoenix Stage Chain', focus: 'Suivre une chaîne de stages qui renaît sous plusieurs représentations.',
    chain: 'seed → decode → write/dispatch → re-entry → stage suivant',
    manual: 'Construire une table stage/codec/parent/enfant et vérifier chaque boucle sans relancer le payload.',
    trap: 'Dédupliquer des stages identiques par leur nom alors que leur provenance diverge.',
    proof: 'Le cycle est accepté seulement si chaque transition a une preuve locale.'
  },
  26: {
    title: 'BEAM Message Flow', focus: 'Reconstituer un flux de messages BEAM/Erlang sans démarrer la VM.',
    chain: 'process → message → pattern match → handler → effet',
    manual: 'Lire les clauses, tags et destinations dans le bytecode/source ; simuler seulement les messages bornés.',
    trap: 'Confondre le nom d’un process avec le handler réellement sélectionné.',
    proof: 'Le tag, la clause et la destination doivent être compatibles dans le même chemin.'
  },
  27: {
    title: 'Docker Build Attribution', focus: 'Attribuer une action à la bonne étape d’un build Docker.',
    chain: 'Dockerfile/context → ARG/ENV → RUN/COPY → layer → artefact',
    manual: 'Lire le Dockerfile et le contexte comme texte, sans construire d’image ni contacter un registry.',
    trap: 'Attribuer une commande à la mauvaise layer ou confondre ARG et ENV.',
    proof: 'L’attribution conserve l’étape, la source et la relation avec l’artefact produit.'
  },
  28: {
    title: 'Terraform Cloud Timeline', focus: 'Recomposer une timeline Terraform Cloud à partir des dépendances et runs.',
    chain: 'workspace → run → plan/apply → resource → secret/state',
    manual: 'Lire HCL et journaux structurés en local ; trier par relation causale, pas seulement par timestamp.',
    trap: 'Prendre le dernier événement affiché pour l’événement causal.',
    proof: 'La timeline finale doit respecter les dépendances et le statut de chaque run.'
  },
  29: {
    title: 'Makefile Variant Diff', focus: 'Différencier des variantes Makefile qui partagent une cible mais pas un effet.',
    chain: 'target → prerequisites → recipe → variables → artefact',
    manual: 'Parser les targets, variables et recettes sans lancer make ; comparer les DAG de variantes.',
    trap: 'Comparer deux fichiers ligne à ligne sans suivre les variables et les prerequisites.',
    proof: 'La différence retenue doit changer le graphe ou la sortie logique, pas seulement le formatage.'
  },
  30: {
    title: 'BeanShell JSP Graph', focus: 'Étendre l’analyse statique au BeanShell hébergé dans une page JSP.',
    chain: 'JSP → champ statique → BeanShell → Map/descriptor → graphe final',
    manual: 'Extraire seulement le champ littéral, vérifier les imports et le chemin de retour, puis parser le BeanShell.',
    trap: 'Instancier bsh.Interpreter ou lancer le JSP ; confondre l’hôte JSP avec le langage embarqué.',
    proof: 'L’hôte, le langage, le return-flow et le rôle terminal sont contrôlés séparément.'
  },
  31: {
    title: 'The Full Transform', focus: 'Fermer la chaîne Script Analysis avec XSLT, toutes les familles de sources et plus de 1 800 associations.',
    chain: 'XSLT/XML → template → commentaire/transport → descriptor → familles → answer_id',
    manual: 'Parser XML/XSLT en mémoire, refuser DTD et entités externes, relier le template racine au descriptor émis, puis auditer les lots.',
    trap: 'Lancer un transformateur XSLT, charger une URI externe ou afficher les milliers de valeurs pour prouver la complétude.',
    proof: 'La preuve finale est une couverture complète des IDs et des sources, jamais la publication des valeurs.'
  }
};

const day07LaneMeta = {
  warmups_day_07: {
    title: 'Percent Chance', lane: 'Warmups',
    focus: 'Décoder proprement une chaîne de transport URL/texte et vérifier le résultat sans deviner.',
    chain: 'octets → percent-decoding → normalisation → indice → réponse',
    manual: 'Lire les séquences %HH, appliquer uniquement la transformation annoncée et vérifier la forme finale.',
    trap: 'Décoder plusieurs fois ou accepter une phrase plausible avant la fin du pipeline.',
    proof: 'Le résultat est relié à la transformation et au contrat, pas à un mot attendu.'
  },
  metadata_forensics_day_07_seven_zip_no_relation: {
    title: 'Seven-Zip, No Relation', lane: 'Metadata Forensics',
    focus: 'Comparer les compteurs ZIP, l’EOCD et la table centrale sans confondre archive extérieure et archive cible.',
    chain: 'bytes ZIP → EOCD → central directory → archive ciblée → champ demandé',
    manual: 'Lire les structures ZIP directement en mémoire, compter les entrées déclarées et vérifier les incohérences.',
    trap: 'Compter les fichiers visibles dans le dossier ou prendre le compteur de l’enveloppe pour celui du membre interne.',
    proof: 'La structure ciblée est sélectionnée par le contrat et non par sa position dans le listing.'
  },
  mobile_android_day_07_webview_bridge: {
    title: 'WebView Bridge', lane: 'Mobile Android',
    focus: 'Lire un APK comme un ZIP, découvrir l’asset JSON et appliquer uniquement son codec déclaré.',
    chain: 'APK/ZIP → asset JSON → codec → motif de sortie → answer_id',
    manual: 'Lister et lire l’asset en mémoire ; refuser ADB, installation, réseau et exécution Android.',
    trap: 'Installer l’APK ou essayer tous les codecs jusqu’à obtenir une chaîne qui ressemble à une réponse.',
    proof: 'Le schéma, le jour, le codec, la clé et le mapping doivent tous être cohérents.'
  },
  binary_reverse_engineering_day_07_kotlin_staging_logic: {
    title: 'Kotlin Staging Logic', lane: 'Binary Reverse Engineering',
    focus: 'Reconstituer une configuration Kotlin depuis un JAR/DEX sans lancer la JVM.',
    chain: 'conteneur → classes/constant pool → candidat encodé → CRC/configuration → réponses',
    manual: 'Parcourir les entrées, extraire les constantes et vérifier les contrôles d’intégrité en local.',
    trap: 'Exécuter la classe ou choisir le premier Base64 qui se décode.',
    proof: 'Le candidat doit satisfaire le format, la clé, le CRC et la question simultanément.'
  }
};

const day07Rich = {
  'Percent Chance': {
    lede: 'Une chaîne percent-encodée ne devient pas une réponse parce qu’elle ressemble à une phrase : chaque séquence doit être consommée au bon endroit.',
    thesis: 'La lane Warmups entraîne la discipline minimale qui revient ensuite partout : reconnaître le transport, le décoder une seule fois, puis contrôler la forme obtenue.',
    intake: 'Le texte est lu comme une suite de caractères et de séquences hexadécimales. Les séparateurs, les caractères littéraux et les séquences invalides restent distingués.',
    layers: 'Le lecteur sépare le conteneur, le champ transporté et le résultat normalisé. Il ne cherche pas dans tous les fichiers une autre chaîne qui donnerait une phrase plus commode.',
    decode: 'Le percent-decoding est appliqué au champ identifié par le contrat. Une seconde passe n’est permise que si elle est explicitement portée par la chaîne, jamais parce que le premier résultat paraît incomplet.',
    semantic: 'Le résultat n’est retenu que s’il respecte le format attendu et reste relié au champ d’origine. La plausibilité linguistique est un contrôle secondaire.',
    traps: ['décoder deux fois par réflexe', 'confondre texte littéral et séquence %HH', 'choisir une chaîne plausible hors du champ demandé'],
    validation: 'Le nombre de séquences consommées, la normalisation et le format final doivent s’aligner avec la question.',
    mode: 'Single sert à vérifier chaque séquence. Time Trial demande de garder le pipeline court. Mastery ajoute des chaînes proches : le champ et son attribution restent la séparation principale.',
    continuity: 'Cette warmup pose le réflexe de lecture locale qui sera réutilisé dans les codecs des lanes suivantes.',
    formula: 'texte source → séquences %HH → texte normalisé → contrôle de forme',
    code: 'source = read_text_field(artifact, contract.field)\nvalue = percent_decode_once(source)\nrequire(valid_transport_shape(value))\nrecord(contract.answer_id, value)',
    rows: [['Champ', 'référence du contrat', 'ne pas parcourir au hasard'], ['Séquence', '%HH ou littéral', 'conserver la frontière'], ['Décodage', 'une passe autorisée', 'ne pas boucler'], ['Contrôle', 'forme et provenance', 'ne pas deviner']]
  },
  'Seven-Zip, No Relation': {
    lede: 'Le nom de cette lane rappelle le piège : une archive peut contenir plusieurs compteurs, mais un seul appartient à la structure demandée.',
    thesis: 'La réponse vient de la lecture directe de l’EOCD et de la table centrale de l’archive ciblée. Le listing utilisateur et le nombre de fichiers visibles ne remplacent pas le champ déclaré dans les octets.',
    intake: 'L’archive est lue en binaire. Le lecteur repère les signatures de fin, tient compte de la position réelle et distingue une signature trouvée dans un commentaire d’une structure valide.',
    layers: 'La chaîne sépare l’enveloppe, le membre éventuellement imbriqué, l’EOCD, la central directory et les extensions ZIP64. Chaque niveau est identifié avant de compter.',
    decode: 'Les entiers little-endian sont lus aux offsets imposés par la structure. Un compteur ZIP64 ne remplace le champ classique que lorsque le marqueur et la structure d’extension le justifient.',
    semantic: 'La valeur retenue est le compteur déclaré par l’archive demandée, pas le nombre d’entrées retourné par une bibliothèque ni le nombre de fichiers non vides.',
    traps: ['utiliser infolist() comme source de la question', 'prendre l’EOCD de l’enveloppe extérieure', 'accepter une signature placée dans un commentaire', 'ignorer le cas ZIP64'],
    validation: 'Signature, offset, archive cible, compteur classique ou ZIP64 et cohérence de la central directory doivent raconter la même structure.',
    mode: 'En Single, on suit les offsets à la main. En Time Trial, le parseur borné évite les scans inutiles. En Mastery, chaque archive conserve son propre chemin et ses propres bornes.',
    continuity: 'Cette lane donne au DAY07 sa règle de provenance : le bon champ vient de la bonne structure, même lorsque les nombres voisins sont cohérents.',
    formula: 'bytes ZIP → EOCD → central directory → ZIP64 si nécessaire → champ déclaré',
    code: 'archive = read_bytes(assigned_archive)\neocd = find_valid_eocd_from_end(archive)\ncount = read_declared_count(eocd, archive)\nif count == ZIP64_MARKER:\n    count = read_zip64_count(archive, eocd)\nrecord(contract.answer_id, count)',
    rows: [['EOCD', 'signature et position', 'ignorer les faux marqueurs'], ['Count', 'champ déclaré', 'ne pas compter le dossier'], ['ZIP64', 'extension conditionnelle', 'ne pas forcer le fallback'], ['Cible', 'archive du contrat', 'ne pas mélanger enveloppe et membre']]
  },
  'WebView Bridge': {
    lede: 'Un APK est un conteneur avant d’être une application : la première question est de découvrir l’asset demandé, pas de lancer l’app.',
    thesis: 'La lane Mobile suit un JSON embarqué, son codec déclaré et le motif de sortie attendu. La relation asset → codec → champ suffit ; l’émulateur ne fait qu’ajouter du bruit et du risque.',
    intake: 'L’APK est parcouru comme une archive ZIP. Les chemins, le manifeste et les assets sont inventoriés. Seul le fichier indiqué par la structure ou le contrat passe à l’étape suivante.',
    layers: 'Le lecteur distingue le conteneur APK, le bridge WebView, l’asset JSON, la clé transportée et la valeur décodée. Une chaîne trouvée dans le bytecode n’est pas automatiquement l’asset de la question.',
    decode: 'Le codec est lu dans le schéma ou la configuration liée à l’asset. Les transformations sont appliquées sur une copie en mémoire et les clés du JSON gardent leur chemin.',
    semantic: 'La réponse est le motif produit par le bridge ou l’asset réellement référencé, pas le premier Base64 qui se décode dans l’APK.',
    traps: ['installer ou émuler l’APK', 'confondre un texte du bytecode avec l’asset actif', 'essayer plusieurs codecs jusqu’à obtenir une chaîne plausible'],
    validation: 'Le chemin de l’asset, la clé JSON, le codec déclaré et le motif final doivent être compatibles.',
    mode: 'Single permet de suivre l’APK entrée par entrée. Time Trial bénéficie d’un inventaire d’assets en cache. Mastery impose de ne pas réutiliser le JSON d’un autre paquet.',
    continuity: 'Cette lane prépare la même séparation conteneur/charge que les archives imbriquées de Script Analysis.',
    formula: 'APK/ZIP → asset JSON → codec déclaré → motif de sortie → réponse',
    code: 'apk = open_zip(assigned_apk)\nasset = select_asset(apk, contract.reference)\nschema = parse_json(asset)\nvalue = decode_declared_codec(schema)\nrecord(contract.answer_id, value)',
    rows: [['APK', 'conteneur et chemins', 'ne pas installer'], ['Asset', 'fichier référencé', 'ne pas choisir au nom'], ['Codec', 'déclaration liée', 'ne pas essayer au hasard'], ['Motif', 'sortie et clé', 'garder le chemin JSON']]
  },
  'Kotlin Staging Logic': {
    lede: 'Dans un JAR ou un DEX, la première chaîne encodée est rarement une preuve : il faut relier constante, contrôle d’intégrité et configuration.',
    thesis: 'La lane Binary lit le conteneur et les constantes Kotlin/Java, puis vérifie le candidat avec son CRC, sa clé ou sa structure. La JVM n’est pas nécessaire pour fermer cette chaîne.',
    intake: 'Le conteneur est listé, les classes et la constant pool sont parcourues, et les signatures de la famille Kotlin sont séparées des ressources ordinaires.',
    layers: 'Le lecteur distingue le nom de classe, la constante, le décodeur, le contrôle d’intégrité et l’objet de configuration. Le staging est reconstitué par les références, pas par l’ordre du listing.',
    decode: 'Les opérations sur octets sont limitées aux fonctions reconnues. Le candidat n’est conservé que si la transformation et le contrôle annoncé produisent une configuration cohérente.',
    semantic: 'Le rôle final vient de la configuration qui atteint le point de staging demandé. Un Base64 valide mais orphelin est un leurre, pas une réponse.',
    traps: ['lancer la classe ou la JVM', 'prendre le premier Base64 valide', 'ignorer le CRC ou la clé de configuration', 'confondre ressource et staging actif'],
    validation: 'Classe, constante, codec, contrôle d’intégrité et point de consommation doivent être reliés dans la même preuve.',
    mode: 'Single sert à comprendre le flux de constantes. Time Trial profite d’un index des classes. Mastery demande de garder conteneur, classe et candidat séparés pour chaque paquet.',
    continuity: 'Cette lane ferme le DAY07 sur une idée commune aux scripts : une représentation décodée n’a de sens que si son appelant la consomme.',
    formula: 'conteneur → constant pool → candidat → contrôle → configuration → staging',
    code: 'container = inspect_archive(assigned_binary)\nfor candidate in find_encoded_constants(container):\n    decoded = apply_known_codec(candidate)\n    require(integrity_matches(decoded, candidate))\n    if is_consumed_by_staging(decoded, container):\n        record(contract.answer_id, decoded)',
    rows: [['Conteneur', 'classes et ressources', 'ne pas exécuter'], ['Candidat', 'constante reliée', 'ne pas choisir au premier match'], ['Contrôle', 'CRC/clé/format', 'exiger cohérence'], ['Consommation', 'staging et configuration', 'prouver le point d’usage']]
  }
};

function table(rows) {
  return `<div class="tbl"><table><thead><tr><th>Élément</th><th>Ce que je regarde</th><th>Ce que je refuse</th></tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function richFor(day, meta) {
  if (day === 7 && meta.lane !== 'Script Analysis' && day07Rich[meta.title]) return day07Rich[meta.title];
  if (richDetails[day]) return richDetails[day];
  return {
    lede: meta.focus,
    thesis: meta.proof,
    intake: meta.manual,
    layers: meta.chain,
    decode: meta.manual,
    semantic: meta.proof,
    traps: [meta.trap],
    validation: meta.proof,
    mode: 'Les trois modes gardent le même contrat ; seule la pression et la quantité de matière changent.',
    continuity: 'Le jour ajoute une nouvelle relation à la lecture statique déjà construite.',
    formula: meta.chain,
    code: 'source = read_assigned_bytes()\nmodel = parse_without_execution(source)\nrecord(contract.answer_id, derive_semantics(model))',
    rows: [['Source', 'octets attribués', 'ne pas deviner'], ['Lecture', 'parseur borné', 'ne pas exécuter'], ['Preuve', 'relation source → résultat', 'ne pas isoler une chaîne']]
  };
}

function header(day, title, lane, description) {
  const label = String(title).toUpperCase().replace(/[^A-Z0-9À-Ÿ]+/g, ' ').trim().slice(0, 28);
  return `<pre class="boot" aria-label="Journal de démarrage"><span class="ligne">[    0.000000] vi-loader 2026.11 · DAY ${String(day).padStart(2, '0')} · ${esc(title)}</span><span class="ligne">[    0.004211] lane · ${esc(lane)} · analyse statique</span><span class="ligne">[    0.009872] contrat · source · transformation · preuve</span><span class="ligne">[    0.010003] lecture bornée · contenu analysé jamais exécuté</span></pre><pre class="banniere ascii-compact" aria-label="DAY ${String(day).padStart(2, '0')}">DAY ${String(day).padStart(2, '0')} // ${esc(label)}</pre><p class="sous">Huntress CTF 2026 · ${esc(lane)} · ${esc(description)}<span class="curseur" aria-hidden="true"></span></p><p class="signe">write-up par <b>mavi</b> · enquête statique · preuves séparées</p>`;
}

function progressionFor(day, lane, meta) {
  if (lane === 'Script Analysis' && scriptProgression[day]) return scriptProgression[day];
  return {
    title: meta.title,
    families: meta.lane,
    added: meta.focus,
    questions: meta.proof,
    mastery: 'Le Mastery conserve la même séparation entre sources, transformations et champs demandés. Chaque lot est traité dans son propre contexte.',
    guards: [meta.trap, 'ne pas mélanger deux assignments'],
    metrics: [['SOURCE', 'octets attribués'], ['LECTURE', 'structure locale'], ['PREUVE', 'relation fermée'], ['RUNTIME', 'aucun lancement']]
  };
}

function deepFor(day, lane, meta, rich) {
  if (lane === 'Script Analysis' && deepDetails[day]) return deepDetails[day];
  return {
    mechanics: rich.focus || rich.lede || meta.focus,
    transformations: [rich.chain || meta.chain, rich.manual || meta.manual, rich.proof || meta.proof],
    questionMap: rich.proof || meta.proof,
    masteryFlow: 'Chaque source, transformation et champ reste lié dans son propre contexte de livraison.',
    rejection: [rich.trap || meta.trap, 'ne pas mélanger deux assignments']
  };
}

function matrix(headers, rows) {
  return `<div class="tbl"><table><thead><tr>${headers.map(header => `<th>${esc(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function notes(day, title, lane, meta) {
  const d = richFor(day, meta);
  const p = progressionFor(day, lane, meta);
  const deep = deepFor(day, lane, meta, d);
  const dayLabel = String(day).padStart(2, '0');
  return `<div class="public"><b>[1] MES NOTES</b> · ${esc(d.lede)}</div>
<div class="personal-notes-sequence detailed-notes">
  <div class="boite"><span class="t">À retenir</span>
    <p>${esc(d.thesis)}</p>
    <p>Le point nouveau du jour ${dayLabel} est le suivant : ${esc(p.added)} Je garde chaque source et chaque transformation dans son propre chemin : une sortie lisible ne devient pas automatiquement la réponse.</p>
    <p>La règle personnelle reste la même : je pars du contrat, je ferme la provenance, puis seulement je remplis le champ demandé. Si deux chemins se contredisent, je m’arrête au lieu de choisir le plus joli.</p>
  </div>

  <div class="nt"><h3 class="h1">Cheatsheet ${esc(p.title)}</h3>
    <article class="etape"><div class="tt"><b>01.</b><span>Je commence par la question</span></div><div class="cp"><p>Le contrat me dit quelle famille, quel rôle, quelle transformation ou quelle relation est attendue. ${esc(p.questions)}</p><pre>question → référence → source → transformation → champ demandé</pre></div></article>
    <article class="etape"><div class="tt"><b>02.</b><span>Je fais l’inventaire avant de lire le sens</span></div><div class="cp"><p>${esc(d.intake)} Je conserve le chemin complet et la frontière du conteneur. Je ne lance ni interpréteur ni runtime pour obtenir une information qui doit être lisible dans les octets.</p>${code('Get-ChildItem -File evidence; rg -n "steps|adapter|descriptor|campaign" evidence; Get-Content -Raw evidence/<source>', 'conteneur identifié · membres conservés · lecture locale')}</div></article>
    <article class="etape"><div class="tt"><b>03.</b><span>J’isole la nouveauté du jour</span></div><div class="cp"><p>${esc(p.added)}</p><p>${esc(p.families)} est la surface de travail. Ce qui change n’efface pas le socle : je réutilise les séparations déjà acquises et j’ajoute seulement le parseur, le codec ou la relation nouvelle.</p></div></article>
    <article class="etape"><div class="tt"><b>04.</b><span>Je déroule les transformations</span></div><div class="cp"><p>${esc(d.layers)} ${esc(d.decode)}</p><pre class="language-python">${esc(d.code)}</pre><p>Je note toujours l’entrée, l’état intermédiaire, l’opération et le consommateur. C’est ce qui me permet de distinguer une vraie transformation d’une chaîne posée là pour attirer l’œil.</p></div></article>
    <article class="etape"><div class="tt"><b>04 bis.</b><span>Je lis le mécanisme propre à ce jour</span></div><div class="cp"><p>${esc(deep.mechanics)}</p>${matrix(['Chemin', 'Ce que je vérifie'], deep.transformations.map((item, index) => [String(index + 1).padStart(2, '0'), item]))}</div></article>
    <article class="etape"><div class="tt"><b>05.</b><span>Je traite le Mastery comme plusieurs analyses</span></div><div class="cp"><p>${esc(p.mastery)}</p><p>${esc(deep.questionMap)}</p><p>${esc(deep.masteryFlow)}</p><pre>set courant → famille → source/membre → champ → preuve → validation ; jamais candidat voisin → réponse réutilisée</pre><p>Plus les jours avancent, plus je sépare les namespaces, les lots, les hôtes et les types de question. Le Mastery n’est donc pas un Single allongé : c’est un routage contrôlé de plusieurs histoires en parallèle.</p><details class="script"><summary>Afficher la cartographie Mastery sans afficher les valeurs</summary><p>Cette liste donne le rôle de chaque contrôle ; les valeurs issues des assignments restent volontairement hors du write-up.</p>${bulletList([p.questions, p.families, deep.questionMap, deep.masteryFlow, ...deep.transformations])}</details></div></article>
    <article class="etape"><div class="tt"><b>06.</b><span>Je bloque les faux positifs</span></div><div class="cp"><p>Les erreurs propres à ce lecteur sont :</p>${bulletList(deep.rejection)}<p>Les garde-fous généraux du jour complètent cette liste :</p>${bulletList([...p.guards, ...d.traps])}<p>Je refuse le nom de fichier, le commentaire, le premier codec valide ou la présence d’une URL comme preuve autonome. Il faut toujours un appel, une relation ou un consommateur.</p></div></article>
    <article class="etape"><div class="tt"><b>07.</b><span>Je ferme la preuve</span></div><div class="cp"><p>${esc(d.validation)}</p>${table(d.rows)}<p>La question est fermée seulement quand la structure, la transformation, le sens et la provenance racontent exactement la même histoire.</p></div></article>
    ${d.scale ? `<article class="etape"><div class="tt"><b>07 bis.</b><span>Je passe à l’échelle sans imprimer le corpus</span></div><div class="cp"><p>${esc(d.scale)}</p><pre>index[source][member] → lignes candidates → unicité → couverture attendue</pre><p>La complétude se démontre par les contrôles vus, manquants, doublons et non-routés ; elle ne dépend pas de l’affichage de toute la liste.</p></div></article>` : ''}
    <article class="etape"><div class="tt"><b>08.</b><span>Je garde le même réflexe dans les trois modes</span></div><div class="cp"><p>${esc(d.mode)}</p><pre>Single : comprendre chaque lien · Time : garder la preuve sous délai · Mastery : router chaque set sans contaminer les sources</pre></div></article>
    <article class="etape"><div class="tt"><b>09.</b><span>Je relie ce jour au suivant</span></div><div class="cp"><p>${esc(d.continuity)}</p><p>La progression est cumulative : le prochain jour ajoute une nouvelle frontière de lecture, il ne permet pas d’oublier les anciennes.</p></div></article>
    <p class="retenir"><strong>Réflexe personnel :</strong> ${esc(d.semantic)} Je ne conclus que lorsque je peux montrer la source, l’opération, le rôle et le champ demandé.</p>
  </div>
</div>`;
}

function expert(day, title, lane, meta) {
  const d = richFor(day, meta);
  const p = progressionFor(day, lane, meta);
  const deep = deepFor(day, lane, meta, d);
  const metricCards = (p.metrics || []).map(([label, value]) => `<div><b>${esc(label)}</b><span>${esc(value)}</span></div>`).join('');
  const proofRows = [
    ['Contrat', p.questions, 'une question et une provenance explicites'],
    ['Familles', p.families, 'aucune règle d’un langage appliquée à un autre'],
    ['Nouveauté', p.added, 'le socle précédent reste séparé'],
    ['Mastery', p.mastery, 'set, source et champ conservés ensemble']
  ];
  const guardRows = p.guards.map((guard, index) => [String(index + 1).padStart(2, '0'), guard, 'arrêt si la preuve manque']);
  return `<div class="public"><b>[1] EXPERT</b> · lecture technique, invariants et contrôle de couverture. Aucun contenu analysé n’est lancé.</div>
<div class="chiffres">${metricCards}</div>
<div class="boite"><span class="t">[+] CONTRAT</span><p>${esc(p.questions)}</p><p>Le périmètre du jour est ${esc(p.families)}. Chaque réponse doit rester rattachée à la source, au membre, à la transformation et au champ réellement demandé.</p></div>
<h3>Classification prouvée</h3>
${matrix(['Couche', 'Ce que je relie', 'Condition de preuve'], proofRows)}
<h3>Ordre de résolution</h3>
<p>${esc(d.lede)} ${esc(d.intake)}</p>
<div class="win"><div class="barre"><b>triage statique</b><span>preuve locale · aucun lancement</span></div><pre>empreinte et inventaire du fichier attribué → conteneur, langage ou format déclaratif → source/membre et référence de question → transformation bornée et état intermédiaire → descripteur, graphe ou relation terminale → champ attendu et contrôle de provenance</pre></div>
<p>${esc(p.added)}</p>
<h3>Transformations observées</h3>
<p>${esc(d.layers)} ${esc(d.decode)}</p>
<pre class="language-python">${esc(d.code)}</pre>
<p>La formule résume le chemin mais ne remplace pas la preuve locale :</p><pre>${esc(d.formula)}</pre>
<h3>Lecteur exact du jour</h3>
<p>${esc(deep.mechanics)}</p>
${matrix(['Étape', 'Transformation ou relation vérifiée'], deep.transformations.map((item, index) => [String(index + 1).padStart(2, '0'), item]))}
<h3>Questions et dérivations</h3>
<p>${esc(deep.questionMap)}</p>
<div class="duo"><div class="boite"><span class="t">[+] GARDE-FOUS</span>${bulletList(p.guards)}</div><div class="boite w"><span class="t">[!] POINT D’ATTENTION</span><p>${esc(d.semantic)}</p><p>${esc(d.validation)}</p></div></div>
<h3>Le Mastery, le vrai problème</h3>
<p>${esc(p.mastery)}</p><p>${esc(deep.masteryFlow)}</p>
<details class="script"><summary>Afficher la cartographie détaillée du lot</summary><p>La liste est repliée pour rester lisible quand le lot contient beaucoup de questions. Elle décrit le routage et les contrôles, pas les réponses ni les identifiants de la tentative.</p>${bulletList([p.questions, p.families, deep.questionMap, deep.masteryFlow, ...deep.transformations])}</details>
${matrix(['Question de la lane', 'Routage à conserver', 'Erreur qui invalide'], [
  [p.questions, 'famille → source/membre → transformation → champ', 'réutiliser un candidat d’un autre set'],
  [d.layers, 'étapes dans l’ordre, avec leur consommateur', 'prendre le premier texte lisible'],
  [d.semantic, 'rôle terminal et provenance complète', 'déduire le comportement du nom seul'],
  ['Contrôle final', 'vus / manquants / doublons / non-routés', 'soumettre malgré une collision']
])}
<h3>Les erreurs qui doivent arrêter l’analyse</h3>
${matrix(['N°', 'Faux raisonnement propre au jour', 'Réponse correcte'], deep.rejection.map((item, index) => [String(index + 1).padStart(2, '0'), item, 'revenir à la source et au consommateur']))}
${matrix(['N°', 'Risque concret', 'Réaction'], guardRows)}
<p>${bulletList(d.traps)}</p>
<h3>Contrôle de fin</h3>
<p>${esc(d.validation)}</p>${table(d.rows)}
${d.scale ? `<h3>Le passage à l’échelle</h3><p>${esc(d.scale)}</p><pre>index[source][member] → lignes candidates → unicité → couverture attendue → manquants / doublons / non-routés</pre>` : ''}
<h3>Réponse attendue</h3>
<p>La réponse finale est le résultat du champ demandé pour chaque source ou set courant. Je conserve l’ordre officiel des questions, je vérifie l’unicité de chaque route et je ne remplace jamais une preuve manquante par une valeur plausible.</p>
<div class="boite w"><span class="t">À retenir</span><p>${esc(d.continuity)} Une réponse sérieuse n’est pas une ligne isolée : c’est une relation source → transformation → sens, contrôlée jusqu’au routage final.</p></div>`;
}

function buildEntry(day, lane, title, description, meta, existing = {}) {
  const n = notes(day, title, lane, meta);
  const e = expert(day, title, lane, meta);
  return {
    ...existing,
    source: existing.source || `day_${String(day).padStart(2, '0')}/writeup_mavi.html`,
    header: header(day, title, lane, description),
    modes: { notes: n, expert: e },
    personalNotes: n,
    preferCanonicalNotes: true,
    localized: {}
  };
}

async function laneDirectory(day, prefix) {
  const dayPath = path.join(writeupsRoot, `day_${String(day).padStart(2, '0')}`);
  const names = await readdir(dayPath, { withFileTypes: true });
  const found = names.find(entry => entry.isDirectory() && entry.name.startsWith(prefix));
  if (!found) throw new Error(`Lane introuvable: day ${day} / ${prefix}`);
  return path.join(dayPath, found.name, 'writeup', 'content.json');
}

async function updateFile(file, day, lane, title, description, meta) {
  const original = JSON.parse(await readFile(file, 'utf8'));
  const oldEntry = original.entry && typeof original.entry === 'object' ? original.entry : {};
  original.schemaVersion = original.schemaVersion || 1;
  original.day = day;
  original.lane = lane;
  original.status = 'ready';
  original.kind = 'entry';
  original.entry = buildEntry(day, lane, title, description, meta, oldEntry);
  delete original.data;
  delete original.builder;
  delete original.evidenceGaps;
  delete original.overrides;
  delete original.legacySource;
  await writeFile(file, `${JSON.stringify(original, null, 2)}\n`, 'utf8');
}

const scriptDescriptions = {
  2: 'Décoder une intention sans faire confiance à la surface du script.',
  3: 'Lire l’expansion Batch comme un contrôle de flux statique.',
  4: 'Comparer des shells et leurs codecs sans exécution.',
  5: 'Démonter un carrier Python en restant dans l’AST.',
  6: 'Transformer des descripteurs Bash en graphes de comportement.',
  7: 'Reconstruire les opérations Node à partir de constantes encodées.',
  8: 'Corréler des IOC produits par plusieurs langages.',
  9: 'Relier les stages et leurs handoffs dans une chaîne de livraison.',
  10: 'Reconstruire une persistance WMI uniquement depuis le code.',
  11: 'Lire la sémantique d’une API native au-delà de son nom.',
  12: 'Comparer deux workflows AutoIt sans lancer AutoIt.',
  13: 'Traverser une chaîne de livraison d’archives imbriquées.',
  14: 'Lire l’abus d’un projet MSBuild de manière statique.',
  15: 'Interpréter des indices de credential store sans toucher au poste.',
  16: 'Prouver l’équivalence de plusieurs formes obfusquées.',
  17: 'Reconstituer un graphe de téléchargement et de relais.',
  18: 'Raconter une histoire de processus à partir des transitions.',
  19: 'Suivre la frontière entre assembly géré et API native.',
  20: 'Déplier une intrusion dans une pipeline Jenkins.',
  21: 'Analyser une persistance déclarée dans GitHub Actions.',
  22: 'Dérouler une chaîne d’installation multi-script.',
  23: 'Comprendre le chargement d’une ressource de jeu.',
  24: 'Lire un webshell JSP dans son source, sans serveur.',
  25: 'Reconstituer une chaîne de stages Phoenix.',
  26: 'Suivre un flux de messages BEAM sans démarrer la VM.',
  27: 'Attribuer une action à la bonne étape d’un build Docker.',
  28: 'Recomposer une timeline Terraform Cloud par causalité.',
  29: 'Différencier des variantes Makefile par leur graphe.',
  30: 'Étendre l’analyse au BeanShell hébergé dans une JSP.',
  31: 'Fermer la chaîne avec XSLT et une volumétrie de plus de 1 800 associations.'
};

for (let day = 2; day <= 31; day += 1) {
  const file = await laneDirectory(day, 'script_analysis_day_');
  const meta = scriptMeta[day];
  const title = meta.title;
  await updateFile(file, day, 'Script Analysis', title, scriptDescriptions[day], meta);
}

for (const [folder, meta] of Object.entries(day07LaneMeta)) {
  const file = path.join(writeupsRoot, 'day_07', folder, 'writeup', 'content.json');
  const original = JSON.parse(await readFile(file, 'utf8'));
  original.schemaVersion = original.schemaVersion || 1;
  original.day = 7;
  original.lane = meta.lane;
  original.status = 'ready';
  original.kind = 'entry';
  original.entry = buildEntry(7, meta.lane, meta.title, meta.focus, meta, original.entry || {});
  delete original.data;
  delete original.builder;
  delete original.evidenceGaps;
  delete original.legacySource;
  delete original.overrides;
  await writeFile(file, `${JSON.stringify(original, null, 2)}\n`, 'utf8');
}

console.log('Writeups Script Analysis DAY02–DAY31 et quatre lanes DAY07 enrichis, données extraites supprimées des payloads publics.');
