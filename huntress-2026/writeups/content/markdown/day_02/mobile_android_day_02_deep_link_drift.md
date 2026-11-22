---
schema: "mavi-writeup/v1"
id: "mobile_android_day_02_deep_link_drift"
title: "📱 Deep Link Drift"
day: 2
lane: "mobile-android"
status: "blocked"
---

## MES NOTES

<div class="public"><b>[1] MES NOTES</b> · je traite l’APK comme une archive ZIP, je lis le JSON statiquement et j’applique le codec déclaré aux octets du champ <code>data</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">« Deep Link Drift » peut pousser vers une fausse piste : le nom du challenge parle de deep link, mais le code à soumettre est dans <code>assets/huntress_puzzle.json</code>. Le manifeste, le package et les chaînes du DEX servent à confirmer le contexte et la provenance. Je n’installe pas l’APK et je ne lance aucune Activity.</p>
      <div class="boite i"><span class="t">Séparer le contexte de la réponse</span><p>Le scheme, l’host et le path indiquent une surface de routage. La réponse est le champ <code>data</code> après le codec <code>reverse</code>. Le <code>case</code> et le package servent de garde-fous pour rattacher le résultat au bon <code>setN.answer</code>.</p></div>

      <h3>01 · Identifier l’APK et repérer ses membres</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Vérifier les bytes avant de lire l’application</span></div><div class="cp">
        <p>Je commence par le hash de la première APK Mastery. Une APK peut avoir un nom ressemblant à une autre ; l’empreinte fixe la livraison à laquelle je rattache le résultat.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sha256sum 01_deep_link_drift_mastery_01.apk</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">d4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb  01_deep_link_drift_mastery_01.apk</pre>
      <p class="writeup-command-interpretation">Cette valeur est l’identité de l’APK du premier set. Elle est distincte des deux autres empreintes Mastery.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -Z1 01_deep_link_drift_mastery_01.apk | grep -E &#39;AndroidManifest.xml|assets/huntress_puzzle.json|classes.dex&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">AndroidManifest.xml
assets/huntress_puzzle.json
classes.dex</pre>
      <p class="writeup-command-interpretation">Le manifest et le DEX sont présents, mais le JSON nommé explicitement est le point de départ le plus direct pour le puzzle.</p>
    </div>
      </div></article>

      <h3>02 · Lire le JSON et confirmer le contexte statique</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Ne pas déduire la réponse du deep link</span></div><div class="cp">
        <p>Le JSON est lu avec <code>unzip -p</code>. Cette commande extrait uniquement le membre vers la sortie standard ; elle n’installe rien et n’exécute pas le DEX.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">{&quot;schema&quot;:&quot;huntress.mobile.puzzle.v1&quot;,&quot;day&quot;:2,&quot;codec&quot;:&quot;reverse&quot;,&quot;data&quot;:&quot;EBF92A6A4C86A69F-SNA&quot;}</pre>
      <p class="writeup-command-interpretation">Le schéma confirme le format, <code>day</code> confirme la variante, et <code>codec=reverse</code> indique précisément la transformation à appliquer. La valeur <code>data</code> est encore inversée.</p>
    </div>
        <p>Je vérifie ensuite le contexte dans les chaînes statiques du DEX. <code>strings</code> récupère seulement les séquences imprimables puis <code>grep</code> filtre les marqueurs utiles.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p 01_deep_link_drift_mastery_01.apk classes.dex | strings | grep -E &#39;MOB-|Lcom/huntress/mobile|huntress_puzzle|codec|reverse&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">Day 02\nDeep Link Drift\n\nCase reference: MOB-02-4A1200AF32\n\nAnalyze the public APK and cross the permissive scheme, host, and path validation boundary.
9Lcom/huntress/mobile/d02/v4a1200af3236/ChallengeActivity;
5Lcom/huntress/mobile/d02/v4a1200af3236/DeepLinkDrift;
4Lcom/huntress/mobile/d02/v4a1200af3236/MainActivity;
reverse</pre>
      <p class="writeup-command-interpretation">Le marker <code>MOB-02-4A1200AF32</code> et le package <code>com.huntress.mobile.d02.v4a1200af3236</code> confirment l’association du premier APK. Ils ne remplacent pas le code du champ <code>data</code>.</p>
    </div>
      </div></article>

      <h3>03 · Appliquer le codec et valider le format</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Construire le code depuis la donnée réelle</span></div><div class="cp">
        <p>Je relis le champ <code>data</code> depuis l’APK, j’extrais sa valeur avec <code>sed</code>, puis <code>rev</code> inverse la chaîne. Je ne retape jamais la chaîne encodée dans la commande.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p 01_deep_link_drift_mastery_01.apk assets/huntress_puzzle.json | sed -n &#39;s/.*&quot;data&quot;:&quot;\([^&quot;]*\)&quot;.*/\1/p&#39; | rev</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">ANS-F96A68C4A6A29FBE</pre>
      <p class="writeup-command-interpretation">Le résultat respecte le format annoncé par l’assignment : <code>ANS-</code> suivi de 16 caractères hexadécimaux majuscules. Le PoC refuse toute valeur qui ne respecte pas cette expression.</p>
    </div>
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
    </div>

## EXPERT

<h2>FR · Write-up expert</h2><h3>Lecture de l'APK</h3><p>Un APK est un ZIP. Je n'ai pas besoin de l'installer ni de lancer une activité pour répondre. Le challenge demande le code backend associé au cas mobile. Le bon signal est dans <code>assets/huntress_puzzle.json</code>, pas seulement dans le manifeste Android ou dans le nom du fichier.</p><p>Le codec peut être <code>reverse</code>, <code>plain</code>, <code>base64</code> ou <code>hex</code>. Pour cette variante, le JSON indique <code>codec: reverse</code> : je renverse la chaîne encodée, je la compare au schéma attendu et je vérifie en même temps le package et le case marker.</p>
<h3>Pièges, tests ratés et choix de méthode</h3><ul><li><strong>Piège deep link :</strong> le scheme/host déclaré dans le manifeste décrit une route, pas la réponse. Je ne déduis pas le code depuis le deep link.</li><li><strong>Piège du nom APK :</strong> le nom externe n'est pas une preuve de package. Je lis le JSON et le manifeste présents dans les bytes attribués.</li><li><strong>Mauvais réflexe :</strong> installer l'APK ou lancer une activité. C'est inutile et cela transforme une analyse statique en exécution de contenu non fiable.</li><li><strong>Association :</strong> le Mastery contient trois APK ; je lie chaque résultat à <code>setN.answer</code> avec le case/package, jamais par ordre d'extraction.</li></ul>
<h3>Procédure reproductible</h3><pre>Get-FileHash .\deep_link_drift.apk -Algorithm SHA256
py -c "import zipfile,json; z=zipfile.ZipFile('deep_link_drift.apk'); print(z.namelist())"
py -c "import zipfile,json; z=zipfile.ZipFile('deep_link_drift.apk'); j=json.loads(z.read('assets/huntress_puzzle.json')); print(j)"</pre><p>Le PoC parcourt l'APK comme une archive, refuse les chemins dangereux, sélectionne le JSON par son chemin réel, parse les champs, applique le codec déclaré, puis valide <code>ANS-[A-F0-9]{16}</code>. Il contrôle aussi que l'answer_id du JSON correspond au champ demandé par le serveur.</p>
<h3>Réponses</h3><table><thead><tr><th>Livraison / fichier</th><th>SHA-256 APK</th><th>Case</th><th>Package</th><th>Réponse</th></tr></thead><tbody>
<tr><td>Single</td><td><code>9211e52f1844b86ef8f75622dc36df52e6e7e9935b48cf1d24ded475148cac07</code></td><td><code>MOB-02-15B6E1B835</code></td><td><code>com.huntress.mobile.d02.v15b6e1b8356f</code></td><td class="answer">ANS-A7900B567A0EEA49</td></tr>
<tr><td><code>set1.answer</code></td><td><code>d4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb</code></td><td><code>MOB-02-4A1200AF32</code></td><td><code>com.huntress.mobile.d02.v4a1200af3236</code></td><td class="answer">ANS-F96A68C4A6A29FBE</td></tr>
<tr><td><code>set2.answer</code></td><td><code>94464a726a4ad802a23333043c4941d73298378dcab70449879e790c551d8385</code></td><td><code>MOB-02-55556139E9</code></td><td><code>com.huntress.mobile.d02.v55556139e9ac</code></td><td class="answer">ANS-AEBAD906C4ED0A6D</td></tr>
<tr><td><code>set3.answer</code></td><td><code>de970e5e8533d0e67c02573a973f74845d94cc071eed145b7059f958e24d9cb8</code></td><td><code>MOB-02-0F67445B89</code></td><td><code>com.huntress.mobile.d02.v0f67445b890b</code></td><td class="answer">ANS-DD567984C2573B0E</td></tr></tbody></table><div class="ok"><strong>À retenir :</strong> un deep link est une piste de routage ; la preuve de réponse vient du contenu structuré de l'APK et de la correspondance case/package/answer.</div>
