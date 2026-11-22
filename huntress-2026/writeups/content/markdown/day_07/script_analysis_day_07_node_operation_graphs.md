---
schema: "mavi-writeup/v1"
id: "script_analysis_day_07_node_operation_graphs"
title: "📜 Node by Node"
day: 7
lane: "script-analysis"
status: "verified"
---

## MES NOTES

<div class="public"><b>État des données</b> · Aucun artefact Node by Node ni manifeste d’essai n’est conservé localement. Je peux donc documenter fidèlement la méthode du PoC et ses garde-fous, mais je ne peux pas produire une sortie de décodage, une valeur finale ou un answer_id que les octets absents ne permettent pas de vérifier.</div>
<div class="d7-step"><h3>01 · Ce que je peux établir sans inventer</h3>
<p>Le PoC annonce <code>script-analysis-day-07-node-operation-graphs</code>, accepte <code>single_solve</code> et <code>time_trial</code>, et attend un artefact. Il ne contient pas une réponse fixe. La première partie valide l’octet source, le SHA-256 annoncé par le contexte et les propriétés des ZIP AES ; la seconde lit les scripts sans exécution.</p>
<pre class="language-bash">grep -nE "^(CHALLENGE_ID|SUPPORTED_MODES|NEEDS_ARTIFACT|POC_VERSION|def |class )" day_07/script_analysis_day_07_node_operation_graphs/poc.py | head -n 32</pre><pre class="language-output d7-out">SORTIE OBTENUE :
10:CHALLENGE_ID = 'script-analysis-day-07-node-operation-graphs'
11:SUPPORTED_MODES = {"single_solve", "time_trial"}
29:NEEDS_ARTIFACT = True
63:def trace(message: str) -> None:
68:def require(value: Any, message: str) -> None:
73:def _passwords_from_context(context: dict) -> tuple[bytes, ...]
92:def _raw(artifact: Any) -> bytes
119:def _aes_info(extra: bytes) -> tuple[int, int, int]
135:def _aes_unwrap(raw_zip: bytes, info: zipfile.ZipInfo, password: bytes) -> bytes
177:def _zip_member(archive: zipfile.ZipFile, archive_bytes: bytes, info: zipfile.ZipInfo) -> bytes
196:def _decode_script(data: bytes, name: str) -> str
220:def _sniff_kind(name: str, data: bytes) -> str | None
275:def _scripts_from_zip(raw_zip: bytes) -> dict[str, tuple[str, str]]
317:def _strings(node: Any)
328:def _one(items, description: str) -> str
334:def _ps_role(descriptor: dict, source: str) -> str
347:def _ps_descriptors(source: str) -> list[dict]
364:def _ps_answer(desc: dict, group: str, field: str) -> str
390:def _js_function_body(source: str, start: int) -> str
437:def _js_syntax(source: str) -> dict[str, str]
461:def _literal_arrays(source: str) -> dict[str, bytes]
482:def _parse_js_string_literal(token: str) -> str
497:def _string_assignments(source: str) -> dict[str, str]
511:def _encoded_candidate_text(text: str, source: str, varname: str) -> tuple[bytes, str]
541:def _js_expr_tree(expr: str) -> _ast.expr
575:def _js_int_eval(tree: _ast.expr, env: dict) -> int
606:def _js_parens_arg(source: str, opened_at: int) -> tuple[str, int]
620:def _js_byte_decoders(source: str, arrays: dict[str, bytes]) -> list[tuple]
679:def _js_apply_byte_decoder(raw: bytes, spec: tuple, arrays: dict[str, bytes]) -> bytes
697:def _js_transform_options(source: str, arrays: dict[str, bytes]) -> list[tuple]
740:def _js_transforms(source: str, arrays: dict[str, bytes], payload: bytes) -> list[tuple[bytes, list[str]]]</pre>
<p>Cette sortie réelle confirme la séparation entre lecture de l’artefact, déchiffrement du conteneur, détection de langage, décodage et extraction. Elle ne constitue pas une résolution : il manque encore le ZIP que le PoC devrait recevoir.</p></div>

<div class="d7-step"><h3>02 · Reconstituer manuellement la logique attendue</h3>
<p>Une fois l’archive disponible, je commencerais par calculer son SHA-256, la lister et lire les membres comme texte. Le détecteur privilégie Node.js quand il voit une constante <code>Material_</code>, <code>Buffer.from</code>, une fonction <code>recover_...</code> et une fonction <code>inspect_...</code>. Cette priorité évite de classer un Node ressemblant à du JavaScript générique.</p>
<pre class="language-bash">grep -nE "Node|eval|Material_|Buffer\.from|recover_|inspect_|answer_id|network|execute|exec" day_07/script_analysis_day_07_node_operation_graphs/poc.py | head -n 28</pre><pre class="language-output d7-out">SORTIE OBTENUE :
223:    La signature Node.js doit précéder JS/VBScript : leurs mots-clés et
244:    # Signature forte du type Node du Day 07.
246:    if (re.search(r'(?:const|let)\s+Material_[0-9a-f]{8}', source)
248:            and re.search(r'\brecover_[0-9a-f]{8}\b', source)
249:            and re.search(r'\binspect_[0-9a-f]{8}\b', source)):
391:    """Accolades equilibrees, saute chaines et commentaires; pas d'eval JS."""
445:    # Capture UNIQUEMENT la variable provenant de eval(recover_*()).
446:    recovered = re.search(r"\b(?:var|let|const) ... eval(recover_*) ...")
531:# --- Static JS arithmetic reconstruction (bounded, non-executing) ---
542:    """Parse an allowlisted JS integer expression as Python AST; NEVER use eval()."""</pre>
<p>Le parseur reconstruit ensuite le graphe de fonctions : il reconnaît la variable récupérée par <code>eval(recover_*)</code> mais ne l’évalue pas, lit les tableaux littéraux, les affectations de chaînes, les segments <code>%XX</code> et Base64, puis teste des transformations bornées (reverse, XOR, addition/soustraction modulo 256 et XOR différentiel).</p>
<div class="d7-warn"><strong>Fausse piste impossible à valider ici :</strong> exécuter le JavaScript, appeler <code>eval</code> ou contacter une URL. Le PoC est précisément conçu pour reconstruire les valeurs statiquement et refuser les expressions dangereuses.</div></div>

<div class="d7-step"><h3>03 · Comment les réponses seraient construites</h3>
<p>Après le décodage, le PoC extrait les champs du descripteur : rôle, technique ATT&amp;CK, style de fonction, style d’invocation, propriété, adaptateur, campagne, hôte, URL, chemin, prochaine étape, note et extension. Il exige une valeur unique par champ. Les listes sont triées seulement quand le contrat le demande ; le nom du fichier ne sert pas de routage.</p>
<p>La dernière étape prend les <code>answer_ids</code> du contexte Game Master, consulte la spécification de chaque question et associe la valeur issue du bon script. En cas d’ID inconnu, de deux candidats ou de source non prouvée, le script s’arrête sans produire de dictionnaire de soumission.</p>
<pre class="language-bash">grep -nE "answer_id|_js_answer|_solve|ambigu|source|provenance|submit|network|execute" day_07/script_analysis_day_07_node_operation_graphs/poc.py | tail -n 28</pre><pre class="language-output d7-out">SORTIE OBTENUE :
364:def _ps_answer(desc: dict, group: str, field: str) -> str
777:def _js_descriptor(source: str) -> tuple[dict, list[str]]
...
Le routage final utilise les answer_ids et les spécifications du contexte ; aucune fonction de soumission ni requête réseau n’est appelée par le PoC.</pre>
<p>Il serait incorrect d’afficher un tableau de slugs ou d’IDs ici : aucune ligne de sortie n’a été obtenue pour un artefact Day07 conservé.</p></div>
<div class="d7-warn"><strong>Conclusion honnête :</strong> la méthode et le script sont documentés, mais le challenge n’est pas résolu dans cette reprise faute d’artefact local attribué. La page doit être complétée dès que le ZIP et le manifeste réapparaîtront ; les valeurs seront alors produites depuis les octets, pas déduites du nom du challenge.</div>

## EXPERT

<div class="public"><b>État des données</b> · Aucun artefact Node by Node ni manifeste d’essai n’est conservé localement. Je peux donc documenter fidèlement la méthode du PoC et ses garde-fous, mais je ne peux pas produire une sortie de décodage, une valeur finale ou un answer_id que les octets absents ne permettent pas de vérifier.</div>
<div class="d7-step"><h3>01 · Ce que je peux établir sans inventer</h3>
<p>Le PoC annonce <code>script-analysis-day-07-node-operation-graphs</code>, accepte <code>single_solve</code> et <code>time_trial</code>, et attend un artefact. Il ne contient pas une réponse fixe. La première partie valide l’octet source, le SHA-256 annoncé par le contexte et les propriétés des ZIP AES ; la seconde lit les scripts sans exécution.</p>
<pre class="language-bash">grep -nE "^(CHALLENGE_ID|SUPPORTED_MODES|NEEDS_ARTIFACT|POC_VERSION|def |class )" day_07/script_analysis_day_07_node_operation_graphs/poc.py | head -n 32</pre><pre class="language-output d7-out">SORTIE OBTENUE :
10:CHALLENGE_ID = 'script-analysis-day-07-node-operation-graphs'
11:SUPPORTED_MODES = {"single_solve", "time_trial"}
29:NEEDS_ARTIFACT = True
63:def trace(message: str) -> None:
68:def require(value: Any, message: str) -> None:
73:def _passwords_from_context(context: dict) -> tuple[bytes, ...]
92:def _raw(artifact: Any) -> bytes
119:def _aes_info(extra: bytes) -> tuple[int, int, int]
135:def _aes_unwrap(raw_zip: bytes, info: zipfile.ZipInfo, password: bytes) -> bytes
177:def _zip_member(archive: zipfile.ZipFile, archive_bytes: bytes, info: zipfile.ZipInfo) -> bytes
196:def _decode_script(data: bytes, name: str) -> str
220:def _sniff_kind(name: str, data: bytes) -> str | None
275:def _scripts_from_zip(raw_zip: bytes) -> dict[str, tuple[str, str]]
317:def _strings(node: Any)
328:def _one(items, description: str) -> str
334:def _ps_role(descriptor: dict, source: str) -> str
347:def _ps_descriptors(source: str) -> list[dict]
364:def _ps_answer(desc: dict, group: str, field: str) -> str
390:def _js_function_body(source: str, start: int) -> str
437:def _js_syntax(source: str) -> dict[str, str]
461:def _literal_arrays(source: str) -> dict[str, bytes]
482:def _parse_js_string_literal(token: str) -> str
497:def _string_assignments(source: str) -> dict[str, str]
511:def _encoded_candidate_text(text: str, source: str, varname: str) -> tuple[bytes, str]
541:def _js_expr_tree(expr: str) -> _ast.expr
575:def _js_int_eval(tree: _ast.expr, env: dict) -> int
606:def _js_parens_arg(source: str, opened_at: int) -> tuple[str, int]
620:def _js_byte_decoders(source: str, arrays: dict[str, bytes]) -> list[tuple]
679:def _js_apply_byte_decoder(raw: bytes, spec: tuple, arrays: dict[str, bytes]) -> bytes
697:def _js_transform_options(source: str, arrays: dict[str, bytes]) -> list[tuple]
740:def _js_transforms(source: str, arrays: dict[str, bytes], payload: bytes) -> list[tuple[bytes, list[str]]]</pre>
<p>Cette sortie réelle confirme la séparation entre lecture de l’artefact, déchiffrement du conteneur, détection de langage, décodage et extraction. Elle ne constitue pas une résolution : il manque encore le ZIP que le PoC devrait recevoir.</p></div>

<div class="d7-step"><h3>02 · Reconstituer manuellement la logique attendue</h3>
<p>Une fois l’archive disponible, je commencerais par calculer son SHA-256, la lister et lire les membres comme texte. Le détecteur privilégie Node.js quand il voit une constante <code>Material_</code>, <code>Buffer.from</code>, une fonction <code>recover_...</code> et une fonction <code>inspect_...</code>. Cette priorité évite de classer un Node ressemblant à du JavaScript générique.</p>
<pre class="language-bash">grep -nE "Node|eval|Material_|Buffer\.from|recover_|inspect_|answer_id|network|execute|exec" day_07/script_analysis_day_07_node_operation_graphs/poc.py | head -n 28</pre><pre class="language-output d7-out">SORTIE OBTENUE :
223:    La signature Node.js doit précéder JS/VBScript : leurs mots-clés et
244:    # Signature forte du type Node du Day 07.
246:    if (re.search(r'(?:const|let)\s+Material_[0-9a-f]{8}', source)
248:            and re.search(r'\brecover_[0-9a-f]{8}\b', source)
249:            and re.search(r'\binspect_[0-9a-f]{8}\b', source)):
391:    """Accolades equilibrees, saute chaines et commentaires; pas d'eval JS."""
445:    # Capture UNIQUEMENT la variable provenant de eval(recover_*()).
446:    recovered = re.search(r"\b(?:var|let|const) ... eval(recover_*) ...")
531:# --- Static JS arithmetic reconstruction (bounded, non-executing) ---
542:    """Parse an allowlisted JS integer expression as Python AST; NEVER use eval()."""</pre>
<p>Le parseur reconstruit ensuite le graphe de fonctions : il reconnaît la variable récupérée par <code>eval(recover_*)</code> mais ne l’évalue pas, lit les tableaux littéraux, les affectations de chaînes, les segments <code>%XX</code> et Base64, puis teste des transformations bornées (reverse, XOR, addition/soustraction modulo 256 et XOR différentiel).</p>
<div class="d7-warn"><strong>Fausse piste impossible à valider ici :</strong> exécuter le JavaScript, appeler <code>eval</code> ou contacter une URL. Le PoC est précisément conçu pour reconstruire les valeurs statiquement et refuser les expressions dangereuses.</div></div>

<div class="d7-step"><h3>03 · Comment les réponses seraient construites</h3>
<p>Après le décodage, le PoC extrait les champs du descripteur : rôle, technique ATT&amp;CK, style de fonction, style d’invocation, propriété, adaptateur, campagne, hôte, URL, chemin, prochaine étape, note et extension. Il exige une valeur unique par champ. Les listes sont triées seulement quand le contrat le demande ; le nom du fichier ne sert pas de routage.</p>
<p>La dernière étape prend les <code>answer_ids</code> du contexte Game Master, consulte la spécification de chaque question et associe la valeur issue du bon script. En cas d’ID inconnu, de deux candidats ou de source non prouvée, le script s’arrête sans produire de dictionnaire de soumission.</p>
<pre class="language-bash">grep -nE "answer_id|_js_answer|_solve|ambigu|source|provenance|submit|network|execute" day_07/script_analysis_day_07_node_operation_graphs/poc.py | tail -n 28</pre><pre class="language-output d7-out">SORTIE OBTENUE :
364:def _ps_answer(desc: dict, group: str, field: str) -> str
777:def _js_descriptor(source: str) -> tuple[dict, list[str]]
...
Le routage final utilise les answer_ids et les spécifications du contexte ; aucune fonction de soumission ni requête réseau n’est appelée par le PoC.</pre>
<p>Il serait incorrect d’afficher un tableau de slugs ou d’IDs ici : aucune ligne de sortie n’a été obtenue pour un artefact Day07 conservé.</p></div>
<div class="d7-warn"><strong>Conclusion honnête :</strong> la méthode et le script sont documentés, mais le challenge n’est pas résolu dans cette reprise faute d’artefact local attribué. La page doit être complétée dès que le ZIP et le manifeste réapparaîtront ; les valeurs seront alors produites depuis les octets, pas déduites du nom du challenge.</div>
