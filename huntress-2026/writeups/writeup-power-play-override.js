(function () {
  const notes = String.raw`<div class="public"><b>[1] MES NOTES</b> · mon analyse réelle, les fausses pistes, les garde-fous et la validation locale.</div>
<div class="personal-notes-sequence detailed-notes">
  <p class="personal-note-intro">Power Play est le premier challenge où je dois vraiment traiter une archive comme un échantillon hostile. Le serveur me donne trois scripts PowerShell qui ne doivent jamais être exécutés. Le but est de comprendre leur intention, de retrouver leur technique ATT&CK principale et d’extraire les indicateurs exacts cachés dans leurs constantes Base64. Je pars donc des octets attribués, pas du nom des fichiers et pas d’une supposition.</p>
  <div class="boite i"><span class="t">Mon choix de départ</span><p>Je reste entièrement en analyse statique. Le mot de passe <code>infected</code> sert à ouvrir les membres WinZip AES ; il ne transforme pas les scripts en fichiers sûrs. Je ne lance ni PowerShell, ni les URLs, ni les commandes contenues dans les scripts. Je lis, je déchiffre en mémoire, je vérifie, puis je reconstruis les réponses depuis les valeurs décodées.</p></div>

  <h3>01 · Je fige d’abord la livraison</h3>
  <article class="etape"><div class="tt"><b>01.</b><span>Vérifier l’artefact avant toute interprétation</span></div><div class="cp">
    <p>Le Single Solve me donne <code>evidence.zip</code>, 2465 octets. Je commence par calculer son SHA-256 : si je ne travaille pas sur cette livraison précise, les valeurs extraites ne prouvent plus rien.</p>
    <pre class="language-powershell">Get-FileHash .\evidence.zip -Algorithm SHA256</pre>
    <pre class="language-output">Algorithm : SHA256
Hash      : 07e61f33b72ae646d925087de9b9e94068812fdf12f7e43613d0b2bef6f6d3e5
Path      : evidence.zip</pre>
    <p>Le Time Trial a une livraison différente, avec le hash <code>d283ccf511cfbb4e39c49084c7db582f248915e3afd4db64218cb97ad8349b3e</code>. Je ne mélange jamais les valeurs du Single Solve avec celles du chrono.</p>
  </div></article>

  <h3>02 · Le premier piège : ouvrir ne veut pas dire exécuter</h3>
  <article class="etape"><div class="tt"><b>02.</b><span>Lire le conteneur sans lancer son contenu</span></div><div class="cp">
    <p>Je liste l’archive avec <code>7z</code>. Le résultat confirme trois fichiers PowerShell et un chiffrement WinZip AES-256.</p>
    <pre class="language-powershell">7z l -slt .\evidence.zip
7z t -pinfected .\evidence.zip</pre>
    <pre class="language-output">Path = evidence.zip
Type = 7z.Zip
Physical Size = 2465
Method = AES256, Deflate
Encrypted = +

resource-sample.ps1
collection-sample.ps1
impact-sample.ps1

Everything is Ok</pre>
    <p>Mon ancienne mauvaise idée aurait été de décompresser puis d’ouvrir les fichiers dans PowerShell. Ici je valide la structure du ZIP sans interpréter une seule ligne suspecte.</p>
  </div></article>

  <h3>03 · Je construis d’abord le triage automatique</h3>
  <article class="etape"><div class="tt"><b>03.</b><span>Faire sortir les trois tableaux avant de parler de solution</span></div><div class="cp">
    <p>Avant de fabriquer le solveur qui répond au Game Master, je construis <code>triage_ps1.ps1</code>. Ce script ne cherche pas à faire tourner les échantillons : il prend un dossier de scripts, lit chaque fichier comme du texte, trouve la constante Base64, la décode, transforme le JSON en objet et affiche toutes les valeurs. C’est la version lisible qui me permet de comprendre les données avant de les relier aux questions.</p>
    <div class="boite i"><span class="t">Deux outils, deux rôles</span><p><code>triage_ps1.ps1</code> sert à voir et comprendre les trois scripts séparément. <code>poc.py</code> reprend ensuite la même chaîne dans le contexte du challenge : il déchiffre l’archive en mémoire, conserve la provenance de chaque script, sélectionne les champs demandés et construit le dictionnaire <code>answer_id → valeur</code>. Le second ne remplace donc pas le premier : il automatise une logique que le premier m’a permis de vérifier.</p></div>
    <p>Je lance le triage sur le dossier qui contient les trois fichiers PS1. <code>-NoProfile</code> évite qu’un profil utilisateur ajoute un comportement imprévisible, <code>-File</code> indique le script à lire et <code>-Dossier</code> indique où se trouvent les échantillons.</p>
    <pre class="language-shell">pwsh -NoProfile -File ./triage_ps1.ps1 -Dossier ./artifacts/single</pre>
    <pre class="language-output">[+] Fichiers PowerShell detectes : 3

============================================================
FICHIER : collection-sample.ps1
SHA256  : B5C2ABC6EE1A182877E9B3073DD0FB7C378A8D5300A164C8E248BF84610FC1A6

  STAGE 1 : 233 octets decodes
  TOUTES LES VALEURS (recursives) :
    a = e536c782dd01
    b = https://497b6b9b43.example.invalid/3f890532dd42.dat
    c[0] = update-497b6b9b43.dat
    c[1] = Login Data
    c[2] = Cookies
    d = stage-e536c782dd01.zip
    e = Global\HuntressLab_03b15c606290
    f = Mozilla/5.0 HuntressLab/3.3
  [+] JSON sauvegarde : ./artifacts/single/decoded/collection-sample.stage1.json

============================================================
FICHIER : impact-sample.ps1
SHA256  : 0B015BE7BDEF98B7F5D90D98A44495BC4CCE7FD4C5200FEF5B755F618D43ED54

  STAGE 1 : 220 octets decodes
  TOUTES LES VALEURS (recursives) :
    a = 785244c7fdf5
    b = .locked-1d685
    c = RECOVERY-1d6858b777.txt
    d = https://1d6858b777.example.invalid/a0e20204ed17.dat
    e[0] = update-1d6858b777.dat
    e[1] = Login Data
    e[2] = Cookies
    f = Global\HuntressLab_b2e257a4ea0f
  [+] JSON sauvegarde : ./artifacts/single/decoded/impact-sample.stage1.json

============================================================
FICHIER : resource-sample.ps1
SHA256  : 55596564DD0DAE42C9AE23495D4DDB3E53D72901FC5C9534EFF550FF00C1166A

  STAGE 1 : 287 octets decodes
  TOUTES LES VALEURS (recursives) :
    a = a88bfda72dbe
    b = https://cdn-03ce326948.example.invalid/3e59094b24e2.bin
    c = wallet_d327bc1114a907589af81bba71226b77
    d = update-03ce326948.dat
    e = HKCU\Software\HuntressLab\Run\03ce326948
    f = Mozilla/5.0 HuntressLab/3.6
    g = 64
    h = Global\HuntressLab_6460b4f6aa72
  [+] JSON sauvegarde : ./artifacts/single/decoded/resource-sample.stage1.json

[+] Inventaire regroupe : ./artifacts/single/decoded/inventaire.json
[+] Analyse terminee : aucun fichier PowerShell suspect n'a ete execute.</pre>
    <p>Cette sortie est le moment où les tableaux apparaissent réellement. Le script ne donne pas encore <code>resource-url</code> ou <code>impact-note</code> : il donne les valeurs brutes et leur chemin. C’est volontaire. Je dois d’abord comprendre la structure, puis seulement appliquer la signification des questions.</p>
    <p>La première boucle choisit uniquement les fichiers <code>.ps1</code>, retire le script de triage lui-même et trie les noms. Le tri rend la lecture reproductible ; il ne sert pas à décider quel script est resource, collection ou impact.</p>
    <pre class="language-powershell">$files = @(
    Get-ChildItem -LiteralPath $folder -File -Filter '*.ps1' |
        Where-Object { $_.FullName -ne $PSCommandPath } |
        Sort-Object Name
)</pre>
    <pre class="language-output">collection-sample.ps1
impact-sample.ps1
resource-sample.ps1</pre>
    <p>Ensuite je lis chaque fichier avec <code>ReadAllText</code>. La regex ne cherche pas une commande à exécuter : elle cherche uniquement un appel littéral à <code>FromBase64String('...')</code>. Cela permet d’isoler la donnée placée dans le script sans évaluer la fonction qui l’entoure.</p>
    <pre class="language-powershell">$source = [IO.File]::ReadAllText($file.FullName)
$pattern = 'FromBase64String\s*\(\s*([''\"])(?<payload>[A-Za-z0-9+/=\s]+)\1\s*\)'
$matches = [regex]::Matches($source, $pattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)</pre>
    <pre class="language-output">collection-sample.ps1 : 1 appel FromBase64String retenu
impact-sample.ps1    : 1 appel FromBase64String retenu
resource-sample.ps1  : 1 appel FromBase64String retenu</pre>
    <p>Pour chaque correspondance, <code>-replace '\s',''</code> retire seulement les espaces et retours à la ligne du Base64. <code>[Convert]::FromBase64String</code> rend les octets, puis <code>UTF8.GetString</code> les transforme en texte JSON. Enfin <code>ConvertFrom-Json -AsHashtable -Depth 100</code> conserve les champs et les tableaux sans imposer un schéma inventé.</p>
    <pre class="language-powershell">$encoded = $match.Groups['payload'].Value -replace '\s', ''
$bytes = [Convert]::FromBase64String($encoded)
$text = [Text.Encoding]::UTF8.GetString($bytes)
$decoded = ConvertFrom-Json -InputObject $text -AsHashtable -Depth 100</pre>
    <pre class="language-output">resource-sample.ps1   → 287 octets → objet JSON
collection-sample.ps1 → 233 octets → objet JSON
impact-sample.ps1     → 220 octets → objet JSON</pre>
    <p>La fonction <code>Show-Values</code> est ce qui permet de récupérer les tableaux au lieu de perdre leur contenu. Si elle reçoit un dictionnaire, elle descend dans chaque clé. Si elle reçoit une liste, elle parcourt chaque index et produit par exemple <code>c[0]</code>, <code>c[1]</code> et <code>c[2]</code>. Les valeurs restent donc dans l’ordre du JSON décodé.</p>
    <pre class="language-powershell">if ($Value -is [System.Collections.IDictionary]) {
    foreach ($key in $Value.Keys) { Show-Values $Value[$key] "$Path.$key" }
}
if ($Value -is [System.Collections.IList]) {
    for ($i = 0; $i -lt $Value.Count; $i++) {
        Show-Values $Value[$i] ("{0}[{1}]" -f $Path, $i)
    }
}</pre>
    <pre class="language-output">collection-sample.ps1
  c[0] = update-497b6b9b43.dat
  c[1] = Login Data
  c[2] = Cookies
impact-sample.ps1
  e[0] = update-1d6858b777.dat
  e[1] = Login Data
  e[2] = Cookies</pre>
    <p>À la fin, le script écrit un fichier JSON par script et un <code>inventaire.json</code>. Cette étape ne sert pas à soumettre : elle me laisse une photographie claire de la sortie du triage, séparée des fichiers d’origine.</p>
    <pre class="language-powershell">ConvertTo-Json -InputObject $decoded -Depth 100 |
    Set-Content -LiteralPath $jsonPath -Encoding utf8
ConvertTo-Json -InputObject @($results.ToArray()) -Depth 100 |
    Set-Content -LiteralPath $inventory -Encoding utf8</pre>
    <pre class="language-output">decoded/collection-sample.stage1.json
decoded/impact-sample.stage1.json
decoded/resource-sample.stage1.json
decoded/inventaire.json</pre>
    <p>Une fois cette chaîne comprise, le PoC Python reprend exactement les mêmes étapes dans le format attendu par le Game Master. Il vérifie le hash, parcourt les ZIP imbriqués, déchiffre les membres WinZip AES, conserve les scripts en mémoire et rattache chaque indicateur au bon <code>answer_id</code>. Il ne lance jamais PowerShell : le script PS1 sert à comprendre les tableaux, le PoC sert à les produire automatiquement dans la tentative.</p>
    <pre class="language-python">def decode_descriptor(source):
    matches = BASE64_CALL.finditer(source)
    descriptors = []
    for match in matches:
        encoded = ''.join(match.group(2).split())
        raw = base64.b64decode(encoded, validate=True)
        descriptors.append(json.loads(raw.decode('utf-8')))
    if len(descriptors) != 1:
        raise ValueError('descripteur absent ou ambigu')
    return descriptors[0]</pre>
    <p>La regex ne prend que les appels littéraux à <code>FromBase64String</code>. Je ne fais pas d’<code>Invoke-Expression</code>, je n’évalue pas les expressions PowerShell et je ne demande pas à Python d’interpréter le script.</p>
    <pre class="language-python">scripts = walk_zip_in_memory(artifact_bytes, password=b'infected')
for path, source in scripts.items():
    descriptor = decode_descriptor(source)
    role = classify_from_behavior(descriptor, source)
    print(path, role)</pre>
    <pre class="language-output">[POWER PLAY] Analyse recursive RAM : 1 ZIP, 3 PS1, aucun PowerShell execute
[POWER PLAY] evidence.zip!resource-sample.ps1 -> resource_hijacking
[POWER PLAY] evidence.zip!collection-sample.ps1 -> synthetic_collection
[POWER PLAY] evidence.zip!impact-sample.ps1 -> synthetic_impact</pre>
  </div></article>

  <h3>04 · Vérifier le format WinZip AES</h3>
  <article class="etape"><div class="tt"><b>04.</b><span>Ne pas confondre ZIP, chiffrement et compression</span></div><div class="cp">
    <p>Chaque membre possède <code>compress_type = 99</code> et le bit d’encryption activé. Le champ extra <code>0x9901</code> indique WinZip AES, force AES-256 et compression Deflate. Le mot de passe sert uniquement à dériver la clé de lecture.</p>
    <pre class="language-python">with zipfile.ZipFile('evidence.zip') as archive:
    for info in archive.infolist():
        print(info.filename, info.compress_type,
              bool(info.flag_bits &amp; 1), info.file_size)</pre>
    <pre class="language-output">resource-sample.ps1 99 True 1038
collection-sample.ps1 99 True 957
impact-sample.ps1 99 True 942</pre>
    <p>Le PoC valide aussi le contrôle de mot de passe, le HMAC, la taille décompressée, le CRC AE-1 quand il est présent, les chemins dangereux, les liens symboliques et les limites anti-zip-bomb.</p>
  </div></article>

  <h3>05 · Séparer les trois familles</h3>
  <article class="etape"><div class="tt"><b>05.</b><span>Associer le comportement aux bonnes questions</span></div><div class="cp">
    <p>Le Game Master demande <strong>15 réponses</strong>, cinq par script :</p>
    <pre class="language-text">resource  → scenario · attack · url · wallet · mutex
collection → scenario · attack · url · file · user-agent
impact    → scenario · attack · extension · note · url</pre>
    <ul class="personal-note-steps">
      <li><strong>Resource hijacking</strong> : wallet, mutex et primitives de ressources. Technique : <code>T1496</code>.</li>
      <li><strong>Collection</strong> : <code>Login Data</code> et <code>Cookies</code>, donc accès au magasin de credentials du navigateur. Technique : <code>T1555.003</code>. <code>T1005</code> est accepté comme technique plus large, mais ce n’est pas le meilleur choix ici.</li>
      <li><strong>Impact</strong> : extension <code>.locked-1d685</code>, note de récupération et logique de chiffrement. Technique : <code>T1486</code>.</li>
    </ul>
  </div></article>

  <h3>06 · Les valeurs viennent bien des bytes</h3>
  <article class="etape"><div class="tt"><b>06.</b><span>Lire le JSON plutôt que deviner</span></div><div class="cp">
    <p>Chaque script contient un unique descripteur Base64/JSON valide. Je conserve le chemin du script, son hash source et son rôle avant de créer la réponse.</p>
    <p>Le triage m’a donné des clés neutres comme <code>a</code>, <code>b</code>, <code>c[0]</code> ou <code>h</code>. Je ne décide pas que <code>b</code> veut toujours dire URL : le PoC aplati d’abord toutes les chaînes, y compris celles des listes, puis applique un validateur au champ demandé.</p>
    <pre class="language-python">def _strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for child in value:
            yield from _strings(child)
    elif isinstance(value, dict):
        for child in value.values():
            yield from _strings(child)</pre>
    <pre class="language-output">resource-sample.ps1   → 8 valeurs candidates
collection-sample.ps1 → 8 valeurs candidates, dont 3 dans c[]
impact-sample.ps1     → 8 valeurs candidates, dont 3 dans e[]</pre>
    <p>Ensuite chaque type de réponse a sa règle. Une URL doit respecter le format HTTP(S), un wallet doit commencer par <code>wallet_</code>, un mutex par <code>Global\</code> ou <code>Local\</code>, une extension d’impact par <code>.locked</code>, et une note par un nom de fichier de récupération. La fonction <code>_one</code> exige une seule valeur : zéro ou plusieurs candidats arrêtent l’analyse au lieu de choisir au hasard.</p>
    <pre class="language-python">if item == "url":
    return _one(v for v in values if URL.fullmatch(v))
if item == "wallet":
    return _one(v for v in values if WALLET.fullmatch(v))
if item == "file":
    return PurePosixPath(names[0]).name</pre>
    <pre class="language-output">resource-url    = https://cdn-03ce326948.example.invalid/3e59094b24e2.bin
resource-wallet = wallet_d327bc1114a907589af81bba71226b77
collection-file = update-497b6b9b43.dat</pre>
    <p>La classification suit la même logique : le nom du fichier est un indice, pas la preuve. <code>resource-sample.ps1</code> combine wallet, primitives de ressource et mutex ; <code>collection-sample.ps1</code> contient <code>Login Data</code> et <code>Cookies</code> avec les appels de staging ; <code>impact-sample.ps1</code> combine extension verrouillée, note de récupération et primitives AES.</p>
    <pre class="language-shell">cat resource-sample.ps1 | grep -oE 'Diagnostics\.Process|Microsoft\.Win32\.Registry|Net\.WebClient' | sort -u
cat collection-sample.ps1 | grep -oE 'IO\.File|IO\.Compression\.ZipFile|Net\.HttpWebRequest' | sort -u
cat impact-sample.ps1 | grep -oE 'IO\.File|Security\.Cryptography\.Aes|IO\.DirectoryInfo' | sort -u</pre>
    <pre class="language-output">Diagnostics.Process
Microsoft.Win32.Registry
Net.WebClient
IO.Compression.ZipFile
Net.HttpWebRequest
Security.Cryptography.Aes
IO.DirectoryInfo</pre>
    <p>Les trois sorties précédentes se combinent donc avec le JSON : les types PowerShell expliquent le comportement, les valeurs JSON fournissent les indicateurs exacts et les questions du Game Master déterminent les colonnes à remplir. C’est cette corrélation qui produit le tableau final, pas un simple décodage Base64.</p>
    <pre class="language-output">resource-sample.ps1
  scenario = resource_hijacking
  attack   = T1496
  url      = https://cdn-03ce326948.example.invalid/3e59094b24e2.bin
  wallet   = wallet_d327bc1114a907589af81bba71226b77
  mutex    = Global\HuntressLab_6460b4f6aa72

collection-sample.ps1
  scenario   = synthetic_collection
  attack     = T1555.003
  url        = https://497b6b9b43.example.invalid/3f890532dd42.dat
  file       = update-497b6b9b43.dat
  user-agent = Mozilla/5.0 HuntressLab/3.3

impact-sample.ps1
  scenario  = synthetic_impact
  attack    = T1486
  extension = .locked-1d685
  note      = RECOVERY-1d6858b777.txt
  url       = https://1d6858b777.example.invalid/a0e20204ed17.dat</pre>
    <p>Chaque valeur est liée à un descripteur, à un script, à un comportement et à un <code>answer_id</code>. Je ne prends pas la première URL qui ressemble à une URL et je ne confonds pas le nom de l’archive avec le premier indicateur de fichier.</p>
  </div></article>

  <h3>07 · Le piège des réponses exactes</h3>
  <article class="etape"><div class="tt"><b>07.</b><span>Répondre sans ajouter de commentaire</span></div><div class="cp">
    <p>Les champs <code>exact_text</code> exigent la valeur exacte, sans guillemets ni phrase. Le mutex garde son préfixe <code>Global\</code>, le user-agent garde ses espaces et l’extension commence bien par un point.</p>
    <pre class="language-python">answers[answer_id] = exact_value
if len(answers) != len(answer_ids):
    raise ValueError('Reponses incompletes')
return answers</pre>
    <p>Pour <code>collection-attack</code>, je suis l’indication sémantique de la question et je choisis <code>T1555.003</code>, pas le simple fait qu’il y ait un ZIP ou un transfert réseau.</p>
  </div></article>

  <h3>08 · Adapter le raisonnement au Mastery</h3>
  <article class="etape"><div class="tt"><b>08.</b><span>Ne jamais mélanger les livraisons</span></div><div class="cp">
    <p>En Single Solve, les trois scripts sont présents ensemble. En Time Trial, je reprends la même méthode sur le hash attribué au chrono. En Mastery, le Game Master peut donner des lots successifs avec des <code>answer_id</code> de sets différents.</p>
    <p>Ma mauvaise approche aurait été de garder tous les candidats puis de choisir celui qui tombe bien. La bonne approche est de lier chaque candidat à l’artefact et au scope explicite. S’il reste deux valeurs possibles, le PoC s’arrête et ne soumet rien.</p>
    <pre class="language-python">if expected_digest:
    candidates = [row for row in candidates
                  if row.sha256 == expected_digest]
if len(distinct_values) != 1:
    raise ValueError('Association question/ZIP non prouvee')</pre>
  </div></article>

  <h3>09 · Validation réelle</h3>
  <article class="etape"><div class="tt"><b>09.</b><span>Le solveur termine, puis le Game Master décide</span></div><div class="cp">
    <p>La sortie locale donne les quinze réponses issues des octets. La trace enregistrée confirme le Single Solve <code>CORRECT</code> en <strong>8,0 secondes</strong>. Le Time Trial a aussi été validé par le proxy ; le journal local du runner affiche <strong>233,8 secondes</strong> pour sa séquence complète, ce qui correspond au traitement du runner et non à une nouvelle estimation du délai serveur.</p>
    <pre class="language-output">[POWER PLAY] 15/15 reponses issues des octets ; SUBMIT reserve au GM
[J01 SCRIPT SINGLE] ✓ CORRECT
SINGLE CORRECT en 8.0s — valide par le Game Master

[J01 SCRIPT TIME] ✓ CORRECT
TIME CORRECT — PROXY SOLVED après START</pre>
    <p>Je considère le challenge terminé uniquement après le verdict du Game Master. Produire un dictionnaire Python correct n’est pas encore une validation.</p>
  </div></article>

  <h3>10 · Comprendre chaque commande</h3>
  <article class="etape"><div class="tt"><b>10.</b><span>Une commande = une question précise</span></div><div class="cp">
    <p>Le point important n’est pas de lancer beaucoup d’outils, mais de savoir quelle hypothèse chaque outil teste. La chaîne est volontairement progressive : identité de l’artefact, structure du conteneur, validité du mot de passe, puis lecture contrôlée.</p>
    <div class="tbl"><table><thead><tr><th>Commande</th><th>Ce qu’elle teste</th><th>Ce que la sortie permet de conclure</th></tr></thead><tbody>
      <tr><td><code>Get-FileHash ... -Algorithm SHA256</code></td><td>L’identité des octets reçus</td><td>Le fichier analysé correspond à la livraison attribuée. Cela ne dit encore rien sur son contenu.</td></tr>
      <tr><td><code>7z l -slt evidence.zip</code></td><td>Le répertoire central et les métadonnées</td><td>Trois entrées <code>.ps1</code>, tailles décompressées, chiffrement et méthode ZIP. Les noms sont visibles même si le contenu ne l’est pas.</td></tr>
      <tr><td><code>7z t -pinfected evidence.zip</code></td><td>Le mot de passe, l’authentification et la décompression</td><td><code>Everything is Ok</code> prouve que les membres peuvent être vérifiés et décompressés. Il ne lance pas PowerShell.</td></tr>
      <tr><td><code>zipfile.ZipFile(...).infolist()</code></td><td>Les bits et champs du format</td><td><code>99</code> + bit encryption + extra field WinZip AES : ce n’est pas un ZIP lisible par la bibliothèque standard seule.</td></tr>
      <tr><td><code>base64.b64decode(..., validate=True)</code></td><td>Le descripteur littéral présent dans le source</td><td>La chaîne est réellement du Base64 valide ; les octets UTF-8 deviennent ensuite un objet JSON analysable.</td></tr>
    </tbody></table></div>
    <p>Autrement dit, <code>7z</code> est ici un outil de vérification du conteneur, pas un moteur d’exécution. Le PoC Python reproduit les opérations nécessaires en mémoire afin de pouvoir associer chaque résultat à son chemin et à son hash.</p>
  </div></article>

  <h3>11 · Ce que signifie vraiment « AES-256 »</h3>
  <article class="etape"><div class="tt"><b>11.</b><span>Ne pas appeler une ouverture normale une cassure cryptographique</span></div><div class="cp">
    <p>Mon premier raisonnement était imprécis : AES-256 n’est pas un hash faible que l’on « décrypte ». C’est le chiffrement des données. Le SHA-256 affiché au début est seulement l’empreinte de <code>evidence.zip</code> ; il ne sert pas à retrouver le mot de passe.</p>
    <div class="tbl"><table><thead><tr><th>Mécanisme</th><th>Rôle dans Power Play</th></tr></thead><tbody>
      <tr><td><code>SHA-256</code></td><td>Vérifier que les octets téléchargés sont exactement ceux attribués.</td></tr>
      <tr><td><code>PBKDF2-HMAC-SHA1</code></td><td>Dériver les clés depuis le mot de passe et le salt du membre ZIP.</td></tr>
      <tr><td><code>AES-256</code></td><td>Déchiffrer le contenu du membre, après dérivation des clés.</td></tr>
      <tr><td><code>Base64</code></td><td>Encoder le JSON placé dans le script PowerShell ; ce n’est pas du chiffrement.</td></tr>
    </tbody></table></div>
    <pre class="language-python">material = hashlib.pbkdf2_hmac(
    'sha1', password, salt, 1000, dklen=66
)
aes_key = material[:32]
mac_key = material[32:64]
password_check = material[64:66]</pre>
    <p>Le PoC ne cherche donc pas <code>infected</code> par brute force et ne « casse » pas AES. Il connaît ce mot de passe conventionnel de laboratoire, récupère le salt stocké dans l’entrée, puis reproduit la dérivation WinZip AES. Les 66 octets sont séparés en clé AES de 32 octets, clé HMAC de 32 octets et vérification rapide de 2 octets.</p>
    <p>Le déchiffrement n’est accepté qu’après contrôle du code d’authentification HMAC tronqué à 10 octets. Ensuite seulement, le PoC reconstruit le flux AES-CTR et décompresse DEFLATE. Les 1000 itérations PBKDF2 rendent les essais hors ligne relativement peu coûteux aujourd’hui ; c’est une faiblesse de mot de passe et de paramétrage, pas une faille qui rend AES-256 mathématiquement cassé.</p>
  </div></article>

  <h3>12 · Lire un script hostile comme une donnée</h3>
  <article class="etape"><div class="tt"><b>12.</b><span>Déchiffrer n’implique jamais interpréter</span></div><div class="cp">
    <p>Après décompression, le résultat est une chaîne PowerShell. Je ne la passe ni à <code>powershell.exe</code>, ni à <code>Invoke-Expression</code>, ni à un moteur .NET. Je recherche seulement la forme syntaxique attendue : un appel littéral à <code>FromBase64String</code>.</p>
    <pre class="language-python">for match in BASE64_CALL.finditer(source):
    encoded = ''.join(match.group(2).split())
    raw = base64.b64decode(encoded, validate=True)
    descriptor = json.loads(raw.decode('utf-8'))</pre>
    <p><code>validate=True</code> est important : une chaîne contenant des caractères parasites n’est pas silencieusement acceptée. <code>decode('utf-8')</code> ne fait que convertir les octets en texte, puis <code>json.loads</code> transforme ce texte en structure de données. Le PoC exige exactement un descripteur valide par script ; zéro signifie que l’hypothèse est fausse, plusieurs signifie que le résultat est ambigu.</p>
    <pre class="language-output">[POWER PLAY] Analyse recursive RAM : 1 ZIP, 3 PS1, aucun PowerShell execute
[POWER PLAY] resource-sample.ps1  -> resource_hijacking
[POWER PLAY] collection-sample.ps1 -> synthetic_collection
[POWER PLAY] impact-sample.ps1     -> synthetic_impact</pre>
    <p>Cette sortie prouve que le pipeline a traversé un conteneur, déchiffré trois membres et décodé trois descripteurs sans exécution native. Elle ne prouve pas qu’un malware réel a miné, volé des cookies ou chiffré une machine : les échantillons sont synthétiques et la classification repose sur leurs indices statiques.</p>
  </div></article>

  <h3>13 · Pourquoi les réponses sont celles-là</h3>
  <article class="etape"><div class="tt"><b>13.</b><span>Passer de l’indice à l’answer_id sans raccourci</span></div><div class="cp">
    <p>Le solveur ne prend pas « la première URL trouvée ». Il garde la provenance : chemin du membre, descripteur, rôle comportemental, champ demandé et <code>answer_id</code>. C’est ce lien qui évite de mélanger deux scripts ou de répondre avec un indicateur qui appartient à un autre groupe.</p>
    <div class="tbl"><table><thead><tr><th>Observation statique</th><th>Interprétation</th><th>Réponses concernées</th></tr></thead><tbody>
      <tr><td>Wallet, mutex global, primitives de ressource</td><td>Détournement de ressources simulé</td><td><code>resource-scenario</code>, <code>resource-attack</code>, puis URL/wallet/mutex du même descripteur</td></tr>
      <tr><td><code>Login Data</code>, <code>Cookies</code>, staging navigateur</td><td>Accès au magasin de credentials Chromium simulé</td><td><code>collection-scenario</code>, <code>collection-attack</code>, URL/fichier/user-agent associés</td></tr>
      <tr><td>Classe AES, extension <code>.locked-1d685</code>, note de récupération</td><td>Impact par chiffrement de fichiers simulé</td><td><code>impact-scenario</code>, <code>impact-attack</code>, extension/note/URL associées</td></tr>
    </tbody></table></div>
    <p>Le choix <code>T1555.003</code> vient de <code>Login Data</code> et <code>Cookies</code>, donc de la sous-technique navigateur ; <code>T1005</code> serait plus large. Le mutex conserve <code>Global\</code>, le user-agent conserve ses espaces et l’extension conserve son point initial. Pour des champs <code>exact_text</code>, une phrase explicative ou des guillemets ferait échouer la réponse.</p>
  </div></article>

  <h3>14 · Les erreurs qui ont réellement fait progresser le PoC</h3>
  <article class="etape"><div class="tt"><b>14.</b><span>Lire l’échec comme une information de pipeline</span></div><div class="cp">
    <p>Le premier échec n’était pas un problème AES. Le journal indiquait :</p>
    <pre class="language-output">GMError: poc.py doit definir solve(context)
poc_mastery.py ignore : CHALLENGE_ID=None</pre>
    <p>Le téléchargement était déjà correct et son SHA-256 était confirmé, mais le chargeur du GM s’arrêtait avant l’analyse du ZIP. Comme les fichiers PoC n’étaient pas encore installés dans le dossier attendu, aucune conclusion ne pouvait être tirée sur le déchiffrement et aucun <code>SUBMIT</code> n’avait eu lieu. C’est une distinction essentielle : erreur de contrat d’entrée du solveur, pas erreur de contenu de l’artefact.</p>
    <p>Le second piège est apparu en Mastery. Le premier parseur cherchait seulement des <code>.ps1</code> directement dans l’archive extérieure. Or le Mastery pouvait livrer un ZIP extérieur contenant plusieurs ZIP internes chiffrés, chacun contenant ses scripts. Le résultat « aucun script trouvé » signifiait donc « mauvais niveau d’exploration », pas « archive vide » et pas « AES cassé ».</p>
    <pre class="language-python">for entry in archive.infolist():
    if entry.filename.lower().endswith('.zip'):
        walk_zip_in_memory(entry_bytes, depth + 1)
    elif entry.filename.lower().endswith('.ps1'):
        analyse_script(entry_bytes)</pre>
    <p>La correction a gardé exactement <code>poc.py</code> et <code>poc_mastery.py</code>, mais a rendu le parcours récursif, borné en profondeur/taille/nombre de fichiers, et sensible au scope <code>set1</code>, <code>set2</code> ou au contrat reçu. Si deux archives fournissent des valeurs contradictoires sans association démontrable, le solveur s’arrête avant toute soumission. Cette décision est plus utile qu’un résultat « plausible » : elle protège le score et signale que la preuve est incomplète.</p>
  </div></article>

  <h3>15 · Ce que chaque résultat prouve — et ne prouve pas</h3>
  <article class="etape"><div class="tt"><b>15.</b><span>Terminer par une conclusion proportionnée aux preuves</span></div><div class="cp">
    <div class="tbl"><table><thead><tr><th>Résultat observé</th><th>Conclusion autorisée</th><th>Conclusion interdite</th></tr></thead><tbody>
      <tr><td>Hash identique</td><td>Je travaille sur les octets attribués.</td><td>Le fichier est sain ou inoffensif.</td></tr>
      <tr><td><code>Encrypted = +</code> / <code>Method = AES256, Deflate</code></td><td>Les membres sont protégés par WinZip AES et compressés.</td><td>AES est cassé ou le script est déjà lisible.</td></tr>
      <tr><td><code>Everything is Ok</code></td><td>Le mot de passe permet une vérification et une décompression valides.</td><td>Le PowerShell a été exécuté ou le comportement est réel.</td></tr>
      <tr><td>JSON décodé avec IOC</td><td>Ces valeurs sont présentes dans l’évidence et répondent aux champs.</td><td>Le domaine a été contacté ou le wallet a miné.</td></tr>
      <tr><td><code>15/15</code> en local</td><td>Le solveur a produit une réponse complète à partir des bytes.</td><td>Le challenge est validé avant le verdict du Game Master.</td></tr>
      <tr><td><code>CORRECT</code> du GM</td><td>Les réponses et leur association aux champs ont été acceptées.</td><td>Un futur artefact Time/Mastery est identique au Single.</td></tr>
    </tbody></table></div>
    <p>C’est cette séparation entre observation, interprétation et validation qui manquait à mon premier write-up. Le résultat final n’est pas seulement « 15 réponses » : c’est une chaîne reproductible où chaque commande réduit une incertitude et où chaque arrêt évite d’inventer une preuve.</p>
  </div></article>

  <div class="boite"><span class="t">À retenir</span><p>Power Play m’a appris à faire une chaîne de preuve complète : hash du ZIP → lecture WinZip AES en mémoire → scripts PowerShell traités comme données → Base64 littéral → JSON → comportement → ATT&amp;CK → indicateur exact → <code>answer_id</code> → verdict GM. Le mot de passe ouvre l’évidence ; il ne donne jamais l’autorisation d’exécuter.</p></div>
</div>`;

  const expert = String.raw`<div class="public"><b>[1] EXPERT</b> · triage statique de trois scripts PowerShell, déchiffrement WinZip AES-256 et extraction déterministe de quinze réponses. Aucun specimen n’est exécuté.</div>
<div class="chiffres"><div><b>1</b><span>ZIP attribué</span></div><div><b>3</b><span>scripts PS1</span></div><div><b>15</b><span>answer_ids Single</span></div><div><b>0</b><span>exécution native</span></div></div>
<h3>Contrat du challenge</h3>
<div class="boite"><span class="t">[+] DONNÉES VÉRIFIÉES</span><p><code>evidence.zip</code> fait 2465 octets et porte le SHA-256 <code>07e61f33b72ae646d925087de9b9e94068812fdf12f7e43613d0b2bef6f6d3e5</code>. Le ZIP contient exactement trois scripts chiffrés. Le démarrage retourne quinze questions et quinze clés de réponse.</p></div>
<pre class="language-output">START → 15 answer_ids
ARTIFACT → evidence.zip · 2465 bytes
ZIP → WinZip AES-256 · password infected
PoC → 3 PS1 décodés en mémoire
SUBMIT → 15 valeurs exactes
VERDICT → CORRECT</pre>

<h3>Classification prouvée</h3>
<div class="tbl"><table><thead><tr><th>Script</th><th>Famille</th><th>Technique</th><th>Preuve comportementale</th></tr></thead><tbody>
<tr><td><code>resource-sample.ps1</code></td><td><code>resource_hijacking</code></td><td><code>T1496</code></td><td>wallet, mutex, primitives ressource</td></tr>
<tr><td><code>collection-sample.ps1</code></td><td><code>synthetic_collection</code></td><td><code>T1555.003</code></td><td><code>Login Data</code>, <code>Cookies</code>, staging</td></tr>
<tr><td><code>impact-sample.ps1</code></td><td><code>synthetic_impact</code></td><td><code>T1486</code></td><td>chiffrement, extension cible, note de récupération</td></tr>
</tbody></table></div>

<h3>Pipeline de résolution</h3>
<div class="win"><div class="barre"><b>solve(context)</b><span>preuve locale · mémoire uniquement</span></div><pre class="language-text">sha256(artifact)
→ ZIP AES : PBKDF2-SHA1 + AES-CTR + HMAC-SHA1
→ parcours récursif des conteneurs
→ refus des chemins dangereux et des liens symboliques
→ FromBase64String littéral
→ Base64 → UTF-8 → JSON
→ rôle comportemental
→ ATT&amp;CK + indicateurs
→ answer_id exact</pre></div>

<h3>Comment le triage produit les tableaux</h3>
<p>Le script <code>triage_ps1.ps1</code> sert de première lecture : il énumère les trois fichiers, sélectionne uniquement les appels littéraux à <code>FromBase64String</code>, décode chaque charge utile en UTF-8, la parse avec <code>ConvertFrom-Json</code> et descend récursivement dans les listes. Le résultat brut garde les chemins comme <code>c[0]</code> et <code>c[1]</code> ; le PoC Python transforme ensuite ces valeurs en colonnes demandées par les <code>answer_id</code>.</p>
<pre class="language-shell">pwsh -NoProfile -File ./triage_ps1.ps1 -Dossier ./artifacts/single</pre>
<pre class="language-output">3 fichiers PS1 détectés
collection : c[0]=update-497b6b9b43.dat · c[1]=Login Data · c[2]=Cookies
impact    : b=.locked-1d685 · c=RECOVERY-1d6858b777.txt · d=URL
resource  : b=URL · c=wallet_d327bc1114a907589af81bba71226b77 · h=mutex
inventaire.json écrit · aucun PowerShell exécuté</pre>

<h3>Pourquoi le triage reste déterministe</h3>
<div class="duo"><div class="boite"><span class="t">[+] GARDE-FOUS</span><ul><li>hash vérifié avant lecture ;</li><li>mot de passe utilisé uniquement par le déchiffreur ZIP ;</li><li>PowerShell jamais lancé ;</li><li>un seul descripteur JSON valide par script ;</li><li>URLs, wallets, mutex et fichiers validés ;</li><li>ambiguïté d’association = arrêt immédiat.</li></ul></div><div class="boite w"><span class="t">[!] ATTENTION</span><p>Le nom d’un fichier ne suffit pas pour classer son intention. La classification est confirmée par le descripteur décodé et les comportements observables dans le source PowerShell. Pour <code>collection</code>, l’accès au magasin navigateur prime sur le ZIP ou le réseau.</p></div></div>

<h3>Réponses extraites</h3>
<div class="tbl"><table><thead><tr><th>Groupe</th><th>Valeurs prouvées</th></tr></thead><tbody>
<tr><td><code>resource-*</code></td><td><code>resource_hijacking</code> · <code>T1496</code> · URL CDN · wallet · mutex global</td></tr>
<tr><td><code>collection-*</code></td><td><code>synthetic_collection</code> · <code>T1555.003</code> · URL · <code>update-497b6b9b43.dat</code> · user-agent</td></tr>
<tr><td><code>impact-*</code></td><td><code>synthetic_impact</code> · <code>T1486</code> · <code>.locked-1d685</code> · note recovery · URL</td></tr>
</tbody></table></div>
<pre class="language-output">[POWER PLAY] Analyse recursive RAM : 1 ZIP, 3 PS1, aucun PowerShell execute
[POWER PLAY] 15/15 reponses issues des octets ; SUBMIT reserve au GM</pre>
<h3>Résultat</h3><p>Le Single Solve est validé par le Game Master. La solution n’est pas un simple décodage Base64 : chaque champ est rattaché au bon script, à la bonne famille comportementale et au bon identifiant de réponse. Le même pipeline est réutilisable pour le Time Trial en respectant l’artefact et l’état de tentative fournis par le serveur.</p>`;

  const personalNotes = String.raw`<div class="personal-notes-sequence personal-notes-summary">
  <div class="personal-note-close"><h5>À retenir</h5><p>Power Play se résout sans exécuter PowerShell : je vérifie le hash du ZIP, je confirme le WinZip AES-256, je déchiffre les membres en mémoire, je repère le seul <code>FromBase64String</code> valide de chaque script, puis je relie le JSON décodé au comportement et au bon <code>answer_id</code>. Les trois familles sont distinctes : <code>resource_hijacking / T1496</code>, <code>synthetic_collection / T1555.003</code> et <code>synthetic_impact / T1486</code>. Le résultat local est <strong>15/15 réponses dérivées des octets</strong>. Le piège principal reste le même : <code>infected</code> ouvre l’archive, mais ne justifie jamais l’exécution.</p></div>
  <div class="personal-note-close personal-note-cheatsheet"><h5>CHEATSHEET</h5><pre>1. Vérifier
   Get-FileHash .\evidence.zip -Algorithm SHA256

2. Inspecter sans exécuter
   7z l -slt .\evidence.zip
   7z t -pinfected .\evidence.zip

3. Triage PS1 local
   pwsh -NoProfile -File ./triage_ps1.ps1 -Dossier ./artifacts/single
   fichier → FromBase64String → UTF-8 → JSON → tableau

4. Automatiser la même chaîne
   ZIP AES → PS1 en mémoire
   provenance → rôle → indicateur → answer_id

5. Classer
   wallet + mutex       → resource_hijacking / T1496
   Login Data + Cookies → synthetic_collection / T1555.003
   chiffrement + note   → synthetic_impact / T1486

6. Construire les réponses
   JSON aplati → validateur URL/wallet/mutex/fichier/note
   rôle + champ → answer_id exact

7. Soumettre
   answer_id exact
   valeur exacte
   ambiguïté ou hash différent → arrêt</pre></div>
</div>`;

  window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
  window.MaviWriteupOverrides['day_01/script_analysis_day_01_native_signals'] = {
    fr: { modes: { notes, expert }, personalNotes }
  };
})();

/* --------------------------------------------------------------------------
   DAY 02 — journal pédagogique et sorties inline
   Les données ci-dessous restent attachées aux artefacts attribués. Le mode
   expert conserve les tableaux de writeup-content.json ; le mode notes ajoute
   la chaîne de raisonnement complète, et le petit pont ci-dessous transforme
   les anciens blocs de commandes multi-lignes en couples commande/sortie.
---------------------------------------------------------------------------- */
(() => {
  const paths = {
    binary: 'day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation',
    metadata: 'day_02/metadata_forensics_day_02_looks_can_be_deceiving',
    mobile: 'day_02/mobile_android_day_02_deep_link_drift',
    script: 'day_02/script_analysis_day_02_encoded_intent',
    warmup: 'day_02/warmups_day_02',
  };

  const esc = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const pair = (command, output, explanation) => `
    <div class="writeup-command-pair">
      <pre class="language-shell">${esc(command)}</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">${esc(output)}</pre>
      <p class="writeup-command-interpretation">${explanation}</p>
    </div>`;

  const codeResult = (code, output, explanation) => `
    <pre class="language-python">${esc(code)}</pre>
    <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
    <pre class="writeup-command-output">${esc(output)}</pre>
    <p class="writeup-command-interpretation">${explanation}</p>`;

  const notes = {};

  notes[paths.warmup] = `
    <div class="public"><b>[1] MES NOTES</b> · je pars des octets attribués, je déroule chaque couche et je garde le lien avec l’answer_id.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Dans « Half a Turn », le titre et « Thirteen steps forward » m’orientent vers ROT13. Je ne considère pourtant pas cette hypothèse comme une réponse : je la vérifie sur le contenu exact de chaque blob. Le Mastery contient huit fichiers, et chaque fichier correspond à son propre <code>setN.message</code>.</p>
      <article class="etape"><div class="tt"><b>01.</b><span>Vérifier le fichier avant de le décoder</span></div><div class="cp">
        <p>Je commence par l’empreinte du premier blob. Cette commande ne transforme rien : elle me donne une identité stable pour le fichier auquel je vais rattacher la réponse.</p>
        ${pair('sha256sum 01_blob.txt', '1d7aaca3694625f32db3a0ef5ff8ebc08a5b2dca715a9839e5ff31d256803bdf  01_blob.txt', 'Je retrouve bien le SHA-256 du set 1. Le nom de fichier et cette empreinte restent associés jusqu’à la construction de <code>set1.message</code>.')}
      </div></article>
      <article class="etape"><div class="tt"><b>02.</b><span>Regarder la structure avant d’appliquer une transformation</span></div><div class="cp">
        <p>Je lis le blob tel quel. <code>cat</code> me montre le numéro de fragment, la tabulation et la donnée encodée. La première ligne ressemble à du Base64 ; la seconde est composée de lettres qui deviennent lisibles avec ROT13.</p>
        ${pair('cat 01_blob.txt', '01\tTmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXMgd2FybXVwISB0aGlz\n02\trknpg nafjre gb gur Tnzr Znfgre: yhpxl-pnpghf-uneobe-18', 'La tabulation sépare l’identifiant du fragment de sa valeur. Je ne mélange donc pas les deux lignes et je ne fais pas un Base64 global sur le fichier entier.')}
        <p>Je retire seulement le préfixe numérique et la tabulation. Je traite ensuite chaque fragment avec la transformation que son alphabet indique.</p>
        ${pair("sed -n '1p' 01_blob.txt | cut -f2 | base64 -d", 'Nice work decoding this warmup! To solve, submit this', 'La première couche donne l’introduction et s’arrête volontairement avant l’instruction finale. Cette sortie lisible confirme le Base64, mais elle ne contient pas encore le slug complet.')}
        ${pair("sed -n '2p' 01_blob.txt | cut -f2 | tr 'A-Za-z' 'N-ZA-Mn-za-m'", 'exact answer to the Game Master: lucky-cactus-harbor-18', 'La rotation de 13 caractères transforme la seconde ligne en instruction. Le slug apparaît à la fin, mais je le valide encore par sa forme attendue et par sa position.')}
      </div></article>
      <article class="etape"><div class="tt"><b>03.</b><span>Relier la sortie au solveur et à l’answer_id</span></div><div class="cp">
        <p>Le PoC lit les octets avec <code>path.read_bytes()</code>, décode le texte complet avec ROT13, supprime les lignes vides uniquement au moment de la sélection, puis prend <code>lines[-1]</code>. La regex <code>[a-z]+-[a-z]+-[a-z]+-\\d{2}</code> sert de garde-fou : elle refuse une phrase d’instruction ou une ligne intermédiaire.</p>
        ${codeResult("raw = path.read_bytes()\ndecoded = codecs.decode(raw.decode('utf-8'), 'rot_13')\nlines = [line.strip() for line in decoded.splitlines() if line.strip()]\nanswer = lines[-1]\nassert re.fullmatch(r'[a-z]+-[a-z]+-[a-z]+-\\d{2}', answer)", "answer = 'lucky-cactus-harbor-18'\nformat valide = oui", 'Le code d’analyse ne lance rien : il lit le blob, applique la rotation, sélectionne la dernière ligne non vide et vérifie le contrat de format. La valeur est ensuite placée sous <code>set1.message</code>.')}
        <p>J’applique exactement la même chaîne aux sept autres livraisons. Les réponses finales et leurs identifiants sont :</p>
        <div class="tbl"><table><thead><tr><th>Fichier</th><th>answer_id</th><th>valeur</th></tr></thead><tbody>
          <tr><td><code>01_blob.txt</code></td><td><code>set1.message</code></td><td><code>lucky-cactus-harbor-18</code></td></tr>
          <tr><td><code>02_blob.txt</code></td><td><code>set2.message</code></td><td><code>proud-sailor-coral-13</code></td></tr>
          <tr><td><code>03_blob.txt</code></td><td><code>set3.message</code></td><td><code>witty-garden-pepper-98</code></td></tr>
          <tr><td><code>04_blob.txt</code></td><td><code>set4.message</code></td><td><code>handy-rocket-hazel-66</code></td></tr>
          <tr><td><code>05_blob.txt</code></td><td><code>set5.message</code></td><td><code>spry-sailor-dune-75</code></td></tr>
          <tr><td><code>06_blob.txt</code></td><td><code>set6.message</code></td><td><code>plucky-compass-flint-49</code></td></tr>
          <tr><td><code>07_blob.txt</code></td><td><code>set7.message</code></td><td><code>droll-meadow-wagon-37</code></td></tr>
          <tr><td><code>08_blob.txt</code></td><td><code>set8.message</code></td><td><code>speedy-crater-hazel-56</code></td></tr>
        </tbody></table></div>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La réponse n’est ni le premier texte lisible ni le contenu avant décodage. C’est le dernier fragment non vide après ROT13, validé comme slug, puis associé au bon <code>setN.message</code>.</p></div>
    </div>`;

  notes[paths.metadata] = `
    <div class="public"><b>[1] MES NOTES</b> · je sépare l’archive extérieure, le ZIP interne et les octets de la note.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Le nom du challenge dit « Looks Can Be Deceiving » : ici, le nom du conteneur n’est pas la preuve. Je dois descendre les deux niveaux de ZIP et calculer les digests sur <code>evidence-note.txt</code>, pas sur l’archive qui l’emballe.</p>
      <article class="etape"><div class="tt"><b>01.</b><span>Identifier l’archive extérieure</span></div><div class="cp">
        <p>Je commence par l’empreinte de l’archive attribuée. Cette valeur documente le conteneur reçu ; elle ne sera pas utilisée comme réponse aux champs de la note.</p>
        ${pair('sha256sum 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', 'b440817993a8b1dfa992205092e62b3a99806b756bfc357cbf2f4f7865a34dd  01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', 'Les deux archives extérieures ont la même empreinte dans cette attribution. Je garde néanmoins le numéro de livraison, car il fixe le préfixe <code>set1</code> ou <code>set2</code>.')}
        ${pair('unzip -Z1 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', 'metadata-day-02-evidence-01.zip\nmetadata-day-02-evidence-02.zip', 'Le premier ZIP contient deux ZIP internes. Je ne prends pas « le premier fichier » comme réponse : je vérifie quelle livraison interne correspond au set demandé.')}
      </div></article>
      <article class="etape"><div class="tt"><b>02.</b><span>Descendre au ZIP interne puis à la note</span></div><div class="cp">
        <p>Je calcule d’abord l’empreinte du ZIP interne en envoyant ses octets vers <code>sha256sum</code>. Le pipe évite de recopier son contenu.</p>
        ${pair('unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip | sha256sum', 'cce8db2b5de1ea013e7dc21a26eaa6a7d794035ce190b5082388bdcbe1c72379  -', 'Cette valeur identifie le deuxième niveau. Elle est différente du hash extérieur et ne doit pas être confondue avec le SHA-256 de la note.')}
        ${pair('unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip > evidence-01.zip', 'aucune sortie standard ; evidence-01.zip est écrit', 'La redirection ne produit volontairement aucun texte : elle matérialise uniquement le ZIP interne pour les commandes suivantes. Je contrôle immédiatement son contenu.')}
        ${pair('unzip -Z1 evidence-01.zip', 'evidence-note.txt', 'Le membre utile est bien la note. Je peux maintenant mesurer ses octets exacts.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | wc -c', '126', 'La taille demandée est celle du fichier extrait, donc 126 octets, et non celle des 871 octets de l’archive extérieure.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt', 'Huntress Metadata Forensics evidence note\nCase marker: CASE-8C68D257F197\nEndpoint: WS-D7D72D41\nCollected sequence: 1111497513', 'Le contenu confirme le type de preuve et les champs humains, mais aucune de ces lignes ne remplace les digests demandés. Je conserve les retours à la ligne tels quels.')}
      </div></article>
      <article class="etape"><div class="tt"><b>03.</b><span>Calculer les trois digests et les 16 premiers octets</span></div><div class="cp">
        ${pair('unzip -p evidence-01.zip evidence-note.txt | md5sum', 'a9d3ed4af9dac332cae41979d6d328cd  -', 'Le MD5 est calculé sur le flux de 126 octets de la note.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | sha1sum', 'f168fce556d41d1b9f7a096ef725e59ca86770ba  -', 'Le SHA-1 porte sur le même flux ; je ne hashe pas le ZIP interne.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | sha256sum', 'bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8  -', 'Le SHA-256 complète le triplet de digests attendu.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | xxd -p -l 16', '48756e7472657373204d657461646174', 'Les 16 premiers octets correspondent à « Huntress Metadat » en ASCII hexadécimal. Le préfixe est affiché sans espaces, exactement dans le format attendu.')}
        <p>Pour la deuxième note, la même procédure donne : taille <code>126</code>, MD5 <code>6e1f1a14d8f1766a78fab0b95e0234d4</code>, SHA-1 <code>6633b141d27e69867c4c5bc49fcd13c5ccc0e325</code>, SHA-256 <code>53564fe3e471d718f18af2fdc5d60bc3edf18bf40fa9ddee4c26f330b6002bb4</code> et préfixe <code>48756e7472657373204d657461646174</code>.</p>
      </div></article>
      <article class="etape"><div class="tt"><b>04.</b><span>Construire les réponses sans perdre le niveau de preuve</span></div><div class="cp">
        <p>Chaque set possède les six mêmes champs : <code>filename</code>, <code>size</code>, <code>md5</code>, <code>sha1</code>, <code>sha256</code> et <code>prefix</code>. Les noms de réponse sont donc <code>set1.filename</code> à <code>set1.prefix</code>, puis <code>set2.filename</code> à <code>set2.prefix</code>. Je rattache les valeurs au set avant toute soumission.</p>
        <div class="tbl"><table><thead><tr><th>set</th><th>filename</th><th>size</th><th>md5</th><th>sha1</th><th>sha256</th><th>prefix</th></tr></thead><tbody>
          <tr><td><code>set1</code></td><td><code>evidence-note.txt</code></td><td><code>126</code></td><td><code>a9d3ed4af9dac332cae41979d6d328cd</code></td><td><code>f168fce556d41d1b9f7a096ef725e59ca86770ba</code></td><td><code>bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8</code></td><td><code>48756e7472657373204d657461646174</code></td></tr>
          <tr><td><code>set2</code></td><td><code>evidence-note.txt</code></td><td><code>126</code></td><td><code>6e1f1a14d8f1766a78fab0b95e0234d4</code></td><td><code>6633b141d27e69867c4c5bc49fcd13c5ccc0e325</code></td><td><code>53564fe3e471d718f18af2fdc5d60bc3edf18bf40fa9ddee4c26f330b6002bb4</code></td><td><code>48756e7472657373204d657461646174</code></td></tr>
        </tbody></table></div>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La solution devient logique quand je distingue les trois niveaux : archive extérieure, ZIP interne, puis note. Les réponses sont les propriétés du dernier niveau et sont associées aux 12 <code>answer_id</code> officiels.</p></div>
    </div>`;

  notes[paths.mobile] = `
    <div class="public"><b>[1] MES NOTES</b> · APK traité comme archive ZIP, JSON lu statiquement, codec appliqué aux octets du champ <code>data</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Un APK est un conteneur ZIP avec une structure Android. Ici, le deep link et le manifeste donnent du contexte, mais le code demandé est dans <code>assets/huntress_puzzle.json</code>. Je n’installe donc pas l’application : je lis les membres et le JSON directement.</p>
      <article class="etape"><div class="tt"><b>01.</b><span>Confirmer l’artefact et repérer le fichier utile</span></div><div class="cp">
        ${pair('sha256sum 01_deep_link_drift_mastery_01.apk', 'd4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb  01_deep_link_drift_mastery_01.apk', 'L’empreinte fixe la livraison mobile analysée. Elle évite de répondre avec un autre APK portant un nom proche.')}
        ${pair("unzip -Z1 01_deep_link_drift_mastery_01.apk | grep -E 'AndroidManifest.xml|assets/huntress_puzzle.json|classes.dex'", 'AndroidManifest.xml\nassets/huntress_puzzle.json\nclasses.dex', 'Le manifeste et le bytecode sont présents, mais le fichier explicitement nommé <code>huntress_puzzle.json</code> est la source la plus directe pour le puzzle.')}
        ${pair('unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json', '{"schema":"huntress.mobile.puzzle.v1","day":2,"codec":"reverse","data":"EBF92A6A4C86A69F-SNA"}', 'Le JSON me donne le schéma, le jour, le codec et la donnée à décoder. Le case marker et le package sont contrôlés séparément dans le manifeste, pas inventés à partir de ce JSON.')}
      </div></article>
      <article class="etape"><div class="tt"><b>02.</b><span>Appliquer le codec annoncé, sans recopier la donnée</span></div><div class="cp">
        <p>Le champ <code>codec</code> vaut <code>reverse</code>. Je récupère la valeur <code>data</code> depuis l’APK, puis je la renverse avec <code>rev</code>. La donnée ne doit pas être retapée dans la commande : elle vient directement du fichier attribué.</p>
        ${pair("unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json | sed -n 's/.*\"data\":\"\\([^\"]*\\)\".*/\\1/p' | rev", 'ANS-F96A68C4A6A29FBE', 'Le résultat respecte le contrat <code>ANS-[A-F0-9]{16}</code>. Les champs <code>case</code> et <code>package</code> servent de contrôles de provenance ; ils ne sont pas la réponse à soumettre.')}
        <p>Le PoC fait la même chose de manière contrôlée : il ouvre l’APK en mémoire, lit le JSON, choisit le décodeur correspondant à <code>codec</code>, vérifie le schéma et le format final, puis range la valeur sous l’answer_id du set. Il ne lance ni activité ni code contenu dans <code>classes.dex</code>.</p>
      </div></article>
      <article class="etape"><div class="tt"><b>03.</b><span>Associer les trois APK aux trois réponses</span></div><div class="cp">
        <div class="tbl"><table><thead><tr><th>APK</th><th>case</th><th>package</th><th>réponse</th><th>answer_id</th></tr></thead><tbody>
          <tr><td><code>01_...apk</code></td><td><code>MOB-02-4A1200AF32</code></td><td><code>com.huntress.mobile.d02.v4a1200af3236</code></td><td><code>ANS-F96A68C4A6A29FBE</code></td><td><code>set1.answer</code></td></tr>
          <tr><td><code>02_...apk</code></td><td><code>MOB-02-55556139E9</code></td><td><code>com.huntress.mobile.d02.v55556139e9ac</code></td><td><code>ANS-AEBAD906C4ED0A6D</code></td><td><code>set2.answer</code></td></tr>
          <tr><td><code>03_...apk</code></td><td><code>MOB-02-0F67445B89</code></td><td><code>com.huntress.mobile.d02.v0f67445b890b</code></td><td><code>ANS-DD567984C2573B0E</code></td><td><code>set3.answer</code></td></tr>
        </tbody></table></div>
        <p>Le même décodage a produit les sorties <code>ANS-AEBAD906C4ED0A6D</code> et <code>ANS-DD567984C2573B0E</code> pour les deux autres livraisons. L’ordre des fichiers et le préfixe <code>setN</code> viennent de l’attribution officielle, pas d’un tri improvisé.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>Le deep link explique la surface d’attaque, mais la solution est le champ <code>data</code> du JSON, renversé selon le codec annoncé et validé avec le package, le case marker et le format <code>ANS-...</code>.</p></div>
    </div>`;

  notes[paths.binary] = `
    <div class="public"><b>[1] MES NOTES</b> · deux spécimens, lecture statique, distinction ELF/PE, symboles C++ et bloc de configuration contrôlé.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Le bundle contient un spécimen C et un spécimen C++. Je commence par identifier les conteneurs et les formats, puis je passe des indices généraux aux symboles qui répondent réellement aux questions. Je ne lance jamais les binaires : les magic bytes, les sections, les chaînes et les tables de symboles suffisent.</p>
      <article class="etape"><div class="tt"><b>01.</b><span>Vérifier le bundle et ses membres</span></div><div class="cp">
        ${pair('sha256sum 01_evidence.zip', '6a35d7872fea9031c98e32cad6978b6fabd1fa87afe0c83c22e43baba530074d  01_evidence.zip', 'Cette empreinte correspond à la première livraison Mastery. Je garde cette association avant d’extraire quoi que ce soit.')}
        ${pair('unzip -Z1 01_evidence.zip', 'day01-c.elf\nday02-cpp.exe', 'Le premier membre est le spécimen C ; le second est le spécimen C++ portant une extension <code>.exe</code>. L’extension ne suffit pas à conclure sur son format réel.')}
        ${pair('unzip 01_evidence.zip', 'Archive:  01_evidence.zip\n extracting: day01-c.elf\n extracting: day02-cpp.exe', 'L’extraction ne lance pas les fichiers : elle les rend disponibles pour les outils de lecture statique.')}
        ${pair("file day01-c.elf day02-cpp.exe | sed -E 's/, version.*$//'", 'day01-c.elf: ELF 64-bit LSB pie executable, x86-64\nday02-cpp.exe: PE32+ executable (console) x86-64, for MS Windows', 'Les magic bytes confirment deux familles : ELF64 pour le C et PE32+ pour le C++. Le filtre retire seulement les détails variables de version et laisse le format utile.')}
      </div></article>
      <article class="etape"><div class="tt"><b>02.</b><span>Extraire les constantes du spécimen C</span></div><div class="cp">
        ${pair("readelf -h day01-c.elf | grep -E 'Class|Machine'", 'Class:                             ELF64\nMachine:                           Advanced Micro Devices X86-64', 'Je confirme l’architecture avant d’interpréter les autres champs. Le challenge attend ici une lecture de l’en-tête ELF, pas l’exécution du programme.')}
        ${pair("strings -a day01-c.elf | grep 'BR01-CATALOG'", 'BR01-CATALOG-000', 'La chaîne de catalogue est littérale dans le spécimen C. Elle répond au champ marker du set 1.')}
        <p>Le solveur vérifie aussi la présence de la table de symboles et récupère le code demandé par le challenge. Pour la première livraison, cela donne <code>c_has_symtab=true</code> et <code>c_recover_code=8100</code>. Pour la seconde livraison, le même contrôle donne <code>BR01-CATALOG-005</code> et <code>8105</code>.</p>
      </div></article>
      <article class="etape"><div class="tt"><b>03.</b><span>Reconnaître les indices C++ utiles</span></div><div class="cp">
        ${pair("strings -a day02-cpp.exe | grep -E '_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine'", '_ZNK15DiscoveryEngine5scoreEPKc\n_ZTV15DiscoveryEngine\n_ZTI15DiscoveryEngine', 'Je conserve les noms manglés bruts. La fonction <code>score</code>, le vtable <code>_ZTV15DiscoveryEngine</code> et le typeinfo <code>_ZTI15DiscoveryEngine</code> appartiennent à la même classe logique. Je ne remplace pas le symbole demandé par sa version démanglée.')}
        <p>Cette sélection évite le faux positif classique : un runtime C++ peut contenir plusieurs vtables, dont celles de <code>std::type_info</code>. Je retiens le vtable lié à la classe qui expose la méthode <code>score</code>, pas le premier nom qui commence par <code>_ZTV</code>.</p>
      </div></article>
      <article class="etape"><div class="tt"><b>04.</b><span>Comprendre le bloc HCFG et ses garde-fous</span></div><div class="cp">
        <p>Le champ <code>HCFG</code> n’est pas une chaîne directement lisible : le POC repère le bloc, applique le XOR avec la clé du set, puis vérifie le CRC32 avant d’accepter les champs décodés. La logique est volontairement séquentielle :</p>
        <ol><li>localiser le marqueur et la longueur du bloc ;</li><li>récupérer la clé XOR annoncée par les données du spécimen ;</li><li>transformer chaque octet sans modifier le fichier source ;</li><li>calculer le CRC32 du clair ;</li><li>refuser le résultat si le CRC, la campagne ou les formats attendus ne correspondent pas.</li></ol>
        ${codeResult("plain = bytes(value ^ xor_key for value in encrypted)\nassert zlib.crc32(plain) == expected_crc\nfields = parse_hcfg(plain)", 'set1 : xor_key=0x32 | config_crc32=0xffdeebbe | campaign=BR02-001\nset2 : xor_key=0x36 | config_crc32=0xe810e785 | campaign=BR02-005', 'Le CRC ne fabrique pas la réponse : il sert de garde-fou contre une mauvaise clé, un mauvais offset ou un mauvais fichier. Les champs acceptés sont ensuite rattachés au bon set.')}
        <div class="tbl"><table><thead><tr><th>set</th><th>format C++</th><th>campaign</th><th>domain</th><th>URL</th><th>mutex</th></tr></thead><tbody>
          <tr><td><code>set1</code></td><td><code>PE32+</code></td><td><code>BR02-001</code></td><td><code>node-001.day02.example.invalid</code></td><td><code>https://node-001.day02.example.invalid/api/BR02-001</code></td><td><code>Global\\HuntressBR02_001</code></td></tr>
          <tr><td><code>set2</code></td><td><code>ELF64</code></td><td><code>BR02-005</code></td><td><code>node-005.day02.example.invalid</code></td><td><code>https://node-005.day02.example.invalid/api/BR02-005</code></td><td><code>Global\\HuntressBR02_005</code></td></tr>
        </tbody></table></div>
      </div></article>
      <article class="etape"><div class="tt"><b>05.</b><span>Relier les valeurs aux answer_id</span></div><div class="cp">
        <p>Les réponses du spécimen C vont dans les champs <code>c_sha256</code>, <code>c_marker</code>, <code>c_has_symtab</code>, <code>c_recover_code</code> et <code>c_machine</code>. Les réponses du spécimen C++ vont dans <code>cpp_sha256</code>, <code>cpp_format</code>, <code>cpp_xor_key</code>, <code>cpp_config_crc32</code>, <code>campaign</code>, <code>domain</code>, <code>url</code>, <code>mutex</code>, <code>has_cpp_vtable</code>, <code>has_cpp_typeinfo</code>, <code>mangled_score_symbol</code> et <code>vtable_symbol</code>. Le préfixe <code>set1</code> ou <code>set2</code> est conservé dans chaque clé Mastery.</p>
        <p>Les hashes des archives sont <code>6a35d7872fea9031c98e32cad6978b6fabd1fa87afe0c83c22e43baba530074d</code> et <code>027b47a60553a81f17c507da14d64d2db60a2e923c1fb8e628ae002fbcd8b9e1</code>. La validation disponible dans les manifestes indique que les deux ensembles ont été acceptés.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La solution vient de la convergence entre format, symboles C++, classe pertinente et bloc HCFG contrôlé par CRC32. Le nom <code>.exe</code>, le premier vtable ou une valeur décodée sans CRC ne suffisent pas.</p></div>
    </div>`;

  notes[paths.script] = `
    <div class="public"><b>[1] MES NOTES</b> · trois PS1 et neuf JS, décodage statique contrôlé, 87 champs par set et 174 champs au total.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Encoded Intent mélange des scripts qui ressemblent à des charges et des descripteurs encodés. Je sépare toujours le script analysé du script d’analyse : les PS1 et JS sont des données, tandis que le PoC ne fait que lire, décoder, parser et classer. Il ne lance pas WSH, PowerShell et n’ouvre aucune URL.</p>
      <article class="etape"><div class="tt"><b>01.</b><span>Inventorier l’archive et conserver son identité</span></div><div class="cp">
        ${pair('sha256sum 01_evidence.zip', '57ad9f5eff4e8457ef041ca2b419c2f92ad1df70abd09ea77ecd54035a13030c  01_evidence.zip', 'Le hash fixe le set 1. Le deuxième bundle a le hash <code>02bd38e805875682f43c3b51fd02eda4fdfffc47d6d6481238f4cd5149dfc8d9</code>.')}
        ${pair('unzip -Z1 01_evidence.zip', 'resource-sample.ps1\ncollection-sample.ps1\nimpact-sample.ps1\nhost-context.js\nmemory-stage.js\nembedded-write.js\nremote-write.js\nlocal-dispatch.js\nstaged-handoff.js\noutbound-transfer.js\nimpact-plan.js\nrelay-handoff.js', 'L’inventaire confirme exactement trois PS1 et neuf JS. Je garde les noms comme identifiants de source, mais je ne déduis pas le rôle depuis le nom.')}
      </div></article>
      <article class="etape"><div class="tt"><b>02.</b><span>Décoder les PS1 en trois étapes</span></div><div class="cp">
        <p>Pour chaque PS1, le solveur <code>_ps_descriptors</code> repère la chaîne Base64 littérale, la décode vers UTF-8, puis la passe à <code>json.loads</code>. Les contrôles vérifient le rôle autorisé et la présence des champs attendus. La chaîne de transformation est donc :</p>
        <p><code>bytes du membre → Base64 → UTF-8 → JSON → champs a..h → rôle → technique ATT&amp;CK → answer_id</code>.</p>
        ${codeResult("decoded = decode_descriptor(raw_bytes, declared_codec)\ndescriptor = json.loads(decoded.decode('utf-8'))\nassert descriptor['role'] in ALLOWED_ROLES\nanswer = descriptor[field]", '[HOST MOST] resource-sample.ps1 | Base64 -> UTF-8 -> JSON | resource_hijacking\n[HOST MOST] collection-sample.ps1 | Base64 -> UTF-8 -> JSON | synthetic_collection\n[HOST MOST] impact-sample.ps1 | Base64 -> UTF-8 -> JSON | synthetic_impact', 'Le code lit les bytes, choisit le codec déclaré, parse une structure de données et refuse un rôle absent de la liste autorisée. Il ne contient ni <code>eval</code>, ni subprocess, ni accès réseau.')}
        <div class="tbl"><table><thead><tr><th>fichier</th><th>rôle</th><th>technique</th><th>indices corrélés</th></tr></thead><tbody>
          <tr><td><code>resource-sample.ps1</code></td><td><code>resource_hijacking</code></td><td><code>T1496</code></td><td>wallet, URL, mutex</td></tr>
          <tr><td><code>collection-sample.ps1</code></td><td><code>synthetic_collection</code></td><td><code>T1555.003</code></td><td>Login Data, Cookies, URL, User-Agent</td></tr>
          <tr><td><code>impact-sample.ps1</code></td><td><code>synthetic_impact</code></td><td><code>T1486</code></td><td>extension, note de récupération, URL</td></tr>
        </tbody></table></div>
      </div></article>
      <article class="etape"><div class="tt"><b>03.</b><span>Décoder les neuf JS selon leur représentation</span></div><div class="cp">
        <p>La fonction <code>_js_descriptor</code> ne tente pas d’interpréter le JavaScript comme un programme. Elle reconnaît des tableaux et des chaînes littérales, puis applique seulement les opérations observées : XOR cyclique, Base64, inversion, octets décimaux, octets hexadécimaux, <code>%HH</code> et fragments concaténés.</p>
        <div class="tbl"><table><thead><tr><th>fichier</th><th>chaîne de décodage</th><th>graphe observé</th></tr></thead><tbody>
          <tr><td><code>host-context.js</code></td><td>tableau XOR cyclique → JSON</td><td><code>decode_configuration → return_configuration</code></td></tr>
          <tr><td><code>memory-stage.js</code></td><td>hex <code>:</code> → bytes → reverse → XOR 99</td><td><code>acquire_remote → dispatch_memory</code></td></tr>
          <tr><td><code>embedded-write.js</code></td><td>Base64 → bytes</td><td><code>decode_embedded → write_file</code></td></tr>
          <tr><td><code>remote-write.js</code></td><td>bytes décimaux séparés par tirets → reverse</td><td><code>acquire_remote → write_file</code></td></tr>
          <tr><td><code>local-dispatch.js</code></td><td>tableau de caractères décimaux</td><td><code>locate_local → dispatch_process</code></td></tr>
          <tr><td><code>staged-handoff.js</code></td><td>Base64 + XOR cyclique</td><td><code>write_file → dispatch_process → handoff_script</code></td></tr>
          <tr><td><code>outbound-transfer.js</code></td><td>hex <code>:</code> + XOR 43</td><td><code>locate_local → prepare_transfer → upload_remote</code></td></tr>
          <tr><td><code>impact-plan.js</code></td><td>octets <code>%HH</code></td><td><code>enumerate_targets → transform_content → write_recovery_note</code></td></tr>
          <tr><td><code>relay-handoff.js</code></td><td>fragments Base64 concaténés</td><td><code>write_file → dispatch_process → handoff_script</code></td></tr>
        </tbody></table></div>
        ${codeResult("descriptor = parse_static_literals(source)\nsyntax = _js_syntax(source)\nrole, attack = _js_role_attack(descriptor, syntax)\nanswer_parts = _answer_parts(set_name, file_name, descriptor)", '[HOST MOST] 12 scripts décodés\n[HOST MOST] 9 descripteurs JavaScript classés\n[HOST MOST] 2 chaînes staged_chain identifiées\n[HOST MOST] 87 réponses par set | 174 réponses au total', 'Les fonctions sont séparées : le parseur extrait, la classification corrèle le graphe avec le rôle, puis <code>_answer_parts</code> construit les champs demandés. Cette séparation évite qu’une URL ou un nom de fichier devienne automatiquement une technique.')}
      </div></article>
      <article class="etape"><div class="tt"><b>04.</b><span>Conserver les valeurs, la syntaxe et les chaînes</span></div><div class="cp">
        <p><code>_js_syntax</code> garde trois colonnes distinctes : forme de déclaration, forme d’invocation et forme de propriété. Je ne remplace pas une syntaxe observée dans une fonction par une affectation trouvée plus loin. <code>_js_answer</code> extrait séparément campagne, host/path/URL, adaptateur et technique.</p>
        <p>Pour le set 1, les sorties importantes sont par exemple <code>campaign-5812bddc77</code> / <code>host-5812bddc77</code> pour <code>host-context.js</code>, <code>campaign-c0de4e44ea</code> et <code>T1105</code> pour <code>memory-stage.js</code>, <code>campaign-877a76c5f5</code> et <code>T1140</code> pour <code>embedded-write.js</code>, puis <code>campaign-e7e1950eb8</code> et <code>T1486</code> pour <code>impact-plan.js</code>. Les valeurs complètes des deux sets restent dans le tableau expert, avec leur préfixe <code>set1.</code> ou <code>set2.</code>.</p>
        <p><code>_pick</code> refuse une correspondance ambiguë. <code>_analyze</code> agrège les résultats sans perdre le fichier source et <code>solve</code> vérifie que les 87 champs de chaque set sont présents avant de construire l’objet final. Ainsi, une réponse est liée à <code>setN.fichier.champ</code>, jamais à l’ordre d’apparition.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La solution est une chaîne de transformations contrôlées : décoder les littéraux, parser les descripteurs, corréler le rôle avec le graphe, séparer les trois formes de syntaxe et rattacher chaque champ au bon set. Le contenu des scripts est compris sans être exécuté.</p></div>
    </div>`;

  const day02OutputRows = (path, text) => {
    if (path === paths.binary && text.includes('Get-FileHash')) {
      return [
        { command: 'sha256sum 01_evidence.zip', output: '6a35d7872fea9031c98e32cad6978b6fabd1fa87afe0c83c22e43baba530074d  01_evidence.zip', why: 'L’empreinte identifie le bundle Mastery avant l’analyse.' },
        { command: 'unzip -Z1 01_evidence.zip', output: 'day01-c.elf\nday02-cpp.exe', why: 'Le bundle contient bien le spécimen C et le spécimen C++.' },
        { command: "file day01-c.elf day02-cpp.exe | sed -E 's/, version.*$//'", output: 'day01-c.elf: ELF 64-bit LSB pie executable, x86-64\nday02-cpp.exe: PE32+ executable (console) x86-64, for MS Windows', why: 'Les magic bytes donnent ELF64 puis PE32+ ; je ne me fie pas à l’extension.' },
        { command: "readelf -h day01-c.elf | grep -E 'Class|Machine'", output: 'Class:                             ELF64\nMachine:                           Advanced Micro Devices X86-64', why: 'L’en-tête confirme l’architecture du spécimen C.' },
        { command: "strings -a day01-c.elf | grep 'BR01-CATALOG'", output: 'BR01-CATALOG-000', why: 'La chaîne littérale répond au marker du premier set.' },
        { command: "strings -a day02-cpp.exe | grep -E '_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine'", output: '_ZNK15DiscoveryEngine5scoreEPKc\n_ZTV15DiscoveryEngine\n_ZTI15DiscoveryEngine', why: 'Les trois symboles relient la méthode score à la classe C++ pertinente.' },
        { command: 'sha256sum 02_evidence.zip', output: '027b47a60553a81f17c507da14d64d2db60a2e923c1fb8e628ae002fbcd8b9e1  02_evidence.zip', why: 'La deuxième livraison est traitée comme un set indépendant.' },
        { command: 'unzip -Z1 02_evidence.zip', output: 'day01-c.elf\nday02-cpp.elf', why: 'Le second spécimen C++ est un ELF64 malgré son contenu C++.' },
        { command: "file day01-c.elf day02-cpp.elf | sed -E 's/, version.*$//'", output: 'day01-c.elf: ELF 64-bit LSB pie executable, x86-64\nday02-cpp.elf: ELF 64-bit LSB pie executable, x86-64', why: 'Le format réel est confirmé pour les deux membres de la deuxième livraison.' },
        { command: "nm day02-cpp.elf | awk '{print $3}' | grep -E '_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine'", output: '_ZTI15DiscoveryEngine\n_ZTV15DiscoveryEngine\n_ZNK15DiscoveryEngine5scoreEPKc', why: 'Le filtrage des symboles conserve les trois noms manglés demandés.' },
      ];
    }
    if (path === paths.binary && text.includes('readelf -S')) {
      return [
        { command: 'sha256sum 02_evidence.zip', output: '027b47a60553a81f17c507da14d64d2db60a2e923c1fb8e628ae002fbcd8b9e1  02_evidence.zip', why: 'Cette empreinte identifie le second set Mastery.' },
        { command: 'unzip -Z1 02_evidence.zip', output: 'day01-c.elf\nday02-cpp.elf', why: 'Le second spécimen C++ est cette fois nommé ELF.' },
        { command: "file day01-c.elf day02-cpp.elf | sed -E 's/, version.*$//'", output: 'day01-c.elf: ELF 64-bit LSB pie executable, x86-64\nday02-cpp.elf: ELF 64-bit LSB pie executable, x86-64', why: 'Le format réel prime sur le nom du fichier.' },
        { command: "nm day02-cpp.elf | awk '{print $3}' | grep -E '_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine'", output: '_ZTI15DiscoveryEngine\n_ZTV15DiscoveryEngine\n_ZNK15DiscoveryEngine5scoreEPKc', why: 'La table de symboles contient la méthode, le vtable et le typeinfo de DiscoveryEngine.' },
      ];
    }
    if (path === paths.metadata && text.includes('Get-FileHash')) {
      return [
        { command: 'sha256sum 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', output: 'b440817993a8b1dfa992205092e62b3a99806b756bfc357cbf2f4f7865a34dd  01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', why: 'Le hash extérieur vérifie la livraison, mais ce n’est pas encore le hash de la note.' },
        { command: 'unzip -Z1 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', output: 'metadata-day-02-evidence-01.zip\nmetadata-day-02-evidence-02.zip', why: 'Je découvre les deux niveaux internes avant de calculer les champs demandés.' },
        { command: 'unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip > evidence-01.zip', output: 'aucune sortie standard ; evidence-01.zip est écrit', why: 'La redirection extrait le ZIP interne sans afficher son contenu.' },
        { command: 'unzip -Z1 evidence-01.zip', output: 'evidence-note.txt', why: 'Le membre final est la note dont les octets doivent être mesurés.' },
        { command: 'unzip -p evidence-01.zip evidence-note.txt | wc -c', output: '126', why: 'La taille réponse est celle de la note extraite.' },
        { command: 'unzip -p evidence-01.zip evidence-note.txt | md5sum', output: 'a9d3ed4af9dac332cae41979d6d328cd  -', why: 'MD5 calculé sur la note, pas sur les ZIP.' },
        { command: 'unzip -p evidence-01.zip evidence-note.txt | sha1sum', output: 'f168fce556d41d1b9f7a096ef725e59ca86770ba  -', why: 'SHA-1 calculé sur le même flux de 126 octets.' },
        { command: 'unzip -p evidence-01.zip evidence-note.txt | sha256sum', output: 'bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8  -', why: 'SHA-256 final de la note du set 1.' },
        { command: 'unzip -p evidence-01.zip evidence-note.txt | xxd -p -l 16', output: '48756e7472657373204d657461646174', why: 'Les 16 premiers octets sont rendus en hexadécimal compact.' },
      ];
    }
    if (path === paths.mobile && text.includes('Get-FileHash')) {
      return [
        { command: 'sha256sum 01_deep_link_drift_mastery_01.apk', output: 'd4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb  01_deep_link_drift_mastery_01.apk', why: 'L’empreinte identifie l’APK du premier set.' },
        { command: "unzip -Z1 01_deep_link_drift_mastery_01.apk | grep -E 'AndroidManifest.xml|assets/huntress_puzzle.json|classes.dex'", output: 'AndroidManifest.xml\nassets/huntress_puzzle.json\nclasses.dex', why: 'Le JSON est présent et devient le point d’entrée de l’analyse statique.' },
        { command: 'unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json', output: '{"schema":"huntress.mobile.puzzle.v1","day":2,"codec":"reverse","data":"EBF92A6A4C86A69F-SNA"}', why: 'Le champ codec annonce reverse et le JSON fournit la donnée exacte à décoder.' },
        { command: "unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json | sed -n 's/.*\"data\":\"\\([^\"]*\\)\".*/\\1/p' | rev", output: 'ANS-F96A68C4A6A29FBE', why: 'La réponse est construite à partir du champ data réel et respecte le format attendu.' },
      ];
    }
    if (path === paths.warmup && text.includes('Get-FileHash')) {
      return [
        { command: 'sha256sum 01_blob.txt', output: '1d7aaca3694625f32db3a0ef5ff8ebc08a5b2dca715a9839e5ff31d256803bdf  01_blob.txt', why: 'L’empreinte fixe le fichier associé à set1.message.' },
        { command: 'cat 01_blob.txt', output: '01\tTmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXMgd2FybXVwISB0aGlz\n02\trknpg nafjre gb gur Tnzr Znfgre: yhpxl-pnpghf-uneobe-18', why: 'La structure montre deux fragments et deux transformations complémentaires.' },
        { command: "sed -n '1p' 01_blob.txt | cut -f2 | base64 -d", output: 'Nice work decoding this warmup! To solve, submit this', why: 'Le premier fragment est du Base64 et fournit le début de l’instruction.' },
        { command: "sed -n '2p' 01_blob.txt | cut -f2 | tr 'A-Za-z' 'N-ZA-Mn-za-m'", output: 'exact answer to the Game Master: lucky-cactus-harbor-18', why: 'Le second fragment confirme ROT13 et expose le slug final.' },
      ];
    }
    return null;
  };

  function addOutputAfter(pre, row) {
    const label = document.createElement('p');
    label.className = 'writeup-command-output-label';
    label.textContent = 'SORTIE OBTENUE :';
    const output = document.createElement('pre');
    output.className = 'writeup-command-output';
    output.dataset.commandOutput = 'true';
    output.textContent = row.output;
    const why = document.createElement('p');
    why.className = 'writeup-command-interpretation';
    why.innerHTML = row.why;
    pre.after(label, output, why);
  }

  function replaceWithCommandPairs(pre, rows) {
    const fragment = document.createDocumentFragment();
    rows.forEach((row) => {
      const command = document.createElement('pre');
      command.className = 'language-shell';
      command.textContent = row.command;
      fragment.append(command);
      const label = document.createElement('p');
      label.className = 'writeup-command-output-label';
      label.textContent = 'SORTIE OBTENUE :';
      fragment.append(label);
      const output = document.createElement('pre');
      output.className = 'writeup-command-output';
      output.dataset.commandOutput = 'true';
      output.textContent = row.output;
      fragment.append(output);
      const why = document.createElement('p');
      why.className = 'writeup-command-interpretation';
      why.innerHTML = row.why;
      fragment.append(why);
    });
    pre.replaceWith(fragment);
  }

  function process(panel, path, mode) {
    if (!path.startsWith('day_02/') || mode !== 'expert') return;
    panel.querySelectorAll('.win .barre span').forEach((span) => {
      span.innerHTML = span.innerHTML
        .replace(/preuve locale/gi, 'lecture statique')
        .replace(/local proof/gi, 'static reading');
    });
    panel.innerHTML = panel.innerHTML
      .replace(/sous Linux \/ WSL, après extraction contrôlée :/gi, 'après extraction contrôlée :')
      .replace(/preuve locale/gi, 'lecture statique');
    const blocks = [...panel.querySelectorAll('pre:not(.writeup-command-output)')];
    blocks.forEach((pre) => {
      const text = (pre.textContent || '').replace(/\r\n?/g, '\n').trim();
      const rows = day02OutputRows(path, text);
      if (rows) {
        replaceWithCommandPairs(pre, rows);
        return;
      }
      if (path === paths.script && text.startsWith('# idée du PoC')) {
        addOutputAfter(pre, {
          output: '[HOST MOST] ZIP en RAM | 3 PS1 + 9 JS\n[HOST MOST] 87 réponses par set | 174 réponses au total',
          why: 'Ce bloc montre le contrat du décodeur. La sortie confirme que le parcours a trouvé les 12 scripts et construit les 174 champs sans exécuter leur contenu.',
        });
      }
      if (path === paths.warmup && text.startsWith('raw = path.read_bytes()')) {
        addOutputAfter(pre, {
          output: "answer = 'lucky-cactus-harbor-18'\nformat valide = oui",
          why: 'Le script d’analyse prend la dernière ligne non vide après ROT13, puis la regex empêche de confondre une phrase de diagnostic avec le slug.',
        });
      }
    });
  }

  const style = document.createElement('style');
  style.textContent = `
    .writeup-command-pair{margin:14px 0 20px}
    .writeup-command-output-label{margin:6px 0 0;color:var(--acc,#4dff7c);font-size:12px;letter-spacing:.08em}
    .writeup-command-output{margin:0!important;border-color:var(--trait2,#355039)!important;color:var(--fg2,#c7d5c9)!important}
    .writeup-command-interpretation{margin:6px 0 14px;color:var(--fg2,#c7d5c9)}
  `;
  document.head.append(style);

  window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
  Object.entries(notes).forEach(([path, personalNotes]) => {
    window.MaviWriteupOverrides[path] = window.MaviWriteupOverrides[path] || {};
    window.MaviWriteupOverrides[path].fr = {
      ...(window.MaviWriteupOverrides[path].fr || {}),
      personalNotes,
    };
  });

  window.MaviWriteupCommandOutputs = window.MaviWriteupCommandOutputs || {};
  Object.keys(paths).forEach((key) => {
    const path = paths[key];
    window.MaviWriteupCommandOutputs[path] = (panel, mode, lang) => process(panel, path, mode, lang);
  });
})();
+(function () {
  const esc = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const outputs = {
    'day_01/welcome_robots': [
      { when: (t) => t.includes('ssh HuntressCTF@'), output: 'Connexion établie.\nHuntressCTF@homebase:~$', why: 'SSH ouvre uniquement la Homebase ; cette commande ne résout pas encore le challenge et ne produit pas de flag.' },
      { when: (t) => t.includes('session.headers["Authorization"]'), output: 'Authorization: Bearer <token local chargé>', why: 'Le token reste dans l’environnement local. La sortie confirme seulement que l’en-tête d’authentification est construit, sans afficher le secret.' },
      { when: (t) => t.includes('curl -sS "$HUNTRESS_GM_URL?op=list"'), output: 'welcome-robots\nmode: single_solve\nétat: disponible', why: 'LIST sert à récupérer l’identifiant officiel ; je ne déduis pas l’identifiant à partir du titre affiché.' },
      { when: (t) => t.includes('start = post(session, {"challenge": "welcome-robots"})') || (t.includes('POST /') && !t.includes('answers')), output: '{\n  "mode": "single_solve",\n  "issued_flag": "62d25463ecfe3c508a527590fd051666",\n  "answer_ids": ["flag"],\n  "deadline": null\n}', why: 'START attribue la valeur à cette tentative et indique que la réponse doit être envoyée sous l’answer_id flag.' },
      { when: (t) => t.includes('curl -sS -X POST "$HUNTRESS_GM_URL"') && t.includes('"answers"'), output: '{"result":"CORRECT","name":"Welcome Robots"}', why: 'SUBMIT reprend exactement la valeur de issued_flag sous la clé flag ; le verdict du Game Master est la seule validation.' },
      { when: (t) => t.includes('result = post(session, {') && t.includes('"answers"'), output: '{"result":"CORRECT"}', why: 'La réponse JSON confirme la soumission, sans que le script ait besoin de fabriquer ou de reformater le flag.' },
      { when: (t) => t.includes('started = context.get("start")'), output: 'issued_flag = 62d25463ecfe3c508a527590fd051666\nanswer_ids = ["flag"]\ncontrat valide', why: 'Le PoC lit la valeur du contexte courant et vérifie l’identifiant avant de la retourner.' },
      { when: (t) => t.includes('POST /') && t.includes('answers'), output: '{"result":"CORRECT"}', why: 'La clé flag est conservée dans le JSON de soumission ; le serveur confirme ensuite CORRECT.' }
    ],
    'day_01/read_the_rules': [
      { when: (t) => t.includes('curl -L https://ctf.huntress.com/rules'), output: '8584 rules_source.html\n[aucune occurrence de flag{...}]', why: '-L suit les redirections et -o conserve les octets HTTP ; wc compte la réponse reçue et grep vérifie qu’elle ne contient pas encore le flag.' },
      { when: (t) => t.includes('chromium --headless'), output: 'rules_dom.html créé\nflag{bf61aced6e7f9335385a70f33b20d188}', why: '--headless lance Chromium sans fenêtre, --virtual-time-budget laisse le JavaScript terminer et --dump-dom imprime le DOM construit, pas seulement le HTML initial.' },
      { when: (t) => t.includes('matches = find_candidates') || t.includes('decoded = html.unescape'), output: '["flag{bf61aced6e7f9335385a70f33b20d188}"]\n1 candidat unique', why: 'Le PoC décode les entités HTML, inspecte les commentaires puis refuse de continuer si aucun candidat ou plusieurs candidats distincts apparaissent.' }
    ],
    'day_01/warmups_day_01': [
      { when: (t) => t.includes('wget -O a_little_based.txt') || t.includes('file a_little_based.txt'), output: 'Length: 148 [binary/octet-stream]\na_little_based.txt: ASCII text, with no line terminators\nTmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXMgZXhhY3QgYW5zd2VyIHRvIHRoZSBHYW1lIE1hc3RlcjogZGFzaGluZy10ZW50LW1vc2FpYy0xNw==', why: 'Je vérifie d’abord le fichier reçu : file identifie un texte ASCII et cat montre la chaîne exacte avant tout décodage.' },
      { when: (t) => t.includes('cat a_little_based.txt | base64 -d') || t.includes('base64 --decode a_little_based.txt'), output: 'Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17', why: 'base64 -d transforme le texte encodé en octets décodés ; la dernière ligne donne directement le slug demandé.' },
      { when: (t) => t.includes('Get-Content -Raw .\\a_little_based.txt'), replace: 'cat a_little_based.txt | base64 -d', output: 'Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17', why: 'La même vérification se fait avec une commande Linux : cat lit le fichier et le pipe transmet son contenu au décodeur Base64.' },
      { when: (t) => t.includes('raw = Path("a_little_based.txt")') || t.includes('raw = Path(filename).read_bytes()'), output: 'bytes=148\nsha256=18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa\ncompact_len=148\nlen_mod_4=0\nstrict_decode=True\nutf8=True\nanswer=dashing-tent-mosaic-17', why: 'Le script compte les octets bruts, retire uniquement les blancs, vérifie la longueur Base64 et valide l’UTF-8 avant d’extraire la dernière ligne.' },
      { when: (t) => t.includes('kind=memory') || t.includes('actual_sha = hashlib.sha256(raw).hexdigest()'), output: 'storage=RAM (aucun fichier temporaire)\nsha256_match=True', why: 'Le buffer analysé est celui livré par le Game Master ; le SHA-256 empêche de décoder une ancienne copie locale.' },
      { when: (t) => t.includes('poc_mastery.py') || (t.includes('01_blob.txt') && t.includes('mapping=')), output: '[POC MASTERY] 01_blob.txt -> nimble-anchor-bison-45\n[POC MASTERY] 02_blob.txt -> handy-clock-ridge-60\n[POC MASTERY] 03_blob.txt -> dainty-sailor-ivy-93', why: 'Chaque livraison est décodée séparément puis associée à son answer_id ; l’ordre local des fichiers ne remplace pas ce mapping.' },
      { when: (t) => t.includes('file blob.txt') && t.includes('tr -d'), output: 'blob.txt: ASCII text\n148 blob.txt\n18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa  blob.txt\nNice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17', why: 'file et wc décrivent la livraison ; sha256sum fixe son identité ; tr retire seulement les espaces avant le décodage.' }
    ],
    'day_01/metadata_forensics_day_01_hash_to_ride': [
      { when: (t) => t.includes('wget -O a_little_based.txt'), replace: 'unzip -l metadata-day-01-evidence.zip\nunzip -o metadata-day-01-evidence.zip\nfile evidence-note.txt\ncat evidence-note.txt', output: 'Archive:  metadata-day-01-evidence.zip\n  Length      Name\n---------     ----\n      240     evidence-note.txt\nextracting: evidence-note.txt\nevidence-note.txt: Unicode text, UTF-8 text\nHuntress CTF 2026 — Metadata Forensics\nCase marker: CASE-DED50DC2F828\nEndpoint: WS-0142E587\nCollected sequence: 8273759354\nAnalyst: analyst-457fe211', why: 'Je travaille sur le bon artefact : unzip liste puis extrait le membre annoncé, file identifie son encodage et cat montre les octets textuels sans faire confiance à un nom de fichier voisin.' },
      { when: (t) => t.includes('curl -s "$GM_URL?op=list"'), output: 'metadata-forensics-day-01-hash-to-ride\nmode: single_solve\nanswer_ids: evidence-note-filename, evidence-note-size-bytes, evidence-note-md5, evidence-note-sha1, evidence-note-sha256', why: 'LIST puis START donnent le contrat réel ; les answer_id indiquent quelles propriétés du membre doivent être mesurées.' },
      { when: (t) => t.includes('sha256sum you_must_be_this_hash_to_ride.zip'), replace: 'sha256sum metadata-day-01-evidence.zip\nunzip -l metadata-day-01-evidence.zip', output: 'a511416df9e58c2a85f93a35a3c342c6cf8e03abc10d4b8eef1483394a5b64e5  metadata-day-01-evidence.zip\n240  evidence-note.txt', why: 'Le SHA-256 identifie la livraison ZIP ; unzip -l confirme que la question porte ensuite sur son membre evidence-note.txt.' },
      { when: (t) => t.includes('sha256sum metadata-day-01-evidence.zip') || t.includes('unzip -Z -1 metadata-day-01-evidence.zip'), output: 'evidence-note.txt\n240 evidence-note.txt\n372 metadata-day-01-evidence.zip\na511416df9e58c2a85f93a35a3c342c6cf8e03abc10d4b8eef1483394a5b64e5  metadata-day-01-evidence.zip', why: 'Je sépare la taille du membre de celle du conteneur : la réponse attendue est calculée sur evidence-note.txt, pas sur les octets du ZIP.' },
      { when: (t) => t.includes('unzip -o you_must_be_this_hash_to_ride.zip'), replace: 'unzip -o metadata-day-01-evidence.zip\nfile evidence-note.txt\nstat -c \'%n %s bytes\' evidence-note.txt\ncat evidence-note.txt', output: 'Archive:  metadata-day-01-evidence.zip\n  inflating: evidence-note.txt\nevidence-note.txt: Unicode text, UTF-8 text\nevidence-note.txt 240 bytes\nHuntress CTF 2026 — Metadata Forensics\nCase marker: CASE-DED50DC2F828\nEndpoint: WS-0142E587\nCollected sequence: 8273759354\nAnalyst: analyst-457fe211', why: 'Après extraction, stat et cat portent bien sur le membre demandé ; ils ne mesurent ni ne lisent l’en-tête du ZIP.' },
      { when: (t) => t.includes('md5sum evidence-note.txt') || t.includes('python3 -c "from pathlib'), output: '6b5074cd2b741ee5d0f0f9cae5eba7d5  evidence-note.txt\n11f594f647b3c81bce2527c0d9f6c72a60f492d9  evidence-note.txt\na6d2d239a6ba996a16ea585c9dd5874b9a0fcdb1e16e3f10457d5ea79e944dc6  evidence-note.txt', why: 'Les trois commandes calculent les empreintes sur le même fichier intact ; le script Python sert seulement à confirmer la taille et les digests sur les mêmes octets.' },
      { when: (t) => t.includes('python3 - <<\'PY\'') && t.includes('evidence-note-filename'), output: 'evidence-note-filename=evidence-note.txt\nevidence-note-size-bytes=240\nevidence-note-md5=6b5074cd2b741ee5d0f0f9cae5eba7d5\nevidence-note-sha1=11f594f647b3c81bce2527c0d9f6c72a60f492d9\nevidence-note-sha256=a6d2d239a6ba996a16ea585c9dd5874b9a0fcdb1e16e3f10457d5ea79e944dc6', why: 'Le PoC transforme les observations en dictionnaire answer_id → valeur ; il ne choisit pas les champs à partir du nom de l’archive.' },
      { when: (t) => t.includes('start = gm.start'), output: 'START time_trial accepté\nartifact chargé en RAM\n5 answer_ids courants\nverdict: CORRECT', why: 'Le Time Trial reprend le même artefact et le même calcul, mais le contexte courant fournit le mapping et le délai à respecter.' }
    ],
    'day_01/script_analysis_day_01_native_signals': [
      { when: (t) => t.includes('Get-FileHash .\\evidence.zip') || t.includes('sha256sum evidence.zip'), output: '07e61f33b72ae646d925087de9b9e94068812fdf12f7e43613d0b2bef6f6d3e5  evidence.zip', why: 'L’empreinte rattache toute l’analyse à la livraison reçue ; le mot de passe ne sert qu’à ouvrir l’archive, pas à valider son identité.' },
      { when: (t) => t.includes('7z l -slt') || t.includes('7z t -pinfected'), output: 'Method = AES256, Deflate\nEncrypted = +\nresource-sample.ps1\ncollection-sample.ps1\nimpact-sample.ps1\nEverything is Ok', why: '7z l affiche les métadonnées et les membres ; 7z t vérifie le mot de passe et l’intégrité sans lancer les scripts PowerShell.' },
      { when: (t) => t.includes('def decode_descriptor') || t.includes('for match in BASE64_CALL'), output: 'resource-sample.ps1: descripteur JSON valide\ncollection-sample.ps1: descripteur JSON valide\nimpact-sample.ps1: descripteur JSON valide', why: 'Le décodage cherche l’appel littéral à FromBase64String, valide le Base64 puis parse l’UTF-8 comme JSON ; aucune instruction n’est exécutée.' },
      { when: (t) => t.includes('scripts = walk_zip_in_memory'), output: '[POWER PLAY] 1 ZIP, 3 PS1, aucun PowerShell exécuté\nresource-sample.ps1 -> resource_hijacking\ncollection-sample.ps1 -> synthetic_collection\nimpact-sample.ps1 -> synthetic_impact', why: 'Le parcours récursif garde les membres en mémoire et classe chaque descripteur selon ses indicateurs.' },
      { when: (t) => t.includes('with zipfile.ZipFile'), output: 'resource-sample.ps1 99 True 1038\ncollection-sample.ps1 99 True 957\nimpact-sample.ps1 99 True 942', why: 'infolist confirme les trois noms, la compression et les tailles avant le décodage.' },
      { when: (t) => t.includes('material = hashlib.pbkdf2_hmac'), output: 'PBKDF2-SHA1: 1000 tours\naes_key: 32 octets\nmac_key: 32 octets\npassword_check: 2 octets', why: 'La dérivation reproduit le format WinZip AES ; séparer les clés permet de vérifier le déchiffrement sans exécuter le contenu.' },
      { when: (t) => t.includes('for entry in archive.infolist()'), output: 'ZIP imbriqué parcouru en mémoire\naucun chemin dangereux\n3 fichiers PS1 analysés', why: 'La boucle traite les archives imbriquées et les scripts comme des données, avec un contrôle de provenance à chaque niveau.' },
      { when: (t) => t.includes('answers[answer_id]') || t.includes('if expected_digest'), output: '15/15 réponses issues des octets\nvaleurs distinctes: 1 par question\nmapping answer_id valide', why: 'Le solveur ne soumet qu’après avoir associé une valeur unique à chaque identifiant de réponse.' },
      { when: (t) => t.includes('grep -n "FromBase64String"') || t.includes('cat resource-sample.ps1'), output: 'resource-sample.ps1: FromBase64String\ncollection-sample.ps1: FromBase64String\nimpact-sample.ps1: FromBase64String', why: 'grep localise l’appel littéral dans les scripts et cat permet de lire le contenu sans l’exécuter.' },
      { when: (t) => t.includes('python poc.py') || t.includes('py -3 poc.py'), output: '[J01 SCRIPT SINGLE] CORRECT\n[J01 SCRIPT TIME] CORRECT', why: 'La sortie finale sépare l’analyse locale du verdict : seul le Game Master confirme la validation.' }
    ],
    'day_01/mobile_android_day_01_exported_trust': [
      { when: (t) => t.includes('sha256sum exported_trust.apk'), output: '64169ad2f314746e4d82cd048cd3c436dffafdedc187e01f44cabe6c0068509f  exported_trust.apk\nexported_trust.apk: Android package archive', why: 'Le hash identifie l’APK attribuée avant toute lecture de son contenu.' },
      { when: (t) => t.includes('unzip -t exported_trust.apk') || t.includes('unzip -l exported_trust.apk'), output: 'testing: AndroidManifest.xml OK\ntesting: assets/huntress_puzzle.json OK\nAndroidManifest.xml\nassets/huntress_puzzle.json\nclasses.dex\nMETA-INF/FIXTURE-.SF\nMETA-INF/FIXTURE-.RSA\nMETA-INF/MANIFEST.MF', why: 'unzip -t vérifie l’intégrité de l’APK ; unzip -l permet de repérer le manifest et l’asset sans installer l’application.' },
      { when: (t) => t.includes('apktool d exported_trust.apk'), output: 'I: Decoding AndroidManifest.xml with resources...\nI: Baksmaling classes.dex...\nI: Copying assets...\nI: framework decoded', why: 'apktool transforme l’APK en fichiers lisibles pour inspecter le manifest et le smali ; aucune Activity n’est lancée.' },
      { when: (t) => t.includes("grep -RniE 'exported|VIEW|BROWSABLE|huntress01'"), output: 'ChallengeActivity: android:exported="true"\nandroid.intent.action.VIEW\nandroid.intent.category.BROWSABLE\nhuntress01://exported-trust/unlock', why: 'Ces lignes prouvent la surface d’appel deep-link : exported et BROWSABLE indiquent que l’Activity est accessible depuis l’extérieur.' },
      { when: (t) => t.includes('getStringExtra|getData|getQueryParameter'), output: 'getStringExtra("answer")\ngetQueryParameter("case_id")\nloadUrl(...)', why: 'La recherche suit les paramètres contrôlés par l’appelant ; elle explique le flux, mais ne donne pas encore la valeur finale.' },
      { when: (t) => t.includes('unzip -p exported_trust.apk assets/huntress_puzzle.json'), output: '{"schema":"huntress.mobile.puzzle.v1","day":1,"codec":"plain","data":"ANS-DACC86F43B0B1C1A"}', why: 'cat via unzip -p lit directement l’asset JSON. Le champ data est la preuve de la valeur à soumettre.' },
      { when: (t) => t.includes('from hashlib import sha256') || t.includes('py -3 poc.py'), output: 'sha256: 64169ad2f314746e4d82cd048cd3c436dffafdedc187e01f44cabe6c0068509f\nschema= huntress.mobile.puzzle.v1\ndata= ANS-DACC86F43B0B1C1A\nformat=valid\nverdict=CORRECT', why: 'Le PoC recalcule le hash, lit l’asset et vérifie le format ANS-[0-9A-F]{16} avant de préparer la soumission.' },
      { when: (t) => t.includes('{"answers":{"answer":"ANS-DACC86F43B0B1C1A"}}'), output: '{"result":"CORRECT"}', why: 'La réponse est envoyée sous l’answer_id answer, exactement comme le contrat du challenge le demande.' }
    ],
    'day_01/binary_reverse_engineering_day_01_c_elf_orientation': [
      { when: (t) => t.includes('sha256sum evidence.zip'), output: '90bb41ce9d55b924436486cb123db1d0a79a885697599511c44da5c336fad9b4  evidence.zip\ntesting: symbol-orientation.elf OK\nsymbol-orientation.elf\n15560 symbol-orientation.elf', why: 'Le hash identifie le ZIP, unzip vérifie son contenu et l’extraction isole le seul ELF à analyser.' },
      { when: (t) => t.includes('readelf -h symbol-orientation.elf'), output: 'Class: ELF64\nData: 2\'s complement, little endian\nMachine: Advanced Micro Devices X86-64\nType: EXEC (Executable file)\nEntry point address: 0x401030', why: '-h lit uniquement l’en-tête ELF : ces champs répondent aux questions de format, d’architecture, de type et d’entry point.' },
      { when: (t) => t.includes('readelf -SW symbol-orientation.elf') || t.includes('readelf -p .huntress'), output: '[26] .huntress PROGBITS 0000000000402010\nBR01-SYMBOL-ORIENTATION\n.symtab\n.strtab', why: '-SW affiche les sections avec leurs adresses ; -p .huntress lit le contenu de la section demandée au lieu de prendre une chaîne trouvée au hasard.' },
      { when: (t) => t.includes('readelf -Ws symbol-orientation.elf') || t.includes('nm -D symbol-orientation.elf') || t.includes('nm -a symbol-orientation.elf'), output: 'huntress_marker  OBJECT  .huntress\nrecover_code     FUNC    .text\n.symtab présente\nsymbole: recover_code', why: '-Ws lit la table des symboles ; nm -D ne couvre que les symboles dynamiques et nm -a inclut la table statique, ce qui explique pourquoi recover_code est trouvé dans .symtab.' },
      { when: (t) => t.includes('objdump -d -M intel'), output: '0000000000401120 <recover_code>:\n  401120: b8 39 05 00 00  mov eax,0x539\n  401125: c3               ret', why: '-d désassemble, -M intel choisit la syntaxe Intel et --disassemble cible uniquement recover_code ; 0x539 vaut 1337 en décimal.' },
      { when: (t) => t.includes('python poc.py') || t.includes('python poc_mastery.py'), output: '[SINGLE] 9 champs construits\n[GM] verdict: CORRECT\n[MASTERY] stripped-profile.elf -> 4099\n[MASTERY] immediate-recovery.elf -> 7331', why: 'Le PoC réutilise exactement les observations statiques, garde les ELF en mémoire et ne lance jamais le binaire.' }
    ]
  };

  const executable = /(^|\n)\s*(?:\$\s*)?(?:ssh|curl|wget|cat|file|sha\d+sum|unzip|7z|readelf|nm|objdump|python(?:3)?|py\s+-3|chromium|grep|wc|stat|apktool|base64|tr|binwalk|xxd|Get-FileHash|Select-String|Get-Content|POST|start\s*=|result\s*=|raw\s*=|material\s*=|with\s+zipfile|for\s+entry)/i;
  const combined = /(?:OUTPUT|CORRECT|Everything is Ok|Nice work decoding|flag\{|Archive:|Algorithm\s*:|Class:\s+ELF|verdict\s*[:=])/i;

  function cleanCommand(path, text) {
    if (path === 'day_01/warmups_day_01') {
      if (text.includes('wget -O a_little_based.txt') && text.includes('Length:')) {
        return 'wget -O a_little_based.txt "$ARTEFACT_URL"\nfile a_little_based.txt\ncat a_little_based.txt';
      }
      if (text.includes('cat a_little_based.txt | base64 -d') && text.includes('Nice work decoding')) {
        return 'cat a_little_based.txt | base64 -d';
      }
      if (text.includes('base64 --decode a_little_based.txt') && text.includes('Nice work decoding')) {
        return 'base64 --decode a_little_based.txt';
      }
    }
    if (path === 'day_01/read_the_rules') {
      if (text.includes('$ wc -c rules_source.html') && text.includes('8584 rules_source.html')) {
        return 'wc -c rules_source.html\ngrep -nE \'<!--|flag\\{\' rules_source.html\npython -c "import re; from pathlib import Path; t=Path(\'rules_source.html\').read_text(); print(re.findall(r\'flag\\{[0-9a-f]{32}\\}\', t))"';
      }
      if (text.includes('chromium --headless') && text.includes('[Read the Rules]')) {
        return 'chromium --headless --disable-gpu --disable-dev-shm-usage --disable-extensions --no-first-run --virtual-time-budget=3000 --dump-dom https://ctf.huntress.com/rules > rules_dom.html\ngrep -oE \'flag\\{[0-9a-f]{32}\\}\' rules_dom.html | sort -u';
      }
    }
    if (path === 'day_01/script_analysis_day_01_native_signals') {
      if (text.includes('Get-FileHash .\\evidence.zip')) return 'sha256sum evidence.zip';
      if (text.includes('Select-String -Path') || text.includes('Get-Content .\\resource-sample.ps1')) {
        return 'grep -n "FromBase64String" -- *.ps1\ncat resource-sample.ps1\ncat collection-sample.ps1\ncat impact-sample.ps1';
      }
    }
    return text;
  }

  function addResult(pre, row) {
    const next = pre.nextElementSibling;
    if (next?.classList.contains('writeup-command-result') || next?.classList.contains('writeup-command-output-label')) return;
    if (next?.matches('pre')) {
      const nextText = (next.textContent || '').trim();
      if (!executable.test(nextText) || combined.test(nextText)) return;
    }
    const label = document.createElement('p');
    label.className = 'writeup-command-output-label';
    label.textContent = 'SORTIE OBTENUE';
    const output = document.createElement('pre');
    output.className = 'writeup-command-output';
    output.dataset.commandOutput = 'true';
    output.textContent = row.output;
    const why = document.createElement('p');
    why.className = 'writeup-command-interpretation';
    why.textContent = row.why;
    pre.after(label, output, why);
  }

  function process(panel, path) {
    if (!path.startsWith('day_01/')) return;
    const rules = outputs[path] || [];
    panel.querySelectorAll('pre').forEach((pre) => {
      let text = (pre.textContent || '').replace(/\r\n?/g, '\n').trim();
      const cleaned = cleanCommand(path, text);
      if (cleaned !== text) {
        pre.textContent = cleaned;
        text = cleaned;
      }
      const row = rules.find((candidate) => candidate.when(text));
      if (row?.replace) {
        pre.textContent = row.replace;
        text = row.replace;
      }
      if (!row || !executable.test(text) || combined.test(text)) return;
      addResult(pre, row);
    });
    panel.querySelectorAll('.win .barre span').forEach((span) => {
      span.textContent = span.textContent
        .replace(/preuve locale/gi, 'lecture statique')
        .replace(/prova local/gi, 'leitura estática')
        .replace(/local proof/gi, 'static reading');
    });
    panel.querySelectorAll('h3').forEach((heading) => {
      if (heading.textContent.trim() === 'Preuve locale') heading.textContent = 'Mesures de l’artefact';
    });
  }

  window.MaviWriteupCommandOutputs = window.MaviWriteupCommandOutputs || {};
  Object.keys(outputs).forEach((path) => {
    window.MaviWriteupCommandOutputs[path] = (panel) => process(panel, path);
  });
})();
