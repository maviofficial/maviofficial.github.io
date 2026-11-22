---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_02_looks_can_be_deceiving"
title: "🔎 Looks Can Be Deceiving"
day: 2
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

<div class="public"><b>[1] MES NOTES</b> · je sépare l’archive extérieure, les ZIP internes et les octets de <code>evidence-note.txt</code>.</div>
    <div class="personal-notes-sequence detailed-notes">
      <p class="personal-note-intro">« Looks Can Be Deceiving » décrit exactement le piège : le nom de l’archive n’est pas le niveau de preuve demandé. Chaque livraison est un ZIP extérieur de 871 octets, qui contient deux ZIP internes de 287 et 286 octets, chacun contenant enfin une note de 126 octets. Je descends ces niveaux dans cet ordre et je calcule les empreintes sur la note finale.</p>
      <div class="boite i"><span class="t">Ce qui serait une mauvaise réponse</span><p>Le SHA-256 de l’archive extérieure est utile pour identifier la livraison, mais il ne répond pas à la question <code>evidence-note-sha256</code>. De même, le hash du ZIP interne ne doit pas être confondu avec le hash des 126 octets de la note.</p></div>

      <h3>01 · Vérifier la livraison et les deux niveaux internes</h3>
      <article class="etape"><div class="tt"><b>01.</b><span>Identifier le conteneur sans lui attribuer les réponses</span></div><div class="cp">
        <p>Je commence par l’empreinte du ZIP extérieur. Les deux livraisons ont la même empreinte dans cette attribution, mais je garde leur numéro, car il reste nécessaire pour l’association <code>set1</code>/<code>set2</code>.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">sha256sum 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">b440817993a8b1dfa992205092e62b3a99806b756bfc357cbf2f4f7865a34dd  01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip</pre>
      <p class="writeup-command-interpretation">Cette valeur identifie l’archive extérieure. Je ne l’utilise pas comme le SHA-256 de la note.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -Z1 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">metadata-day-02-evidence-01.zip
metadata-day-02-evidence-02.zip</pre>
      <p class="writeup-command-interpretation">La commande liste les deux membres sans les extraire. Je vois maintenant le niveau intermédiaire et je peux sélectionner le ZIP correspondant au set à mesurer.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip | sha256sum</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">cce8db2b5de1ea013e7dc21a26eaa6a7d794035ce190b5082388bdcbe1c72379  -</pre>
      <p class="writeup-command-interpretation">Le flux est le ZIP interne. Ce hash est encore différent de celui de la note ; cette différence confirme pourquoi chaque niveau doit être nommé.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p 01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip metadata-day-02-evidence-01.zip &gt; evidence-01.zip</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">aucune sortie standard ; evidence-01.zip est écrit</pre>
      <p class="writeup-command-interpretation">La redirection matérialise uniquement le ZIP interne pour les commandes suivantes. Elle ne transforme pas ses octets et ne les affiche pas.</p>
    </div>
      </div></article>

      <h3>02 · Atteindre la note utile</h3>
      <article class="etape"><div class="tt"><b>02.</b><span>Mesurer le dernier membre, pas le conteneur</span></div><div class="cp">
        <p>Je liste le ZIP interne puis je demande uniquement son membre <code>evidence-note.txt</code>. <code>unzip -p</code> envoie les octets sur la sortie standard ; le pipe permet de mesurer ou de hasher le fichier sans le réécrire ni le convertir.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p evidence-01.zip evidence-note.txt | wc -c</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">126</pre>
      <p class="writeup-command-interpretation">La taille de réponse est celle des octets de la note, 126, et non les 871 octets de l’archive extérieure.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p evidence-01.zip evidence-note.txt</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">Huntress Metadata Forensics evidence note
Case marker: CASE-8C68D257F197
Endpoint: WS-D7D72D41
Collected sequence: 1111497513</pre>
      <p class="writeup-command-interpretation">Le texte confirme le type de preuve et montre que les retours à la ligne font partie des octets. Je ne le recopie pas dans un nouveau fichier avant de calculer les digests.</p>
    </div>
      </div></article>

      <h3>03 · Calculer les six champs demandés</h3>
      <article class="etape"><div class="tt"><b>03.</b><span>Conserver le même flux pour toutes les mesures</span></div><div class="cp">
        <p>Les trois commandes de hash reçoivent exactement le même flux de 126 octets. La dernière commande prend les 16 premiers octets et les affiche en hexadécimal compact, sans espace et sans conversion de casse.</p>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p evidence-01.zip evidence-note.txt | md5sum</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">a9d3ed4af9dac332cae41979d6d328cd  -</pre>
      <p class="writeup-command-interpretation">C’est le champ <code>set1.evidence-note-md5</code>.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p evidence-01.zip evidence-note.txt | sha1sum</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">f168fce556d41d1b9f7a096ef725e59ca86770ba  -</pre>
      <p class="writeup-command-interpretation">C’est le champ <code>set1.evidence-note-sha1</code>.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p evidence-01.zip evidence-note.txt | sha256sum</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8  -</pre>
      <p class="writeup-command-interpretation">C’est le champ <code>set1.evidence-note-sha256</code>, qui ne doit pas être remplacé par le hash du ZIP extérieur.</p>
    </div>
        
    <div class="writeup-command-pair">
      <pre class="language-shell">unzip -p evidence-01.zip evidence-note.txt | xxd -p -l 16</pre>
      <p class="writeup-command-output-label">SORTIE OBTENUE :</p>
      <pre class="writeup-command-output">48756e7472657373204d657461646174</pre>
      <p class="writeup-command-interpretation">Les 16 octets correspondent au préfixe ASCII « Huntress Metadat ». C’est le champ <code>set1.evidence-note-magic-prefix-hex-16</code>.</p>
    </div>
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
    </div>

## EXPERT

<h2>FR · Write-up expert</h2>
<h3>Ce que le challenge veut tester</h3><p>Le challenge fournit des ZIP externes contenant chacun un ZIP interne qui contient <code>evidence-note.txt</code>. Le nom et l'extension sont volontairement peu fiables : la preuve utile est le fichier après décompression, pas le nom du conteneur. Les deux sets ont exactement six questions : nom, taille, MD5, SHA-1, SHA-256 et les 16 premiers octets en hexadécimal.</p>
<p>Le Mastery demande de répondre sous <code>set1.*</code> et <code>set2.*</code>. Les deux livraisons externes ont le même format, mais je garde leur association avec le set officiel. Je ne prends pas le « premier ZIP rencontré » comme preuve.</p>
<h3>Pièges et mauvaises hypothèses</h3><ul><li><strong>Hash du mauvais niveau :</strong> hasher l'archive extérieure donne une valeur correcte pour l'archive, mais pas la réponse demandée pour la note.</li><li><strong>Lire le nom :</strong> <code>evidence-note.txt</code> est le nom exact, mais les octets magiques doivent confirmer ce que j'analyse.</li><li><strong>Confondre les niveaux :</strong> le hash du ZIP interne n'est pas celui des 126 octets de la note.</li><li><strong>Normalisation :</strong> MD5, SHA-1 et SHA-256 sont écrits en hexadécimal minuscule ; le préfixe demandé est lui aussi une chaîne hexadécimale exacte.</li><li><strong>Ordre des sets :</strong> même contenu structurel ne veut pas dire même artefact. Je lie set1/set2 par les métadonnées de livraison et pas par un tri local.</li></ul>
<h3>Procédure</h3><pre>Get-FileHash .\01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip -Algorithm SHA256
py -c "import zipfile,hashlib; z=zipfile.ZipFile('evidence.zip'); print(z.namelist())"
py -c "from pathlib import Path; import hashlib; b=Path('evidence-note.txt').read_bytes(); print(len(b),hashlib.md5(b).hexdigest(),hashlib.sha1(b).hexdigest(),hashlib.sha256(b).hexdigest(),b[:16].hex())"</pre>
<p>Le SHA-256 de chaque ZIP extérieur est <code>b440817993a8b1dfa992205092e62b3a99806b756bfc357cbf2f4f7865a34dd4</code>. Après extraction, la note fait 126 octets et commence par les octets ASCII <code>48756e7472657373204d657461646174</code>, ce qui correspond à <code>Huntress Metadata</code>. J'ai donc calculé les empreintes sur les bytes bruts de la note, sans conversion de fin de ligne ni réencodage.</p>
<h3>Réponses exactes</h3><table><thead><tr><th>Champ</th><th>set1</th><th>set2</th></tr></thead><tbody>
<tr><td>filename</td><td class="answer">evidence-note.txt</td><td class="answer">evidence-note.txt</td></tr><tr><td>size-bytes</td><td class="answer">126</td><td class="answer">126</td></tr><tr><td>md5</td><td class="answer">a9d3ed4af9dac332cae41979d6d328cd</td><td class="answer">6e1f1a14d8f1766a78fab0b95e0234d4</td></tr><tr><td>sha1</td><td class="answer">f168fce556d41d1b9f7a096ef725e59ca86770ba</td><td class="answer">6633b141d27e69867c4c5bc49fcd13c5ccc0e325</td></tr><tr><td>sha256</td><td class="answer">bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8</td><td class="answer">53564fe3e471d718f18af2fdc5d60bc3edf18bf40fa9ddee4c26f330b6002bb4</td></tr><tr><td>magic-prefix-hex-16</td><td class="answer">48756e7472657373204d657461646174</td><td class="answer">48756e7472657373204d657461646174</td></tr>
</tbody></table><div class="ok"><strong>À retenir :</strong> « metadata forensics » signifie ici : sélectionner le bon niveau de l'objet, préserver ses octets, puis calculer les six attributs sans faire confiance au nom du conteneur.</div>
