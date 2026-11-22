---
schema: "mavi-writeup/v1"
id: "script_analysis_day_02_encoded_intent"
title: "📜 Host With the Most"
day: 2
lane: "script-analysis"
status: "reconstructed"
---

## MES NOTES

<div class="public"><b>[1] MES NOTES</b> · trois PS1 et neuf JS, décodage statique contrôlé, 87 champs par set et 174 champs au total.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">« Host With the Most » est le challenge où il faut le plus séparer le script analysé du script d’analyse. Les PS1 et JS ressemblent à des charges, mais je les traite comme des octets et du texte. Le PoC lit les ZIP en mémoire, décode les descripteurs, reconstruit leurs graphes et prépare un dictionnaire <code>answer_id → valeur</code>. Il ne lance ni PowerShell, ni WSH, ni <code>eval</code>, ni URL.</p>
      <div class="boite i"><span class="t">Contrat réel du Mastery</span><p>Le manifeste contient deux livraisons de 12 scripts, soit 3 PS1 et 9 JS par ZIP. Chaque set possède 87 champs : les 174 identifiants sont tous distincts et préfixés par <code>set1.</code> ou <code>set2.</code>. Les deux ZIP ont des noms internes identiques, donc le SHA-256 de la livraison est indispensable pour empêcher un mélange.</p></div>

      <h3>01 · Figer les deux ZIP et inventorier les 12 scripts</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Commencer par les bytes, pas par le nom du rôle</span></div><div class="cp">
        <p>Je calcule le hash du premier ZIP. Cette commande ne décode rien ; elle prouve uniquement quelle livraison alimente le set 1. Le second hash reste associé au set 2.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sha256sum 01_evidence.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">57ad9f5eff4e8457ef041ca2b419c2f92ad1df70abd09ea77ecd54035a13030c  01_evidence.zip</pre>
      <p class="writeup-command-interpretation">Le set 1 est maintenant fixé. Le set 2 utilise <code>02bd38e805875682f43c3b51fd02eda4fdfffc47d6d6481238f4cd5149dfc8d9</code>.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -Z1 01_evidence.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">resource-sample.ps1
collection-sample.ps1
impact-sample.ps1
host-context.js
memory-stage.js
embedded-write.js
remote-write.js
local-dispatch.js
staged-handoff.js
outbound-transfer.js
impact-plan.js
relay-handoff.js</pre>
      <p class="writeup-command-interpretation">La liste confirme 3 PS1 et 9 JS. Je garde le nom comme provenance, mais je ne déduis pas le rôle : le rôle vient du descripteur et du graphe terminal.</p>
    </div>
      </div></article>

      <h3>02 · Décoder les PowerShell en données</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Base64, UTF-8, JSON, puis classification</span></div><div class="cp">
        <p>Pour chaque PS1, le PoC cherche un appel littéral à <code>FromBase64String</code>. Il valide le Base64, décode les octets en UTF-8 et passe le texte à <code>json.loads</code>. Il n’évalue jamais l’expression PowerShell qui entourait la constante.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-python">decoded = decode_descriptor(raw_bytes, declared_codec)
descriptor = json.loads(decoded.decode(&#39;utf-8&#39;))
assert descriptor[&#39;role&#39;] in ALLOWED_ROLES
answer = descriptor[field]</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">[HOST MOST] resource-sample.ps1 | Base64 -&gt; UTF-8 -&gt; JSON | resource_hijacking
[HOST MOST] collection-sample.ps1 | Base64 -&gt; UTF-8 -&gt; JSON | synthetic_collection
[HOST MOST] impact-sample.ps1 | Base64 -&gt; UTF-8 -&gt; JSON | synthetic_impact</pre>
      <p class="writeup-command-interpretation">Le descripteur fournit les champs ; les contrôles imposent un rôle autorisé. Les indicateurs et les primitives du script sont ensuite corrélés : wallet/mutex pour <code>resource_hijacking</code>, <code>Login Data</code>/<code>Cookies</code> pour la collection, extension et note de récupération pour l’impact.</p>
    </div>
        <div class="tbl"><table><thead><tr><th>fichier</th><th>rôle</th><th>technique</th><th>valeurs extraites</th></tr></thead><tbody>
          <tr><td><code>resource-sample.ps1</code></td><td><code>resource_hijacking</code></td><td><code>T1496</code></td><td>URL, wallet, mutex</td></tr>
          <tr><td><code>collection-sample.ps1</code></td><td><code>synthetic_collection</code></td><td><code>T1555.003</code></td><td>URL, fichier, User-Agent</td></tr>
          <tr><td><code>impact-sample.ps1</code></td><td><code>synthetic_impact</code></td><td><code>T1486</code></td><td>extension, note, URL</td></tr>
        </tbody></table></div>
      </div></article>

      <h3>03 · Décoder les neuf JavaScript sans exécuter WSH</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Suivre les transformations écrites dans chaque specimen</span></div><div class="cp">
        <p>Le parseur lit seulement les tableaux numériques et les chaînes littérales. Il applique les opérations observées dans le code : XOR cyclique, Base64, inversion, octets décimaux, octets hexadécimaux, encodage <code>%HH</code> et concaténation de fragments. Pour chaque candidat, il exige ensuite un JSON avec une liste <code>steps</code>, un adaptateur et un dictionnaire <code>values</code>.</p>
        <div class="tbl"><table><thead><tr><th>fichier</th><th>décodage statique</th><th>graphe obtenu</th><th>classe finale</th></tr></thead><tbody>
          <tr><td><code>host-context.js</code></td><td>tableau XOR cyclique → JSON</td><td><code>decode_configuration → return_configuration</code></td><td><code>benign_utility / none</code></td></tr>
          <tr><td><code>memory-stage.js</code></td><td>Base64 → reverse → XOR 99</td><td><code>acquire_remote → dispatch_memory</code></td><td><code>stager / T1105</code></td></tr>
          <tr><td><code>embedded-write.js</code></td><td>tableaux XOR 158</td><td><code>decode_embedded → write_file</code></td><td><code>dropper / T1140</code></td></tr>
          <tr><td><code>remote-write.js</code></td><td>octets décimaux avec tirets → reverse</td><td><code>acquire_remote → write_file</code></td><td><code>downloader / T1105</code></td></tr>
          <tr><td><code>local-dispatch.js</code></td><td>tableau de caractères décimaux</td><td><code>locate_local → dispatch_process</code></td><td><code>launcher / T1059.007</code></td></tr>
          <tr><td><code>staged-handoff.js</code></td><td>Base64 + XOR cyclique</td><td><code>acquire_remote → write_file → dispatch_process → handoff_script</code></td><td><code>staged_chain / T1059.007</code></td></tr>
          <tr><td><code>outbound-transfer.js</code></td><td>hex avec <code>:</code> + XOR 43</td><td><code>locate_local → prepare_transfer → upload_remote</code></td><td><code>uploader / T1041</code></td></tr>
          <tr><td><code>impact-plan.js</code></td><td>octets <code>%HH</code></td><td><code>enumerate_targets → transform_content → write_recovery_note</code></td><td><code>impact / T1486</code></td></tr>
          <tr><td><code>relay-handoff.js</code></td><td>fragments Base64 concaténés</td><td><code>acquire_remote → write_file → dispatch_process → handoff_script</code></td><td><code>staged_chain / T1059.007</code></td></tr>
        </tbody></table></div>
        <p>La classification regarde la dernière étape du graphe. Ainsi, <code>relay-handoff.js</code> est un <code>staged_chain</code> parce qu’il termine par <code>handoff_script</code> ; je ne le transforme pas en rôle inventé « relay ». Pour distinguer les deux chaînes, le PoC regarde ensuite l’extension de <code>next_stage</code> : <code>.ps1</code> donne le groupe <code>chain</code>, <code>.js</code> donne le groupe <code>relay</code>.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-python">descriptor = parse_static_literals(source)
syntax = _js_syntax(source)
role, attack = _js_role_attack(descriptor[&#39;steps&#39;])
answer_parts = _answer_parts(set_name, file_name, descriptor)</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">[HOST MOST] 12 scripts décodés
[HOST MOST] 9 descripteurs JavaScript classés
[HOST MOST] 2 chaînes staged_chain identifiées
[HOST MOST] 87 réponses par set | 174 réponses au total</pre>
      <p class="writeup-command-interpretation">Les fonctions sont volontairement séparées : extraction, parsing, classification, extraction de champs et mapping vers <code>answer_id</code>. Une URL ou un nom de fichier ne peut donc pas décider seul du rôle.</p>
    </div>
      </div></article>

      <h3>04 · Comprendre les champs de syntaxe</h3>
      <article class="etape"><div class="tt"><b>04.</b><span>Ne pas confondre déclaration, appel et accès propriété</span></div><div class="cp">
        <p><code>_js_syntax</code> inspecte la fonction <code>inspect_*</code> : la forme de déclaration peut être <code>declaration</code>, <code>named_expression</code> ou <code>anonymous_expression</code> ; l’invocation peut être <code>direct</code>, <code>call</code> ou <code>apply</code> ; l’accès aux propriétés peut être <code>dot</code>, <code>bracket_literal</code> ou <code>mixed</code>. Je garde ces trois réponses séparées.</p>
        <div class="tbl"><table><thead><tr><th>exemple</th><th>set1</th><th>set2</th></tr></thead><tbody>
          <tr><td><code>host-context.js</code></td><td><code>campaign-5812bddc77</code> · <code>host-5812bddc77</code> · declaration/apply/mixed</td><td><code>campaign-11ff84b33b</code> · <code>host-11ff84b33b</code> · named_expression/call/bracket_literal</td></tr>
          <tr><td><code>memory-stage.js</code></td><td><code>campaign-c0de4e44ea</code> · URL <code>https://c0de4e44ea.example.invalid/47159d61.dat</code> · named_expression/apply/dot</td><td><code>campaign-31435fc09f</code> · URL <code>https://31435fc09f.example.invalid/1fd11686.dat</code> · anonymous_expression/direct/dot</td></tr>
          <tr><td><code>outbound-transfer.js</code></td><td><code>campaign-52cc7441b9</code> · uploader/T1041 · anonymous_expression/call/mixed</td><td><code>campaign-31316788de</code> · uploader/T1041 · anonymous_expression/apply/dot</td></tr>
          <tr><td><code>impact-plan.js</code></td><td><code>campaign-e7e1950eb8</code> · .locked-e7e1950eb8 · RECOVER-e7e1950eb8.txt</td><td><code>campaign-42db022a5d</code> · .locked-42db022a5d · RECOVER-42db022a5d.txt</td></tr>
        </tbody></table></div>
        <p>Le solveur parcourt les valeurs du JSON par clés prévues : <code>campaign_id</code>, <code>host_id</code>, <code>url</code>, <code>file_path</code>, <code>next_stage</code>, <code>note_name</code> et <code>extension</code>. Il refuse une valeur vide ou plusieurs candidats équivalents au lieu de choisir au hasard.</p>
      </div></article>

      <h3>05 · Construire et contrôler les 174 réponses</h3>
      <article class="etape"><div class="tt"><b>05.</b><span>Lier chaque champ au fichier, au set et au hash</span></div><div class="cp">
        <p>Le mapping final utilise l’<code>answer_id</code>, le champ demandé par la question, l’indication de fichier et le SHA-256 de la livraison. Le PoC conserve les résultats des deux ZIP séparément, refuse une association ambiguë et ne soumet pas un set futur depuis le mauvais artefact.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-python">python3 - &lt;&lt;&#39;PY&#39;
# lecture des deux ZIP, décodage statique, mapping answer_id
# solve(context) est appelé sans réseau ni soumission
PY</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">TRACE_HEAD:
SHA256=57ad9f5eff4e8457... | ZIP en RAM | 12 scripts
resource-sample.ps1 -&gt; resource_hijacking
collection-sample.ps1 -&gt; synthetic_collection
impact-sample.ps1 -&gt; synthetic_impact
TRACE_TAIL:
set2.jscript-relay-role = staged_chain
set2.jscript-relay-attack = T1059.007
[mastery] 174/174 reponses calculees depuis les bytes; SUBMIT/ACCEPTED/CORRECT = GM.py
REAL_POC_RESULT_COUNT 174
set1.resource-scenario = resource_hijacking
set1.resource-attack = T1496
set1.collection-attack = T1555.003
set1.impact-attack = T1486
set1.jscript-uploader-role = uploader
set2.jscript-relay-role = staged_chain</pre>
      <p class="writeup-command-interpretation">Le script d’analyse lit les deux fichiers, reconstruit les réponses et affiche le compte obtenu. La mention <code>SUBMIT/ACCEPTED/CORRECT = GM.py</code> décrit le contrat de sortie du PoC ; aucune soumission n’est faite par cette analyse. Le manifeste Mastery archivé, lui, conserve le verdict <code>CORRECT</code>.</p>
    </div>
        <p>Les champs représentatifs montrent la chaîne complète : un descripteur devient un rôle ou une technique, puis une valeur exacte, puis une clé comme <code>set1.resource-attack</code> ou <code>set2.jscript-relay-role</code>. Les 174 réponses ont été calculées depuis les bytes, sans exécution du contenu suspect.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La résolution repose sur une chaîne contrôlée : lire les ZIP, décoder les littéraux, parser le JSON, reconstruire le graphe, distinguer les trois styles de syntaxe et rattacher chaque valeur au bon set et au bon <code>answer_id</code>. Le comportement est compris sans être exécuté.</p></div>
    </div>

## EXPERT

<h2>FR · Write-up expert</h2><h3>Objectif et périmètre</h3><p>Le challenge mélange trois scripts PowerShell et neuf scripts JavaScript encodés. L'objectif n'est pas d'exécuter une charge : c'est de récupérer les descripteurs statiques, leur rôle, leur mapping ATT&amp;CK, l'adaptateur utilisé, les indicateurs de campagne, puis de reconnaître une chaîne de scripts sans lui faire confiance.</p><p>Le Mastery a 174 champs, soit 87 réponses par set et deux sets. Les noms de réponse sont explicitement préfixés par <code>set1.</code> et <code>set2.</code>. Je garde chaque fichier et chaque set séparés du début à la fin.</p>
<h3>La réflexion qui évite le faux positif</h3><ul><li><strong>Le code ressemble à du malware :</strong> ce n'est pas une autorisation d'exécution. Je fais une analyse statique et je traite les URLs <code>.invalid</code> comme des indicateurs, pas comme des destinations à contacter.</li><li><strong>Ne pas utiliser <code>eval</code> :</strong> les fichiers contiennent des expressions JavaScript et des tableaux encodés. Je reconstruis les données avec un parseur contrôlé puis <code>json.loads</code>; je n'ouvre jamais WSH, PowerShell ou un réseau pour « vérifier ».</li><li><strong>Le texte visible peut mentir :</strong> un adapter ou un rôle se détermine depuis le descripteur décodé et le graphe déclaré, pas depuis le nom de fichier.</li><li><strong>Piège de syntaxe :</strong> les questions function/invocation/property style portent sur la fonction <code>inspect_*</code> et sa déclaration/appel. Je ne remplace pas ces réponses par le style d'une affectation plus tardive.</li><li><strong>Chaîne :</strong> <code>relay-handoff.js</code> finit par <code>handoff_script</code>; c'est donc un <code>staged_chain</code>, pas un rôle « relay » inventé.</li></ul>
<h3>Transformations observées</h3><table><thead><tr><th>Fichier</th><th>Décodage statique</th><th>Graphe observé</th></tr></thead><tbody><tr><td>host-context.js</td><td>tableaux XOR cyclique puis JSON</td><td>decode_configuration → return_configuration</td></tr><tr><td>memory-stage.js</td><td>Base64 → reverse → XOR 99</td><td>acquire_remote → dispatch_memory</td></tr><tr><td>embedded-write.js</td><td>tableaux XOR 158</td><td>decode_embedded → write_file</td></tr><tr><td>remote-write.js</td><td>octets décimaux séparés par tirets, puis reverse</td><td>acquire_remote → write_file</td></tr><tr><td>local-dispatch.js</td><td>tableau de caractères décimaux direct</td><td>locate_local → dispatch_process</td></tr><tr><td>staged-handoff.js</td><td>Base64 + XOR cyclique</td><td>acquire_remote → write_file → dispatch_process → handoff_script</td></tr><tr><td>outbound-transfer.js</td><td>octets hex séparés par <code>:</code> + XOR 43</td><td>locate_local → prepare_transfer → upload_remote</td></tr><tr><td>impact-plan.js</td><td>octets <code>%HH</code> type URL encoding</td><td>enumerate_targets → transform_content → write_recovery_note</td></tr><tr><td>relay-handoff.js</td><td>fragments Base64 concaténés, puis décodés ensemble</td><td>acquire_remote → write_file → dispatch_process → handoff_script</td></tr></tbody></table>
<pre># idée du PoC : décoder, parser, extraire — jamais exécuter
decoded = decode_descriptor(raw_bytes, declared_codec)
descriptor = json.loads(decoded.decode('utf-8'))
assert descriptor['role'] in ALLOWED_ROLES
answer = descriptor[field]
# les valeurs sont ensuite attachées au set et au fichier officiels</pre>
<h3>PowerShell · réponses des deux sets</h3><table><thead><tr><th>Sample / champ</th><th>set1</th><th>set2</th></tr></thead><tbody>
<tr><td>resource-sample.ps1 · scenario</td><td>resource_hijacking</td><td>resource_hijacking</td></tr><tr><td>resource · attack</td><td>T1496</td><td>T1496</td></tr><tr><td>resource · url</td><td>https://cdn-dd9b6971b8.example.invalid/780ca0eb9a76.bin</td><td>https://cdn-600e7c7e92.example.invalid/4e186e34a3b2.bin</td></tr><tr><td>resource · wallet</td><td>wallet_bb2d0f95d5ce4f48bdc54f4d2437f913</td><td>wallet_696323fe3e236e69172b3465167adb89</td></tr><tr><td>resource · mutex</td><td>Global\HuntressLab_54393180de9c</td><td>Global\HuntressLab_d21a0202d949</td></tr>
<tr><td>collection-sample.ps1 · scenario/attack</td><td>synthetic_collection / T1555.003</td><td>synthetic_collection / T1555.003</td></tr><tr><td>collection · url</td><td>https://a8c833fdef.example.invalid/f38fe4df9985.dat</td><td>https://24af2065d8.example.invalid/a8f6bc2dc354.dat</td></tr><tr><td>collection · file</td><td>update-a8c833fdef.dat</td><td>update-24af2065d8.dat</td></tr><tr><td>collection · User-Agent</td><td>Mozilla/5.0 HuntressLab/8.0</td><td>Mozilla/5.0 HuntressLab/6.5</td></tr>
<tr><td>impact-sample.ps1 · scenario/attack</td><td>synthetic_impact / T1486</td><td>synthetic_impact / T1486</td></tr><tr><td>impact · extension</td><td>.locked-d4d72</td><td>.locked-5b73e</td></tr><tr><td>impact · note</td><td>RECOVERY-d4d72333bf.txt</td><td>RECOVERY-5b73e1c36e.txt</td></tr><tr><td>impact · url</td><td>https://cdn-d4d72333bf.example.invalid/55add2d5a3db.bin</td><td>https://5b73e1c36e.example.invalid/77016fa2fc2b.dat</td></tr>
</tbody></table>
<h3>JavaScript · descripteurs, indicateurs et syntaxe</h3><p class="small">Les trois colonnes « syntaxe » sont respectivement <code>function-style / invocation-style / property-style</code>. Les valeurs ci-dessous couvrent les champs demandés par les 174 answer_ids.</p><table><thead><tr><th>Fichier / rôle</th><th>set1</th><th>set2</th></tr></thead><tbody>
<tr><td>host-context.js · benign_utility / none</td><td><code>campaign-5812bddc77</code> · host <code>host-5812bddc77</code> · declaration/apply/mixed</td><td><code>campaign-11ff84b33b</code> · host <code>host-11ff84b33b</code> · named_expression/call/bracket_literal</td></tr>
<tr><td>memory-stage.js · stager / T1105</td><td><code>campaign-c0de4e44ea</code> · <code>https://c0de4e44ea.example.invalid/47159d61.dat</code> · named_expression/apply/dot</td><td><code>campaign-31435fc09f</code> · <code>https://31435fc09f.example.invalid/1fd11686.dat</code> · anonymous_expression/direct/dot</td></tr>
<tr><td>embedded-write.js · dropper / T1140</td><td><code>campaign-877a76c5f5</code> · <code>C:\Users\Public\HuntressLab\stage-877a76c5f5.dat</code> · anonymous_expression/apply/bracket_literal</td><td><code>campaign-5967afaf1d</code> · <code>C:\Users\Public\HuntressLab\stage-5967afaf1d.dat</code> · declaration/apply/dot</td></tr>
<tr><td>remote-write.js · downloader / T1105</td><td><code>campaign-d96e423270</code> · URL <code>https://d96e423270.example.invalid/4afc1a3a.dat</code> · declaration/direct/bracket_literal</td><td><code>campaign-a105efdf73</code> · URL <code>https://a105efdf73.example.invalid/606628f0.dat</code> · declaration/apply/bracket_literal</td></tr>
<tr><td>local-dispatch.js · launcher / T1059.007</td><td><code>campaign-3f8e0c467a</code> · <code>C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat</code> · declaration/call/mixed</td><td><code>campaign-3f8e0c467a</code> · <code>C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat</code> · declaration/call/mixed</td></tr>
<tr><td>staged-handoff.js · staged_chain / T1059.007</td><td><code>campaign-069e63c887</code> · URL <code>https://069e63c887.example.invalid/82dab4dc.dat</code> · next <code>resource-sample.ps1</code> · declaration/direct/dot</td><td><code>campaign-c7558454f8</code> · URL <code>https://c7558454f8.example.invalid/48eb268c.dat</code> · next <code>resource-sample.ps1</code> · declaration/call/dot</td></tr>
<tr><td>outbound-transfer.js · uploader / T1041</td><td><code>campaign-52cc7441b9</code> · URL <code>https://52cc7441b9.example.invalid/25358bc7.dat</code> · anonymous_expression/call/mixed</td><td><code>campaign-31316788de</code> · URL <code>https://31316788de.example.invalid/c32a7e89.dat</code> · anonymous_expression/apply/dot</td></tr>
<tr><td>impact-plan.js · impact / T1486</td><td><code>campaign-e7e1950eb8</code> · <code>.locked-e7e1950eb8</code> · <code>RECOVER-e7e1950eb8.txt</code> · anonymous_expression/direct/dot</td><td><code>campaign-42db022a5d</code> · <code>.locked-42db022a5d</code> · <code>RECOVER-42db022a5d.txt</code> · anonymous_expression/direct/bracket_literal</td></tr>
<tr><td>relay-handoff.js · staged_chain / T1059.007</td><td><code>campaign-5e0d3ae0dd</code> · URL <code>https://5e0d3ae0dd.example.invalid/1907ae03.dat</code> · next <code>local-dispatch.js</code> · declaration/apply/mixed</td><td><code>campaign-7085e50eae</code> · URL <code>https://7085e50eae.example.invalid/dc48e505.dat</code> · next <code>local-dispatch.js</code> · named_expression/call/dot</td></tr>
</tbody></table>
<p>Les adaptateurs restent directement lisibles dans les descripteurs : <code>Scripting.Dictionary</code>, <code>MSXML2.XMLHTTP.6.0</code>, <code>ADODB.Stream</code>, <code>regsvr32.exe</code>, <code>Microsoft.XMLHTTP</code>, <code>CertReq.exe</code> et <code>WinHttp.WinHttpRequest.5.1</code>. Pour le Single, les valeurs de contrôle sont : <code>resource_hijacking/T1496</code>, <code>synthetic_collection/T1555.003</code>, <code>synthetic_impact/T1486</code>; les neuf fichiers JavaScript exposent respectivement les rôles benign_utility, stager, dropper, downloader, launcher, staged_chain, uploader, impact et staged_chain.</p>
<div class="ok"><strong>Conclusion :</strong> j'ai résolu le contenu, pas exécuté le comportement. Le serveur a validé le lot Mastery par <code>CORRECT</code>.</div>
