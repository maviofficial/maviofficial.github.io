(function () {
  const paths = {
    warmup: 'day_02/warmups_day_02',
    metadata: 'day_02/metadata_forensics_day_02_looks_can_be_deceiving',
    script: 'day_02/script_analysis_day_02_encoded_intent',
    mobile: 'day_02/mobile_android_day_02_deep_link_drift',
    binary: 'day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation',
  };

  const escapeHtml = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const pair = (command, output, explanation, language = 'shell') => `
    <div class="writeup-command-pair">
      <pre class="language-${language}">${escapeHtml(command)}</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">${escapeHtml(output)}</pre>
      <p class="writeup-command-interpretation">${explanation}</p>
    </div>`;

  const notes = {};

  notes[paths.warmup] = `
    <div class="public"><b>[1] MES NOTES</b> · je pars des octets attribués, je déroule chaque couche et je garde le lien exact avec <code>setN.message</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Dans « Half a Turn », le titre et la phrase « Thirteen steps forward » donnent une hypothèse raisonnable : ROT13. Je ne la transforme pas immédiatement en réponse. Je vérifie d’abord la structure réelle de chaque blob, puis je décode chaque fragment avec la transformation qui correspond à son contenu. Le Mastery contient huit blobs indépendants ; l’ordre local des fichiers ne doit donc jamais remplacer l’association officielle <code>set1</code> à <code>set8</code>.</p>
      <div class="boite i"><span class="t">Ce que je cherche</span><p>La première ligne est une introduction encodée en Base64. La seconde ligne est une instruction en ROT13. La réponse est le slug final de la dernière ligne non vide, pas la première phrase lisible.</p></div>

      <h3>01 · Figer le fichier avant toute transformation</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Vérifier l’identité du blob</span></div><div class="cp">
        <p>Je commence par le SHA-256 parce qu’un décodage correct sur un mauvais fichier reste une mauvaise solution. La commande lit les octets de <code>01_blob.txt</code> et calcule leur empreinte ; elle ne modifie pas le fichier.</p>
        ${pair('sha256sum 01_blob.txt', '1d7aaca3694625f32db3a0ef5ff8ebc08a5b2dca715a9839e5ff31d256803bdf  01_blob.txt', 'Cette empreinte correspond au blob attribué au premier set. Je conserve cette association jusqu’à la construction de <code>set1.message</code>.')}
      </div></article>

      <h3>02 · Lire les deux fragments comme deux données différentes</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Observer les séparateurs avant de décoder</span></div><div class="cp">
        <p><code>cat</code> affiche les deux lignes sans les interpréter. Chaque ligne commence par un numéro et une tabulation. Je retire uniquement cette présentation avec <code>cut -f2-</code> ; je ne concatène pas les fragments, car ils n’utilisent pas le même encodage.</p>
        ${pair('cat 01_blob.txt', '01\tTmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXM=\n02\trknpg nafjre gb gur Tnzr Znfgre: yhpxl-pnpghf-uneobe-18', 'La tabulation sépare l’identifiant du fragment de sa valeur. L’alphabet de la première valeur est compatible avec Base64 ; la seconde contient une phrase lisible après une rotation de 13 caractères.')}
        ${pair("sed -n '1p' 01_blob.txt | cut -f2- | base64 -d", 'Nice work decoding this warmup! To solve, submit this', 'La commande sélectionne la première ligne, enlève le numéro et la tabulation, puis <code>base64 -d</code> décode les octets. La sortie confirme l’hypothèse Base64, mais elle s’arrête avant le slug : je ne peux pas encore soumettre cette phrase.')}
        ${pair("sed -n '2p' 01_blob.txt | cut -f2- | tr 'A-Za-z' 'N-ZA-Mn-za-m'", 'exact answer to the Game Master: lucky-cactus-harbor-18', 'La commande sélectionne la seconde ligne et applique ROT13 avec deux plages de caractères, une pour les majuscules et une pour les minuscules. Cette sortie contient l’instruction finale et le slug.')}
      </div></article>

      <h3>03 · Reproduire la sélection faite par le PoC</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Refuser une ligne intermédiaire ou ambiguë</span></div><div class="cp">
        <p>Le script d’analyse lit le fichier avec <code>path.read_bytes()</code>, décode le texte complet en ROT13, ignore les lignes vides seulement au moment de choisir la sortie, puis prend la dernière ligne non vide. La regex impose trois mots minuscules, trois tirets et deux chiffres. Ce garde-fou empêche de soumettre la phrase d’introduction ou une sortie de diagnostic.</p>
        ${pair("raw = path.read_bytes()\ndecoded = codecs.decode(raw.decode('utf-8'), 'rot_13')\nlines = [line.strip() for line in decoded.splitlines() if line.strip()]\nanswer = lines[-1]\nassert re.fullmatch(r'[a-z]+-[a-z]+-[a-z]+-\\d{2}', answer)", "answer = 'lucky-cactus-harbor-18'\nformat valide = oui", 'Ce bloc est le script d’analyse, pas le script suspect. Il ne lance rien : il lit, transforme, sélectionne et valide. La valeur est ensuite rangée sous <code>set1.message</code>.', 'python')}
        <p>J’applique exactement la même chaîne aux huit fichiers. Les valeurs extraites sont les suivantes :</p>
        <div class="tbl"><table><thead><tr><th>fichier lu</th><th>answer_id</th><th>réponse</th></tr></thead><tbody>
          <tr><td><code>01_blob.txt</code></td><td><code>set1.message</code></td><td><code>lucky-cactus-harbor-18</code></td></tr>
          <tr><td><code>02_blob.txt</code></td><td><code>set2.message</code></td><td><code>proud-sailor-coral-13</code></td></tr>
          <tr><td><code>03_blob.txt</code></td><td><code>set3.message</code></td><td><code>witty-garden-pepper-98</code></td></tr>
          <tr><td><code>04_blob.txt</code></td><td><code>set4.message</code></td><td><code>handy-rocket-hazel-66</code></td></tr>
          <tr><td><code>05_blob.txt</code></td><td><code>set5.message</code></td><td><code>spry-sailor-dune-75</code></td></tr>
          <tr><td><code>06_blob.txt</code></td><td><code>set6.message</code></td><td><code>plucky-compass-flint-49</code></td></tr>
          <tr><td><code>07_blob.txt</code></td><td><code>set7.message</code></td><td><code>droll-meadow-wagon-37</code></td></tr>
          <tr><td><code>08_blob.txt</code></td><td><code>set8.message</code></td><td><code>speedy-crater-hazel-56</code></td></tr>
        </tbody></table></div>
        <p>Le format à soumettre est donc le slug seul, sans préfixe <code>answer=</code>, sans phrase et sous l’identifiant exact du set. Le manifeste Mastery archivé indique que les huit réponses ont été acceptées et que le verdict final est <code>CORRECT</code>.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La réponse n’est ni le premier texte lisible ni le contenu brut. C’est la dernière ligne non vide après décodage complet, validée par le format, puis associée au bon <code>setN.message</code>.</p></div>
    </div>`;

  notes[paths.metadata] = `
    <div class="public"><b>[1] MES NOTES</b> · je sépare l’archive extérieure, les ZIP internes et les octets de <code>evidence-note.txt</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">« Looks Can Be Deceiving » décrit exactement le piège : le nom de l’archive n’est pas le niveau de preuve demandé. Chaque livraison est un ZIP extérieur de 871 octets, qui contient deux ZIP internes de 287 et 286 octets, chacun contenant enfin une note de 126 octets. Je descends ces niveaux dans cet ordre et je calcule les empreintes sur la note finale.</p>
      <div class="boite i"><span class="t">Ce qui serait une mauvaise réponse</span><p>Le SHA-256 de l’archive extérieure est utile pour identifier la livraison, mais il ne répond pas à la question <code>evidence-note-sha256</code>. De même, le hash du ZIP interne ne doit pas être confondu avec le hash des 126 octets de la note.</p></div>

      <h3>01 · Vérifier la livraison et les deux niveaux internes</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Identifier le conteneur sans lui attribuer les réponses</span></div><div class="cp">
        <p>Je commence par l’empreinte du ZIP extérieur. Les deux livraisons ont la même empreinte dans cette attribution, mais je garde leur numéro, car il reste nécessaire pour l’association <code>set1</code>/<code>set2</code>.</p>
        ${pair('sha256sum 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', 'b440817993a8b1dfa992205092e62b3a99806b756bfc357cbf2f4f7865a34dd  01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', 'Cette valeur identifie l’archive extérieure. Je ne l’utilise pas comme le SHA-256 de la note.')}
        ${pair('unzip -Z1 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip', 'metadata-day-02-evidence-01.zip\nmetadata-day-02-evidence-02.zip', 'La commande liste les deux membres sans les extraire. Je vois maintenant le niveau intermédiaire et je peux sélectionner le ZIP correspondant au set à mesurer.')}
        ${pair('unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip | sha256sum', 'cce8db2b5de1ea013e7dc21a26eaa6a7d794035ce190b5082388bdcbe1c72379  -', 'Le flux est le ZIP interne. Ce hash est encore différent de celui de la note ; cette différence confirme pourquoi chaque niveau doit être nommé.')}
        ${pair('unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip > evidence-01.zip', 'aucune sortie standard ; evidence-01.zip est écrit', 'La redirection matérialise uniquement le ZIP interne pour les commandes suivantes. Elle ne transforme pas ses octets et ne les affiche pas.')}
      </div></article>

      <h3>02 · Atteindre la note utile</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Mesurer le dernier membre, pas le conteneur</span></div><div class="cp">
        <p>Je liste le ZIP interne puis je demande uniquement son membre <code>evidence-note.txt</code>. <code>unzip -p</code> envoie les octets sur la sortie standard ; le pipe permet de mesurer ou de hasher le fichier sans le réécrire ni le convertir.</p>
        ${pair('unzip -p evidence-01.zip evidence-note.txt | wc -c', '126', 'La taille de réponse est celle des octets de la note, 126, et non les 871 octets de l’archive extérieure.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt', 'Huntress Metadata Forensics evidence note\nCase marker: CASE-8C68D257F197\nEndpoint: WS-D7D72D41\nCollected sequence: 1111497513', 'Le texte confirme le type de preuve et montre que les retours à la ligne font partie des octets. Je ne le recopie pas dans un nouveau fichier avant de calculer les digests.')}
      </div></article>

      <h3>03 · Calculer les six champs demandés</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Conserver le même flux pour toutes les mesures</span></div><div class="cp">
        <p>Les trois commandes de hash reçoivent exactement le même flux de 126 octets. La dernière commande prend les 16 premiers octets et les affiche en hexadécimal compact, sans espace et sans conversion de casse.</p>
        ${pair('unzip -p evidence-01.zip evidence-note.txt | md5sum', 'a9d3ed4af9dac332cae41979d6d328cd  -', 'C’est le champ <code>set1.evidence-note-md5</code>.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | sha1sum', 'f168fce556d41d1b9f7a096ef725e59ca86770ba  -', 'C’est le champ <code>set1.evidence-note-sha1</code>.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | sha256sum', 'bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8  -', 'C’est le champ <code>set1.evidence-note-sha256</code>, qui ne doit pas être remplacé par le hash du ZIP extérieur.')}
        ${pair('unzip -p evidence-01.zip evidence-note.txt | xxd -p -l 16', '48756e7472657373204d657461646174', 'Les 16 octets correspondent au préfixe ASCII « Huntress Metadat ». C’est le champ <code>set1.evidence-note-magic-prefix-hex-16</code>.')}
      </div></article>

      <h3>04 · Répéter sans mélanger les sets</h3>
      <article class="etape"><div class="tt"><b>04.</b><span>Associer chaque mesure au bon answer_id</span></div><div class="cp">
        <p>Le second ZIP extérieur porte le même hash, mais son ZIP interne et sa note ont des octets différents. Le tableau final conserve donc le préfixe de set pour chaque réponse :</p>
        <div class="tbl"><table><thead><tr><th>set</th><th>filename</th><th>size</th><th>md5</th><th>sha1</th><th>sha256</th><th>magic-prefix-hex-16</th></tr></thead><tbody>
          <tr><td><code>set1</code></td><td><code>evidence-note.txt</code></td><td><code>126</code></td><td><code>a9d3ed4af9dac332cae41979d6d328cd</code></td><td><code>f168fce556d41d1b9f7a096ef725e59ca86770ba</code></td><td><code>bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8</code></td><td><code>48756e7472657373204d657461646174</code></td></tr>
          <tr><td><code>set2</code></td><td><code>evidence-note.txt</code></td><td><code>126</code></td><td><code>6e1f1a14d8f1766a78fab0b95e0234d4</code></td><td><code>6633b141d27e69867c4c5bc49fcd13c5ccc0e325</code></td><td><code>53564fe3e471d718f18af2fdc5d60bc3edf18bf40fa9ddee4c26f330b6002bb4</code></td><td><code>48756e7472657373204d657461646174</code></td></tr>
        </tbody></table></div>
        <p>Les six champs de chaque ligne sont soumis sous les identifiants exacts du manifeste : <code>set1.evidence-note-*</code> et <code>set2.evidence-note-*</code>. Les archives Mastery archivées ont reçu le verdict <code>CORRECT</code>.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La résolution consiste à distinguer archive extérieure, ZIP interne et note. Les réponses sont les propriétés du dernier niveau, mesurées sur les bytes bruts et rattachées au bon set.</p></div>
    </div>`;

  notes[paths.mobile] = `
    <div class="public"><b>[1] MES NOTES</b> · je traite l’APK comme une archive ZIP, je lis le JSON statiquement et j’applique le codec déclaré aux octets du champ <code>data</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">« Deep Link Drift » peut pousser vers une fausse piste : le nom du challenge parle de deep link, mais le code à soumettre est dans <code>assets/huntress_puzzle.json</code>. Le manifeste, le package et les chaînes du DEX servent à confirmer le contexte et la provenance. Je n’installe pas l’APK et je ne lance aucune Activity.</p>
      <div class="boite i"><span class="t">Séparer le contexte de la réponse</span><p>Le scheme, l’host et le path indiquent une surface de routage. La réponse est le champ <code>data</code> après le codec <code>reverse</code>. Le <code>case</code> et le package servent de garde-fous pour rattacher le résultat au bon <code>setN.answer</code>.</p></div>

      <h3>01 · Identifier l’APK et repérer ses membres</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Vérifier les bytes avant de lire l’application</span></div><div class="cp">
        <p>Je commence par le hash de la première APK Mastery. Une APK peut avoir un nom ressemblant à une autre ; l’empreinte fixe la livraison à laquelle je rattache le résultat.</p>
        ${pair('sha256sum 01_deep_link_drift_mastery_01.apk', 'd4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb  01_deep_link_drift_mastery_01.apk', 'Cette valeur est l’identité de l’APK du premier set. Elle est distincte des deux autres empreintes Mastery.')}
        ${pair("unzip -Z1 01_deep_link_drift_mastery_01.apk | grep -E 'AndroidManifest.xml|assets/huntress_puzzle.json|classes.dex'", 'AndroidManifest.xml\nassets/huntress_puzzle.json\nclasses.dex', 'Le manifest et le DEX sont présents, mais le JSON nommé explicitement est le point de départ le plus direct pour le puzzle.')}
      </div></article>

      <h3>02 · Lire le JSON et confirmer le contexte statique</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Ne pas déduire la réponse du deep link</span></div><div class="cp">
        <p>Le JSON est lu avec <code>unzip -p</code>. Cette commande extrait uniquement le membre vers la sortie standard ; elle n’installe rien et n’exécute pas le DEX.</p>
        ${pair('unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json', '{"schema":"huntress.mobile.puzzle.v1","day":2,"codec":"reverse","data":"EBF92A6A4C86A69F-SNA"}', 'Le schéma confirme le format, <code>day</code> confirme la variante, et <code>codec=reverse</code> indique précisément la transformation à appliquer. La valeur <code>data</code> est encore inversée.')}
        <p>Je vérifie ensuite le contexte dans les chaînes statiques du DEX. <code>strings</code> récupère seulement les séquences imprimables puis <code>grep</code> filtre les marqueurs utiles.</p>
        ${pair("unzip -p 01_deep_link_drift_mastery_01.apk classes.dex | strings | grep -E 'MOB-|Lcom/huntress/mobile|huntress_puzzle|codec|reverse'", 'Day 02\\nDeep Link Drift\\n\\nCase reference: MOB-02-4A1200AF32\\n\\nAnalyze the public APK and cross the permissive scheme, host, and path validation boundary.\n9Lcom/huntress/mobile/d02/v4a1200af3236/ChallengeActivity;\n5Lcom/huntress/mobile/d02/v4a1200af3236/DeepLinkDrift;\n4Lcom/huntress/mobile/d02/v4a1200af3236/MainActivity;\nreverse', 'Le marker <code>MOB-02-4A1200AF32</code> et le package <code>com.huntress.mobile.d02.v4a1200af3236</code> confirment l’association du premier APK. Ils ne remplacent pas le code du champ <code>data</code>.')}
      </div></article>

      <h3>03 · Appliquer le codec et valider le format</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Construire le code depuis la donnée réelle</span></div><div class="cp">
        <p>Je relis le champ <code>data</code> depuis l’APK, j’extrais sa valeur avec <code>sed</code>, puis <code>rev</code> inverse la chaîne. Je ne retape jamais la chaîne encodée dans la commande.</p>
        ${pair("unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json | sed -n 's/.*\"data\":\"\\([^\"]*\\)\".*/\\1/p' | rev", 'ANS-F96A68C4A6A29FBE', 'Le résultat respecte le format annoncé par l’assignment : <code>ANS-</code> suivi de 16 caractères hexadécimaux majuscules. Le PoC refuse toute valeur qui ne respecte pas cette expression.')}
        <p>Le PoC fait la même chose en mémoire : il ouvre l’APK comme un ZIP, refuse les chemins dangereux et les entrées inattendues, trouve le JSON, vérifie <code>schema</code> et <code>day</code>, choisit le décodeur <code>reverse</code>, puis exige un résultat unique avant de l’associer au set.</p>
      </div></article>

      <h3>04 · Répéter sur les trois APK et conserver les answer_id</h3>
      <article class="etape"><div class="tt"><b>04.</b><span>Rattacher la valeur au case et au set</span></div><div class="cp">
        <div class="tbl"><table><thead><tr><th>APK</th><th>SHA-256</th><th>case</th><th>package</th><th>réponse</th><th>answer_id</th></tr></thead><tbody>
          <tr><td><code>01_deep_link_drift_mastery_01.apk</code></td><td><code>d4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb</code></td><td><code>MOB-02-4A1200AF32</code></td><td><code>com.huntress.mobile.d02.v4a1200af3236</code></td><td><code>ANS-F96A68C4A6A29FBE</code></td><td><code>set1.answer</code></td></tr>
          <tr><td><code>02_deep_link_drift_mastery_02.apk</code></td><td><code>94464a726a4ad802a23333043c4941d73298378dcab70449879e790c551d8385</code></td><td><code>MOB-02-55556139E9</code></td><td><code>com.huntress.mobile.d02.v55556139e9ac</code></td><td><code>ANS-AEBAD906C4ED0A6D</code></td><td><code>set2.answer</code></td></tr>
          <tr><td><code>03_deep_link_drift_mastery_03.apk</code></td><td><code>de970e5e8533d0e67c02573a973f74845d94cc071eed145b7059f958e24d9cb8</code></td><td><code>MOB-02-0F67445B89</code></td><td><code>com.huntress.mobile.d02.v0f67445b890b</code></td><td><code>ANS-DD567984C2573B0E</code></td><td><code>set3.answer</code></td></tr>
        </tbody></table></div>
        <p>Le manifeste Mastery archivé confirme le verdict <code>CORRECT</code>. La réponse finale est toujours le code exact, sans commentaire et sans le case marker.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>Le deep link explique la frontière de validation, mais il ne fournit pas directement la solution. La réponse vient de <code>data</code>, inversé selon le codec déclaré puis contrôlé par le schéma, le jour, le case, le package et le format <code>ANS-...</code>.</p></div>
    </div>`;

  notes[paths.binary] = `
    <div class="public"><b>[1] MES NOTES</b> · deux spécimens, lecture statique, distinction ELF/PE, symboles C++ et bloc HCFG vérifié par CRC32.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Le bundle contient toujours un spécimen C et un spécimen C++, mais le format du second change selon la livraison : le set 1 contient un PE32+ nommé <code>day02-cpp.exe</code>, alors que le set 2 contient un ELF64 nommé <code>day02-cpp.elf</code>. Cette différence est un piège volontaire. Je commence par l’identité de l’archive et les magic bytes, puis je cherche les symboles et enfin la configuration <code>HCFG</code>. Je ne lance aucun binaire.</p>
      <div class="boite i"><span class="t">Ce qui m’évite une fausse piste</span><p>L’extension <code>.exe</code> ne prouve pas le format PE, et le premier symbole <code>_ZTV</code> ne prouve pas qu’il s’agit du vtable recherché. Le symbole utile est celui de <code>DiscoveryEngine</code>, la classe qui possède <code>score</code>. Le démanglage aide à comprendre, mais la réponse attendue garde le symbole manglé brut.</p></div>

      <h3>01 · Vérifier les deux bundles Mastery</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Conserver le lien entre archive, set et membres</span></div><div class="cp">
        <p>Je calcule le hash avant extraction. Le premier bundle correspond au set 1 ; le second correspond au set 2.</p>
        ${pair('sha256sum 01_evidence.zip', '6a35d7872fea9031c98e32cad6978b6fabd1fa87afe0c83c22e43baba530074d  01_evidence.zip', 'Cette empreinte fixe la livraison qui contient le PE32+. Je ne mélange pas ses valeurs avec le bundle ELF du set 2.')}
        ${pair('unzip -Z1 01_evidence.zip', 'day01-c.elf\nday02-cpp.exe', 'Le premier membre est le C ; le second porte une extension Windows, mais il faudra encore lire son format réel.')}
        ${pair('sha256sum 02_evidence.zip', '027b47a60553a81f17c507da14d64d2db60a2e923c1fb8e628ae002fbcd8b9e1  02_evidence.zip', 'Cette seconde empreinte fixe le set 2.')}
        ${pair('unzip -Z1 02_evidence.zip', 'day01-c.elf\nday02-cpp.elf', 'Le nom change, mais ce n’est pas le nom qui déterminera la réponse : les magic bytes et les headers seront la preuve.')}
      </div></article>

      <h3>02 · Identifier les formats sans exécuter les binaires</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Lire les headers et les chaînes utiles</span></div><div class="cp">
        <p>Après l’ouverture contrôlée des membres par le PoC, <code>readelf</code>, <code>strings</code> et <code>nm</code> lisent uniquement les structures statiques. Le premier spécimen est un ELF64 x86-64 et la première livraison C++ est un PE32+ x86-64.</p>
        ${pair("readelf -h day01-c.elf | grep -E 'Class|Machine'", 'Class:                             ELF64\nMachine:                           Advanced Micro Devices X86-64', 'Ces deux champs répondent au format et à l’architecture du C. Je n’ai pas besoin de l’entry point pour construire le marker demandé.')}
        ${pair("strings -a day01-c.elf | grep 'BR01-CATALOG'", 'BR01-CATALOG-000', 'La chaîne de catalogue est littérale dans le C du set 1. Pour le set 2, le même contrôle donne <code>BR01-CATALOG-005</code>.')}
        ${pair("strings -a day02-cpp.exe | grep -E '_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine'", '_ZNK15DiscoveryEngine5scoreEPKc\n_ZTV15DiscoveryEngine\n_ZTI15DiscoveryEngine', 'Les symboles relient la méthode <code>score</code>, le vtable et le typeinfo à la même classe logique. Je conserve les noms bruts, car c’est ce format qui est demandé.')}
        ${pair("nm day02-cpp.elf | grep -E '_ZNK15DiscoveryEngine5scoreEPKc|_ZTV15DiscoveryEngine|_ZTI15DiscoveryEngine'", '_ZTI15DiscoveryEngine\n_ZTV15DiscoveryEngine\n_ZNK15DiscoveryEngine5scoreEPKc', 'Le set 2 confirme la même famille de symboles dans un ELF. Le fait que le fichier soit ELF et non PE ne change pas les noms C++ manglés.')}
      </div></article>

      <h3>03 · Comprendre HCFG au lieu de choisir un nombre au hasard</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Déchiffrer puis vérifier le bloc de configuration</span></div><div class="cp">
        <p>Le PoC repère le bloc <code>HCFG</code> dans les données du C++, lit sa version et sa longueur, récupère la clé XOR prévue par le spécimen, transforme chaque octet du payload, puis calcule le CRC32 sur le clair obtenu. Le CRC porte sur le payload décodé, pas sur tout le fichier.</p>
        ${pair("plain = bytes(value ^ xor_key for value in encrypted)\nassert zlib.crc32(plain) == expected_crc\nfields = parse_hcfg(plain)", 'set1 : xor_key=0x32 | config_crc32=0xffdeebbe | campaign=BR02-001\nset2 : xor_key=0x36 | config_crc32=0xe810e785 | campaign=BR02-005', 'La clé, la longueur et le CRC forment trois garde-fous. Une mauvaise archive ou un mauvais offset est refusé avant que les champs campaign, domain, URL et mutex soient utilisés.', 'python')}
        <div class="tbl"><table><thead><tr><th>champ</th><th>set1</th><th>set2</th></tr></thead><tbody>
          <tr><td><code>c_marker</code></td><td><code>BR01-CATALOG-000</code></td><td><code>BR01-CATALOG-005</code></td></tr>
          <tr><td><code>c_recover_code</code></td><td><code>8100</code></td><td><code>8105</code></td></tr>
          <tr><td><code>cpp_format</code></td><td><code>PE32+</code></td><td><code>ELF64</code></td></tr>
          <tr><td><code>cpp_xor_key</code></td><td><code>0x32</code></td><td><code>0x36</code></td></tr>
          <tr><td><code>cpp_config_crc32</code></td><td><code>0xffdeebbe</code></td><td><code>0xe810e785</code></td></tr>
          <tr><td><code>campaign</code></td><td><code>BR02-001</code></td><td><code>BR02-005</code></td></tr>
          <tr><td><code>domain</code></td><td><code>node-001.day02.example.invalid</code></td><td><code>node-005.day02.example.invalid</code></td></tr>
          <tr><td><code>url</code></td><td><code>https://node-001.day02.example.invalid/api/BR02-001</code></td><td><code>https://node-005.day02.example.invalid/api/BR02-005</code></td></tr>
          <tr><td><code>mutex</code></td><td><code>Global\\HuntressBR02_001</code></td><td><code>Global\\HuntressBR02_005</code></td></tr>
        </tbody></table></div>
      </div></article>

      <h3>04 · Construire les answer_id sans perdre le niveau de preuve</h3>
      <article class="etape"><div class="tt"><b>04.</b><span>Utiliser les champs exacts du contrat</span></div><div class="cp">
        <p>Pour le C, le solveur construit <code>c_sha256</code>, <code>c_marker</code>, <code>c_has_symtab</code>, <code>c_recover_code</code> et <code>c_machine</code>. Pour le C++, il ajoute <code>cpp_sha256</code>, <code>cpp_format</code>, <code>cpp_xor_key</code>, <code>cpp_config_crc32</code>, <code>campaign</code>, <code>domain</code>, <code>url</code>, <code>mutex</code>, <code>has_cpp_vtable</code>, <code>has_cpp_typeinfo</code>, <code>mangled_score_symbol</code> et <code>vtable_symbol</code>. Chaque clé reçoit le préfixe <code>set1.</code> ou <code>set2.</code>.</p>
        <div class="tbl"><table><thead><tr><th>champ</th><th>set1</th><th>set2</th></tr></thead><tbody>
          <tr><td><code>cpp_sha256</code></td><td><code>1db6cd34482281e61ef34dd5695745b9370549e63a5241afbc7c5f9bda911cfc</code></td><td><code>018d4f5fe9eeb93de91d43101effb31e2da31e3606622da433653d35f333e6f5</code></td></tr>
          <tr><td><code>has_cpp_vtable</code></td><td><code>true</code></td><td><code>true</code></td></tr>
          <tr><td><code>has_cpp_typeinfo</code></td><td><code>true</code></td><td><code>true</code></td></tr>
          <tr><td><code>mangled_score_symbol</code></td><td colspan="2"><code>_ZNK15DiscoveryEngine5scoreEPKc</code></td></tr>
          <tr><td><code>vtable_symbol</code></td><td colspan="2"><code>_ZTV15DiscoveryEngine</code></td></tr>
        </tbody></table></div>
        <p>Le mapping est accepté uniquement si le hash, le format, le marker, la classe et le CRC correspondent à la livraison. Le manifeste Mastery archivé indique un verdict <code>CORRECT</code> pour les deux ensembles.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La solution vient de la convergence entre magic bytes, headers, symboles C++, classe pertinente et bloc HCFG contrôlé par CRC32. Une extension, un premier vtable ou un entier décodé sans contrôle ne suffisent pas.</p></div>
    </div>`;

  notes[paths.script] = `
    <div class="public"><b>[1] MES NOTES</b> · trois PS1 et neuf JS, décodage statique contrôlé, 87 champs par set et 174 champs au total.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">« Host With the Most » est le challenge où il faut le plus séparer le script analysé du script d’analyse. Les PS1 et JS ressemblent à des charges, mais je les traite comme des octets et du texte. Le PoC lit les ZIP en mémoire, décode les descripteurs, reconstruit leurs graphes et prépare un dictionnaire <code>answer_id → valeur</code>. Il ne lance ni PowerShell, ni WSH, ni <code>eval</code>, ni URL.</p>
      <div class="boite i"><span class="t">Contrat réel du Mastery</span><p>Le manifeste contient deux livraisons de 12 scripts, soit 3 PS1 et 9 JS par ZIP. Chaque set possède 87 champs : les 174 identifiants sont tous distincts et préfixés par <code>set1.</code> ou <code>set2.</code>. Les deux ZIP ont des noms internes identiques, donc le SHA-256 de la livraison est indispensable pour empêcher un mélange.</p></div>

      <h3>01 · Figer les deux ZIP et inventorier les 12 scripts</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Commencer par les bytes, pas par le nom du rôle</span></div><div class="cp">
        <p>Je calcule le hash du premier ZIP. Cette commande ne décode rien ; elle prouve uniquement quelle livraison alimente le set 1. Le second hash reste associé au set 2.</p>
        ${pair('sha256sum 01_evidence.zip', '57ad9f5eff4e8457ef041ca2b419c2f92ad1df70abd09ea77ecd54035a13030c  01_evidence.zip', 'Le set 1 est maintenant fixé. Le set 2 utilise <code>02bd38e805875682f43c3b51fd02eda4fdfffc47d6d6481238f4cd5149dfc8d9</code>.')}
        ${pair('unzip -Z1 01_evidence.zip', 'resource-sample.ps1\ncollection-sample.ps1\nimpact-sample.ps1\nhost-context.js\nmemory-stage.js\nembedded-write.js\nremote-write.js\nlocal-dispatch.js\nstaged-handoff.js\noutbound-transfer.js\nimpact-plan.js\nrelay-handoff.js', 'La liste confirme 3 PS1 et 9 JS. Je garde le nom comme provenance, mais je ne déduis pas le rôle : le rôle vient du descripteur et du graphe terminal.')}
      </div></article>

      <h3>02 · Décoder les PowerShell en données</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Base64, UTF-8, JSON, puis classification</span></div><div class="cp">
        <p>Pour chaque PS1, le PoC cherche un appel littéral à <code>FromBase64String</code>. Il valide le Base64, décode les octets en UTF-8 et passe le texte à <code>json.loads</code>. Il n’évalue jamais l’expression PowerShell qui entourait la constante.</p>
        ${pair("decoded = decode_descriptor(raw_bytes, declared_codec)\ndescriptor = json.loads(decoded.decode('utf-8'))\nassert descriptor['role'] in ALLOWED_ROLES\nanswer = descriptor[field]", '[HOST MOST] resource-sample.ps1 | Base64 -> UTF-8 -> JSON | resource_hijacking\n[HOST MOST] collection-sample.ps1 | Base64 -> UTF-8 -> JSON | synthetic_collection\n[HOST MOST] impact-sample.ps1 | Base64 -> UTF-8 -> JSON | synthetic_impact', 'Le descripteur fournit les champs ; les contrôles imposent un rôle autorisé. Les indicateurs et les primitives du script sont ensuite corrélés : wallet/mutex pour <code>resource_hijacking</code>, <code>Login Data</code>/<code>Cookies</code> pour la collection, extension et note de récupération pour l’impact.', 'python')}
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
        ${pair("descriptor = parse_static_literals(source)\nsyntax = _js_syntax(source)\nrole, attack = _js_role_attack(descriptor['steps'])\nanswer_parts = _answer_parts(set_name, file_name, descriptor)", '[HOST MOST] 12 scripts décodés\n[HOST MOST] 9 descripteurs JavaScript classés\n[HOST MOST] 2 chaînes staged_chain identifiées\n[HOST MOST] 87 réponses par set | 174 réponses au total', 'Les fonctions sont volontairement séparées : extraction, parsing, classification, extraction de champs et mapping vers <code>answer_id</code>. Une URL ou un nom de fichier ne peut donc pas décider seul du rôle.', 'python')}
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
        ${pair("python3 - <<'PY'\n# lecture des deux ZIP, décodage statique, mapping answer_id\n# solve(context) est appelé sans réseau ni soumission\nPY", 'TRACE_HEAD:\nSHA256=57ad9f5eff4e8457... | ZIP en RAM | 12 scripts\nresource-sample.ps1 -> resource_hijacking\ncollection-sample.ps1 -> synthetic_collection\nimpact-sample.ps1 -> synthetic_impact\nTRACE_TAIL:\nset2.jscript-relay-role = staged_chain\nset2.jscript-relay-attack = T1059.007\n[mastery] 174/174 reponses calculees depuis les bytes; SUBMIT/ACCEPTED/CORRECT = GM.py\nREAL_POC_RESULT_COUNT 174\nset1.resource-scenario = resource_hijacking\nset1.resource-attack = T1496\nset1.collection-attack = T1555.003\nset1.impact-attack = T1486\nset1.jscript-uploader-role = uploader\nset2.jscript-relay-role = staged_chain', 'Le script d’analyse lit les deux fichiers, reconstruit les réponses et affiche le compte obtenu. La mention <code>SUBMIT/ACCEPTED/CORRECT = GM.py</code> décrit le contrat de sortie du PoC ; aucune soumission n’est faite par cette analyse. Le manifeste Mastery archivé, lui, conserve le verdict <code>CORRECT</code>.', 'python')}
        <p>Les champs représentatifs montrent la chaîne complète : un descripteur devient un rôle ou une technique, puis une valeur exacte, puis une clé comme <code>set1.resource-attack</code> ou <code>set2.jscript-relay-role</code>. Les 174 réponses ont été calculées depuis les bytes, sans exécution du contenu suspect.</p>
      </div></article>
      <div class="boite"><span class="t">CONCLUSION</span><p>La résolution repose sur une chaîne contrôlée : lire les ZIP, décoder les littéraux, parser le JSON, reconstruire le graphe, distinguer les trois styles de syntaxe et rattacher chaque valeur au bon set et au bon <code>answer_id</code>. Le comportement est compris sans être exécuté.</p></div>
    </div>`;

  window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
  Object.entries(notes).forEach(([path, personalNotes]) => {
    window.MaviWriteupOverrides[path] = window.MaviWriteupOverrides[path] || {};
    window.MaviWriteupOverrides[path].fr = {
      ...(window.MaviWriteupOverrides[path].fr || {}),
      personalNotes,
    };
  });
})();
