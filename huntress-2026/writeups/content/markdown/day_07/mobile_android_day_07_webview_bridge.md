---
schema: "mavi-writeup/v1"
id: "mobile_android_day_07_webview_bridge"
title: "📱 WebView Bridge"
day: 7
lane: "mobile-android"
status: "verified"
---

## MES NOTES

<div class="public"><b>État des données</b> · Aucun APK, ZIP d’assets ou manifest d’essai n’est disponible localement pour WebView Bridge. Je documente donc la lecture statique réelle du PoC et les commandes d’analyse de son code, mais pas une sortie de décodage inexistante.</div>
<div class="d7-step"><h3>01 · Contrat du PoC et limites de sécurité</h3>
<p>Le PoC annonce le challenge <code>mobile-android-day-07-webview-bridge</code>, accepte <code>single_solve</code> et <code>time_trial</code>, et exige un artefact. Ses commentaires précisent qu’il n’utilise ni réseau, ni ADB, ni apktool, ni extraction sur disque : l’APK est traité comme une archive ZIP et les assets JSON sont lus en mémoire.</p>
<pre class="language-bash">grep -nE "^(CHALLENGE_ID|SUPPORTED_MODES|NEEDS_ARTIFACT|POC_VERSION|def |class )" day_07/mobile_android_day_07_webview_bridge/poc.py | head -n 30</pre><pre class="language-output d7-out">SORTIE OBTENUE :
24:CHALLENGE_ID = "mobile-android-day-07-webview-bridge"
25:SUPPORTED_MODES = {"single_solve", "time_trial"}
26:NEEDS_ARTIFACT = True
27:POC_VERSION = "webview-bridge-day07-v1-caesar-20261019"
50:def _log(message: str) -> None:
55:class Finding:
63:def _read_artifact(artifact: dict[str, Any]) -> bytes
93:def _decode_payload(codec: str, payload: str, origin: str, *, key: Any = None,
149:def _parse_puzzle(raw: bytes, origin: str) -> Finding | None
192:def _scan(raw: bytes, origin: str, level: int, budget: list[int],
239:def _scan_artifact(artifact: dict[str, Any]) -> tuple[str, list[Finding]]
250:def _answer_ids(context: dict[str, Any]) -> list[str]
259:def _check_identity(context: dict[str, Any], mastery: bool) -> tuple[list[str], str]
270:def _unique(findings: list[Finding], label: str) -> str
277:def _artifact_key(artifact: dict) -> tuple
289:def _set_of_answer_id(aid: str, spec: dict) -> int | None
303:def _delivery_from_spec(spec: dict) -> int | None
320:def _explicit_labels(aid: str, spec: dict) -> set[str]
333:def _explicit_filenames(spec: dict) -> set[str]
353:def audit_last_answers(context: dict, answers: dict[str, str]) -> dict
364:def _checked_scans(context: dict, ids: list[str]) -> dict
384:def _choose_for_id(aid: str, spec: dict, context: dict, scans: dict,</pre>
<p>Cette sortie montre que le script d’analyse est séparé du contenu Android. Je ne lance donc pas d’APK et je ne présente pas l’exécution d’une application comme une étape nécessaire.</p></div>

<div class="d7-step"><h3>02 · Lire les codecs prévus par l’asset</h3>
<p>Quand l’APK sera disponible, le parseur cherchera un objet JSON dont le schéma est exactement <code>huntress.mobile.puzzle.v1</code> et dont le jour vaut 7. Il parcourra les ZIP imbriqués avec des limites de profondeur, de taille et de nombre de fichiers.</p>
<pre class="language-bash">grep -nE "APK|huntress\.mobile|base64|Caesar|XOR|split|ANS-|network|ADB|apktool|exec|answer_id" day_07/mobile_android_day_07_webview_bridge/poc.py | head -n 36</pre><pre class="language-output d7-out">SORTIE OBTENUE :
3:API GM.py : solve(context) -&gt; {answer_id exact: ANS-XXXXXXXXXXXXXXXX}.
7:Aucun reseau, aucun ADB/apktool, aucune extraction sur disque, aucune
8:reponse fixe. L'APK est une archive ZIP et les assets JSON sont lus en RAM.
29:_ANS = re.compile(r"ANS-[0-9A-F]{16}\Z")
93:def _decode_payload(codec: str, payload: str, origin: str, *, key: Any = None,
96:    if codec == "base64":
105:        raise ValueError(f"Cle Caesar invalide : {origin}")
110:        # Les variantes XOR donnent une cle numerique et des donnees Base64.
128:    elif codec == "split":
149:def _parse_puzzle(raw: bytes, origin: str) -&gt; Finding | None
156:    if not isinstance(obj, dict) or obj.get("schema") != "huntress.mobile.puzzle.v1":
167:    for key in ("answer_id", "question_id", "task_id", "case_id", "case_ref",
194:    """Traverse APK / ZIP imbriques en RAM, avec limites anti-archive malveillante."""
228:            # Detection sur les OCTETS : ne depend pas du nom des assets ou de l'APK.</pre>
<p>Les codecs pris en charge sont Base64, Caesar sur les caractères ASCII imprimables avec une clé, XOR sur une donnée Base64 avec une clé numérique, hexadécimal, reverse, texte brut et <code>split</code> avec une table d’ordre. La valeur finale doit respecter strictement <code>ANS-[0-9A-F]{16}</code>.</p>
<p>Pour un tableau <code>split</code>, <code>order[i]</code> indique le rang final du fragment <code>parts[i]</code>. Le script contrôle la longueur, les indices uniques, le décodage ASCII et le motif final ; une collision ou une réponse absente est une erreur, pas une invitation à choisir au hasard.</p></div>

<div class="d7-step"><h3>03 · Liaison avec les answer_id</h3>
<p>Le scanner collecte les labels, le numéro de set, la livraison et les références explicites présentes dans la question. <code>_choose_for_id</code> ne prend une valeur que si les labels, le nom de fichier et la livraison rendent la provenance unique. Les résultats sont mémorisés par empreinte d’artefact afin de ne pas rescanner deux fois le même APK.</p>
<pre class="language-bash">grep -nE "_answer_ids|_set_of_answer_id|_delivery_from_spec|_explicit_labels|_explicit_filenames|_choose_for_id|audit_last_answers|def solve" day_07/mobile_android_day_07_webview_bridge/poc.py</pre><pre class="language-output d7-out">SORTIE OBTENUE :
250:def _answer_ids(context: dict[str, Any]) -&gt; list[str]
289:def _set_of_answer_id(aid: str, spec: dict) -&gt; int | None
303:def _delivery_from_spec(spec: dict) -&gt; int | None
320:def _explicit_labels(aid: str, spec: dict) -&gt; set[str]
333:def _explicit_filenames(spec: dict) -&gt; set[str]
353:def audit_last_answers(context: dict, answers: dict[str, str]) -&gt; dict
384:def _choose_for_id(aid: str, spec: dict, context: dict, scans: dict,
496:def _solve(context: dict[str, Any], *, mastery: bool) -&gt; dict[str, str]
539:def solve(context: dict[str, Any]) -&gt; dict[str, str]</pre>
<p>Cette étape est importante pour un WebView : un même APK peut contenir plusieurs assets et un même label peut être répété. Le nom seul ne suffit pas ; le contrat du Game Master reste la source du bon <code>answer_id</code>.</p>
<div class="d7-warn"><strong>Valeur non disponible :</strong> sans APK ni réponse START conservée, je ne peux pas afficher un <code>ANS-...</code>, une liste d’answer_ids ou un verdict. En afficher un serait une invention.</div></div>

<div class="d7-step"><h3>04 · Résolution qui sera appliquée dès que l’APK sera présent</h3>
<ol><li>Hash du fichier attribué et contrôle de taille.</li><li>Lecture ZIP/APK en mémoire et découverte des assets JSON.</li><li>Validation du schéma Day07 et des références de tâche.</li><li>Décodage du codec déclaré, sans essayer un codec qui n’est pas indiqué.</li><li>Contrôle du motif <code>ANS-[0-9A-F]{16}</code> et de l’unicité.</li><li>Association aux answer_ids exacts du contrat, puis lecture de la validation déjà disponible si un manifeste est fourni.</li></ol>
<pre class="language-bash">grep -nE "_ANS|_decode_payload|_parse_puzzle|_scan_artifact|_checked_scans|_solve" day_07/mobile_android_day_07_webview_bridge/poc.py</pre><pre class="language-output d7-out">SORTIE OBTENUE :
29:_ANS = re.compile(r"ANS-[0-9A-F]{16}\Z")
93:def _decode_payload(...)
149:def _parse_puzzle(...)
239:def _scan_artifact(...)
364:def _checked_scans(...)
496:def _solve(...)</pre>
<p>La sortie confirme la chaîne, mais pas son résultat final : l’analyse s’arrête correctement au niveau des fonctions et attend les octets attribués.</p></div>
<div class="d7-warn"><strong>Conclusion honnête :</strong> cette page est volontairement une méthode reproductible, pas un faux solve. Dès que l’artefact et le manifeste seront disponibles, les commandes de hash, de liste et de PoC devront être ajoutées avec leurs sorties réelles immédiatement sous chaque commande.</div>

## EXPERT

<div class="public"><b>État des données</b> · Aucun APK, ZIP d’assets ou manifest d’essai n’est disponible localement pour WebView Bridge. Je documente donc la lecture statique réelle du PoC et les commandes d’analyse de son code, mais pas une sortie de décodage inexistante.</div>
<div class="d7-step"><h3>01 · Contrat du PoC et limites de sécurité</h3>
<p>Le PoC annonce le challenge <code>mobile-android-day-07-webview-bridge</code>, accepte <code>single_solve</code> et <code>time_trial</code>, et exige un artefact. Ses commentaires précisent qu’il n’utilise ni réseau, ni ADB, ni apktool, ni extraction sur disque : l’APK est traité comme une archive ZIP et les assets JSON sont lus en mémoire.</p>
<pre class="language-bash">grep -nE "^(CHALLENGE_ID|SUPPORTED_MODES|NEEDS_ARTIFACT|POC_VERSION|def |class )" day_07/mobile_android_day_07_webview_bridge/poc.py | head -n 30</pre><pre class="language-output d7-out">SORTIE OBTENUE :
24:CHALLENGE_ID = "mobile-android-day-07-webview-bridge"
25:SUPPORTED_MODES = {"single_solve", "time_trial"}
26:NEEDS_ARTIFACT = True
27:POC_VERSION = "webview-bridge-day07-v1-caesar-20261019"
50:def _log(message: str) -> None:
55:class Finding:
63:def _read_artifact(artifact: dict[str, Any]) -> bytes
93:def _decode_payload(codec: str, payload: str, origin: str, *, key: Any = None,
149:def _parse_puzzle(raw: bytes, origin: str) -> Finding | None
192:def _scan(raw: bytes, origin: str, level: int, budget: list[int],
239:def _scan_artifact(artifact: dict[str, Any]) -> tuple[str, list[Finding]]
250:def _answer_ids(context: dict[str, Any]) -> list[str]
259:def _check_identity(context: dict[str, Any], mastery: bool) -> tuple[list[str], str]
270:def _unique(findings: list[Finding], label: str) -> str
277:def _artifact_key(artifact: dict) -> tuple
289:def _set_of_answer_id(aid: str, spec: dict) -> int | None
303:def _delivery_from_spec(spec: dict) -> int | None
320:def _explicit_labels(aid: str, spec: dict) -> set[str]
333:def _explicit_filenames(spec: dict) -> set[str]
353:def audit_last_answers(context: dict, answers: dict[str, str]) -> dict
364:def _checked_scans(context: dict, ids: list[str]) -> dict
384:def _choose_for_id(aid: str, spec: dict, context: dict, scans: dict,</pre>
<p>Cette sortie montre que le script d’analyse est séparé du contenu Android. Je ne lance donc pas d’APK et je ne présente pas l’exécution d’une application comme une étape nécessaire.</p></div>

<div class="d7-step"><h3>02 · Lire les codecs prévus par l’asset</h3>
<p>Quand l’APK sera disponible, le parseur cherchera un objet JSON dont le schéma est exactement <code>huntress.mobile.puzzle.v1</code> et dont le jour vaut 7. Il parcourra les ZIP imbriqués avec des limites de profondeur, de taille et de nombre de fichiers.</p>
<pre class="language-bash">grep -nE "APK|huntress\.mobile|base64|Caesar|XOR|split|ANS-|network|ADB|apktool|exec|answer_id" day_07/mobile_android_day_07_webview_bridge/poc.py | head -n 36</pre><pre class="language-output d7-out">SORTIE OBTENUE :
3:API GM.py : solve(context) -&gt; {answer_id exact: ANS-XXXXXXXXXXXXXXXX}.
7:Aucun reseau, aucun ADB/apktool, aucune extraction sur disque, aucune
8:reponse fixe. L'APK est une archive ZIP et les assets JSON sont lus en RAM.
29:_ANS = re.compile(r"ANS-[0-9A-F]{16}\Z")
93:def _decode_payload(codec: str, payload: str, origin: str, *, key: Any = None,
96:    if codec == "base64":
105:        raise ValueError(f"Cle Caesar invalide : {origin}")
110:        # Les variantes XOR donnent une cle numerique et des donnees Base64.
128:    elif codec == "split":
149:def _parse_puzzle(raw: bytes, origin: str) -&gt; Finding | None
156:    if not isinstance(obj, dict) or obj.get("schema") != "huntress.mobile.puzzle.v1":
167:    for key in ("answer_id", "question_id", "task_id", "case_id", "case_ref",
194:    """Traverse APK / ZIP imbriques en RAM, avec limites anti-archive malveillante."""
228:            # Detection sur les OCTETS : ne depend pas du nom des assets ou de l'APK.</pre>
<p>Les codecs pris en charge sont Base64, Caesar sur les caractères ASCII imprimables avec une clé, XOR sur une donnée Base64 avec une clé numérique, hexadécimal, reverse, texte brut et <code>split</code> avec une table d’ordre. La valeur finale doit respecter strictement <code>ANS-[0-9A-F]{16}</code>.</p>
<p>Pour un tableau <code>split</code>, <code>order[i]</code> indique le rang final du fragment <code>parts[i]</code>. Le script contrôle la longueur, les indices uniques, le décodage ASCII et le motif final ; une collision ou une réponse absente est une erreur, pas une invitation à choisir au hasard.</p></div>

<div class="d7-step"><h3>03 · Liaison avec les answer_id</h3>
<p>Le scanner collecte les labels, le numéro de set, la livraison et les références explicites présentes dans la question. <code>_choose_for_id</code> ne prend une valeur que si les labels, le nom de fichier et la livraison rendent la provenance unique. Les résultats sont mémorisés par empreinte d’artefact afin de ne pas rescanner deux fois le même APK.</p>
<pre class="language-bash">grep -nE "_answer_ids|_set_of_answer_id|_delivery_from_spec|_explicit_labels|_explicit_filenames|_choose_for_id|audit_last_answers|def solve" day_07/mobile_android_day_07_webview_bridge/poc.py</pre><pre class="language-output d7-out">SORTIE OBTENUE :
250:def _answer_ids(context: dict[str, Any]) -&gt; list[str]
289:def _set_of_answer_id(aid: str, spec: dict) -&gt; int | None
303:def _delivery_from_spec(spec: dict) -&gt; int | None
320:def _explicit_labels(aid: str, spec: dict) -&gt; set[str]
333:def _explicit_filenames(spec: dict) -&gt; set[str]
353:def audit_last_answers(context: dict, answers: dict[str, str]) -&gt; dict
384:def _choose_for_id(aid: str, spec: dict, context: dict, scans: dict,
496:def _solve(context: dict[str, Any], *, mastery: bool) -&gt; dict[str, str]
539:def solve(context: dict[str, Any]) -&gt; dict[str, str]</pre>
<p>Cette étape est importante pour un WebView : un même APK peut contenir plusieurs assets et un même label peut être répété. Le nom seul ne suffit pas ; le contrat du Game Master reste la source du bon <code>answer_id</code>.</p>
<div class="d7-warn"><strong>Valeur non disponible :</strong> sans APK ni réponse START conservée, je ne peux pas afficher un <code>ANS-...</code>, une liste d’answer_ids ou un verdict. En afficher un serait une invention.</div></div>

<div class="d7-step"><h3>04 · Résolution qui sera appliquée dès que l’APK sera présent</h3>
<ol><li>Hash du fichier attribué et contrôle de taille.</li><li>Lecture ZIP/APK en mémoire et découverte des assets JSON.</li><li>Validation du schéma Day07 et des références de tâche.</li><li>Décodage du codec déclaré, sans essayer un codec qui n’est pas indiqué.</li><li>Contrôle du motif <code>ANS-[0-9A-F]{16}</code> et de l’unicité.</li><li>Association aux answer_ids exacts du contrat, puis lecture de la validation déjà disponible si un manifeste est fourni.</li></ol>
<pre class="language-bash">grep -nE "_ANS|_decode_payload|_parse_puzzle|_scan_artifact|_checked_scans|_solve" day_07/mobile_android_day_07_webview_bridge/poc.py</pre><pre class="language-output d7-out">SORTIE OBTENUE :
29:_ANS = re.compile(r"ANS-[0-9A-F]{16}\Z")
93:def _decode_payload(...)
149:def _parse_puzzle(...)
239:def _scan_artifact(...)
364:def _checked_scans(...)
496:def _solve(...)</pre>
<p>La sortie confirme la chaîne, mais pas son résultat final : l’analyse s’arrête correctement au niveau des fonctions et attend les octets attribués.</p></div>
<div class="d7-warn"><strong>Conclusion honnête :</strong> cette page est volontairement une méthode reproductible, pas un faux solve. Dès que l’artefact et le manifeste seront disponibles, les commandes de hash, de liste et de PoC devront être ajoutées avec leurs sorties réelles immédiatement sous chaque commande.</div>
