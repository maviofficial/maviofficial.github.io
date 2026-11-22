---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_07_seven_zip_no_relation"
title: "🔎 Seven-Zip, No Relation"
day: 7
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

<div class="public"><b>Fiche de challenge</b> · Le write-up existant décrivait une ancienne livraison. Je le corrige ici avec le ZIP réellement archivé pour le Time Trial : 3307 octets, cinq membres et le hash ci-dessous. Le manifeste conservé indique <code>CORRECT</code>.</div>
<div class="d7-step"><h3>01 · Identifier le bon niveau d’archive</h3>
<p>Le titre évoque Seven-Zip, mais l’artefact attribué est un ZIP contenant une note, trois fichiers de preuve et un autre ZIP. Je commence par le hash du conteneur : cela évite de réutiliser les anciennes valeurs du write-up, qui correspondaient à une autre livraison.</p>
<p><a href="../../../day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip">Télécharger la copie locale de 01_metadata-day-07-evidence.zip</a></p>
<div class="d7-table"><table><tr><th>Artefact</th><th>Taille</th><th>SHA-256</th><th>Rôle</th></tr><tr><td><code>01_metadata-day-07-evidence.zip</code></td><td>3307 octets</td><td><code>cdd74ce3649014e4f7dfcbe7629c2c2ae7664941b850bbda8eb65c536d8c4ae5</code></td><td>ZIP extérieur attribué au Time Trial.</td></tr><tr><td><code>evidence-drop-001.zip</code></td><td>410 octets dans le ZIP extérieur</td><td><code>53c553e3131766a203834a6e965a3943501b9e181a43518baba123293dfdbc50</code></td><td>ZIP intérieur dont l’EOCD porte le nombre demandé.</td></tr></table></div>
<pre class="language-bash">sha256sum day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
cdd74ce3649014e4f7dfcbe7629c2c2ae7664941b850bbda8eb65c536d8c4ae5  day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre>
<p>Le hash confirme que j’analyse bien la livraison archivée. Je liste ensuite les membres avant de choisir le niveau auquel répondre.</p>
<pre class="language-bash">unzip -l day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Archive:  01_metadata-day-07-evidence.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
       33  2026-01-01 01:00   evidence-note.txt
     3025  2026-01-01 01:00   camera-001.jpg
      414  2026-01-01 01:00   panel-001.png
     1552  2026-01-01 01:00   document-001.pdf
      410  2026-01-01 01:00   evidence-drop-001.zip
---------                     -------
     5434                     5 files</pre>
<p>La note est à la racine, les trois preuves sont à côté et le ZIP intérieur est le seul élément qui demande une descente supplémentaire. Les questions D04 à D06 concernent les en-têtes des fichiers racine ; D07 concerne l’EOCD du ZIP intérieur.</p></div>

<div class="d7-step"><h3>02 · Lire la note comme des octets</h3>
<p>Pour les tailles et les empreintes, je ne passe pas par un éditeur : je lis le membre exact depuis l’archive. La commande <code>od</code> affiche les premiers octets et permet de vérifier à la fois le texte, le point de départ ASCII et l’absence de BOM UTF-8.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | od -An -tx1c</pre><pre class="language-output d7-out">SORTIE OBTENUE :
43 61 73 65 20 37 30 41 42 46 30 39 35 30 32 35
 C  a  s  e     7  0  A  B  F  0  9  5  0  2  5
44 20 65 76 69 64 65 6e 63 65 20 6e 6f 74 65 2e 0a
 D  e  v  i  d  e  n  c  e     n  o  t  e  .  \n</pre>
<p>Les trois premiers octets sont <code>43 61 73</code> et non <code>ef bb bf</code> : la réponse BOM est donc <code>false</code>. La chaîne complète est <code>Case 70ABF095025D evidence note.\n</code>, soit 33 octets.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | wc -c; unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | md5sum; unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | sha1sum; unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | sha256sum</pre><pre class="language-output d7-out">SORTIE OBTENUE :
33
55eab235c8ef41004cbe4eb881885876  -
cd738e22ad69d38c1d14bcfddad9d59423a5abe0  -
e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642  -</pre>
<p>Je retiens bien les quatre niveaux de sortie : nom de membre, taille, MD5, SHA-1 et SHA-256. Hasher le ZIP extérieur aurait répondu à une autre question.</p></div>

<div class="d7-step"><h3>03 · Lire les formats sans interpréter leur apparence</h3>
<p>Les trois fichiers multimédias ne sont pas des décorations. <code>file</code> donne une première lecture des magic bytes et des métadonnées structurelles : JPEG SOF, PNG IHDR et version de l’en-tête PDF.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip camera-001.jpg > /tmp/camera-001.jpg</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/camera-001.jpg est créé)</pre>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip panel-001.png > /tmp/panel-001.png</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/panel-001.png est créé)</pre>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip document-001.pdf > /tmp/document-001.pdf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/document-001.pdf est créé)</pre>
<pre class="language-bash">file /tmp/camera-001.jpg /tmp/panel-001.png /tmp/document-001.pdf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
/tmp/camera-001.jpg: JPEG image data, baseline, precision 8, 257x146, components 3
/tmp/panel-001.png: PNG image data, 269 x 153, 8-bit/color RGB, non-interlaced
/tmp/document-001.pdf: PDF document, version 1.4, 1 page(s)</pre>
<p>La largeur et la hauteur JPEG sont <code>257x146</code>. Pour le PNG, IHDR donne <code>269x153</code>. Le PDF commence par <code>%PDF-1.4</code>, donc la version demandée est <code>1.4</code>. Je ne déduis aucune dimension à partir d’un rendu d’image.</p></div>

<div class="d7-step"><h3>04 · Compter l’EOCD du ZIP intérieur</h3>
<p>Le nom <code>evidence-drop-001.zip</code> n’est pas la réponse. La question demande le champ « total entries » de l’End of Central Directory. Je liste l’archive imbriquée et je vérifie son contenu.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-drop-001.zip > /tmp/evidence-drop-001.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/evidence-drop-001.zip est créé)</pre>
<pre class="language-bash">unzip -l /tmp/evidence-drop-001.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Archive:  /tmp/evidence-drop-001.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
       48  2026-01-01 01:00   room-01/item-1.txt
       48  2026-01-01 01:00   room-02/item-1.txt
---------                     -------
       96                     2 files</pre>
<p>Il y a bien deux membres visibles. Le PoC ne se contente pourtant pas de compter les lignes d’<code>unzip -l</code> : il lit l’EOCD, contrôle la signature <code>PK 05 06</code> et extrait le champ little-endian « total entries ». La valeur est <code>2</code>.</p>
<pre class="language-bash">python3 poc.py --artifact artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
evidence-note-filename = evidence-note.txt
evidence-note-size-bytes = 33
evidence-note-md5 = 55eab235c8ef41004cbe4eb881885876
evidence-note-sha1 = cd738e22ad69d38c1d14bcfddad9d59423a5abe0
evidence-note-sha256 = e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642
evidence-note-magic-prefix-hex-16 = 43617365203730414246303935303235
evidence-note-text-utf8-bom-present = false
d04-jpeg-001-jpeg-sof-dimensions-pixels = 257x146
d05-png-001-png-ihdr-dimensions-pixels = 269x153
d06-pdf-001-pdf-header-version = 1.4
d07-zip-001-zip-eocd-total-entries = 2 [metadata-day-07-evidence.zip!evidence-drop-001.zip]</pre>
<p>La sortie associe chaque valeur au bon answer_id. Le dernier identifiant est lié au ZIP intérieur, alors que les autres restent liés à la note ou aux fichiers racine.</p></div>

<div class="d7-step"><h3>05 · Réponses exactes et validation disponible</h3>
<div class="d7-table"><table><tr><th>answer_id</th><th>réponse</th></tr><tr><td><code>evidence-note-filename</code></td><td class="d7-answer">evidence-note.txt</td></tr><tr><td><code>evidence-note-size-bytes</code></td><td class="d7-answer">33</td></tr><tr><td><code>evidence-note-md5</code></td><td class="d7-answer">55eab235c8ef41004cbe4eb881885876</td></tr><tr><td><code>evidence-note-sha1</code></td><td class="d7-answer">cd738e22ad69d38c1d14bcfddad9d59423a5abe0</td></tr><tr><td><code>evidence-note-sha256</code></td><td class="d7-answer">e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642</td></tr><tr><td><code>evidence-note-magic-prefix-hex-16</code></td><td class="d7-answer">43617365203730414246303935303235</td></tr><tr><td><code>evidence-note-text-utf8-bom-present</code></td><td class="d7-answer">false</td></tr><tr><td><code>d04-jpeg-001-jpeg-sof-dimensions-pixels</code></td><td class="d7-answer">257x146</td></tr><tr><td><code>d05-png-001-png-ihdr-dimensions-pixels</code></td><td class="d7-answer">269x153</td></tr><tr><td><code>d06-pdf-001-pdf-header-version</code></td><td class="d7-answer">1.4</td></tr><tr><td><code>d07-zip-001-zip-eocd-total-entries</code></td><td class="d7-answer">2</td></tr></table></div>
<p>Le format exact est celui de la colonne « réponse », sans guillemets ajoutés. Le manifeste historique contient <code>result: CORRECT</code> pour ces onze IDs. Cette validation est déjà disponible dans l’archive ; aucune soumission n’est faite pendant cette reprise.</p></div>
<div class="d7-ok"><strong>Conclusion :</strong> l’ancienne confusion venait du fait que le nom d’un ZIP et le contenu d’un ZIP intérieur ne répondent pas au même niveau. Je hash la note, lis les headers des trois formats et extrais le nombre d’entrées depuis l’EOCD du ZIP imbriqué.</div>

## EXPERT

<div class="public"><b>Fiche de challenge</b> · Le write-up existant décrivait une ancienne livraison. Je le corrige ici avec le ZIP réellement archivé pour le Time Trial : 3307 octets, cinq membres et le hash ci-dessous. Le manifeste conservé indique <code>CORRECT</code>.</div>
<div class="d7-step"><h3>01 · Identifier le bon niveau d’archive</h3>
<p>Le titre évoque Seven-Zip, mais l’artefact attribué est un ZIP contenant une note, trois fichiers de preuve et un autre ZIP. Je commence par le hash du conteneur : cela évite de réutiliser les anciennes valeurs du write-up, qui correspondaient à une autre livraison.</p>
<p><a href="../../../day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip">Télécharger la copie locale de 01_metadata-day-07-evidence.zip</a></p>
<div class="d7-table"><table><tr><th>Artefact</th><th>Taille</th><th>SHA-256</th><th>Rôle</th></tr><tr><td><code>01_metadata-day-07-evidence.zip</code></td><td>3307 octets</td><td><code>cdd74ce3649014e4f7dfcbe7629c2c2ae7664941b850bbda8eb65c536d8c4ae5</code></td><td>ZIP extérieur attribué au Time Trial.</td></tr><tr><td><code>evidence-drop-001.zip</code></td><td>410 octets dans le ZIP extérieur</td><td><code>53c553e3131766a203834a6e965a3943501b9e181a43518baba123293dfdbc50</code></td><td>ZIP intérieur dont l’EOCD porte le nombre demandé.</td></tr></table></div>
<pre class="language-bash">sha256sum day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
cdd74ce3649014e4f7dfcbe7629c2c2ae7664941b850bbda8eb65c536d8c4ae5  day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre>
<p>Le hash confirme que j’analyse bien la livraison archivée. Je liste ensuite les membres avant de choisir le niveau auquel répondre.</p>
<pre class="language-bash">unzip -l day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Archive:  01_metadata-day-07-evidence.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
       33  2026-01-01 01:00   evidence-note.txt
     3025  2026-01-01 01:00   camera-001.jpg
      414  2026-01-01 01:00   panel-001.png
     1552  2026-01-01 01:00   document-001.pdf
      410  2026-01-01 01:00   evidence-drop-001.zip
---------                     -------
     5434                     5 files</pre>
<p>La note est à la racine, les trois preuves sont à côté et le ZIP intérieur est le seul élément qui demande une descente supplémentaire. Les questions D04 à D06 concernent les en-têtes des fichiers racine ; D07 concerne l’EOCD du ZIP intérieur.</p></div>

<div class="d7-step"><h3>02 · Lire la note comme des octets</h3>
<p>Pour les tailles et les empreintes, je ne passe pas par un éditeur : je lis le membre exact depuis l’archive. La commande <code>od</code> affiche les premiers octets et permet de vérifier à la fois le texte, le point de départ ASCII et l’absence de BOM UTF-8.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | od -An -tx1c</pre><pre class="language-output d7-out">SORTIE OBTENUE :
43 61 73 65 20 37 30 41 42 46 30 39 35 30 32 35
 C  a  s  e     7  0  A  B  F  0  9  5  0  2  5
44 20 65 76 69 64 65 6e 63 65 20 6e 6f 74 65 2e 0a
 D  e  v  i  d  e  n  c  e     n  o  t  e  .  \n</pre>
<p>Les trois premiers octets sont <code>43 61 73</code> et non <code>ef bb bf</code> : la réponse BOM est donc <code>false</code>. La chaîne complète est <code>Case 70ABF095025D evidence note.\n</code>, soit 33 octets.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | wc -c; unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | md5sum; unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | sha1sum; unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-note.txt | sha256sum</pre><pre class="language-output d7-out">SORTIE OBTENUE :
33
55eab235c8ef41004cbe4eb881885876  -
cd738e22ad69d38c1d14bcfddad9d59423a5abe0  -
e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642  -</pre>
<p>Je retiens bien les quatre niveaux de sortie : nom de membre, taille, MD5, SHA-1 et SHA-256. Hasher le ZIP extérieur aurait répondu à une autre question.</p></div>

<div class="d7-step"><h3>03 · Lire les formats sans interpréter leur apparence</h3>
<p>Les trois fichiers multimédias ne sont pas des décorations. <code>file</code> donne une première lecture des magic bytes et des métadonnées structurelles : JPEG SOF, PNG IHDR et version de l’en-tête PDF.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip camera-001.jpg > /tmp/camera-001.jpg</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/camera-001.jpg est créé)</pre>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip panel-001.png > /tmp/panel-001.png</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/panel-001.png est créé)</pre>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip document-001.pdf > /tmp/document-001.pdf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/document-001.pdf est créé)</pre>
<pre class="language-bash">file /tmp/camera-001.jpg /tmp/panel-001.png /tmp/document-001.pdf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
/tmp/camera-001.jpg: JPEG image data, baseline, precision 8, 257x146, components 3
/tmp/panel-001.png: PNG image data, 269 x 153, 8-bit/color RGB, non-interlaced
/tmp/document-001.pdf: PDF document, version 1.4, 1 page(s)</pre>
<p>La largeur et la hauteur JPEG sont <code>257x146</code>. Pour le PNG, IHDR donne <code>269x153</code>. Le PDF commence par <code>%PDF-1.4</code>, donc la version demandée est <code>1.4</code>. Je ne déduis aucune dimension à partir d’un rendu d’image.</p></div>

<div class="d7-step"><h3>04 · Compter l’EOCD du ZIP intérieur</h3>
<p>Le nom <code>evidence-drop-001.zip</code> n’est pas la réponse. La question demande le champ « total entries » de l’End of Central Directory. Je liste l’archive imbriquée et je vérifie son contenu.</p>
<pre class="language-bash">unzip -p day_07/metadata_forensics_day_07_seven_zip_no_relation/artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip evidence-drop-001.zip > /tmp/evidence-drop-001.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
(aucune sortie standard ; /tmp/evidence-drop-001.zip est créé)</pre>
<pre class="language-bash">unzip -l /tmp/evidence-drop-001.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Archive:  /tmp/evidence-drop-001.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
       48  2026-01-01 01:00   room-01/item-1.txt
       48  2026-01-01 01:00   room-02/item-1.txt
---------                     -------
       96                     2 files</pre>
<p>Il y a bien deux membres visibles. Le PoC ne se contente pourtant pas de compter les lignes d’<code>unzip -l</code> : il lit l’EOCD, contrôle la signature <code>PK 05 06</code> et extrait le champ little-endian « total entries ». La valeur est <code>2</code>.</p>
<pre class="language-bash">python3 poc.py --artifact artifacts/time/attempts/54527c31-aab3-4d93-a779-ad2670ad8f71/01_metadata-day-07-evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
evidence-note-filename = evidence-note.txt
evidence-note-size-bytes = 33
evidence-note-md5 = 55eab235c8ef41004cbe4eb881885876
evidence-note-sha1 = cd738e22ad69d38c1d14bcfddad9d59423a5abe0
evidence-note-sha256 = e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642
evidence-note-magic-prefix-hex-16 = 43617365203730414246303935303235
evidence-note-text-utf8-bom-present = false
d04-jpeg-001-jpeg-sof-dimensions-pixels = 257x146
d05-png-001-png-ihdr-dimensions-pixels = 269x153
d06-pdf-001-pdf-header-version = 1.4
d07-zip-001-zip-eocd-total-entries = 2 [metadata-day-07-evidence.zip!evidence-drop-001.zip]</pre>
<p>La sortie associe chaque valeur au bon answer_id. Le dernier identifiant est lié au ZIP intérieur, alors que les autres restent liés à la note ou aux fichiers racine.</p></div>

<div class="d7-step"><h3>05 · Réponses exactes et validation disponible</h3>
<div class="d7-table"><table><tr><th>answer_id</th><th>réponse</th></tr><tr><td><code>evidence-note-filename</code></td><td class="d7-answer">evidence-note.txt</td></tr><tr><td><code>evidence-note-size-bytes</code></td><td class="d7-answer">33</td></tr><tr><td><code>evidence-note-md5</code></td><td class="d7-answer">55eab235c8ef41004cbe4eb881885876</td></tr><tr><td><code>evidence-note-sha1</code></td><td class="d7-answer">cd738e22ad69d38c1d14bcfddad9d59423a5abe0</td></tr><tr><td><code>evidence-note-sha256</code></td><td class="d7-answer">e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642</td></tr><tr><td><code>evidence-note-magic-prefix-hex-16</code></td><td class="d7-answer">43617365203730414246303935303235</td></tr><tr><td><code>evidence-note-text-utf8-bom-present</code></td><td class="d7-answer">false</td></tr><tr><td><code>d04-jpeg-001-jpeg-sof-dimensions-pixels</code></td><td class="d7-answer">257x146</td></tr><tr><td><code>d05-png-001-png-ihdr-dimensions-pixels</code></td><td class="d7-answer">269x153</td></tr><tr><td><code>d06-pdf-001-pdf-header-version</code></td><td class="d7-answer">1.4</td></tr><tr><td><code>d07-zip-001-zip-eocd-total-entries</code></td><td class="d7-answer">2</td></tr></table></div>
<p>Le format exact est celui de la colonne « réponse », sans guillemets ajoutés. Le manifeste historique contient <code>result: CORRECT</code> pour ces onze IDs. Cette validation est déjà disponible dans l’archive ; aucune soumission n’est faite pendant cette reprise.</p></div>
<div class="d7-ok"><strong>Conclusion :</strong> l’ancienne confusion venait du fait que le nom d’un ZIP et le contenu d’un ZIP intérieur ne répondent pas au même niveau. Je hash la note, lis les headers des trois formats et extrais le nombre d’entrées depuis l’EOCD du ZIP imbriqué.</div>
