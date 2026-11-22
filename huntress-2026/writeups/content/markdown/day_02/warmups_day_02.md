---
schema: "mavi-writeup/v1"
id: "warmups_day_02"
title: "👶 Half a Turn"
day: 2
lane: "warmups"
status: "blocked"
---

## MES NOTES

<div class="public"><b>[1] MES NOTES</b> · je pars des octets attribués, je déroule chaque couche et je garde le lien exact avec <code>setN.message</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">Dans « Half a Turn », le titre et la phrase « Thirteen steps forward » donnent une hypothèse raisonnable : ROT13. Je ne la transforme pas immédiatement en réponse. Je vérifie d’abord la structure réelle de chaque blob, puis je décode chaque fragment avec la transformation qui correspond à son contenu. Le Mastery contient huit blobs indépendants ; l’ordre local des fichiers ne doit donc jamais remplacer l’association officielle <code>set1</code> à <code>set8</code>.</p>
      <div class="boite i"><span class="t">Ce que je cherche</span><p>La première ligne est une introduction encodée en Base64. La seconde ligne est une instruction en ROT13. La réponse est le slug final de la dernière ligne non vide, pas la première phrase lisible.</p></div>

      <h3>01 · Figer le fichier avant toute transformation</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Vérifier l’identité du blob</span></div><div class="cp">
        <p>Je commence par le SHA-256 parce qu’un décodage correct sur un mauvais fichier reste une mauvaise solution. La commande lit les octets de <code>01_blob.txt</code> et calcule leur empreinte ; elle ne modifie pas le fichier.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sha256sum 01_blob.txt</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">1d7aaca3694625f32db3a0ef5ff8ebc08a5b2dca715a9839e5ff31d256803bdf  01_blob.txt</pre>
      <p class="writeup-command-interpretation">Cette empreinte correspond au blob attribué au premier set. Je conserve cette association jusqu’à la construction de <code>set1.message</code>.</p>
    </div>
      </div></article>

      <h3>02 · Lire les deux fragments comme deux données différentes</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Observer les séparateurs avant de décoder</span></div><div class="cp">
        <p><code>cat</code> affiche les deux lignes sans les interpréter. Chaque ligne commence par un numéro et une tabulation. Je retire uniquement cette présentation avec <code>cut -f2-</code> ; je ne concatène pas les fragments, car ils n’utilisent pas le même encodage.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">cat 01_blob.txt</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">01	TmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXM=
02	rknpg nafjre gb gur Tnzr Znfgre: yhpxl-pnpghf-uneobe-18</pre>
      <p class="writeup-command-interpretation">La tabulation sépare l’identifiant du fragment de sa valeur. L’alphabet de la première valeur est compatible avec Base64 ; la seconde contient une phrase lisible après une rotation de 13 caractères.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sed -n &#39;1p&#39; 01_blob.txt | cut -f2- | base64 -d</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">Nice work decoding this warmup! To solve, submit this</pre>
      <p class="writeup-command-interpretation">La commande sélectionne la première ligne, enlève le numéro et la tabulation, puis <code>base64 -d</code> décode les octets. La sortie confirme l’hypothèse Base64, mais elle s’arrête avant le slug : je ne peux pas encore soumettre cette phrase.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sed -n &#39;2p&#39; 01_blob.txt | cut -f2- | tr &#39;A-Za-z&#39; &#39;N-ZA-Mn-za-m&#39;</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">exact answer to the Game Master: lucky-cactus-harbor-18</pre>
      <p class="writeup-command-interpretation">La commande sélectionne la seconde ligne et applique ROT13 avec deux plages de caractères, une pour les majuscules et une pour les minuscules. Cette sortie contient l’instruction finale et le slug.</p>
    </div>
      </div></article>

      <h3>03 · Reproduire la sélection faite par le PoC</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Refuser une ligne intermédiaire ou ambiguë</span></div><div class="cp">
        <p>Le script d’analyse lit le fichier avec <code>path.read_bytes()</code>, décode le texte complet en ROT13, ignore les lignes vides seulement au moment de choisir la sortie, puis prend la dernière ligne non vide. La regex impose trois mots minuscules, trois tirets et deux chiffres. Ce garde-fou empêche de soumettre la phrase d’introduction ou une sortie de diagnostic.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-python">raw = path.read_bytes()
decoded = codecs.decode(raw.decode(&#39;utf-8&#39;), &#39;rot_13&#39;)
lines = [line.strip() for line in decoded.splitlines() if line.strip()]
answer = lines[-1]
assert re.fullmatch(r&#39;[a-z]+-[a-z]+-[a-z]+-\d{2}&#39;, answer)</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">answer = &#39;lucky-cactus-harbor-18&#39;
format valide = oui</pre>
      <p class="writeup-command-interpretation">Ce bloc est le script d’analyse, pas le script suspect. Il ne lance rien : il lit, transforme, sélectionne et valide. La valeur est ensuite rangée sous <code>set1.message</code>.</p>
    </div>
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
    </div>

## EXPERT

<h2>FR · Write-up expert</h2>
<h3>Intention du challenge</h3>
<p>Le titre donne le vrai indice : « Half a Turn » et la phrase « Thirteen steps forward » pointent vers ROT13. Le piège est de voir un blob qui ressemble à du Base64 et de s'arrêter au premier décodage lisible. La bonne méthode est de prendre chaque fichier attribué, de supprimer uniquement les séparateurs de présentation, de décoder toutes les couches annoncées, puis de garder la dernière ligne non vide décodée.</p>
<p>Dans le Mastery, il y a huit livraisons indépendantes. Les identifiants de réponse sont <code>set1.message</code> à <code>set8.message</code>. Chaque réponse doit être un slug de trois mots minuscules séparés par des tirets, suivi d'un tiret et de deux chiffres.</p>
<h3>Réflexion, mauvais tests et pièges</h3>
<ul>
<li><strong>Mauvaise première pensée :</strong> traiter le contenu comme du Base64 pur parce que l'alphabet en contient les caractères. Ce test produit parfois une sortie partiellement lisible, mais il ne valide ni la couche ni l'instruction finale.</li>
<li><strong>Mauvais test :</strong> prendre la première chaîne qui ressemble à un slug. Les blobs contiennent des lignes intermédiaires et la consigne demande explicitement la dernière ligne décodée non vide.</li>
<li><strong>Piège d'association :</strong> les huit fichiers ont le même nom logique, <code>blob.txt</code>. Je lie donc chaque fichier à son <code>setN.message</code> par la livraison officielle, jamais par un tri de noms ou par l'ordre de découverte sur disque.</li>
<li><strong>Piège de bytes :</strong> je ne recopie pas les chaînes dans un script. Je lis les fichiers téléchargés, calcule le SHA-256, puis je décode ces octets exacts.</li>
</ul>
<h3>Procédure reproductible</h3>
<pre>Get-FileHash .\01_blob.txt -Algorithm SHA256
py -c "import codecs,pathlib; b=pathlib.Path(r'.\\01_blob.txt').read_bytes(); print(codecs.decode(b.decode(), 'rot_13'))"</pre>
<p>Pour les variantes Mastery, mon PoC applique le décodage sur le contenu complet. Il ignore les lignes vides uniquement au moment de choisir la sortie. Il valide ensuite le résultat avec une expression régulière du type <code>^[a-z]+-[a-z]+-[a-z]+-\d{2}$</code>. Cette validation évite de soumettre un texte de diagnostic ou une ligne ROT13 intermédiaire.</p>
<pre>raw = path.read_bytes()
decoded = codecs.decode(raw.decode('utf-8'), 'rot_13')
lines = [line.strip() for line in decoded.splitlines() if line.strip()]
answer = lines[-1]
assert re.fullmatch(r'[a-z]+-[a-z]+-[a-z]+-\d{2}', answer)</pre>
<h3>Réponses obtenues depuis les huit blobs</h3>
<table><thead><tr><th>Answer ID</th><th>SHA-256 du blob</th><th>Slug à soumettre</th></tr></thead><tbody>
<tr><td><code>set1.message</code></td><td><code>1d7aaca3694625f32db3a0ef5ff8ebc08a5b2dca715a9839e5ff31d256803bdf</code></td><td class="answer">lucky-cactus-harbor-18</td></tr>
<tr><td><code>set2.message</code></td><td><code>0da793d985756f50391cb119d6f43c003384bec0dce5b003142735cb89bf3d11</code></td><td class="answer">proud-sailor-coral-13</td></tr>
<tr><td><code>set3.message</code></td><td><code>32c6342e1dd76bcd955527fae36b89042b26acfd30dab98bf8fbe0740b75ba</code></td><td class="answer">witty-garden-pepper-98</td></tr>
<tr><td><code>set4.message</code></td><td><code>b32c95fc5aa2bd40a35899c7af98413d00a4aff688c5abcf403fd13312a30797</code></td><td class="answer">handy-rocket-hazel-66</td></tr>
<tr><td><code>set5.message</code></td><td><code>5281eb804e35217bb18ef88c735dbfded08df4266c223c08cd0a9f72dc9b74e5</code></td><td class="answer">spry-sailor-dune-75</td></tr>
<tr><td><code>set6.message</code></td><td><code>35e5defd90b25d346859a8a9395f515ff2e9d699e07584bae2cf03b3783e7264</code></td><td class="answer">plucky-compass-flint-49</td></tr>
<tr><td><code>set7.message</code></td><td><code>570d8dbe7bdf38e1c07b888eeb7701636180bff3313af59a93521083ea55c2a0</code></td><td class="answer">droll-meadow-wagon-37</td></tr>
<tr><td><code>set8.message</code></td><td><code>a229b535b7dc29a87f851ef0a6c9ddb583b89b1f5c4629f06ff92005a0fc11ef</code></td><td class="answer">speedy-crater-hazel-56</td></tr>
</tbody></table>
<div class="ok"><strong>À retenir :</strong> ROT13 est une rotation de 13 caractères, pas une preuve suffisante à elle seule. La réponse est la dernière ligne non vide après décodage complet, et l'association fichier/answer_id reste obligatoire.</div>
