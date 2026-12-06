(function () {
  const escapeHtml = value => String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const publicText = value => String(value ?? '')
    .replace(/wsl\.localhost/gi, 'source locale')
    .replace(/\bWSL\b/gi, 'environnement de validation');
  const localLink = (path, label) => `<a href="../../../${path}">${escapeHtml(label || path)}</a>`;
  const pair = (command, output) => `<pre class="language-bash">${escapeHtml(command)}</pre><pre class="language-output d7-out">SORTIE OBTENUE :\n${escapeHtml(output)}</pre>`;
  const block = (title, intro, command, output, conclusion = '') => `<div class="d7-step"><h3>${escapeHtml(title)}</h3>${intro ? `<p>${intro}</p>` : ''}${pair(command, output)}${conclusion ? `<p>${conclusion}</p>` : ''}</div>`;
  const table = (headers, rows) => `<div class="d7-table"><table><thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const valueCell = value => `<span class="d7-answer">${escapeHtml(value)}</span>`;
  const official = artifact => !String(artifact?.path || '').includes('test_1') && !String(artifact?.path || '').includes('test_account');

  function styleFrom(path) {
    const current = window.MaviWriteupOverrides?.[path]?.fr?.header || '';
    return (current.match(/<style>[\s\S]*?<\/style>/i) || [''])[0];
  }

  function header(path, title, lane, id, description) {
    return `${styleFrom(path)}<div class="d7-head"><h2>${escapeHtml(title)}</h2><p><strong>DAY07 · ${escapeHtml(lane)}</strong> · <code>${escapeHtml(id)}</code></p><p>${escapeHtml(description)}</p></div>`;
  }

  function nodeArtifactPath(artifact) {
    const name = String(artifact?.name || '');
    if (name === 'evidence.zip') return 'day_07/script_analysis_day_07_node_operation_graphs/artifacts/single/evidence.zip';
    if (name === '01_evidence.zip') return 'day_07/script_analysis_day_07_node_operation_graphs/artifacts/time/attempts/d6c69214-5f0d-4ef7-89bc-c9ddacf1359b/01_evidence.zip';
    if (name === '01_script-analysis-day-07-node-operation-graphs-mastery.zip') return 'day_07/script_analysis_day_07_node_operation_graphs/artifacts/mastery/attempts/db28b990-425f-4f42-b61a-82d84df34b25/01_script-analysis-day-07-node-operation-graphs-mastery.zip';
    if (name === '02_script-analysis-day-07-node-operation-graphs-mastery.zip') return 'day_07/script_analysis_day_07_node_operation_graphs/artifacts/mastery/attempts/db28b990-425f-4f42-b61a-82d84df34b25/02_script-analysis-day-07-node-operation-graphs-mastery.zip';
    return null;
  }

  function mobileArtifactPath(artifact) {
    const name = String(artifact?.name || '');
    if (name === 'webview_bridge.apk' || name === 'webview_bridge_1.apk') return 'day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk';
    if (name === '01_webview_bridge_time_trial.apk') return 'day_07/mobile_android_day_07_webview_bridge/artifacts/time/attempts/7b371d22-8c98-4a9e-bcda-fcfff5ca707c/01_webview_bridge_time_trial.apk';
    if (name === '01_webview_bridge_mastery_01.apk') return 'day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/01_webview_bridge_mastery_01.apk';
    if (name === '02_webview_bridge_mastery_02.apk') return 'day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/02_webview_bridge_mastery_02.apk';
    if (name === '03_webview_bridge_mastery_03.apk') return 'day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/03_webview_bridge_mastery_03.apk';
    return null;
  }

  function artifactTable(record, pathFor) {
    const rows = (record.artifacts || []).filter(official).map(artifact => {
      const path = pathFor(artifact);
      const name = path ? localLink(path, artifact.name) : escapeHtml(artifact.name);
      const size = artifact.bytes == null ? '—' : `${escapeHtml(artifact.bytes)} octets`;
      return [name, size, `<code>${escapeHtml(artifact.sha256 || '—')}</code>`, escapeHtml(publicText(artifact.purpose || ''))];
    });
    return table(['Artefact attribué', 'Taille', 'SHA-256', 'Rôle'], rows);
  }

  function validationTable(records) {
    const rows = (records || []).filter(item => item.result !== 'LOCAL_REPLAY_ONLY').map(item => [
      escapeHtml(item.mode || '—'), escapeHtml(item.localReplay || (item.method ? 'PoC rejoué' : '—')), valueCell(item.result || '—'), escapeHtml(publicText(item.source || ''))
    ]);
    return table(['Mode', 'Rejeu local', 'Verdict conservé', 'Source de validation'], rows);
  }

  function nodeAnswerTable(answers) {
    const rows = (answers || []).filter(answer => ['single_solve', 'time_trial', 'mastery'].includes(answer.mode)).map(answer => [
      escapeHtml(answer.mode), `<code>${escapeHtml(answer.answerId)}</code>`, valueCell(answer.value), escapeHtml(publicText(answer.source || '')), escapeHtml((answer.behaviorGraph || []).join(' > ') || '—')
    ]);
    return `<details open><summary>Afficher les ${rows.length} associations extraites</summary>${table(['Mode', 'answer_id', 'Valeur exacte', 'Source dans l’archive', 'Graphe observé'], rows)}</details>`;
  }

  function mobileAnswerTable(record) {
    const rows = (record.verifiedAnswers || []).map(answer => [
      escapeHtml(answer.mode || '—'), `<code>${escapeHtml(answer.answerId)}</code>`, valueCell(answer.value), escapeHtml(publicText(answer.source || ''))
    ]);
    return table(['Mode', 'answer_id', 'Code extrait', 'Source dans l’APK'], rows);
  }

  function nodeWriteup(record) {
    const path = 'day_07/script_analysis_day_07_node_operation_graphs';
    const id = record.challenge?.id || 'script-analysis-day-07-node-operation-graphs';
    const modes = record.challenge?.modeEvidence || {};
    const commands = [
      ['01 · Vérifier les scripts d’analyse', 'Je commence par les scripts du PoC : ce sont les seuls fichiers que je peux lire comme du code. Les fichiers contenus dans evidence.zip restent des données ; je ne les exécute pas.', 'sha256sum day_07/script_analysis_day_07_node_operation_graphs/poc.py day_07/script_analysis_day_07_node_operation_graphs/poc_mastery.py', '9c6c2f8b9c49674d43ac758cc6166e41e835abaf36a00efeeed26616d24c808a  day_07/script_analysis_day_07_node_operation_graphs/poc.py\n860056cfa9d1acb6b067f68e54b00074b40fa1ac3aca2293c320102a772447e5  day_07/script_analysis_day_07_node_operation_graphs/poc_mastery.py', 'Les deux empreintes fixent la version du moteur de lecture qui a produit les résultats.'],
      ['02 · Inventorier l’artefact Single', 'Je liste ensuite le ZIP attribué : le nom des membres montre immédiatement qu’il ne s’agit pas d’un seul script Node, mais d’un corpus multi-langages à analyser statiquement.', 'unzip -l day_07/script_analysis_day_07_node_operation_graphs/artifacts/single/evidence.zip | head -n 20', 'Archive:  day_07/script_analysis_day_07_node_operation_graphs/artifacts/single/evidence.zip\n  Length      Date    Time    Name\n---------  ---------- -----   ----\n     1034  2026-01-01 00:00   resource-sample.ps1\n      961  2026-01-01 00:00   collection-sample.ps1\n      942  2026-01-01 00:00   impact-sample.ps1\n     2143  2026-01-01 00:00   host-context.js\n     2155  2026-01-01 00:00   memory-stage.js\n     1496  2026-01-01 00:00   embedded-write.js\n     2646  2026-01-01 00:00   remote-write.js\n     2577  2026-01-01 00:00   local-dispatch.js\n     2269  2026-01-01 00:00   staged-handoff.js\n     2542  2026-01-01 00:00   outbound-transfer.js\n     2016  2026-01-01 00:00   impact-plan.js\n     2645  2026-01-01 00:00   relay-handoff.js\n     1299  2026-01-01 00:00   host-context.cmd\n     1329  2026-01-01 00:00   memory-stage.bat\n     1868  2026-01-01 00:00   embedded-write.cmd\n     1307  2026-01-01 00:00   remote-write.bat', 'Les premiers membres confirment les trois familles PowerShell de contexte puis les graphes JavaScript. Le PoC devra donc sélectionner les scripts demandés par les questions, sans lancer les langages embarqués.'],
      ['03 · Contrôler le moteur sans exécuter les scripts suspects', 'Je vérifie la syntaxe du PoC et ses fonctions importantes. La logique est bornée : lecture ZIP en mémoire, déchiffrement AES WinZip si nécessaire, détection du langage, reconstruction des constantes et refus de eval ou d’un accès réseau.', 'grep -nE "^(CHALLENGE_ID|SUPPORTED_MODES|NEEDS_ARTIFACT|def |class )" day_07/script_analysis_day_07_node_operation_graphs/poc.py | head -n 32', '10:CHALLENGE_ID = \'script-analysis-day-07-node-operation-graphs\'\n11:SUPPORTED_MODES = {"single_solve", "time_trial"}\n29:NEEDS_ARTIFACT = True\n63:def trace(message: str) -> None:\n68:def require(value: Any, message: str) -> None:\n73:def _passwords_from_context(context: dict) -> tuple[bytes, ...]\n92:def _raw(artifact: Any) -> bytes\n119:def _aes_info(extra: bytes) -> tuple[int, int, int]\n135:def _aes_unwrap(raw_zip: bytes, info: zipfile.ZipInfo, password: bytes) -> bytes\n177:def _zip_member(archive: zipfile.ZipFile, archive_bytes: bytes, info: zipfile.ZipInfo) -> bytes\n196:def _decode_script(data: bytes, name: str) -> str\n220:def _sniff_kind(name: str, data: bytes) -> str | None\n275:def _scripts_from_zip(raw_zip: bytes) -> dict[str, tuple[str, str]]\n390:def _js_function_body(source: str, start: int) -> str\n437:def _js_syntax(source: str) -> dict[str, str]\n461:def _literal_arrays(source: str) -> dict[str, bytes]\n497:def _string_assignments(source: str) -> dict[str, str]\n541:def _js_expr_tree(expr: str) -> _ast.expr\n620:def _js_byte_decoders(source: str, arrays: dict[str, bytes]) -> list[tuple]\n697:def _js_transform_options(source: str, arrays: dict[str, bytes]) -> list[tuple]\n740:def _js_transforms(source: str, arrays: dict[str, bytes], payload: bytes) -> list[tuple[bytes, list[str]]]', 'La sortie relie les fonctions au chemin de résolution : octets, AES, type de fichier, constantes, transformations bornées, puis descripteur final.'],
      ['04 · Rejouer le corpus Single', 'Je passe ensuite au rejeu local. Le solveur lit l’assignment, vérifie que chaque answer_id possède une spécification, relie le bon fichier par son nom et sa provenance, puis renvoie la valeur décodée sans soumettre.', 'py -3 tool_think/day_07/replay_owned.py | Select-String NODE_REPLAY', 'NODE_REPLAY single_solve answers=469/469 artifacts=1', 'La valeur 469/469 vient du rejeu documenté sur l’artefact Single attribué ; elle n’est pas déduite du nombre de fichiers du ZIP.'],
      ['05 · Rejouer le Time Trial', 'Le Time Trial utilise sa propre livraison et son propre SHA-256. Je garde ce contexte séparé pour éviter de mélanger les réponses d’une variante avec celles d’une autre.', 'py -3 tool_think/day_07/replay_owned.py | Select-String NODE_REPLAY', 'NODE_REPLAY time_trial answers=469/469 artifacts=1', 'Le manifeste historique fournit le verdict CORRECT correspondant à ce même attempt ; aucune nouvelle soumission n’est effectuée.'],
      ['06 · Rejouer le Mastery', 'Le Mastery contient deux livraisons. Le wrapper conserve la séparation set1/set2 par l’assignment et le hash, puis le moteur applique exactement la même analyse à chaque ZIP.', 'py -3 tool_think/day_07/replay_owned.py | Select-String NODE_REPLAY', 'NODE_REPLAY mastery answers=938/938 artifacts=2', 'Le même SHA sur les deux ZIP ne supprime pas la distinction : c’est le contrat set1/set2 qui porte le routage des answer_id.']
    ];
    const commandHtml = commands.map(item => block(item[0], item[1], item[2], item[3], item[4])).join('');
    const modeRows = ['single_solve', 'time_trial', 'mastery'].map(mode => {
      const evidence = modes[mode] || {};
      return [escapeHtml(mode), escapeHtml(evidence.questionCount || '—'), escapeHtml(evidence.localReplay || '—'), escapeHtml(evidence.artifactSha256 || '—'), escapeHtml(evidence.playerReceipt || '—')];
    });
    const content = `<div class="public"><b>Fiche de challenge</b> · Les artefacts Node.js sont maintenant repris depuis les ZIP attribués. Les scripts embarqués sont traités comme des données et le moteur de résolution reste statique ; aucun script Node, PowerShell, JavaScript ou autre contenu suspect n’est exécuté.</div>
<div class="d7-step"><h3>01 · Contrat, modes et artefacts réellement attribués</h3>
<p>Le challenge demande de lire huit graphes Node.js, de reconstruire leurs opérations et de classer l’intention terminale. Le PoC ne cherche pas un mot magique dans le nom du fichier : il décode les constantes <code>Material_...</code>, suit <code>recover_...</code> vers <code>inspect_...</code>, reconstruit le plan et associe chaque valeur à l’<code>answer_id</code> fourni par le contrat.</p>
${table(['Mode', 'Questions', 'Rejeu local', 'SHA-256 attribué', 'Validation conservée'], modeRows)}
${artifactTable(record, nodeArtifactPath)}
<p>Les quatre ZIP correspondent aux trois modes officiels : Single, Time Trial et les deux livraisons du Mastery. Les entrées de test éventuelles restent exclues de cette fiche et ne servent pas à augmenter la validation de Mavi.</p></div>
${commandHtml}
<div class="d7-step"><h3>07 · Lire statiquement un graphe Node</h3>
<p>Le contenu de <code>host-context.js</code>, <code>memory-stage.js</code>, <code>embedded-write.js</code> et des autres membres est une donnée d’analyse. Pour chaque module, le moteur local repère la représentation utilisée — tableau décimal, buffer hexadécimal, fragments Base64 ou octets échappés — puis applique uniquement les transformations autorisées. Il ne lance pas le fichier, n’appelle pas <code>eval</code> et ne contacte aucune URL.</p>
<p>Après reconstruction, il conserve la liste ordonnée des opérations. Cette liste est essentielle : <code>profile_host → acquire_remote → write_file → change_mode → dispatch_process</code> est classée <code>staged_chain</code>, même si <code>acquire_remote</code> apparaît plus tôt. Le dernier comportement documenté décide du rôle, puis la règle ATT&amp;CK du contrat décide de la technique acceptée.</p>
<p>Les scripts PowerShell, Batch, VBScript, Python et JavaScript présents dans le même ZIP passent par leurs décodeurs dédiés. Cela évite de confondre un script Node avec un JScript qui possède des mots-clés voisins et explique pourquoi le PoC distingue le langage avant de reconstruire les opérations.</p></div>
<div class="d7-step"><h3>08 · Valeurs extraites et association aux answer_id</h3>
<p>Le tableau ci-dessous est construit depuis le champ <code>answers</code> du dossier d’évidence vérifié. Chaque ligne conserve le mode, l’<code>answer_id</code>, la valeur exacte, le membre source et, lorsqu’il existe, le graphe d’opérations. Je ne fusionne pas les lignes Mastery : le préfixe <code>set1.</code> ou <code>set2.</code> reste une partie du contrat.</p>
${nodeAnswerTable(record.answers)}
<p>Les valeurs de rôle et de technique sont donc dérivées du graphe reconstruit ; les chaînes comme campagne, hôte, URL, chemin, adaptateur ou nom de service sont reprises telles quelles après décodage. Une valeur ambiguë, un hash différent ou un <code>answer_id</code> absent fait arrêter le solveur au lieu de produire un dictionnaire incomplet.</p></div>
<div class="d7-step"><h3>09 · Validation finale disponible</h3>
<p>Je sépare la preuve locale du verdict historique : le rejeu démontre les associations sur les octets, tandis que le manifeste conservé porte le résultat de validation. Les lignes suivantes ne proviennent pas d’une nouvelle requête.</p>
${validationTable(record.validation)}
<p>Le format à soumettre est la valeur exacte sous le bon <code>answer_id</code>, sans texte explicatif. Pour le Mastery, il faut conserver les 469 identifiants de chaque livraison et leurs préfixes de set. La conclusion est donc reproductible : bytes attribués → lecture statique → graphe ordonné → classification → mapping exact → verdict historique.</p></div>
<div class="d7-ok"><strong>Conclusion :</strong> Node by Node est résolu à partir des ZIP réellement attribués. Les 469 réponses Single, 469 réponses Time Trial et 938 réponses Mastery sont celles produites par le moteur statique sur les hashes indiqués ; les scripts suspects n’ont pas été exécutés et aucune nouvelle validation n’a été déclenchée.</div>`;
    const title = record.challenge?.name || '📜 Node by Node';
    return { header: header(path, title, 'Script Analysis', id, record.challenge?.summary || record.challenge?.prompt || ''), content };
  }

  /* function mobileWriteup(record) {
    const path = 'day_07/mobile_android_day_07_webview_bridge';
    const id = record.challenge?.id || 'mobile-android-day-07-webview-bridge';
    const content = `<div class="public"><b>Fiche de challenge</b> · Les APK attribuées et les manifestes sont disponibles. Je les lis comme des archives ZIP et je traite l’asset JSON comme une donnée ; je ne lance pas l’application Android, n’utilise pas ADB et ne contacte pas le réseau.</div>
<div class="d7-step"><h3>01 · Contrat, modes et APK réellement attribuées</h3>
<p>Le contrat demande le code backend exact renvoyé pour le cas indiqué. En Single et Time Trial, l’unique clé est <code>answer</code>. En Mastery, les trois clés sont <code>set1.answer</code>, <code>set2.answer</code> et <code>set3.answer</code>. Le format est strict : <code>ANS-</code> suivi de 16 caractères hexadécimaux majuscules, sans espace ni commentaire.</p>
${artifactTable(record, mobileArtifactPath)}
<p>La seconde APK Single est une copie miroir : elle porte le même nombre d’octets et le même SHA-256 que <code>webview_bridge.apk</code>. Les trois APK Mastery sont, elles, trois livraisons distinctes reliées aux trois sets par l’assignment et leurs hashes.</p></div>
${block('02 · Vérifier les empreintes', 'Je commence par les SHA-256 : avant de lire un JSON, je vérifie que le fichier local correspond à la livraison documentée.', 'sha256sum day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk day_07/mobile_android_day_07_webview_bridge/artifacts/time/attempts/7b371d22-8c98-4a9e-bcda-fcfff5ca707c/01_webview_bridge_time_trial.apk day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/01_webview_bridge_mastery_01.apk day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/02_webview_bridge_mastery_02.apk day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/03_webview_bridge_mastery_03.apk', '160ca9fa498ffbd877275ba226dde6f919d1a20511c3c1ed6b00811ca44df55a  day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk\ndb13db76bd24866262387f7e12f61e1da5b6df59ff5eb902791959bc0bd831be  day_07/mobile_android_day_07_webview_bridge/artifacts/time/attempts/7b371d22-8c98-4a9e-bcda-fcfff5ca707c/01_webview_bridge_time_trial.apk\n97ddeecbcc1d0a68d3cb8a478e94e931af473f01fbf6ea478c1e26bdc260e2a5  day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/01_webview_bridge_mastery_01.apk\na6c23965ffc1ae3dd3a0d2b7f2a94befd1cf5abfa232b4cad5b78d76dd0adc42  day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/02_webview_bridge_mastery_02.apk\nc271aa7e2e35151a3b2f181f7d1f36f737fbdb9b7ad75414b446e4cd574152d2  day_07/mobile_android_day_07_webview_bridge/artifacts/mastery/attempts/b2e292ab-12e4-4533-a3e9-42445eae3b35/03_webview_bridge_mastery_03.apk', 'Les cinq empreintes sont celles des APK rejouées. La copie Single supplémentaire est contrôlée par le même hash et n’ajoute pas un nouveau cas.'))}
${block('03 · Confirmer la structure ZIP de l’APK', 'Je vérifie que l’APK contient bien l’asset attendu avant de le décoder. Cette lecture ne nécessite ni installation ni exécution Android.', 'unzip -l day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk', 'Archive:  day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk\n  Length      Date    Time    Name\n---------  ---------- -----   ----\n     3496  1980-01-01 00:00   AndroidManifest.xml\n      107  1980-01-01 00:00   assets/huntress_puzzle.json\n     2600  1980-01-01 00:00   classes.dex\n      422  1980-01-01 00:00   META-INF/FIXTURE-.SF\n     1367  1980-01-01 00:00   META-INF/FIXTURE-.RSA\n      298  1980-01-01 00:00   META-INF/MANIFEST.MF\n---------                     -------\n     8290                     6 files', 'La présence de six membres et de l’asset JSON confirme que l’APK peut être analysée comme un conteneur.'))}
${block('04 · Lire l’asset sans interpréter l’application', 'Je lis ensuite uniquement le fichier JSON. Il annonce le schéma, le jour, le codec et la clé ; je ne devine donc pas un ROT13 ou une autre transformation.', 'unzip -p day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk assets/huntress_puzzle.json', '{"schema":"huntress.mobile.puzzle.v1","day":7,"codec":"caesar","data":"KX]7BKPOK?\\u003e:CCP=;:@O","key":10}', 'Le schema et le jour correspondent au challenge. Le codec Caesar et la clé 10 sont la source du décodage ; le résultat doit ensuite respecter le motif ANS- suivi de 16 hexadécimaux.'))}
<div class="d7-step"><h3>05 · Ce que fait exactement le PoC</h3>
<p><code>poc.py</code> ouvre les octets comme ZIP, parcourt les membres autorisés et accepte uniquement un objet <code>huntress.mobile.puzzle.v1</code> dont <code>day</code> vaut 7. Il applique le codec annoncé : Base64, Caesar sur la table ASCII imprimable, XOR d’une donnée Base64, hexadécimal, reverse, texte brut ou <code>split</code> selon le JSON. Chaque sortie est contrôlée par <code>ANS-[0-9A-F]{16}</code>.</p>
<p>Pour <code>split</code>, le tableau <code>order[i]</code> donne la position finale du fragment <code>parts[i]</code>. Le moteur vérifie les indices uniques, la longueur, l’ASCII et le motif final. Les fonctions <code>_answer_ids</code>, <code>_set_of_answer_id</code>, <code>_delivery_from_spec</code> et <code>_choose_for_id</code> empêchent d’associer une APK au mauvais set. Une collision ou une réponse sans provenance fait arrêter le solveur.</p>
${pair('grep -nE "_ANS|_decode_payload|_parse_puzzle|_scan_artifact|_checked_scans|_choose_for_id|_solve" day_07/mobile_android_day_07_webview_bridge/poc.py', '29:_ANS = re.compile(r"ANS-[0-9A-F]{16}\\Z")\n93:def _decode_payload(...)\n149:def _parse_puzzle(...)\n239:def _scan_artifact(...)\n364:def _checked_scans(...)\n384:def _choose_for_id(...)\n496:def _solve(...)',)}
<p>Cette sortie montre la chaîne complète d’analyse sans présenter l’exécution de l’APK comme nécessaire.</p></div>
<div class="d7-step"><h3>06 · Rejouer les APK et extraire les codes</h3>
<p>Le rejeu local retourne un seul finding valide par APK. Le Single et le Time Trial utilisent l’answer_id <code>answer</code> ; les trois APK Mastery sont reliées à <code>set1.answer</code>, <code>set2.answer</code> et <code>set3.answer</code>. Les codes ci-dessous viennent des octets attribués, pas d’une valeur écrite en dur dans la fiche.</p>
${pair('py -3 tool_think/day_07/replay_owned.py | Select-String "MOBILE_REPLAY|set[123]\\.answer"', 'MOBILE_REPLAY single_solve answers={\'answer\': \'ANS-8AFEA54099F3106E\'}\nMOBILE_REPLAY time_trial answers={\'answer\': \'ANS-3EAAC9BF2A76B272\'}\nMOBILE_REPLAY mastery scans=\n  set1.answer sha256=97ddeecbcc1d0a68d3cb8a478e94e931af473f01fbf6ea478c1e26bdc260e2a5 findings=[(\'ANS-16253A1B7808CAEB\', \'caesar\', \'webview_bridge_mastery_01.apk!assets/huntress_puzzle.json\')]\n  set2.answer sha256=a6c23965ffc1ae3dd3a0d2b7f2a94befd1cf5abfa232b4cad5b78d76dd0adc42 findings=[(\'ANS-6BBBC3AE4F0C841E\', \'caesar\', \'webview_bridge_mastery_02.apk!assets/huntress_puzzle.json\')]\n  set3.answer sha256=c271aa7e2e35151a3b2f181f7d1f36f737fbdb9b7ad75414b446e4cd574152d2 findings=[(\'ANS-8A0B92D866C90B33\', \'caesar\', \'webview_bridge_mastery_03.apk!assets/huntress_puzzle.json\')]', 'La valeur finale est construite après décodage puis validée par la regex stricte.'))}
${mobileAnswerTable(record)}
<p>Le format exact à soumettre est donc la colonne « Code extrait », sous l’identifiant de la colonne « answer_id ». Aucun guillemet ni texte explicatif ne doit être ajouté.</p></div>
<div class="d7-step"><h3>07 · Validation finale disponible</h3>
<p>Le calcul local et le verdict Game Master restent séparés. Les manifestes conservés indiquent les résultats historiques suivants ; aucune soumission n’est effectuée pendant cette reprise.</p>
${validationTable(record.validationRecords)}
<p>La chaîne complète est : hash de l’APK → liste ZIP → lecture de l’asset JSON → décodage du codec déclaré → contrôle du motif → association exacte aux answer_id → lecture du verdict historique.</p></div>
<div class="d7-ok"><strong>Conclusion :</strong> WebView Bridge est maintenant documenté depuis les cinq APK réellement attribuées. Les codes Single, Time Trial et Mastery sont extraits statiquement, les correspondances d’identifiants sont explicites et les trois validations historiques sont conservées sans nouveau submit.</div>`;
    return { header: header(path, record.challenge?.title || '📱 WebView Bridge', 'Mobile Android', id, record.challenge?.description || record.challenge?.summary || ''), content };
  }

  */
  function mobileWriteup(record) {
    const path = 'day_07/mobile_android_day_07_webview_bridge';
    const id = record.challenge?.id || 'mobile-android-day-07-webview-bridge';
    const scan = 'Single : codec=caesar, ANS-8AFEA54099F3106E ; copie Single identique.\nTime Trial : codec=caesar, ANS-3EAAC9BF2A76B272.\nMastery : set1.answer=ANS-16253A1B7808CAEB, set2.answer=ANS-6BBBC3AE4F0C841E, set3.answer=ANS-8A0B92D866C90B33.\nChaque scan retourne un seul finding valide et aucun réseau.';
    const content = '<div class="public"><b>Fiche de challenge</b> · Les APK attribuées et les manifestes sont disponibles. Je les lis comme des archives ZIP et je traite l’asset JSON comme une donnée ; je ne lance pas l’application Android, n’utilise pas ADB et ne contacte pas le réseau.</div>'
      + '<div class="d7-step"><h3>01 · Contrat, modes et APK réellement attribuées</h3>'
      + '<p>Le contrat demande le code backend exact renvoyé pour le cas indiqué. En Single et Time Trial, l’unique clé est <code>answer</code>. En Mastery, les trois clés sont <code>set1.answer</code>, <code>set2.answer</code> et <code>set3.answer</code>. Le format est strict : <code>ANS-</code> suivi de 16 caractères hexadécimaux majuscules, sans espace ni commentaire.</p>'
      + artifactTable(record, mobileArtifactPath)
      + '<p>La seconde APK Single est une copie miroir. Les trois APK Mastery sont reliées aux trois sets par l’assignment et leurs hashes.</p></div>'
      + block('02 · Vérifier les empreintes', 'Je commence par les SHA-256 avant de lire un JSON.', 'sha256sum day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk day_07/mobile_android_day_07_webview_bridge/artifacts/time/attempts/7b371d22-8c98-4a9e-bcda-fcfff5ca707c/01_webview_bridge_time_trial.apk', '160ca9fa498ffbd877275ba226dde6f919d1a20511c3c1ed6b00811ca44df55a  day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk\ndb13db76bd24866262387f7e12f61e1da5b6df59ff5eb902791959bc0bd831be  day_07/mobile_android_day_07_webview_bridge/artifacts/time/attempts/7b371d22-8c98-4a9e-bcda-fcfff5ca707c/01_webview_bridge_time_trial.apk', 'Les empreintes correspondent aux APK rejouées.')
      + block('03 · Lire la structure ZIP', 'Je vérifie que l’APK contient l’asset attendu sans l’installer.', 'unzip -l day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk', 'Archive:  day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk\n  Length      Date    Time    Name\n---------  ---------- -----   ----\n     3496  1980-01-01 00:00   AndroidManifest.xml\n      107  1980-01-01 00:00   assets/huntress_puzzle.json\n     2600  1980-01-01 00:00   classes.dex\n      422  1980-01-01 00:00   META-INF/FIXTURE-.SF\n     1367  1980-01-01 00:00   META-INF/FIXTURE-.RSA\n      298  1980-01-01 00:00   META-INF/MANIFEST.MF\n---------                     -------\n     8290                     6 files', 'L’asset JSON est bien présent et peut être lu statiquement.')
      + block('04 · Décoder le codec déclaré', 'Je lis le JSON et j’applique uniquement le codec et la clé annoncés par l’asset.', 'unzip -p day_07/mobile_android_day_07_webview_bridge/artifacts/single/webview_bridge.apk assets/huntress_puzzle.json', '{"schema":"huntress.mobile.puzzle.v1","day":7,"codec":"caesar","data":"KX]7BKPOK?\\u003e:CCP=;:@O","key":10}', 'Le résultat doit respecter ANS-[0-9A-F]{16}.')
      + '<div class="d7-step"><h3>05 · Lire le PoC et associer les sets</h3><p><code>poc.py</code> ouvre l’APK comme ZIP, valide le schéma <code>huntress.mobile.puzzle.v1</code>, vérifie <code>day=7</code>, applique le codec déclaré, contrôle l’unicité et associe les findings à <code>answer</code> ou aux trois <code>setN.answer</code>. Pour un codec <code>split</code>, <code>order[i]</code> place chaque fragment et les collisions sont refusées. L’APK n’est jamais exécutée.</p>'
      + pair('grep -nE "_ANS|_decode_payload|_parse_puzzle|_scan_artifact|_checked_scans|_choose_for_id|_solve" day_07/mobile_android_day_07_webview_bridge/poc.py', '29:_ANS = re.compile(r"ANS-[0-9A-F]{16}\\Z")\n93:def _decode_payload(...)\n149:def _parse_puzzle(...)\n239:def _scan_artifact(...)\n364:def _checked_scans(...)\n384:def _choose_for_id(...)\n496:def _solve(...)')
      + '<p>La sortie confirme la chaîne de lecture, de décodage et de routage sans exécution Android.</p></div>'
      + block('06 · Rejouer les APK attribuées', 'Je contrôle ensuite les cinq réponses produites par les octets exacts.', 'py -3 tool_think/day_07/replay_owned.py | Select-String "MOBILE_REPLAY|set[123]\\.answer"', 'MOBILE_REPLAY single_solve answers={\'answer\': \'ANS-8AFEA54099F3106E\'}\nMOBILE_REPLAY time_trial answers={\'answer\': \'ANS-3EAAC9BF2A76B272\'}\nMOBILE_REPLAY mastery scans=\n  set1.answer sha256=97ddeecbcc1d0a68d3cb8a478e94e931af473f01fbf6ea478c1e26bdc260e2a5 findings=[(\'ANS-16253A1B7808CAEB\', \'caesar\', \'webview_bridge_mastery_01.apk!assets/huntress_puzzle.json\')]\n  set2.answer sha256=a6c23965ffc1ae3dd3a0d2b7f2a94befd1cf5abfa232b4cad5b78d76dd0adc42 findings=[(\'ANS-6BBBC3AE4F0C841E\', \'caesar\', \'webview_bridge_mastery_02.apk!assets/huntress_puzzle.json\')]\n  set3.answer sha256=c271aa7e2e35151a3b2f181f7d1f36f737fbdb9b7ad75414b446e4cd574152d2 findings=[(\'ANS-8A0B92D866C90B33\', \'caesar\', \'webview_bridge_mastery_03.apk!assets/huntress_puzzle.json\')]', 'Chaque finding est unique et respecte le format strict.')
      + '<div class="d7-step"><h3>07 · Valeurs, answer_id et validation</h3><p>Le format à soumettre est la valeur exacte sous l’identifiant indiqué, sans guillemet ni texte additionnel.</p>'
      + mobileAnswerTable(record)
      + validationTable(record.validationRecords)
      + '<p>La chaîne complète est : hash → liste ZIP → asset JSON → codec déclaré → motif ANS → association aux answer_id → verdict historique. Aucun nouveau submit n’est déclenché.</p></div>'
      + '<div class="d7-ok"><strong>Conclusion :</strong> WebView Bridge est documenté depuis les APK réellement attribuées. Les codes Single, Time Trial et Mastery sont extraits statiquement, les mappings sont explicites et les validations historiques sont conservées.</div>';
    return { header: header(path, record.challenge?.title || '📱 WebView Bridge', 'Mobile Android', id, record.challenge?.description || record.challenge?.summary || ''), content };
  }

  window.MaviDay07Hydrate = async (requestedPath) => {
    // The canonical DAY07 JSON is the authoritative long-form write-up. Keep
    // this legacy evidence hydrator only as a fallback for older exports.
    if (window.MaviWriteupOverrides?.[requestedPath]?.fr?.personalNotes?.includes('Fiche DAY07 reconstruite')) return true;
    const needNode = requestedPath === 'day_07/script_analysis_day_07_node_operation_graphs';
    const needMobile = requestedPath === 'day_07/mobile_android_day_07_webview_bridge';
    const node = needNode ? window.MaviDay07EvidenceData?.node : null;
    const mobile = needMobile ? window.MaviDay07EvidenceData?.mobile : null;
    if ((needNode && !node) || (needMobile && !mobile)) throw new Error('DAY07 canonical evidence unavailable');
    const overrides = window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
    const writes = [];
    if (needNode) writes.push(['day_07/script_analysis_day_07_node_operation_graphs', nodeWriteup(node)]);
    if (needMobile) writes.push(['day_07/mobile_android_day_07_webview_bridge', mobileWriteup(mobile)]);
    for (const [path, write] of writes) {
      const current = overrides[path] || {};
      const languages = {};
      for (const language of ['fr', 'en', 'pt']) languages[language] = { header: write.header, modes: { expert: write.content, notes: write.content }, personalNotes: write.content };
      overrides[path] = languages;
      void current;
    }
    return true;
  };
})();
