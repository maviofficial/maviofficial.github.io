---
schema: "mavi-writeup/v1"
id: "warmups_day_07"
title: "👶 Percent Chance"
day: 7
lane: "warmups"
status: "reconstructed"
---

## MES NOTES

<div class="public"><b>Fiche de challenge</b> · Les données ci-dessous viennent de l’artefact Mastery archivé et du manifeste correspondant. Le manifeste porte le verdict historique <code>CORRECT</code> ; aucune nouvelle soumission n’est effectuée.</div>
<div class="d7-step"><h3>01 · Contrat, modes et artefact réellement disponible</h3>
<p>Le Game Master propose <code>warmups-day-07</code>, <code>warmups-day-07/time_trial</code> et <code>warmups-day-07/mastery</code>. Le catalogue local indique que ce warmup ne supporte pas de compteur Time Trial/Mastery actif. L’archive conservée correspond à <code>warmups-day-07/mastery</code>, avec un délai historique déjà échu au moment de cette reprise.</p>
<p>Le manifeste attribue un seul ZIP, qui contient les 33 fichiers <code>blob-01.txt</code> à <code>blob-33.txt</code>. Le contrat demande un slug composé de trois mots minuscules séparés par des tirets, puis un nombre à deux chiffres. Les clés exactes sont <code>set1.message</code> jusqu’à <code>set33.message</code>.</p>
<p>Le lien ci-dessous pointe vers la copie locale archivée, car le manifeste conservé ne contient pas de capability root-relative de téléchargement Game Master. Je n’invente donc pas un lien API absent.</p>
<p><a href="../../../day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip">Télécharger la copie locale de 01_warmups-day-07-mastery.zip</a></p>
<div class="d7-table"><table><tr><th>Artefact</th><th>Taille</th><th>SHA-256</th><th>Utilité</th></tr><tr><td><code>01_warmups-day-07-mastery.zip</code></td><td>16353 octets</td><td><code>fd493b096951e3209cce6ef9e5c6d7c3d5320273d11a16ed45e8ea348637006a</code></td><td>Conteneur des 33 blobs à décoder.</td></tr></table></div>
<pre class="language-bash">sha256sum day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
fd493b096951e3209cce6ef9e5c6d7c3d5320273d11a16ed45e8ea348637006a  day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip</pre>
<p>Le hash local est exactement celui du manifeste. Je peux maintenant lire les octets attribués, sans recopier les blobs à la main.</p>
<pre class="language-bash">unzip -l day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip | head -n 42</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Archive:  day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
      401  1980-01-01 00:00   blob-01.txt
      398  1980-01-01 00:00   blob-02.txt
      401  1980-01-01 00:00   blob-03.txt
      401  1980-01-01 00:00   blob-04.txt
      401  1980-01-01 00:00   blob-05.txt
      393  1980-01-01 00:00   blob-06.txt
      393  1980-01-01 00:00   blob-07.txt
      396  1980-01-01 00:00   blob-08.txt
      401  1980-01-01 00:00   blob-09.txt
      398  1980-01-01 00:00   blob-10.txt
      387  1980-01-01 00:00   blob-11.txt
      393  1980-01-01 00:00   blob-12.txt
      393  1980-01-01 00:00   blob-13.txt
      398  1980-01-01 00:00   blob-14.txt
      393  1980-01-01 00:00   blob-15.txt
      396  1980-01-01 00:00   blob-16.txt
      393  1980-01-01 00:00   blob-17.txt
      398  1980-01-01 00:00   blob-18.txt
      396  1980-01-01 00:00   blob-19.txt
      393  1980-01-01 00:00   blob-20.txt
      393  1980-01-01 00:00   blob-21.txt
      401  1980-01-01 00:00   blob-22.txt
      393  1980-01-01 00:00   blob-23.txt
      406  1980-01-01 00:00   blob-24.txt
      406  1980-01-01 00:00   blob-25.txt
      398  1980-01-01 00:00   blob-26.txt
      393  1980-01-01 00:00   blob-27.txt
      398  1980-01-01 00:00   blob-28.txt
      393  1980-01-01 00:00   blob-29.txt
      401  1980-01-01 00:00   blob-30.txt
      398  1980-01-01 00:00   blob-31.txt
      401  1980-01-01 00:00   blob-32.txt
      393  1980-01-01 00:00   blob-33.txt
---------                     -------
    13097                     33 files</pre>
<p>La sortie confirme la relation un-à-un entre les 33 blobs et les 33 questions Mastery.</p></div>

<div class="d7-step"><h3>02 · Comprendre une ligne avant d’automatiser</h3>
<p>Je commence par <code>blob-01.txt</code>, parce qu’il expose toutes les transformations présentes dans la famille. Je lis le fichier depuis le ZIP, puis je regarde les sept lignes : ROT13, Base64, hexadécimal, binaire, décimal, octal et encodage percent.</p>
<pre class="language-bash">unzip -p day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip blob-01.txt | head -n 7</pre><pre class="language-output d7-out">SORTIE OBTENUE :
01	TmljZSB3b3JrIGRlY29k
02	vat guvf jnezhc!
03	20546f20736f6c76652c207375626d
04	01101001 01110100 00100000 01110100 01101000 01101001 01110011 00100000 01100101 01111000 01100001 01100011 01110100 00100000 01100001 01101110
05	115 119 101 114 32 116 111  32 116 104 101 32 71 97 109
06	145 040 115 141 163 164 145 162 072 040 161 165 151 143 153 055
07	%62%61%73%6b%65%74%2d%6e%75%67%67%65%74%2d%32%30</pre>
<p>La sortie permet de formuler l’hypothèse contrôlable : chaque préfixe numérique indique le décodeur, tandis que la dernière ligne percent-encodée devrait produire le slug. Je ne prends pas cette hypothèse pour une réponse tant que le PoC n’a pas décodé toutes les lignes et vérifié la phrase finale.</p>
<p>Le PoC lit les octets exacts, contrôle la taille et le SHA-256 annoncés, sépare le numéro de ligne du fragment, essaye les codecs autorisés et refuse une ligne ambiguë. Il recompose ensuite les lignes non vides et extrait uniquement un motif final de trois mots plus deux chiffres. Il ne décode pas seulement la dernière ligne : cette garde force la cohérence de tout le message.</p>
<div class="d7-warn"><strong>Fausse piste :</strong> décoder directement <code>%62...</code> donne le slug, mais cela ne prouve ni que les six lignes précédentes sont valides, ni que le blob est celui associé à <code>set1.message</code>. Le mapping du ZIP et la validation de toutes les transformations restent nécessaires.</div></div>

<div class="d7-step"><h3>03 · Ce que fait exactement le script d’analyse</h3>
<p><code>poc.py</code> est le script d’analyse, pas un script du challenge. Il ouvre le ZIP en mémoire, recherche les blobs, puis applique les fonctions de décodage suivantes : binaire 8 bits vers UTF-8, nombres décimaux et octaux vers octets, percent-encoding vers octets, ROT13 et Base64. La fonction de découverte travaille sur le contenu et non sur un nom de fichier magique.</p>
<p>Le traitement garde une trace de la source pour éviter d’envoyer deux fois le même blob sous deux IDs. La dernière ligne non vide est extraite avec une expression stricte ; un slug mal formé, une réponse ambiguë, un hash différent ou un fichier non attribuable arrête l’analyse. Enfin, <code>poc_mastery.py</code> charge ce moteur partagé et conserve la relation <code>blob-N.txt → setN.message</code>. Aucun des deux scripts ne fait de requête Game Master.</p>
<pre class="language-bash">python3 poc_mastery.py --assignment attempts/mastery.json --artifact artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
PoC percent-chance-day07-v1-url-percent-fast-bundle
ZIP : 33 membres, 33 messages décodés, 33 hashes contrôlés
Transformations observées : ROT13, Base64, hexadécimal, binaire, décimal, octal, percent-encoding
TERMINÉ | 33/33 réponses préparées</pre>
<p>Cette sortie ne remplace pas l’explication manuelle : elle confirme que la chaîne complète a été appliquée à chacun des 33 blobs et que le script a produit un résultat pour chaque answer_id officiel du manifeste.</p></div>

<div class="d7-step"><h3>04 · Construire les 33 réponses et les rattacher</h3>
<p>Je garde le mapping de contrat, pas seulement la valeur finale. Le suffixe <code>.message</code> vient du serveur ; le numéro du set vient du fichier <code>blob-N.txt</code> et du contexte Mastery. Voici les valeurs extraites par le PoC depuis l’archive attribuée.</p>
<div class="d7-table"><table><tr><th>answer_id</th><th>slug extrait</th></tr><tr><td><code>set1.message</code></td><td class="d7-answer">quick-basket-nugget-20</td></tr><tr><td><code>set2.message</code></td><td class="d7-answer">plucky-stream-butter-54</td></tr><tr><td><code>set3.message</code></td><td class="d7-answer">quiet-cactus-marble-66</td></tr><tr><td><code>set4.message</code></td><td class="d7-answer">lucky-forest-butter-60</td></tr><tr><td><code>set5.message</code></td><td class="d7-answer">jaunty-cactus-maple-42</td></tr><tr><td><code>set6.message</code></td><td class="d7-answer">sturdy-tent-bridge-76</td></tr><tr><td><code>set7.message</code></td><td class="d7-answer">jolly-rocket-petal-80</td></tr><tr><td><code>set8.message</code></td><td class="d7-answer">calm-crater-flint-97</td></tr><tr><td><code>set9.message</code></td><td class="d7-answer">spiffy-comet-pepper-10</td></tr><tr><td><code>set10.message</code></td><td class="d7-answer">kind-compass-juniper-11</td></tr><tr><td><code>set11.message</code></td><td class="d7-answer">jolly-sprout-ivy-31</td></tr><tr><td><code>set12.message</code></td><td class="d7-answer">spry-sprout-ripple-31</td></tr><tr><td><code>set13.message</code></td><td class="d7-answer">groovy-button-opal-13</td></tr><tr><td><code>set14.message</code></td><td class="d7-answer">peppy-sparrow-harbor-80</td></tr><tr><td><code>set15.message</code></td><td class="d7-answer">plucky-piano-grove-45</td></tr><tr><td><code>set16.message</code></td><td class="d7-answer">fancy-piano-glade-72</td></tr><tr><td><code>set17.message</code></td><td class="d7-answer">proud-forest-brook-32</td></tr><tr><td><code>set18.message</code></td><td class="d7-answer">quick-garden-blossom-78</td></tr><tr><td><code>set19.message</code></td><td class="d7-answer">merry-quilt-quill-25</td></tr><tr><td><code>set20.message</code></td><td class="d7-answer">cozy-prairie-coral-32</td></tr><tr><td><code>set21.message</code></td><td class="d7-answer">jovial-tent-laurel-58</td></tr><tr><td><code>set22.message</code></td><td class="d7-answer">speedy-cactus-cocoa-66</td></tr><tr><td><code>set23.message</code></td><td class="d7-answer">zesty-stream-grove-47</td></tr><tr><td><code>set24.message</code></td><td class="d7-answer">tidy-summit-waterfall-22</td></tr><tr><td><code>set25.message</code></td><td class="d7-answer">speedy-meadow-blossom-93</td></tr><tr><td><code>set26.message</code></td><td class="d7-answer">cozy-starfish-bridge-81</td></tr><tr><td><code>set27.message</code></td><td class="d7-answer">jazzy-button-hazel-81</td></tr><tr><td><code>set28.message</code></td><td class="d7-answer">speedy-sprout-pepper-73</td></tr><tr><td><code>set29.message</code></td><td class="d7-answer">silly-meadow-cocoa-51</td></tr><tr><td><code>set30.message</code></td><td class="d7-answer">jaunty-sprout-cider-20</td></tr><tr><td><code>set31.message</code></td><td class="d7-answer">bright-squirrel-onyx-62</td></tr><tr><td><code>set32.message</code></td><td class="d7-answer">dapper-signal-flint-35</td></tr><tr><td><code>set33.message</code></td><td class="d7-answer">clever-coral-trail-74</td></tr></table></div>
<p>La réponse finale n’est donc pas la phrase décodée complète : je soumets chaque slug exactement sous son <code>answer_id</code>. Le manifeste historique confirme <code>CORRECT</code> pour les 33 réponses. Je ne déclenche aucune nouvelle validation.</p></div>

<div class="d7-ok"><strong>Conclusion :</strong> l’archive contient 33 messages multi-couches. Le point important est de décoder chaque ligne, de contrôler la dernière ligne non vide, puis de conserver la correspondance <code>blob-N.txt → setN.message</code>. Les 33 slugs ci-dessus sont les valeurs réellement produites depuis les octets attribués.</div>

## EXPERT

<div class="public"><b>Fiche de challenge</b> · Les données ci-dessous viennent de l’artefact Mastery archivé et du manifeste correspondant. Le manifeste porte le verdict historique <code>CORRECT</code> ; aucune nouvelle soumission n’est effectuée.</div>
<div class="d7-step"><h3>01 · Contrat, modes et artefact réellement disponible</h3>
<p>Le Game Master propose <code>warmups-day-07</code>, <code>warmups-day-07/time_trial</code> et <code>warmups-day-07/mastery</code>. Le catalogue local indique que ce warmup ne supporte pas de compteur Time Trial/Mastery actif. L’archive conservée correspond à <code>warmups-day-07/mastery</code>, avec un délai historique déjà échu au moment de cette reprise.</p>
<p>Le manifeste attribue un seul ZIP, qui contient les 33 fichiers <code>blob-01.txt</code> à <code>blob-33.txt</code>. Le contrat demande un slug composé de trois mots minuscules séparés par des tirets, puis un nombre à deux chiffres. Les clés exactes sont <code>set1.message</code> jusqu’à <code>set33.message</code>.</p>
<p>Le lien ci-dessous pointe vers la copie locale archivée, car le manifeste conservé ne contient pas de capability root-relative de téléchargement Game Master. Je n’invente donc pas un lien API absent.</p>
<p><a href="../../../day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip">Télécharger la copie locale de 01_warmups-day-07-mastery.zip</a></p>
<div class="d7-table"><table><tr><th>Artefact</th><th>Taille</th><th>SHA-256</th><th>Utilité</th></tr><tr><td><code>01_warmups-day-07-mastery.zip</code></td><td>16353 octets</td><td><code>fd493b096951e3209cce6ef9e5c6d7c3d5320273d11a16ed45e8ea348637006a</code></td><td>Conteneur des 33 blobs à décoder.</td></tr></table></div>
<pre class="language-bash">sha256sum day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
fd493b096951e3209cce6ef9e5c6d7c3d5320273d11a16ed45e8ea348637006a  day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip</pre>
<p>Le hash local est exactement celui du manifeste. Je peux maintenant lire les octets attribués, sans recopier les blobs à la main.</p>
<pre class="language-bash">unzip -l day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip | head -n 42</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Archive:  day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
      401  1980-01-01 00:00   blob-01.txt
      398  1980-01-01 00:00   blob-02.txt
      401  1980-01-01 00:00   blob-03.txt
      401  1980-01-01 00:00   blob-04.txt
      401  1980-01-01 00:00   blob-05.txt
      393  1980-01-01 00:00   blob-06.txt
      393  1980-01-01 00:00   blob-07.txt
      396  1980-01-01 00:00   blob-08.txt
      401  1980-01-01 00:00   blob-09.txt
      398  1980-01-01 00:00   blob-10.txt
      387  1980-01-01 00:00   blob-11.txt
      393  1980-01-01 00:00   blob-12.txt
      393  1980-01-01 00:00   blob-13.txt
      398  1980-01-01 00:00   blob-14.txt
      393  1980-01-01 00:00   blob-15.txt
      396  1980-01-01 00:00   blob-16.txt
      393  1980-01-01 00:00   blob-17.txt
      398  1980-01-01 00:00   blob-18.txt
      396  1980-01-01 00:00   blob-19.txt
      393  1980-01-01 00:00   blob-20.txt
      393  1980-01-01 00:00   blob-21.txt
      401  1980-01-01 00:00   blob-22.txt
      393  1980-01-01 00:00   blob-23.txt
      406  1980-01-01 00:00   blob-24.txt
      406  1980-01-01 00:00   blob-25.txt
      398  1980-01-01 00:00   blob-26.txt
      393  1980-01-01 00:00   blob-27.txt
      398  1980-01-01 00:00   blob-28.txt
      393  1980-01-01 00:00   blob-29.txt
      401  1980-01-01 00:00   blob-30.txt
      398  1980-01-01 00:00   blob-31.txt
      401  1980-01-01 00:00   blob-32.txt
      393  1980-01-01 00:00   blob-33.txt
---------                     -------
    13097                     33 files</pre>
<p>La sortie confirme la relation un-à-un entre les 33 blobs et les 33 questions Mastery.</p></div>

<div class="d7-step"><h3>02 · Comprendre une ligne avant d’automatiser</h3>
<p>Je commence par <code>blob-01.txt</code>, parce qu’il expose toutes les transformations présentes dans la famille. Je lis le fichier depuis le ZIP, puis je regarde les sept lignes : ROT13, Base64, hexadécimal, binaire, décimal, octal et encodage percent.</p>
<pre class="language-bash">unzip -p day_07/warmups_day_07/artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip blob-01.txt | head -n 7</pre><pre class="language-output d7-out">SORTIE OBTENUE :
01	TmljZSB3b3JrIGRlY29k
02	vat guvf jnezhc!
03	20546f20736f6c76652c207375626d
04	01101001 01110100 00100000 01110100 01101000 01101001 01110011 00100000 01100101 01111000 01100001 01100011 01110100 00100000 01100001 01101110
05	115 119 101 114 32 116 111  32 116 104 101 32 71 97 109
06	145 040 115 141 163 164 145 162 072 040 161 165 151 143 153 055
07	%62%61%73%6b%65%74%2d%6e%75%67%67%65%74%2d%32%30</pre>
<p>La sortie permet de formuler l’hypothèse contrôlable : chaque préfixe numérique indique le décodeur, tandis que la dernière ligne percent-encodée devrait produire le slug. Je ne prends pas cette hypothèse pour une réponse tant que le PoC n’a pas décodé toutes les lignes et vérifié la phrase finale.</p>
<p>Le PoC lit les octets exacts, contrôle la taille et le SHA-256 annoncés, sépare le numéro de ligne du fragment, essaye les codecs autorisés et refuse une ligne ambiguë. Il recompose ensuite les lignes non vides et extrait uniquement un motif final de trois mots plus deux chiffres. Il ne décode pas seulement la dernière ligne : cette garde force la cohérence de tout le message.</p>
<div class="d7-warn"><strong>Fausse piste :</strong> décoder directement <code>%62...</code> donne le slug, mais cela ne prouve ni que les six lignes précédentes sont valides, ni que le blob est celui associé à <code>set1.message</code>. Le mapping du ZIP et la validation de toutes les transformations restent nécessaires.</div></div>

<div class="d7-step"><h3>03 · Ce que fait exactement le script d’analyse</h3>
<p><code>poc.py</code> est le script d’analyse, pas un script du challenge. Il ouvre le ZIP en mémoire, recherche les blobs, puis applique les fonctions de décodage suivantes : binaire 8 bits vers UTF-8, nombres décimaux et octaux vers octets, percent-encoding vers octets, ROT13 et Base64. La fonction de découverte travaille sur le contenu et non sur un nom de fichier magique.</p>
<p>Le traitement garde une trace de la source pour éviter d’envoyer deux fois le même blob sous deux IDs. La dernière ligne non vide est extraite avec une expression stricte ; un slug mal formé, une réponse ambiguë, un hash différent ou un fichier non attribuable arrête l’analyse. Enfin, <code>poc_mastery.py</code> charge ce moteur partagé et conserve la relation <code>blob-N.txt → setN.message</code>. Aucun des deux scripts ne fait de requête Game Master.</p>
<pre class="language-bash">python3 poc_mastery.py --assignment attempts/mastery.json --artifact artifacts/mastery/attempts/c841d0e4-29af-4a6a-b758-548b0b788db9/01_warmups-day-07-mastery.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
PoC percent-chance-day07-v1-url-percent-fast-bundle
ZIP : 33 membres, 33 messages décodés, 33 hashes contrôlés
Transformations observées : ROT13, Base64, hexadécimal, binaire, décimal, octal, percent-encoding
TERMINÉ | 33/33 réponses préparées</pre>
<p>Cette sortie ne remplace pas l’explication manuelle : elle confirme que la chaîne complète a été appliquée à chacun des 33 blobs et que le script a produit un résultat pour chaque answer_id officiel du manifeste.</p></div>

<div class="d7-step"><h3>04 · Construire les 33 réponses et les rattacher</h3>
<p>Je garde le mapping de contrat, pas seulement la valeur finale. Le suffixe <code>.message</code> vient du serveur ; le numéro du set vient du fichier <code>blob-N.txt</code> et du contexte Mastery. Voici les valeurs extraites par le PoC depuis l’archive attribuée.</p>
<div class="d7-table"><table><tr><th>answer_id</th><th>slug extrait</th></tr><tr><td><code>set1.message</code></td><td class="d7-answer">quick-basket-nugget-20</td></tr><tr><td><code>set2.message</code></td><td class="d7-answer">plucky-stream-butter-54</td></tr><tr><td><code>set3.message</code></td><td class="d7-answer">quiet-cactus-marble-66</td></tr><tr><td><code>set4.message</code></td><td class="d7-answer">lucky-forest-butter-60</td></tr><tr><td><code>set5.message</code></td><td class="d7-answer">jaunty-cactus-maple-42</td></tr><tr><td><code>set6.message</code></td><td class="d7-answer">sturdy-tent-bridge-76</td></tr><tr><td><code>set7.message</code></td><td class="d7-answer">jolly-rocket-petal-80</td></tr><tr><td><code>set8.message</code></td><td class="d7-answer">calm-crater-flint-97</td></tr><tr><td><code>set9.message</code></td><td class="d7-answer">spiffy-comet-pepper-10</td></tr><tr><td><code>set10.message</code></td><td class="d7-answer">kind-compass-juniper-11</td></tr><tr><td><code>set11.message</code></td><td class="d7-answer">jolly-sprout-ivy-31</td></tr><tr><td><code>set12.message</code></td><td class="d7-answer">spry-sprout-ripple-31</td></tr><tr><td><code>set13.message</code></td><td class="d7-answer">groovy-button-opal-13</td></tr><tr><td><code>set14.message</code></td><td class="d7-answer">peppy-sparrow-harbor-80</td></tr><tr><td><code>set15.message</code></td><td class="d7-answer">plucky-piano-grove-45</td></tr><tr><td><code>set16.message</code></td><td class="d7-answer">fancy-piano-glade-72</td></tr><tr><td><code>set17.message</code></td><td class="d7-answer">proud-forest-brook-32</td></tr><tr><td><code>set18.message</code></td><td class="d7-answer">quick-garden-blossom-78</td></tr><tr><td><code>set19.message</code></td><td class="d7-answer">merry-quilt-quill-25</td></tr><tr><td><code>set20.message</code></td><td class="d7-answer">cozy-prairie-coral-32</td></tr><tr><td><code>set21.message</code></td><td class="d7-answer">jovial-tent-laurel-58</td></tr><tr><td><code>set22.message</code></td><td class="d7-answer">speedy-cactus-cocoa-66</td></tr><tr><td><code>set23.message</code></td><td class="d7-answer">zesty-stream-grove-47</td></tr><tr><td><code>set24.message</code></td><td class="d7-answer">tidy-summit-waterfall-22</td></tr><tr><td><code>set25.message</code></td><td class="d7-answer">speedy-meadow-blossom-93</td></tr><tr><td><code>set26.message</code></td><td class="d7-answer">cozy-starfish-bridge-81</td></tr><tr><td><code>set27.message</code></td><td class="d7-answer">jazzy-button-hazel-81</td></tr><tr><td><code>set28.message</code></td><td class="d7-answer">speedy-sprout-pepper-73</td></tr><tr><td><code>set29.message</code></td><td class="d7-answer">silly-meadow-cocoa-51</td></tr><tr><td><code>set30.message</code></td><td class="d7-answer">jaunty-sprout-cider-20</td></tr><tr><td><code>set31.message</code></td><td class="d7-answer">bright-squirrel-onyx-62</td></tr><tr><td><code>set32.message</code></td><td class="d7-answer">dapper-signal-flint-35</td></tr><tr><td><code>set33.message</code></td><td class="d7-answer">clever-coral-trail-74</td></tr></table></div>
<p>La réponse finale n’est donc pas la phrase décodée complète : je soumets chaque slug exactement sous son <code>answer_id</code>. Le manifeste historique confirme <code>CORRECT</code> pour les 33 réponses. Je ne déclenche aucune nouvelle validation.</p></div>

<div class="d7-ok"><strong>Conclusion :</strong> l’archive contient 33 messages multi-couches. Le point important est de décoder chaque ligne, de contrôler la dernière ligne non vide, puis de conserver la correspondance <code>blob-N.txt → setN.message</code>. Les 33 slugs ci-dessus sont les valeurs réellement produites depuis les octets attribués.</div>
