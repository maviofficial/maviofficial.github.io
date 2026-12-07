(function () {
  const notes = String.raw`<div class="personal-notes-sequence detailed-notes">
    <p class="personal-note-intro">A Little Based paraît très simple, mais je le traite comme le modèle de toute la suite : je pars de la livraison réelle, je prouve le format, je décode sans modifier les octets utiles, puis je soumets exactement ce que l’instruction finale demande. Le mot « sixty-four » me donne une hypothèse, pas une réponse.</p>

    <h3>01 · Mon point de départ</h3>
    <p>Le titre et l’énoncé me dirigent immédiatement vers Base64. Je garde quand même une règle stricte : je ne recopie pas une chaîne à la main et je ne devine pas un slug à partir du nom du challenge. Je récupère le fichier attribué, je l’identifie, je calcule son empreinte et seulement ensuite je commence l’analyse.</p>
    <div class="boite i"><span class="t">Hypothèse de départ</span><p>« sixty-four » évoque Base64. Base64 est un encodage, pas un chiffrement : il n’y a donc pas de clé à casser. La difficulté est de respecter le format et de lire l’instruction complète.</p></div>

    <h3>02 · Récupérer et vérifier la livraison</h3>
    <article class="etape"><div class="tt"><b>01.</b><span>Je regarde le fichier avant de le transformer</span></div><div class="cp">
      <p>Je commence par le type, la taille, le contenu brut et le hash. Le Single Solve donne un fichier texte ASCII de <strong>148 octets</strong>, sans retour à la ligne final. Le hash me sert de point de contrôle : si le fichier change, je ne continue pas comme si c’était la même livraison.</p>
      <pre>file a_little_based.txt
wc -c a_little_based.txt
sha256sum a_little_based.txt
cat a_little_based.txt</pre>
      <p>La valeur obtenue pour cette livraison est <code>18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa</code>. Le contenu ressemble bien à du Base64 et je vois un seul message continu, pas un script à exécuter.</p>
    </div></article>

    <h3>02.1 · Premier passage manuel</h3>
    <p>Au tout début, je n’avais pas encore mon automatisation complète. J’ai donc suivi le chemin simple : téléchargement de l’artefact attribué, vérification du fichier, lecture brute, puis décodage manuel. Je garde l’URL fournie par le Game Master dans une variable locale ; je ne la recopie pas dans mes notes parce qu’elle peut contenir une capability temporaire.</p>
    <pre>wget -O a_little_based.txt "$ARTEFACT_URL"
Length: 148 [binary/octet-stream]
a_little_based.txt 100% ... 148

file a_little_based.txt
a_little_based.txt: ASCII text, with no line terminators

cat a_little_based.txt
TmljZSB3b3JrIGRlY29kaW5nIHRoaXMgd2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXMgZXhhY3QgYW5zd2VyIHRvIHRoZSBHYW1lIE1hc3RlcjogZGFzaGluZy10ZW50LW1vc2FpYy0xNw==</pre>
    <p>À ce moment-là, je reconnais surtout une longue chaîne ASCII avec l’alphabet Base64 et le padding final <code>==</code>. Je tente alors le décodage, sans lancer ni interpréter le contenu comme un programme :</p>
    <pre>cat a_little_based.txt | base64 -d
Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17</pre>
    <p>C’est ce premier test manuel qui m’a permis de comprendre la mécanique. Ensuite seulement, j’ai déplacé la même logique dans mon orchestrateur : le téléchargement et la soumission restent du ressort du Game Master, le PoC reçoit l’artefact réel, calcule la réponse et la renvoie sous le bon <code>answer_id</code>.</p>

    <h3>03 · Vérifier que c’est bien du Base64</h3>
    <article class="etape"><div class="tt"><b>02.</b><span>Je transforme l’intuition en preuve</span></div><div class="cp">
      <p>Le mot « sixty-four » est un indice utile, mais il ne suffit pas à lui seul. Je vérifie d’abord la forme, puis je tente un décodage strict et je contrôle le résultat. La présence de <code>+</code>, <code>/</code> ou <code>=</code> est fréquente en Base64 standard, mais elle n’est pas obligatoire : une chaîne peut n’utiliser que des lettres et des chiffres, et le padding final peut être absent.</p>
      <p>Les signaux rapides sont donc les suivants :</p>
      <ul>
        <li>une longue suite ASCII composée majoritairement de <code>A-Z</code>, <code>a-z</code>, <code>0-9</code>, éventuellement <code>+</code>, <code>/</code> et jusqu’à deux <code>=</code> à la fin ;</li>
        <li>après suppression des seuls espaces blancs, une longueur souvent multiple de quatre pour du Base64 standard paddé ; une longueur modulo quatre égale à <code>2</code> ou <code>3</code> peut correspondre à du Base64 non paddé ; <code>1</code> est un signal d’entrée incomplète ou incorrecte ;</li>
        <li>un décodage strict qui réussit, produit des octets cohérents puis un texte ou une structure attendue.</li>
      </ul>
      <p>Ce n’est pas une regex seule qui prouve le format. Une chaîne alphanumérique peut aussi être autre chose. La preuve utile est la combinaison « alphabet plausible → longueur cohérente → décodage strict → résultat sémantiquement compréhensible ».</p>
      <pre>python3 - &lt;&lt;'PY'
from pathlib import Path
import base64, hashlib, re

raw = Path("a_little_based.txt").read_bytes()
compact = re.sub(rb"\s+", b"", raw)
alphabet = bool(re.fullmatch(rb"[A-Za-z0-9+/]*={0,2}", compact))
decoded = base64.b64decode(compact, validate=True)
text = decoded.decode("utf-8")
print(f"bytes={len(raw)} sha256={hashlib.sha256(raw).hexdigest()}")
print(f"compact_len={len(compact)} len_mod_4={len(compact)%4} alphabet={alphabet} strict_decode=True utf8=True decoded_len={len(decoded)}")
print(text)
PY</pre>
      <p>La sortie réelle obtenue sur mon artefact est :</p>
      <pre>bytes=148 sha256=18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa
compact_len=148 len_mod_4=0 alphabet=True strict_decode=True utf8=True decoded_len=109
Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17</pre>
      <p>À retenir : <strong>l’absence de <code>+</code>, <code>/</code> ou <code>=</code> ne suffit jamais à éliminer Base64</strong>. Je laisse le décodeur strict décider, puis je vérifie que la sortie correspond réellement à la question.</p>
    </div></article>

    <h3>04 · Le premier test manuel</h3>
    <article class="etape"><div class="tt"><b>02.</b><span>Je confirme Base64 sans surinterpréter</span></div><div class="cp">
      <p>Je fais d’abord le test le plus court pour confirmer la piste :</p>
      <pre>base64 --decode a_little_based.txt</pre>
      <p>La sortie devient lisible. Elle commence par un message de validation puis finit par une instruction explicite. Le point important est la fin du message, pas le texte de félicitations. Le résultat complet est :</p>
      <pre>Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17</pre>
      <p>Je ne prends donc pas le premier mot qui ressemble à une réponse. Je lis la phrase entière et j’extrais le slug final demandé : <span class="flag">dashing-tent-mosaic-17</span>.</p>
    </div></article>

    <h3>05 · Les mauvaises pistes et les pièges</h3>
    <div class="duo"><div class="boite w"><span class="t">Mauvaise piste</span><p>Traiter Base64 comme du chiffrement ou chercher une clé. Il n’y en a pas : je dois décoder, pas brute-forcer.</p></div><div class="boite w"><span class="t">Mauvais test</span><p>Lire seulement le début de la sortie et envoyer un texte de félicitations. La réponse est dans l’instruction finale, après le message d’introduction.</p></div></div>
    <ul>
      <li><strong>Ne pas hard-coder le slug.</strong> Le Single Solve et le Mastery utilisent le même principe, mais les valeurs changent à chaque livraison.</li>
      <li><strong>Ne pas supprimer des caractères au hasard.</strong> Je retire uniquement les espaces blancs autorisés. Supprimer des caractères Base64 valides pourrait fabriquer une autre donnée.</li>
      <li><strong>Ne pas confondre le nom local et la routage.</strong> En Mastery les fichiers peuvent tous s’appeler <code>blob.txt</code>. Le nom téléchargé ou l’ordre dans une archive ne prouve pas quel <code>answer_id</code> il faut utiliser.</li>
      <li><strong>Ne pas considérer un retour partiel comme un échec.</strong> En Mastery, <code>accepted</code> peut simplement signifier qu’une partie des réponses est validée et qu’il reste des tâches.</li>
      <li><strong>Ne pas exécuter le contenu.</strong> Ici je lis du texte encodé. Pour un autre challenge, le même réflexe reste valable : observer avant de lancer quoi que ce soit.</li>
    </ul>

    <h3>06 · Le test Windows et le test Python</h3>
    <p>Pour refaire la vérification sous PowerShell, je lis le fichier en texte, j’enlève seulement les blancs, je décode et j’affiche la sortie :</p>
    <pre>$raw = Get-Content -Raw .\a_little_based.txt
$clean = $raw -replace '\s', ''
[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($clean))</pre>
    <p>Pour automatiser proprement, je préfère travailler en octets. <code>validate=True</code> évite qu’un contenu presque valide soit accepté silencieusement :</p>
    <pre>from pathlib import Path
import base64, hashlib, re

raw = Path("a_little_based.txt").read_bytes()
print(len(raw), hashlib.sha256(raw).hexdigest())
encoded = re.sub(rb"\s+", b"", raw)
message = base64.b64decode(encoded, validate=True).decode("utf-8")
lines = [line.strip() for line in message.splitlines() if line.strip()]
assert "submit" in lines[-1].casefold()
answer = re.search(r"([a-z]+(?:-[a-z]+){2}-\d{2})$", lines[-1]).group(1)
print(answer)</pre>
    <p>Je valide ensuite le contexte : la dernière ligne doit réellement parler de soumission et du Game Master. Cela évite de prendre un slug décoratif trouvé ailleurs dans un message plus long.</p>

    <h3>07 · Le passage au Mastery</h3>
    <article class="etape"><div class="tt"><b>03.</b><span>Le piège du préfixe et des fichiers identiques</span></div><div class="cp">
      <p>Dans le Mastery validé, chaque livraison contient une ligne qui commence par <code>01</code>, suivie d’une tabulation, puis le Base64. Cette étiquette n’est pas une partie de l’alphabet Base64 : elle doit être reconnue comme un préfixe de colonne avant le décodage. Un simple <code>base64 -d</code> sur toute la ligne peut donc échouer ou produire une analyse fausse.</p>
      <p>Je conserve aussi l’association officielle entre la question et la livraison. Les trois questions sont <code>set1.message</code>, <code>set2.message</code> et <code>set3.message</code>. Je ne déduis pas cette association du nom local <code>01_blob.txt</code> : je la prends du contrat de la tentative.</p>
    </div></article>
    <div class="tbl"><table><thead><tr><th>Question</th><th>Livraison</th><th>SHA-256</th><th>Slug décodé</th></tr></thead><tbody>
      <tr><td><code>set1.message</code></td><td>delivery 1</td><td><code>47cf66237db6c534c25c4948c52077eea8adc49832d59ebc69c2eb2998e635ec</code></td><td><span class="flag">nimble-anchor-bison-45</span></td></tr>
      <tr><td><code>set2.message</code></td><td>delivery 2</td><td><code>71b45503e609e09291b0624e062f606621ac188a7735e0444f1978922655fdb4</code></td><td><span class="flag">handy-clock-ridge-60</span></td></tr>
      <tr><td><code>set3.message</code></td><td>delivery 3</td><td><code>d138ebbdf540eb5c02cf77e84c88f2b85ff7b6f433066ec21e44aa6e7fa99fad</code></td><td><span class="flag">dainty-sailor-ivy-93</span></td></tr>
    </tbody></table></div>
    <pre>[POC MASTERY] 01_blob.txt : préfixe 01 + TAB détecté, retiré
[POC MASTERY] 01_blob.txt : slug extrait = nimble-anchor-bison-45
[POC MASTERY] 02_blob.txt : préfixe 01 + TAB détecté, retiré
[POC MASTERY] 02_blob.txt : slug extrait = handy-clock-ridge-60
[POC MASTERY] 03_blob.txt : préfixe 01 + TAB détecté, retiré
[POC MASTERY] 03_blob.txt : slug extrait = dainty-sailor-ivy-93
mapping={'01_blob.txt': 'nimble-anchor-bison-45', '02_blob.txt': 'handy-clock-ridge-60', '03_blob.txt': 'dainty-sailor-ivy-93'}</pre>
    <p>Le format demandé est toujours le même : trois mots minuscules séparés par des tirets, puis un numéro sur deux chiffres. Je garde le mapping <code>answer_id → réponse</code> jusqu’à la soumission finale. Le résultat de la tentative est <code>CORRECT</code>.</p>

    <h3>07.1 · Le déclic sur le fonctionnement du Mastery</h3>
    <p>Au premier abord, j’avais pensé automatiser trois fois la même action. En réalité, le premier <code>START</code> peut livrer une archive contenant plusieurs fichiers, mais une tentative relancée peut aussi livrer un seul fichier courant. Le Game Master ne me donne pas forcément les trois réponses d’un coup : je dois traiter ce qui est attribué maintenant, soumettre, lire le verdict, puis continuer sur la même tentative.</p>
    <pre>START / RETRY
  → artefact courant
  → poc_mastery.py
  → SUBMIT d’un answer_id
  → accepted + remaining
  → GET op=artifact suivant
  → poc_mastery.py à nouveau
  → SUBMIT suivant
  → CORRECT</pre>
    <p>Une tentative réelle a suivi exactement ce schéma :</p>
    <ul>
      <li><code>set1.message</code> → <span class="flag">calm-scooter-juniper-37</span> → <code>accepted</code>, <code>remaining=2</code> ;</li>
      <li><code>set2.message</code> → <span class="flag">spiffy-forest-lagoon-11</span> → <code>accepted</code>, <code>remaining=1</code> ;</li>
      <li><code>set3.message</code> → <span class="flag">brave-button-juniper-78</span> → <code>CORRECT</code>.</li>
    </ul>
    <p>Le piège important est de ne pas faire de <code>RETRY</code> après un <code>accepted</code>. <code>accepted</code> signifie que la réponse envoyée est bonne mais que le Mastery n’est pas fini. Je reste sur le même <code>attempt_id</code>, je récupère la livraison suivante et je relance le PoC. Un nouveau <code>RETRY</code> peut consommer une nouvelle variante alors que je n’en ai pas besoin.</p>
    <p>C’est à partir de là que j’ai compris l’intérêt de mon framework personnel : une option pour le Single Solve, une voie Time Trial et une voie Mastery, avec le choix du mode avant l’action réseau et une boucle contrôlée par les réponses du Game Master.</p>

    <h3>08 · Single Solve, Time Trial puis Mastery</h3>
    <article class="etape"><div class="tt"><b>04.</b><span>Je réutilise la méthode sur la bonne tentative</span></div><div class="cp">
      <p>Le Single Solve m’a servi à comprendre le geste sur une première livraison : <strong>148 octets</strong>, SHA-256 <code>18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa</code>, puis le slug <span class="flag">dashing-tent-mosaic-17</span>. Le log local confirme la validation <code>CORRECT</code> par le Game Master.</p>
      <p>Le Time Trial ne doit pas reprendre cette valeur en dur. La tentative réelle avait l’identifiant <code>1b0a37b1-df40-49e2-a162-df3ee1d0170b</code>, un chrono de <strong>30 secondes</strong> et un artefact différent de <strong>144 octets</strong>, SHA-256 <code>99b8d922548bc7d6d5a14489ea018725773a4ecd5214aaba2dec96891e4c9019</code>. Le même test a produit :</p>
      <pre>bytes=144 sha256=99b8d922548bc7d6d5a14489ea018725773a4ecd5214aaba2dec96891e4c9019
compact_len=144 len_mod_4=0 alphabet=True strict_decode=True utf8=True decoded_len=108
Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: jolly-canoe-willow-21</pre>
      <p>La réponse envoyée sous l’<code>answer_id</code> <code>message</code> était donc <span class="flag">jolly-canoe-willow-21</span> et le résultat archivé est <code>CORRECT</code>. C’est la preuve que le solveur doit analyser les octets de la tentative courante, pas mémoriser la réponse du Single.</p>
      <p>Enfin, le Mastery m’a livré trois réponses sous <code>set1.message</code>, <code>set2.message</code> et <code>set3.message</code>. Le workflow devient : comprendre une livraison, tester localement, puis lancer le chrono seulement quand le décodage et le mapping sont fiables.</p>
    </div></article>

    <h3>09 · L’analyse en mémoire et le rôle du Game Master</h3>
    <p>Après les premiers jours, j’ai arrêté de penser « je télécharge, j’extrais, puis je cherche ». Le Game Master orchestre la tentative : <code>STATUS</code>, <code>START</code> ou <code>RETRY</code>, attribution, livraison officielle, puis <code>SUBMIT</code>. Le PoC fait uniquement la transformation des octets en réponses.</p>
    <pre>STATUS
  → START ou RETRY autorisé
  → attribution du challenge
  → livraison officielle
  → solve(context)
  → SUBMIT
  → ACCEPTED / CORRECT / INCORRECT / EXPIRED</pre>
    <p>Pour Time Trial et Mastery, les PoC validés acceptent un artefact <code>kind="memory"</code> : les octets sont reçus en RAM, leur taille et leur SHA-256 sont contrôlés, puis ils sont analysés sans fichier temporaire. Le chemin disque reste disponible pour refaire le test localement. Pour les archives, l’ouverture se fait aussi via un buffer mémoire ; on évite donc l’extraction inutile pendant le chrono.</p>
    <pre>kind=memory
raw = bytes(artifact["data"])
storage = "RAM (aucun fichier temporaire)"
actual_sha = hashlib.sha256(raw).hexdigest()
if actual_sha != artifact["sha256"]:
    raise ValueError("SHA-256 différent de la livraison GM")</pre>
    <p>Le gain ne vient pas seulement des quelques écritures disque évitées. Le vrai gain est de ne plus refaire d’échanges inutiles avec le serveur et de recalculer directement sur la livraison réellement attribuée. Dans les premiers tests de l’orchestrateur, les familles étaient traitées en parallèle, mais les modes d’une même famille restaient dans l’ordre Single → Time → Mastery pour conserver le bon état.</p>

    <h3>10 · Pourquoi cette méthode est la bonne</h3>
    <p>Elle sépare clairement quatre responsabilités : récupérer les octets attribués, vérifier leur intégrité, décoder le contenu et associer la réponse au bon identifiant. C’est un peu plus long qu’un copier-coller manuel, mais c’est reproductible, vérifiable et directement adaptable à une nouvelle variante.</p>
    <div class="boite"><span class="t">Ma règle de progression</span><p>Je ne passe pas à l’automatisation avant d’avoir compris un exemple à la main. Ensuite je remplace la manipulation fragile par des contrôles : taille, hash, Base64 valide, UTF-8 valide, dernière ligne attendue, regex de format et mapping explicite.</p></div>

    <h3>11 · À retenir</h3>
    <ol>
      <li>Le nom du challenge donne une piste, mais la réponse vient toujours de la livraison réelle.</li>
      <li>Base64 se décode ; ce n’est pas un chiffrement.</li>
      <li>Je retire uniquement les blancs, puis je valide strictement le Base64.</li>
      <li>Je lis toute la sortie et je privilégie l’instruction finale non vide.</li>
      <li>En Mastery, je conserve le lien exact entre <code>answer_id</code>, livraison et réponse.</li>
      <li>Une réponse partielle se reprend avec le même état ; je ne recommence pas au hasard.</li>
    </ol>

    <h3>12 · Cheatsheet</h3>
    <pre># identifier et prouver la livraison
file blob.txt
wc -c blob.txt
sha256sum blob.txt

# décodage manuel
tr -d '[:space:]' &lt; blob.txt | base64 --decode

# contrôle rapide : alphabet plausible, puis décodage strict
python3 - &lt;&lt;'PY'
import base64, re
compact = re.sub(rb"\s+", b"", open("blob.txt", "rb").read())
print("alphabet=", bool(re.fullmatch(rb"[A-Za-z0-9+/]*={0,2}", compact)))
print("len_mod_4=", len(compact) % 4)
print("decoded_bytes=", len(base64.b64decode(compact, validate=True)))
PY

# validation Python
python3 - &lt;&lt;'PY'
from pathlib import Path
import base64, re
raw = Path("blob.txt").read_bytes()
encoded = re.sub(rb"\s+", b"", raw)
text = base64.b64decode(encoded, validate=True).decode()
last = [line.strip() for line in text.splitlines() if line.strip()][-1]
print(re.search(r"([a-z]+(?:-[a-z]+){2}-\d{2})$", last).group(1))
PY

# contrat Mastery
set1.message -> livraison 1 -> slug 1
set2.message -> livraison 2 -> slug 2
set3.message -> livraison 3 -> slug 3

# avant d’envoyer
hash vérifié · format vérifié · mapping vérifié · réponse exacte</pre>
    <div class="boite"><span class="t">Conclusion personnelle</span><p>Le vrai apprentissage n’est pas seulement de reconnaître Base64. C’est de prendre une intuition, de la confronter aux octets, de documenter ce qui a été vérifié et de transformer le bon geste en méthode fiable.</p></div>
  </div>`;

  const personalNotes = String.raw`<div class="personal-notes-sequence personal-notes-summary">
    <div class="personal-note-close"><h5>À retenir</h5><p>Je pars des octets réellement reçus, je confirme le format, je lis toute l’instruction et je vérifie le mapping avant d’envoyer. Base64 est un encodage, pas un chiffrement. En Mastery, le nom local et l’ordre des fichiers ne remplacent jamais le lien officiel entre la livraison et l’<code>answer_id</code>.</p></div>
    <div class="personal-note-close personal-note-cheatsheet"><h5>CHEATSHEET</h5><pre>file blob.txt
wc -c blob.txt
sha256sum blob.txt
tr -d '[:space:]' &lt; blob.txt | base64 -d

# + / = absents : ce n’est pas éliminatoire
# vérifier alphabet + longueur, puis décodage strict
# Base64 URL-safe possible : - et _ à la place de + et /

# ensuite : dernière ligne non vide
# motif : mot-mot-mot-00
# answer_id vérifié avant soumission</pre></div>
  </div>`;

  const expert = String.raw`<div class="public"><b>[1] EXPERT</b> · Le challenge donne une piste avec « sixty-four », mais la résolution fiable repose sur les octets attribués, la validation stricte et le mapping des réponses.</div>
  <h3>Résumé technique</h3>
  <div class="chiffres"><div><b>148</b><span>octets du Single Solve</span></div><div><b>148</b><span>caractères après nettoyage</span></div><div><b>109</b><span>caractères décodés</span></div><div><b>3</b><span>réponses en Mastery</span></div></div>
  <div class="boite"><span class="t">[+] RÉSULTAT</span><p>Le Single Solve décode vers <span class="flag">dashing-tent-mosaic-17</span>. Le hash de la livraison est <code>18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa</code>.</p></div>

  <h3>Lecture du format</h3>
  <p>Le texte encodé est du Base64 standard. Une fois les blancs supprimés, la longueur est un multiple de quatre et le décodage strict produit de l’UTF-8. La sortie contient une phrase d’introduction puis une instruction finale qui demande explicitement un slug.</p>
  <p>Le bon guideline ne consiste pas à attendre forcément <code>+</code>, <code>/</code> ou <code>=</code>. Je regarde l’alphabet autorisé, la longueur modulo quatre, puis je tente <code>base64.b64decode(..., validate=True)</code>. Pour du Base64 non paddé, <code>+</code> et <code>/</code> peuvent aussi être remplacés par <code>-</code> et <code>_</code> : je traite alors cela comme une variante URL-safe et je ne mélange pas les deux alphabets. Enfin, je valide le résultat décodé par son encodage UTF-8 et son sens dans le challenge.</p>
  <p>Le solveur ne prend pas une chaîne arbitraire dans le message : il filtre les lignes vides, vérifie que la dernière ligne contient l’instruction attendue et extrait uniquement le motif <code>mot-mot-mot-00</code>.</p>

  <h3>Résolution du Mastery</h3>
  <p>Le Mastery ajoute deux contraintes : un préfixe numérique séparé par une tabulation et trois identifiants de réponse. Le préfixe est retiré uniquement lorsqu’il est reconnu comme une étiquette complète ; le reste est validé comme Base64. Les réponses sont ensuite envoyées sous les identifiants exacts :</p>
  <div class="tbl"><table><thead><tr><th>answer_id</th><th>Réponse</th><th>Hash de la livraison</th></tr></thead><tbody><tr><td><code>set1.message</code></td><td><span class="flag">nimble-anchor-bison-45</span></td><td><code>47cf66237db6c534c25c4948c52077eea8adc49832d59ebc69c2eb2998e635ec</code></td></tr><tr><td><code>set2.message</code></td><td><span class="flag">handy-clock-ridge-60</span></td><td><code>71b45503e609e09291b0624e062f606621ac188a7735e0444f1978922655fdb4</code></td></tr><tr><td><code>set3.message</code></td><td><span class="flag">dainty-sailor-ivy-93</span></td><td><code>d138ebbdf540eb5c02cf77e84c88f2b85ff7b6f433066ec21e44aa6e7fa99fad</code></td></tr></tbody></table></div>

  <h3>Time Trial et analyse en mémoire</h3>
  <p>La variante chronométrée a été recalculée sur sa propre livraison : 144 octets, SHA-256 <code>99b8d922548bc7d6d5a14489ea018725773a4ecd5214aaba2dec96891e4c9019</code>, réponse <span class="flag">jolly-canoe-willow-21</span> sous <code>message</code>, verdict <code>CORRECT</code>. Le code rapide ne fige donc jamais le slug du Single Solve.</p>
  <p>La séparation des rôles est essentielle : le Game Master gère l’identité, la tentative, le chrono, la livraison et le verdict ; le PoC reçoit les octets, vérifie la taille et le SHA-256, puis analyse le buffer en RAM. Le fallback fichier sert aux reproductions locales. Pour un Mastery, les archives sont ouvertes depuis <code>io.BytesIO</code> et chaque livraison est associée à son <code>answer_id</code> explicite.</p>
  <pre>octets attribués
  → taille + SHA-256
  → analyse en RAM
  → Base64 strict / UTF-8
  → dernière ligne non vide
  → answer_id exact
  → SUBMIT</pre>

  <h3>PoC minimal et déterministe</h3>
  <details class="script" open><summary>Décoder une livraison et extraire le slug</summary><pre>raw = Path(filename).read_bytes()
encoded = re.sub(rb"\s+", b"", raw)
message = base64.b64decode(encoded, validate=True).decode("utf-8")
lines = [line.strip() for line in message.splitlines() if line.strip()]
last = lines[-1]
if "submit" not in last.casefold() or "game master" not in last.casefold():
    raise ValueError("instruction finale absente")
answer = re.search(r"([a-z]+(?:-[a-z]+){2}-\d{2})$", last).group(1)</pre></details>
  <p>Pour le Mastery, je réutilise ce décodage sur chaque livraison mais je sépare toujours le traitement du contenu et l’association aux questions. Une boucle sur les fichiers n’est pas suffisante : elle doit être alimentée par le mapping fourni par la tentative.</p>

  <h3>Contrôles avant soumission</h3>
  <ul><li>Hash calculé sur les octets reçus.</li><li>Blancs retirés, aucun caractère Base64 supprimé arbitrairement.</li><li>Décodage strict Base64 puis UTF-8.</li><li>Dernière ligne non vide vérifiée.</li><li>Slug conforme au format attendu.</li><li>Chaque réponse liée au bon <code>answer_id</code>.</li></ul>
  <div class="boite w"><span class="t">[!] Point de vigilance</span><p>Le nom <code>blob.txt</code>, le préfixe local ou l’ordre d’une archive ne doivent jamais devenir une règle de routage. La seule association fiable est celle que la tentative attribue explicitement.</p></div>

  <h3>Conclusion</h3>
  <p>Le résultat ne vient pas du titre : les 148 octets sont décodés, la dernière ligne donne <span class="flag">dashing-tent-mosaic-17</span>, puis cette valeur est envoyée sous l’<code>answer_id</code> <code>message</code>. Le Single Solve sert à comprendre ce geste ; le Time Trial et le Mastery réappliquent exactement la même chaîne sur leurs propres livraisons, avec leurs identifiants de réponse.</p>`;

  window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
  window.MaviWriteupOverrides['day_01/warmups_day_01'] = {
    fr: { modes: { notes, expert }, personalNotes }
  };

  const syncPersonalNotes = () => {
    if (document.documentElement.lang !== 'fr') return;
    const title = document.querySelector('.detail-heading h3')?.textContent || '';
    if (!title.includes('A Little Based')) return;
    const note = document.querySelector('#detail-notes .detail-notes-rich');
    if (!note || note.dataset.maviOverride === 'a-little-based') return;
    note.innerHTML = personalNotes;
    note.dataset.maviOverride = 'a-little-based';
  };
  document.addEventListener('mavi-language-change', syncPersonalNotes);
  new MutationObserver(syncPersonalNotes).observe(document.documentElement, { childList: true, subtree: true });
  syncPersonalNotes();

})();
