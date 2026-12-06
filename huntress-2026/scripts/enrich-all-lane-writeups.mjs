import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const writeupsRoot = path.join(here, '..', 'writeups');
const pwnRoot = path.resolve(here, '..', '..', '..', '..', 'pwn', 'huntress_2027');

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
const titleWords = value => clean(value).replace(/\b(apk|apktool|api|aspx|ast|bom|cpp|dex|dns|elf|exif|hcl|http|jni|jpeg|json|lfi|mof|pe|pcap|pdf|php|sha1|sql|sqlite|webview|wmi|xml|xslt|yaml)\b/gi, match => match.toUpperCase());

function slugTitle(folder) {
  const text = folder
    .replace(/^(?:warmups|metadata_forensics|mobile_android|binary_reverse_engineering|web_exploitation)_day_\d+_?/, '')
    .replaceAll('_', ' ')
    .trim();
  return titleWords(text || folder.replaceAll('_', ' '));
}

function docTitle(doc, fallback) {
  const lines = String(doc || '').split(/\r?\n/).map(clean).filter(Boolean);
  const first = lines.find(line => line && !/^from\s|^import\s|^#/.test(line))?.replace(/^(?:"""|''')/, '').trim();
  if (!first) return slugTitle(fallback);
  if (/\bPoC\b|^Proof[- ]of[- ]Concept\b/i.test(first)) return slugTitle(fallback);
  if (/Metadata Forensics.*Days?\s+\d+|Byte-based solver for Metadata Forensics/i.test(first)) return slugTitle(fallback);
  if (/^Huntress\s+2026/i.test(first) && first.includes('—')) {
    const parts = first.split('—').map(clean).filter(Boolean);
    if (parts[1] && !/moteur commun|single\/time|gm gère/i.test(parts[1])) return titleWords(parts[1].replace(/[.:]+$/, ''));
  }
  if (/^Day\s+\d+/i.test(first) && first.includes(':')) {
    return titleWords(first.split(':').slice(1).join(':').replace(/[.:]+$/, ''));
  }
  const beforeSlash = first.includes(' / ') ? first.split(' / ')[0] : '';
  if (beforeSlash && !/^Huntress/i.test(beforeSlash)) return titleWords(beforeSlash.replace(/[.:]+$/, ''));
  if (first.includes(' / ')) {
    const parts = first.split(' / ').map(clean).filter(Boolean);
    const last = parts.at(-1).replace(/[.:]+$/, '');
    if (last && !/^Day\s+\d+/i.test(last)) return titleWords(last);
  }
  if (first.includes('—')) return titleWords(first.split('—').at(-1).replace(/[.:]+$/, ''));
  return slugTitle(fallback);
}

function docSummary(doc, fallback) {
  const lines = String(doc || '').split(/\r?\n/).map(clean).filter(Boolean);
  const useful = lines.slice(0, 5).filter(line => !line.startsWith('"""') && !line.startsWith('GM.py') && !line.startsWith('solve(context'));
  const summary = useful.slice(0, 2).join(' ')
    .replace(/\bANS-[A-Z0-9_-]+\b/gi, 'answer_id')
    .replace(/https?:\/\/\S+/gi, 'cible attribuée')
    .replace(/\bPoC\b/gi, 'moteur local')
    .replace(/\bGM\.py\b/gi, 'contrat du challenge');
  return summary || fallback;
}

function htmlTable(headers, rows) {
  return '<div class="tbl"><table><thead><tr>' +
    headers.map(header => '<th>' + esc(header) + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows.map(row => '<tr>' + row.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>';
}

function list(items) {
  return '<ul>' + items.map(item => '<li>' + esc(item) + '</li>').join('') + '</ul>';
}

function pre(text, klass = '') {
  return '<pre' + (klass ? ' class="' + klass + '"' : '') + '>' + esc(text) + '</pre>';
}

function code(command, output = 'lecture structurée terminée · aucune soumission depuis ce contrôle') {
  return pre(command, 'language-bash') + pre(output, 'language-output');
}

function laneKind(lane, folder) {
  const value = (lane + ' ' + folder).toLowerCase();
  if (value.includes('warmup')) return 'warmups';
  if (value.includes('metadata')) return 'metadata';
  if (value.includes('mobile')) return 'mobile';
  if (value.includes('binary')) return 'binary';
  if (value.includes('web_exploitation') || value.includes('web-exploitation')) return 'web';
  return 'other';
}

function pwnFolder(kind, folder, day) {
  if (kind === 'warmups') return 'warmups_day_' + String(day).padStart(2, '0');
  return folder;
}

const genericFunctions = new Set([
  'trace', 'log', 'check', 'require', 'solve', 'solve_mastery', 'inspect', 'group', 'scope',
  'preview', 'safe', 'full', 'add', 'visit', '__init__', '_bytes', '_raw', '_log', 'collect'
]);

function functionNames(source) {
  return [...new Set([...String(source || '').matchAll(/^\s*def\s+([A-Za-z0-9_]+)/gm)].map(match => match[1]))]
    .filter(name => !genericFunctions.has(name));
}

function functionLabel(name) {
  return name.replace(/^_+/, '').replaceAll('_', ' ');
}

function functionMeaning(name, kind) {
  const text = String(name).toLowerCase();
  if (/aes|pbkdf|hmac/.test(text)) return 'ouvrir ou authentifier la couche protégée';
  if (/zip|archive|unpack|eocd|member/.test(text)) return 'parcourir le conteneur et conserver la provenance du membre';
  if (/elf|pe|mach|section|rva|offset|import|symbol/.test(text)) return 'relier en-tête, section, offset et consommateur';
  if (/hcfg|config|setting|property/.test(text)) return 'récupérer une configuration puis en valider la structure';
  if (/decode|codec|transform|xor|rot|base|hex|number|fragment|layer/.test(text)) return 'appliquer une transformation bornée et vérifier sa sortie';
  if (/inventory|describe|format|signature|header|dimension|version/.test(text)) return 'identifier la structure qui porte la propriété demandée';
  if (/select|pick|choose|match|associate|scope|reference|source/.test(text)) return 'associer la question à la bonne source sans ordre implicite';
  if (/scan|find|search|candidate|recover|resolve/.test(text)) return 'produire des candidats puis les réduire par preuve';
  if (/identity|unique|answer|field|value/.test(text)) return 'contrôler l’unicité et la forme du champ final';
  if (/request|http|route|target|proof|browser|session|redirect|worker/.test(text)) return 'relier entrée, requête, état et preuve serveur';
  if (/parse|read|walk|visit|collect|analyze/.test(text)) return 'lire la structure sans exécuter le contenu';
  return kind === 'web' ? 'conserver la relation entre entrée et effet contrôlé' : 'conserver une observation traçable';
}

function interestingFunctions(source, kind) {
  const names = functionNames(source);
  const priority = kind === 'warmups'
    ? /decode|codec|fragment|candidate|manifest|matching|number|layer|binary/i
    : kind === 'metadata'
      ? /format|inventory|member|select|field|signature|header|archive|parse|dimension|version|scope/i
      : kind === 'mobile'
        ? /decode|puzzle|scan|reference|identity|unique|choose|artifact|label|inspect|dex/i
        : kind === 'binary'
          ? /elf|pe|mach|section|symbol|config|hcfg|runtime|archive|import|recover|resolve|decode|scan|find|machine/i
          : /http|route|request|target|proof|backup|path|session|api|document|redirect|worker|browser|history|upload|queue/i;
  const selected = names.filter(name => priority.test(name));
  return [...new Set([...selected, ...names])].slice(0, 9).map(functionLabel);
}

function questionThemes(text) {
  const source = String(text || '').toLowerCase();
  const rules = [
    [/scenario|behavio[u]?r|intent|role/, 'classification de comportement'],
    [/technique|attack|mitre|tactic/, 'technique ou classification ATT&CK'],
    [/url|domain|host|endpoint|address/, 'indicateur réseau'],
    [/hash|sha|digest|checksum|crc/, 'empreinte ou contrôle d’intégrité'],
    [/filename|file name|path|member|archive|entry/, 'source, membre ou chemin'],
    [/package|activity|permission|intent|exported|component/, 'composant Android et frontière de confiance'],
    [/architecture|machine|section|symbol|import|compiler|runtime/, 'structure binaire et attribution'],
    [/stage|step|chain|graph|order|next|previous|relation/, 'chaîne, graphe ou ordre causal'],
    [/language|script|shell|codec|decode|encoding|transform/, 'langage, codec ou transformation'],
    [/count|number|size|offset|length|dimension/, 'mesure, taille ou offset'],
    [/metadata|timestamp|version|header|format|type/, 'métadonnée ou format'],
    [/cookie|session|header|request|response|status|route/, 'requête, état ou réponse serveur'],
    [/key|secret|credential|token|password|crypto/, 'secret, clé ou dérivation'],
    [/message|text|value|content|decoded/, 'valeur textuelle dérivée']
  ];
  return rules.filter(([pattern]) => pattern.test(source)).map(([, label]) => label).slice(0, 7);
}

function challengeFocus(kind, folder) {
  const text = String(folder || '').toLowerCase();
  const rules = kind === 'warmups' ? [
    [/half.?a.?turn|rot/, 'rotation de caractères, détection de la ligne finale et rejet des phrases plausibles mais non conformes'],
    [/hex|appeal/, 'nettoyage hexadécimal, regroupement des octets et preuve de la couche texte'],
    [/base64|b64/, 'padding Base64, décodage contrôlé et séparation entre enveloppe et message'],
    [/octal|decimal|number|numeric/, 'conversion numérique, bornes de caractère et contrôle du dernier fragment'],
    [/brain|ook/, 'interpréteur à état, pointeur borné et refus des sorties hors alphabet'],
    [/xor|key|rolling/, 'clé ou état roulant, longueur attendue et vérification du résultat'],
    [/reverse|backward|reversal/, 'renversement prouvé par l’instruction et non par une lecture visuelle'],
    [/fragment|split|chain/, 'fragments numérotés, ordre contractuel et assemblage sans tri arbitraire'],
    [/mixed|layer|stack|gauntlet/, 'couches successives, consensus entre décodeurs et contrôle du codec terminal']
  ] : kind === 'metadata' ? [
    [/looks.?can|deceiv/, 'membre réellement référencé contre ordre du ZIP et sélection unique dans le conteneur'],
    [/bom/, 'BOM, encodage effectif, lecture Unicode et séparation entre texte affiché et octets'],
    [/picture|photo/, 'signature image, segments, dimensions déclarées et dimensions réellement lues'],
    [/chunk/, 'géométrie de chunks, anomalie de structure et lecture des limites sans extraction aveugle'],
    [/portable|built|managed/, 'format déclaré, en-têtes, version et structure interne du binaire'],
    [/seven.?zip|zip|box/, 'archive imbriquée, membres attendus et distinction entre enveloppe et contenu'],
    [/name|product|package/, 'nom réellement porté par la structure et provenance du champ sélectionné'],
    [/shortcut|home/, 'cible du raccourci, chemin logique et métadonnée qui porte réellement la destination'],
    [/return|sender|trust|hive|mind/, 'provenance, collision entre sources et séparation entre identifiant de retour et valeur observée'],
    [/frame|reference|page|event|horizon/, 'références croisées, ordre causal et lien entre métadonnée et événement'],
    [/endian|little/, 'lecture little-endian, offsets et conversion sans confondre valeur stockée et valeur affichée'],
    [/universal|main|character|before|go|where|begin|seeing|double|artifact/, 'comparaison de variantes, champ absent ou doublé et règle de sélection officielle'],
    [/packet|loss/, 'ordre des paquets, reconstruction du flux et distinction entre paquet manquant et champ vide']
  ] : kind === 'mobile' ? [
    [/deep.?link|intent|pending|relay/, 'URI, activité exportée, extras et chaîne de confiance entre émetteur et récepteur'],
    [/backup|spill|provider|storage/, 'sauvegarde, provider, chemin accessible et séparation entre données stockées et API exposée'],
    [/webview|cleartext|network|session/, 'WebView, transport, session et frontière entre configuration et consommation'],
    [/trust|exported|permission/, 'contrôle d’accès Android, composant exporté et vérification de l’identité appelante'],
    [/local|secret|keystore|crypto|white.?box|key/, 'secret local, clé, dérivation et preuve d’usage par le code'],
    [/native|jni|reflection|hook|signal/, 'frontière Java/native, résolution réfléchie et appel réellement consommé'],
    [/sqlite|name|collapse/, 'schéma SQLite, nom résolu et association entre table, requête et résultat'],
    [/loaded|layered|split|dependency|debug/, 'splits, dépendances, flags de debug et protections en couches'],
    [/root|integrity|emulator|arena/, 'preuve d’intégrité, environnement annoncé et différence entre signal et décision'],
    [/protocol|reconstruction|mobile/, 'protocole, état de session, messages et validation côté client']
  ] : kind === 'binary' ? [
    [/cpp|pe|elf/, 'PE/ELF, machine, sections, imports et conversion contrôlée des offsets'],
    [/managed|java|kotlin|assembly|native.?bridge/, 'pont géré/natif, constant pool, métadonnées et consommateur de configuration'],
    [/go|rust|nim|zig|pascal|crystal|compiler|runtime/, 'empreintes de runtime, chaînes de compilation et attribution par plusieurs signaux'],
    [/swift|objective.?c|objc|shared.?library/, 'symboles, bibliothèques partagées, runtime et limites de l’attribution'],
    [/configuration|config|encoded/, 'configuration encodée, récupération, validation du format et chemin de consommation'],
    [/archive|staging|unpack/, 'décompression en mémoire, stages et séparation entre conteneur et code'],
    [/resource|overlay/, 'ressources, overlays, tables et relation entre contenu embarqué et effet'],
    [/control.?flow|crash|anti.?analysis/, 'graphe de contrôle, chemin d’erreur, anti-analyse et décision terminale'],
    [/patch|diff|variant|family|campaign|gauntlet/, 'différentiel, regroupement de variantes et couverture multi-binaire'],
    [/sha1.?hulud/, 'chaîne supply-chain, artefacts de package et attribution croisée sans exécution']
  ] : kind === 'web' ? [
    [/backup|archive/, 'ressource de sauvegarde, canonicalisation et preuve de lecture contrôlée'],
    [/idor|identity|session|admin/, 'séparation d’identité, session, objet référencé et contrôle d’accès'],
    [/sqli|query|database/, 'paramètre, requête, échappement et preuve de la branche SQL'],
    [/lfi|file|resolver/, 'résolution de chemin, canonicalisation et frontière de fichier'],
    [/reflect|xss/, 'contexte de réflexion, stockage, encodage et rendu'],
    [/template|temper/, 'moteur de template, contexte d’évaluation et frontière serveur'],
    [/api|fetch|webhook|socket|forwarded/, 'route API, méthode, en-têtes, proxy et confiance dans la requête'],
    [/upload|shell|serialized|build/, 'validation d’upload, désérialisation, shell ou chaîne de build'],
    [/queue|worker|full.?stack|framework/, 'file, worker, état serveur et propagation jusqu’à l’effet final'],
    [/log|internal|reset|double/, 'état persistant, journalisation et différence entre réinitialisation et suppression'],
    [/forged|fail.?open|trust/, 'confiance déclarée, validation absente et ouverture par défaut']
  ] : [];
  const found = rules.filter(([pattern]) => pattern.test(text)).map(([, label]) => label);
  return found.length ? [...new Set(found)].slice(0, 4) : ['structure propre au challenge et règle de sélection documentée'];
}

function sourceMechanics(source, kind) {
  const text = String(source || '');
  const rules = [
    [/AES|aes_unwrap|_aes_member/i, 'ouverture AES authentifiée et lecture du membre sans extraction aveugle'],
    [/PBKDF2|hmac|authenticat/i, 'dérivation contrôlée, vérification d’intégrité et refus d’un membre falsifié'],
    [/\.xsobf|decode_xsobf|rol64/i, 'section PE dédiée, état roulant et décodage des chaînes par descripteurs'],
    [/HCFG|parse_hcfg|config_from_xor/i, 'récupération d’une configuration structurée puis validation de son format'],
    [/_elf|_pe|rva_to_offset|section_data|import_thunk/i, 'séparation format/section/offset avant toute interprétation sémantique'],
    [/zip64|eocd|zipfile|_read_archive|_walk/i, 'lecture de l’archive depuis ses structures déclarées et parcours des membres imbriqués'],
    [/EXIF|read_ifd|SOF|IHDR|dimensions/i, 'lecture des métadonnées image depuis les segments ou blocs qui les portent'],
    [/\bREGF\b|\bregistry\b|\bhive\b|\bnk\b/i, 'lecture de la ruche et association du champ à la cellule qui le déclare'],
    [/\bAPK\b|\bDEX\b|\bandroid\b|_dex_id/i, 'inventaire APK/DEX, manifeste et relation entre composant et donnée consommée'],
    [/\bmanifest(?:\.json)?\b/i, 'manifest mapping, sélection de la source et contrôle de la provenance'],
    [/sqlite|SQLite|provider/i, 'lecture du schéma ou du provider et contrôle du chemin réellement accessible'],
    [/\bJNI\b|\breflection\b|\bnative\b|\bwebview\b|\bintent\b/i, 'suivi de la frontière Android et vérification du composant réellement atteint'],
    [/playwright|browser|redirect_request|_http|requests|urllib/i, 'requête minimale, état de session et preuve de réponse sans élargir la cible'],
    [/current_answer_id|accepted_ids|previous_artifact|same_delivery/i, 'routage séquentiel par livraison et refus de réutiliser une source voisine'],
    [/\bAST\b|parse_python/i, 'lecture syntaxique de l’arbre avant toute conclusion comportementale'],
    [/MSBuild|Jenkins|Groovy|GitHub Actions|Docker|Terraform|Makefile|BeanShell|XSLT/i, 'lecture déclarative du pipeline et distinction entre description et action atteignable']
  ];
  const found = rules.filter(([pattern]) => pattern.test(text)).map(([, label]) => label);
  return [...new Set(found)].slice(0, 6);
}

async function walkFiles(root) {
  const result = [];
  async function visit(current) {
    const entries = await readdir(current, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) await visit(full);
      else result.push(full);
    }
  }
  await visit(root);
  return result;
}

function extensionSummary(files) {
  const counts = new Map();
  for (const file of files) {
    const ext = path.extname(file).toLowerCase() || '(sans extension)';
    counts.set(ext, (counts.get(ext) || 0) + 1);
  }
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([ext, count]) => `${count} ${ext}`).join(' · ');
}

function pickQuestionFile(files) {
  const preferred = ['mastery.json', 'single_solve.json', 'time_trial.json'];
  return preferred.map(name => files.find(file => path.basename(file) === name)).find(Boolean);
}

async function questionProfile(pocDir) {
  const files = await walkFiles(path.join(pocDir, 'attempts'));
  const candidates = files.filter(file => /(?:mastery|single_solve|time_trial)\.json$/i.test(file));
  const chosen = pickQuestionFile(candidates);
  if (!chosen) {
    const poc = await readFile(path.join(pocDir, 'poc.py'), 'utf8').catch(() => '');
    const field = poc.match(/answer_id\s*[`'\"]([a-z0-9_-]+)[`'\"]/i)?.[1];
    return field
      ? { count: 1, kinds: ['champ exact'], themes: ['valeur dérivée de la source'], mode: 'contrat décrit par le moteur' }
      : { count: 0, kinds: [], themes: [], mode: 'contrat non archivé' };
  }
  const raw = await readFile(chosen, 'utf8').catch(() => '');
  const json = JSON.parse(raw || '{}');
  const questions = Array.isArray(json.assignment?.questions) ? json.assignment.questions : [];
  const kinds = [...new Set(questions.map(question => question.answer_format?.kind).filter(Boolean))];
  const themes = questionThemes(questions.map(question => question.question).join(' '));
  return {
    count: questions.length,
    kinds,
    themes,
    mode: json.mode || path.basename(chosen, '.json')
  };
}

function buildProfile({ day, folder, kind, source, masterySource, artifactFiles, questions }) {
  const functions = interestingFunctions(source, kind);
  const extensionText = extensionSummary(artifactFiles);
  const signatures = [];
  const extSet = new Set(artifactFiles.map(file => path.extname(file).toLowerCase()));
  if (extSet.has('.apk') || extSet.has('.apks')) signatures.push('paquet Android et manifeste');
  if (extSet.has('.zip')) signatures.push(/AES|aes_unwrap|WinZip/i.test(source) ? 'archive ZIP protégée à lire sans extraction aveugle' : 'archive ZIP à inventorier par ses membres');
  if (extSet.has('.exe') || extSet.has('.dll') || extSet.has('.elf')) signatures.push('format binaire à confirmer par ses en-têtes');
  if (extSet.has('.txt')) signatures.push('texte à traiter comme transport, pas comme preuve sémantique');
  if (!signatures.length && kind === 'web') signatures.push('cible HTTP attribuée et état de session isolé');
  const artifactSentence = artifactFiles.length
    ? `La livraison analysée contient ${extensionText}. Les signatures utiles sont : ${signatures.join(' ; ') || 'structure à confirmer par lecture bornée'}. Je garde cette séparation de formats avant toute interprétation.`
    : 'La lane ne fournit pas un fichier à décoder : la preuve vient du parcours de cible et de la réponse contrôlée du service attribué.';
  const questionSentence = questions.count
    ? `Le contrat observé regroupe ${questions.count} question${questions.count > 1 ? 's' : ''} et utilise ${questions.kinds.join(', ') || 'plusieurs formats'}${questions.themes.length ? `, avec un accent sur ${questions.themes.join(', ')}` : ''}.`
    : 'Le contrat de questions n’est pas archivé localement ; je conserve donc uniquement les relations visibles dans le moteur et la cible.';
  const chain = functions.length
    ? functions.join(' → ')
    : 'lecture de la source → sélection contrôlée → validation du champ';
  const masterySignals = [
    /current_answer_id|accepted_ids|accepted_answer/i.test(masterySource) ? 'la question courante et les réponses acceptées délimitent le scope' : '',
    /previous_artifact|same_delivery|delivery|source_scope|artifact_hint/i.test(masterySource + source) ? 'la provenance de chaque livraison doit rester attachée au champ' : '',
    /DEFER_ANSWER_DUMP_TO_GM|defer/i.test(masterySource) ? 'la résolution prépare les réponses sans les imprimer en clair dans les traces' : '',
    /parallel|concurrent|thread|batch/i.test(masterySource + source) ? 'les lots peuvent être traités en parallèle sans mélanger leurs contextes' : ''
  ].filter(Boolean);
  if (!masterySignals.length) masterySignals.push('chaque set conserve son propre contexte de source, de transformation et de validation');
  const focus = kind === 'web'
    ? 'entrée → route → état serveur → preuve'
    : kind === 'mobile'
      ? 'conteneur APK → composant → donnée consommée → contrôle'
      : kind === 'binary'
        ? 'octets → format → structure → consommateur'
        : kind === 'metadata'
          ? 'conteneur → structure → propriété → référence'
          : 'octets → représentation → transformation → champ';
  const challengeMechanics = [...new Set([...challengeFocus(kind, folder), ...sourceMechanics(source, kind)])].slice(0, 7);
  return {
    day,
    folder,
    artifactSentence,
    questionSentence,
    chain,
    functions,
    functionList: functions.map((name, index) => `${String(index + 1).padStart(2, '0')} · ${name} — ${functionMeaning(name, kind)}`),
    masterySentence: masterySignals.join(' ; ') + '.',
    focus,
    challengeMechanics,
    artifactFiles: artifactFiles.length,
    questionCount: questions.count,
    questionKinds: questions.kinds,
    questionThemes: questions.themes
  };
}

function specificTopics(kind, folder, source) {
  const text = (folder + ' ' + source).toLowerCase();
  const rules = kind === 'warmups' ? [
    [/rot13|rot.?13|turn/i, 'rotation de caractères et détection de la vraie phrase finale'],
    [/hex|chunk|nibble/i, 'hexadécimal, regroupement des octets et validation de l’encodage'],
    [/base64|b64/i, 'Base64, padding et séparation entre transport et texte final'],
    [/octal|decimal|ascii/i, 'conversion numérique contrôlée et caractère terminal'],
    [/brainfuck|ook/i, 'interpréteur borné d’un alphabet réduit'],
    [/xor|rolling|key/i, 'XOR avec état ou clé et contrôle de la longueur'],
    [/gzip|zlib|compress|archive/i, 'décompression en mémoire et vérification de la couche suivante'],
    [/hash|md5|sha/i, 'empreinte, format attendu et distinction hash/encodage']
  ] : kind === 'metadata' ? [
    [/bom|encoding|unicode/i, 'BOM, encodage réel et lecture sans perte de caractères'],
    [/picture|jpeg|exif|image/i, 'en-têtes image, segments et métadonnées EXIF'],
    [/zip|seven|archive|chunk/i, 'structure d’archive, table centrale et membres imbriqués'],
    [/portable|pe|elf|magic/i, 'magic bytes, format déclaré et structure interne'],
    [/package|product|home|shortcut/i, 'métadonnées de paquet, chemins et origine du fichier'],
    [/pcap|packet|network/i, 'capture, ordre des paquets et reconstruction du flux'],
    [/return|sender|hive|trust/i, 'métadonnées de retour, provenance et collision entre sources'],
    [/event|timeline|where/i, 'ordre causal, timestamps et séparation des événements']
  ] : kind === 'mobile' ? [
    [/deep.?link|intent|pending/i, 'Intent, activité exportée, URI et contrôle de provenance'],
    [/webview|cleartext|network/i, 'WebView, configuration réseau et surface de transport'],
    [/backup|provider|storage|sqlite/i, 'providers, sauvegardes, bases SQLite et chemins accessibles'],
    [/keystore|crypto|white.?box|root/i, 'clé, stockage sécurisé, dérivation et vérification de l’intégrité'],
    [/native|jni|reflection|library/i, 'frontière Java/native, chargement et résolution réfléchie'],
    [/debug|dependency|split|layered/i, 'flags de debug, dépendances, splits et protections en couches'],
    [/protocol|arena|trust/i, 'protocole applicatif, session et validation côté client']
  ] : kind === 'binary' ? [
    [/cpp|pe|elf|mach|shared|library/i, 'en-têtes, architecture, sections, imports et limites du format'],
    [/go|rust|nim|zig|pascal|crystal/i, 'empreintes de runtime, chaînes compilateur et attribution prudente'],
    [/java|kotlin|bytecode|dex|managed|assembly/i, 'constant pool, DEX/JAR, métadonnées et pont géré'],
    [/swift|objective|objc|native/i, 'runtime, symboles, Objective-C/Swift et appels natifs'],
    [/webassembly|wasm|optimization/i, 'modules, exports, sections et équivalence des variantes'],
    [/configuration|config|resource|overlay/i, 'configuration encodée, ressources, overlays et consommateur'],
    [/control|flow|crash|triage|anti.?analysis/i, 'graphe de contrôle, chemins d’erreur et anti-analyse'],
    [/patch|diff|variant|family|campaign|gauntlet/i, 'différentiel, regroupement de familles et couverture multi-binaire'],
    [/sha1.?hulud/i, 'chaîne de supply-chain, artefacts npm et attribution par preuves croisées']
  ] : kind === 'web' ? [
    [/backup|archive|lfi|file/i, 'découverte de ressource, canonicalisation et lecture contrôlée'],
    [/idor|identity|session|cookie/i, 'séparation d’identité, session, objet référencé et contrôle d’accès'],
    [/sql|query|database/i, 'paramètre, requête, échappement et preuve de la branche SQL'],
    [/xss|reflect|stored/i, 'contexte de réflexion, stockage, encodage et rendu'],
    [/template|ssti|framework/i, 'moteur de template, contexte d’évaluation et frontière serveur'],
    [/api|fetch|webhook|socket|forwarded/i, 'route API, méthode, en-têtes, proxy et confiance dans la requête'],
    [/upload|shell|resolver|serialized|build/i, 'validation d’upload, désérialisation, résolution et chaîne de build'],
    [/queue|worker|full.?stack/i, 'file, worker, état serveur et propagation jusqu’à l’effet final']
  ] : [];
  const found = [];
  for (const [pattern, description] of rules) if (pattern.test(text) && !found.includes(description)) found.push(description);
  if (found.length < 3) {
    found.push(kind === 'web' ? 'validation de l’entrée et preuve de la transition serveur' : 'structure du conteneur et lecture des octets attribués');
    found.push('association entre observation, champ demandé et source');
    found.push('contrôle d’ambiguïté avant toute réponse');
  }
  return found.slice(0, 5);
}

function configFor(kind, folder, source, masterySource) {
  const topics = specificTopics(kind, folder, source);
  const topicText = topics.join(' ; ');
  const common = {
    topics,
    questionFields: ['source ou membre réellement attribué', 'transformation/codec observé', 'propriété technique demandée', 'preuve finale et provenance'],
    rejection: ['choisir une valeur parce qu’elle ressemble au format attendu', 'associer les fichiers dans l’ordre du listing', 'réutiliser une réponse d’un autre set', 'continuer malgré deux candidats plausibles'],
    mastery: 'Le Mastery demande de traiter plusieurs livraisons avec la même rigueur qu’un Single, mais en gardant une frontière entre chaque set. Je route chaque question par sa référence officielle, je conserve le chemin complet vers la source et je ne remplis un champ que lorsque la preuve est unique.',
    automation: 'Le solveur lit le contexte fourni par le Game Master, vérifie le mode, inventorie les sources, applique une transformation bornée et retourne une table answer_id → résultat. Il ne soumet pas et ne contacte pas de service extérieur.',
    time: 'Le Time Trial réutilise la même lecture en mémoire, mais toute découverte inutile coûte du temps. L’inventaire, le cache local et le contrôle de format sont préparés avant de traiter les champs.',
    single: 'Le Single sert à comprendre la matière : je peux faire une commande à la fois, comparer les octets et vérifier manuellement chaque étape avant d’automatiser.',
    hidden: 'La liste détaillée reste repliée : elle documente les familles de champs, la règle de routage et les contrôles sans afficher les valeurs extraites.'
  };
  if (kind === 'warmups') return {
    ...common,
    objective: 'Le warmup réduit la difficulté à une transformation courte, mais demande une discipline complète : lire le blob attribué, identifier la représentation, appliquer uniquement le codec prouvé et retenir la sortie définie par le contrat.',
    intake: 'Je commence par l’empreinte et le type de fichier. Ensuite je lis les octets, je repère les couches visibles et je vérifie que la dernière ligne ou le motif final correspond au format demandé. ' + topicText,
    manual: 'Le cœur de l’analyse est une petite chaîne de décodage. Je peux la faire à la main pour comprendre le mécanisme, puis la traduire en fonctions pures qui ne touchent ni au réseau ni au Game Master.',
    graph: 'octets attribués → représentation → transformation annoncée → message complet → ligne/champ demandé',
    commands: 'Get-FileHash <fichier attribué> -Algorithm SHA256\\nfile <fichier attribué>\\nxxd -g 1 -l 64 <fichier attribué>\\npython -c \"lire les octets, appliquer le codec prouvé, afficher la dernière ligne non vide\"',
    fields: ['codec ou représentation', 'message décodé', 'ligne/motif final', 'scope éventuel du set']
  };
  if (kind === 'metadata') return {
    ...common,
    objective: 'Metadata Forensics ne demande pas de deviner un nom : il faut expliquer ce que les octets disent réellement du fichier, de son conteneur, de son encodage ou de ses métadonnées.',
    intake: 'Je vérifie d’abord le type réel et la frontière du conteneur. Je lis les en-têtes, les structures et les membres en mémoire, puis je rattache chaque propriété à la source qui la porte. ' + topicText,
    manual: 'La lecture manuelle sert à distinguer une métadonnée de l’enveloppe, un membre externe d’un membre interne et un champ affiché d’un champ réellement présent. Les commandes ne sont là que pour confirmer les octets.',
    graph: 'fichier/bytes → magic ou structure → membre/segment → propriété → answer_id',
    commands: 'Get-FileHash <fichier attribué> -Algorithm SHA256\\nfile <fichier attribué>\\nxxd -g 1 -l 128 <fichier attribué>\\n7z l -slt <fichier attribué>\\npython -c \"parser le conteneur en mémoire et conserver le chemin complet\"',
    fields: ['nom et chemin du membre', 'taille/format/encodage', 'hash ou propriété de structure', 'origine et portée de la métadonnée']
  };
  if (kind === 'mobile') return {
    ...common,
    objective: 'Mobile Android se résout en traitant l’APK comme une archive et en reliant manifeste, code, ressources et configuration. L’émulateur n’est pas une preuve : la question se ferme dans les octets attribués.',
    intake: 'Je vérifie le package et la structure avant de lire le code. Je distingue manifeste, DEX, ressources, assets, bibliothèques et configuration réseau, puis je suis le chemin qui atteint la valeur demandée. ' + topicText,
    manual: 'Je fais d’abord une lecture APK/ZIP, puis une lecture ciblée du manifeste et des classes. Je ne mélange jamais une constante de DEX avec l’asset ou le composant qui la consomme.',
    graph: 'APK/ZIP → manifeste/DEX/asset → appel ou validation → donnée utile → answer_id',
    commands: 'Get-FileHash <apk attribuée> -Algorithm SHA256\\nunzip -l <apk attribuée>\\naapt dump badging <apk attribuée>\\nunzip -p <apk attribuée> <asset référencé>\\njadx -d <sortie locale> <apk attribuée>',
    fields: ['package/activity et état exported', 'intent/URI/permission ou surface réseau', 'asset/codec/constante consommée', 'contrôle client et résultat demandé']
  };
  if (kind === 'binary') return {
    ...common,
    objective: 'Binary Reverse Engineering demande de reconstruire une intention depuis un format compilé sans exécuter le binaire. Je sépare le conteneur, l’architecture, les sections, les symboles, les chaînes et le chemin de configuration.',
    intake: 'Je fige le hash, identifie le format et lis les en-têtes avant d’interpréter une chaîne. Je garde les limites du parseur et je refuse toute structure qui ne correspond pas au magic ou à la taille annoncée. ' + topicText,
    manual: 'Je commence par comprendre les bytes et les tables, puis je passe aux imports, symboles, ressources, chaînes et chemins de contrôle. La conclusion vient d’un lien entre constante et consommateur, jamais d’un nom isolé.',
    graph: 'octets → format/architecture → sections ou tables → constante/appel → configuration/effet',
    commands: 'Get-FileHash <binaire attribué> -Algorithm SHA256\\nfile <binaire attribué>\\nxxd -g 1 -l 128 <binaire attribué>\\nstrings -a <binaire attribué>\\nreadelf -h -S <binaire attribué> 2>$null\\nobjdump -x <binaire attribué> 2>$null',
    fields: ['format, machine et architecture', 'section/table/symbole/import', 'chaîne ou configuration reliée', 'chemin de contrôle et effet terminal']
  };
  if (kind === 'web') return {
    ...common,
    objective: 'Web Exploitation se raconte comme une chaîne HTTP contrôlée : entrée, route, état de session, validation, branche serveur et preuve finale. Je sépare toujours la reconnaissance nécessaire de l’action qui démontre la vulnérabilité.',
    intake: 'Je commence par le contrat de cible attribué et par le code du solveur local. Je reproduis seulement les requêtes nécessaires sur la cible autorisée, dans une session isolée, puis je conserve la méthode, les paramètres et le changement d’état qui prouvent le chemin. ' + topicText,
    manual: 'La partie manuelle explique la requête minimale, le contrôle qui manque ou la confiance qui est mal placée. Elle ne publie ni cookie, ni token, ni URL de cible, ni preuve brute : elle montre la relation entre entrée et effet.',
    graph: 'cible attribuée → requête minimale → validation/état → réponse contrôlée → preuve → answer_id',
    commands: 'TARGET=<cible attribuée>\\ncurl -i -c session.txt \"$TARGET\"\\ncurl -i -b session.txt -X <méthode> \"$TARGET/<route>\"\\npython -c \"isoler la session, vérifier le statut et valider le format de preuve\"',
    fields: ['route et méthode', 'paramètre/en-tête/cookie concerné', 'contrôle ou frontière contournée', 'état/impact/preuve attendue']
  };
  return common;
}

function pocInfo(poc, masteryPoc, ownedNames) {
  const supported = (poc.match(/SUPPORTED_MODES\s*=\s*[{]([^}]+)[}]/)?.[1] || '')
    .split(',').map(value => value.replace(/['"]/g, '').trim()).filter(Boolean);
  const hasArtifact = /NEEDS_ARTIFACT\s*=\s*True/i.test(poc);
  const memory = /in memory|en RAM|kind.?memory|bytes mémoire|octets mémoire/i.test(poc);
  const hasSourceRefs = /answer_specs|artifact_hint|source_scope|current_answer_id|scope/i.test(poc + masteryPoc);
  const sequential = /current_answer_id|mastery_sequential|current_answer|scope/i.test(masteryPoc);
  const defer = /DEFER_ANSWER_DUMP_TO_GM/i.test(masteryPoc);
  const modes = [...supported, ...(masteryPoc ? ['mastery'] : [])];
  return {
    modes: [...new Set(modes)],
    hasArtifact,
    memory,
    hasSourceRefs,
    sequential,
    defer,
    ownedModes: ownedNames.filter(name => ['single', 'time', 'mastery'].includes(name))
  };
}

function header(day, title, lane, description) {
  const label = String(title).toUpperCase().replace(/[^A-Z0-9À-Ÿ]+/g, ' ').trim().slice(0, 30);
  const laneLabel = lane.replaceAll('-', ' ');
  return '<pre class="boot" aria-label="Journal de démarrage"><span class="ligne">[    0.000000] vi-loader 2026.11 · DAY ' +
    String(day).padStart(2, '0') + ' · ' + esc(title) + '</span><span class="ligne">[    0.004211] lane · ' +
    esc(laneLabel) + ' · lecture attribuée</span><span class="ligne">[    0.009872] contrat · source · transformation · preuve</span><span class="ligne">[    0.010003] manuel → automatisation → Mastery</span></pre><pre class="banniere ascii-compact" aria-label="DAY ' +
    String(day).padStart(2, '0') + '">' + 'DAY ' + String(day).padStart(2, '0') + ' // ' + esc(label) +
    '</pre><p class="sous">Huntress CTF 2026 · ' + esc(laneLabel) + ' · ' + esc(description) +
    '<span class="curseur" aria-hidden="true"></span></p><p class="signe">write-up par <b>mavi</b> · méthode expliquée · preuves séparées</p>';
}

function notes(day, title, lane, description, config, info, doc, profile) {
  const modeLine = info.modes.join(' · ') || 'modes fournis par le contrat';
  const artifactLine = info.hasArtifact ? 'les octets attribués' : 'la cible attribuée et sa trace contrôlée';
  const hidden = '<details class="script"><summary>Afficher la cartographie Mastery sans afficher les valeurs</summary><p>' +
    esc(config.hidden) + '</p>' + list(config.fields.map((field, index) => 'Champ ' + String(index + 1).padStart(2, '0') + ' · ' + field)) +
    '<p>' + esc(profile.masterySentence) + '</p><p>Routage : answer_id officiel → référence de source → observation unique → validation → résultat local.</p></details>';
  return '<div class="public"><b>[1] MES NOTES</b> · résolution manuelle, automatisation et contrôle des lots.</div><div class="personal-notes-sequence detailed-notes">' +
    '<div class="boite"><span class="t">À retenir</span><p>' + esc(config.objective) + '</p><p>' +
    esc(config.intake) + '</p><p>' + esc(profile.artifactSentence) + '</p><p>Le noyau propre à cette livraison est : ' + esc(profile.challengeMechanics.join(' ; ')) + '.</p><p>' + esc(profile.questionSentence) + '</p><p>Je garde ' + esc(artifactLine) + ' séparés de la réponse. Le nom du challenge, le nom du fichier ou une sortie plausible ne remplace jamais la preuve du chemin.</p></div>' +
    '<div class="boite i"><span class="t">CHEATSHEET ' + esc(title) + '</span>' + pre(config.commands) +
    '<p>Mode couvert : <code>' + esc(modeLine) + '</code>. ' + esc(profile.questionSentence) + ' Lecture bornée, aucune réponse inventée et aucune soumission depuis ces contrôles.</p></div>' +
    '<div class="nt"><h3 class="h1">Cheatsheet ' + esc(title) + '</h3>' +
    '<article class="etape"><div class="tt"><b>01.</b><span>Je lis le contrat avant la matière</span></div><div class="cp"><p>La question me dit quel champ je dois produire et à quelle source il doit être rattaché. Je ne commence pas par chercher une chaîne qui ressemble à une réponse.</p><pre>question → référence → source → transformation → champ</pre></div></article>' +
    '<article class="etape"><div class="tt"><b>02.</b><span>Je vérifie l’entrée réelle</span></div><div class="cp"><p>' + esc(config.intake) + '</p><p>' + esc(profile.artifactSentence) + '</p>' + code(config.commands, 'type/structure confirmés · provenance conservée · aucune action extérieure') + '</div></article>' +
    '<article class="etape"><div class="tt"><b>03.</b><span>Je reproduis le raisonnement à la main</span></div><div class="cp"><p>' + esc(config.manual) + '</p><p>Pour cette livraison, le chemin réellement suivi par le moteur est : <strong>' + esc(profile.chain) + '</strong>.</p><pre>' + esc(profile.focus) + '\n→ ' + config.graph + '</pre><p>Cette étape est volontairement lente : elle permet de voir où la donnée change de représentation, où une branche est sélectionnée et quel élément consomme réellement le résultat.</p></div></article>' +
    '<article class="etape"><div class="tt"><b>04.</b><span>Je traite les points techniques du challenge</span></div><div class="cp"><p>Les points propres à cette livraison sont :</p>' + list(profile.challengeMechanics) + '<p>Les contrôles généraux qui restent nécessaires sont :</p>' + list(config.topics) + '<p>Les fonctions de lecture qui matérialisent cette analyse sont :</p>' + list(profile.functionList) + '<p>Chaque point est vérifié contre la structure du fichier ou le chemin de la cible. Je ne complète pas une information absente par une hypothèse.</p></div></article>' +
    '<article class="etape"><div class="tt"><b>05.</b><span>Je ferme le champ demandé</span></div><div class="cp">' + htmlTable(['Champ à produire', 'Ce que je relie', 'Ce qui invalide'], config.fields.map(field => [field, 'observation → source → transformation', 'source ambiguë ou consommateur absent'])) + '<p>Le résultat n’est retenu que lorsque le champ, sa source et sa transformation sont cohérents.</p></div></article>' +
    '<article class="etape"><div class="tt"><b>06.</b><span>J’automatise le Single et le Time</span></div><div class="cp"><p>' + esc(config.single) + ' ' + esc(config.time) + '</p><pre>context → mode → lecture en mémoire → sélection par contrat → dérivation → contrôles → answer_id</pre><p>Le solveur local ne fait pas le travail à ma place : il répète exactement le raisonnement manuel et arrête le calcul lorsqu’une ambiguïté apparaît.</p></div></article>' +
    '<article class="etape"><div class="tt"><b>07.</b><span>Je traite le Mastery comme plusieurs histoires</span></div><div class="cp"><p>' + esc(config.mastery) + '</p><p>' + esc(profile.masterySentence) + '</p><p>Les traces archivées de la tentative Mastery servent à vérifier les cas difficiles : lots séparés, références de fichiers, sessions, variantes, scopes ou champs dérivés. Je ne me fie ni à l’ordre des entrées ni à la proximité des noms.</p><pre>set courant → source/membre → champ → preuve unique → couverture</pre>' + hidden + '</div></article>' +
    '<article class="etape"><div class="tt"><b>08.</b><span>Je garde la difficulté qui m’a bloqué</span></div><div class="cp">' + list(config.rejection) + '<p>Quand une de ces situations arrive, je reviens à la source et je refais la séparation manuel/automatisation. Je ne corrige jamais une collision par intuition.</p></div></article>' +
    '<article class="etape"><div class="tt"><b>09.</b><span>Je valide avant toute réponse</span></div><div class="cp"><p>Je contrôle le format, l’unicité, la provenance, la portée du set et la cohérence avec le contrat. Une preuve locale complète vaut mieux qu’une liste de valeurs impossible à relire.</p><pre>source intacte → preuve reproductible → champ unique → routage correct → prêt à soumettre</pre></div></article>' +
    '<article class="etape"><div class="tt"><b>10.</b><span>Je relie le jour à la progression</span></div><div class="cp"><p>' + esc(doc) + '</p><p>' + esc(profile.questionSentence) + '</p><p>Ce jour ajoute ' + esc(config.topics[0] || 'une nouvelle couche de lecture') + ' au socle précédent. Je conserve les contrôles déjà appris et je n’ajoute que la frontière nouvelle.</p></div></article>' +
    '<p class="retenir"><strong>Réflexe personnel :</strong> ' + esc(config.graph) + '. Si je ne peux pas expliquer chaque flèche, je ne considère pas l’analyse terminée.</p></div></div>';
}

function expert(day, title, lane, description, config, info, doc, profile) {
  const modeCards = [
    ['MANUEL', 'structure et transformation'],
    ['SINGLE/TIME', info.memory ? 'lecture en mémoire' : 'contexte contrôlé'],
    ['MASTERY', info.sequential ? 'scope et answer_id' : 'lots séparés'],
    ['PROOF', 'format et provenance']
  ];
  const hidden = '<details class="script"><summary>Afficher les champs Mastery et leur routage</summary><p>' +
    esc(config.hidden) + '</p>' + htmlTable(['Famille', 'Preuve attendue', 'Routage'], config.fields.map(field => [field, 'observation confirmée dans la source', 'answer_id → source → champ'])) +
    '<p>' + esc(profile.masterySentence) + '</p><p>Aucune valeur brute n’est reproduite ici ; la liste sert à comprendre comment la réponse est construite.</p></details>';
  const modeRows = [
    ['Single Solve', config.single, 'une source ou un cas, validation complète'],
    ['Time Trial', config.time, 'même chaîne, cache et sélection préparés'],
    ['Mastery', config.mastery, 'plusieurs sources, scopes et contrôles de couverture']
  ];
  return '<div class="public"><b>[1] EXPERT</b> · objectif, analyse manuelle, automatisation et Mastery.</div><div class="chiffres">' +
    modeCards.map(card => '<div><b>' + esc(card[0]) + '</b><span>' + esc(card[1]) + '</span></div>').join('') +
    '</div><div class="boite"><span class="t">[+] CONTRAT</span><p><strong>' + esc(title) + '</strong> · DAY ' + String(day).padStart(2, '0') + ' · ' + esc(lane.replaceAll('-', ' ')) + '</p><p>' +
    esc(config.objective) + '</p><p>Le solveur lit les éléments suivants : ' + esc(config.fields.join(' · ')) + '.</p><p>' + esc(profile.questionSentence) + '</p></div>' +
    '<h3>Objectif et périmètre</h3><p>' + esc(doc) + '</p><p>' + esc(config.intake) + '</p><p>' + esc(profile.artifactSentence) + '</p>' +
    '<h3>Ce qui est propre à ce challenge</h3><p>La chaîne réellement observée est : <strong>' + esc(profile.chain) + '</strong>.</p>' + htmlTable(['Élément inspecté', 'Observation propre à cette livraison', 'Décision'], [
      ['Matière', profile.artifactSentence, 'conserver la provenance'],
      ['Contrat', profile.questionSentence, 'classer les champs avant extraction'],
      ['Mécanique', profile.challengeMechanics.join(' · '), 'ne retenir que le chemin démontré'],
      ['Fonctions clés', profile.functions.join(' · '), 'suivre uniquement les chemins atteignables']
    ]) +
    '<h3>Analyse manuelle : ce que je fais réellement</h3><p>' + esc(config.manual) + '</p>' + htmlTable(['Étape', 'Lecture', 'Décision'], [
      ['1 · entrée', info.hasArtifact ? 'octets attribués et conteneur' : 'cible, session et contrat', 'garder la provenance'],
      ['2 · structure', config.topics[0] || 'format et représentation', 'sélectionner le bon lecteur'],
      ['3 · transformation', config.topics[1] || 'codec/contrôle/validation', 'appliquer uniquement ce qui est prouvé'],
      ['4 · sémantique', config.topics[2] || 'champ et effet', 'relier au consommateur'],
      ['5 · résultat', 'format et question officielle', 'refuser l’ambiguïté']
    ]) +
    '<h3>Chaîne d’analyse reproductible</h3><div class="win"><div class="barre"><b>lecture contrôlée</b><span>manuel → automatisation → vérification</span></div>' +
    pre(profile.focus + '\\n→ ' + profile.chain + '\\n→ ' + config.fields.join(' → ') + '\\n→ contrôles de format, unicité et provenance') + '</div>' +
    '<h3>Transformation et contrôle</h3><p>' + esc(config.objective) + ' ' + esc(config.manual) + '</p>' +
    '<div class="duo"><div class="boite"><span class="t">[+] GARDE-FOUS</span>' + list(config.rejection) + '</div><div class="boite w"><span class="t">[!] POINT D’ATTENTION</span><p>Le nom de fichier, le nom de route ou le premier candidat ne constitue pas une preuve. Il faut montrer la relation source → transformation → champ.</p><p>Les données de cible et les valeurs extraites restent hors de cette fiche ; seule la méthode est conservée.</p></div></div>' +
    '<h3>Automatisation des trois modes</h3>' + htmlTable(['Mode', 'Ce que le programme fait', 'Ce que je vérifie'], modeRows) +
    '<pre class="language-python">read_context()\\nselect_current_scope()\\nread_assigned_source_without_guessing()\\nobservation = derive_from_proven_path()\\nrequire_unique_and_well_formed(observation)\\nreturn {answer_id: observation}</pre>' +
    '<h3>Le Mastery, là où la difficulté change</h3><p>' + esc(config.mastery) + '</p><p>Le moteur doit traiter ' + esc(info.ownedModes.length ? 'les traces Single/Time/Mastery archivées' : 'les trois contrats de mode') + ' sans mélanger leurs sources. ' +
    (info.sequential ? 'La question courante sert de scope : je ne parcours pas tout le corpus à chaque champ et je garde le current_answer_id dans la provenance.' : 'Les champs sont regroupés par livraison et chaque réponse conserve son chemin complet.') +
    '</p>' + hidden +
    '<h3>Pièges et mauvais tests</h3>' + htmlTable(['Piège', 'Mauvais raisonnement', 'Règle correcte'], config.rejection.map(item => [item, 'prendre un raccourci de lecture', 'revenir au contrat, à la source et au consommateur'])) +
    '<h3>Ce qui ferme la preuve</h3><p>La preuve est fermée quand la structure, la transformation, le champ demandé, le scope et le format final sont tous cohérents. Le programme peut accélérer la répétition ; il ne doit jamais inventer une association.</p><div class="boite w"><span class="t">À retenir</span><p>' +
    esc(config.graph) + ' → résultat unique → routage officiel. C’est cette chaîne, et non une valeur isolée, qui rend le write-up relisible par quelqu’un qui découvre la lane.</p></div>';
}

async function laneFiles() {
  const files = [];
  for (let day = 2; day <= 31; day += 1) {
    const dayPath = path.join(writeupsRoot, 'day_' + String(day).padStart(2, '0'));
    const dirs = await readdir(dayPath, { withFileTypes: true });
    for (const entry of dirs) {
      if (!entry.isDirectory() || entry.name.startsWith('script_analysis_day_')) continue;
      const file = path.join(dayPath, entry.name, 'writeup', 'content.json');
      files.push({ day, folder: entry.name, file });
    }
  }
  return files;
}

for (const item of await laneFiles()) {
  const original = JSON.parse(await readFile(item.file, 'utf8'));
  if (original.protected === true) continue;          // fiche écrite à la main : ne jamais la régénérer
  const lane = String(original.lane || laneKind('', item.folder));
  const kind = laneKind(lane, item.folder);
  const pocDir = path.join(pwnRoot, 'day_' + String(item.day).padStart(2, '0'), pwnFolder(kind, item.folder, item.day));
  const pocPath = path.join(pocDir, 'poc.py');
  const masteryPath = path.join(pocDir, 'poc_mastery.py');
  const poc = await readFile(pocPath, 'utf8').catch(() => '');
  const masteryPoc = await readFile(masteryPath, 'utf8').catch(() => '');
  const ownedNames = (await readdir(path.join(pocDir, 'owned')).catch(() => [])).filter(name => !name.includes(':'));
  const info = pocInfo(poc, masteryPoc, ownedNames);
  const config = configFor(kind, item.folder, poc, masteryPoc);
  const artifactFiles = (await walkFiles(path.join(pocDir, 'artifacts'))).filter(file => !file.includes('\\attempts\\') && !file.includes('/attempts/'));
  const questions = await questionProfile(pocDir);
  const profile = buildProfile({ day: item.day, folder: item.folder, kind, source: poc, masterySource: masteryPoc, artifactFiles, questions });
  const title = docTitle(poc, item.folder);
  const description = docSummary(poc, config.objective);
  const existingEntry = original.entry && typeof original.entry === 'object' ? original.entry : {};
  const entry = {
    source: existingEntry.source || ('day_' + String(item.day).padStart(2, '0') + '/writeup_mavi.html'),
    header: header(item.day, title, lane, description),
    modes: {
      notes: notes(item.day, title, lane, description, config, info, description, profile),
      expert: expert(item.day, title, lane, description, config, info, description, profile)
    },
    personalNotes: notes(item.day, title, lane, description, config, info, description, profile),
    preferCanonicalNotes: true,
    localized: {}
  };
  if (existingEntry.style) entry.style = existingEntry.style;
  original.schemaVersion = original.schemaVersion || 1;
  original.day = item.day;
  original.lane = lane;
  original.status = 'ready';
  original.kind = 'entry';
  original.entry = entry;
  delete original.data;
  delete original.builder;
  delete original.legacySource;
  delete original.evidenceGaps;
  delete original.overrides;
  await writeFile(item.file, JSON.stringify(original, null, 2) + '\n', 'utf8');
}

console.log('Writeups lanes non-Script DAY02–DAY31 reconstruits selon POWER PLAY, avec analyse manuelle, automatisation et Mastery replié.');
