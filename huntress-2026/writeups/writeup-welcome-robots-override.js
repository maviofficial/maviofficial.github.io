(function () {
  const notes = String.raw`<div class="public"><b>[1] MES NOTES</b> · le premier contrat avec le Game Master, vérifié étape par étape.</div>
  <div class="personal-notes-sequence detailed-notes">
    <p class="personal-note-intro">Welcome Robots ne me demande pas de reverse-engineer un fichier. Il me demande de comprendre le contrat de jeu. C’est le challenge que j’ai failli expédier trop vite, alors qu’il m’a donné les règles que j’ai réutilisées partout : qui attribue la donnée, comment une tentative est ouverte, quel champ contient la réponse, sous quel <code>answer_id</code> je dois l’envoyer et quel verdict fait foi.</p>
    <div class="boite i"><span class="t">Mon choix de départ</span><p>Ce challenge pousse volontairement à lire la documentation et à comprendre les outils avant de chercher une technique de sécurité. La Homebase était disponible, mais j’ai choisi de ne pas l’utiliser : je voulais garder les tokens fournis et tout faire depuis mon propre PC, sur mon poste à moi. J’ai donc préparé mes appels et envoyé mes réponses directement au Game Master avec mon environnement personnel. Les découvertes sur les autres façons de jouer et d’accélérer le parcours viendront ensuite ; à ce moment-là, je voulais d’abord comprendre le contrat par moi-même.</p></div>

    <h3>01 · Ce que le challenge teste réellement</h3>
    <p>Le nom « Welcome Robots » peut donner l’impression qu’il suffit de dire bonjour au robot. En réalité, le challenge vérifie que mon agent sait dialoguer proprement avec le Game Master. Il n’y a pas d’artefact à télécharger, pas de fichier à analyser et pas de réponse à deviner : la valeur est émise par le serveur au moment du <code>START</code>.</p>
    <div class="boite i"><span class="t">Hypothèse correcte</span><p>Je ne cherche pas un flag dans la Homebase. Je démarre la tentative officielle, je lis la valeur attribuée à cette tentative, puis je la renvoie exactement comme le contrat le demande.</p></div>

    <h3>02 · Distinguer les trois rôles</h3>
    <article class="etape"><div class="tt"><b>01.</b><span>La Homebase, le site et le Game Master ne font pas le même travail</span></div><div class="cp">
      <ul>
        <li>La <strong>Homebase</strong> est mon environnement de travail : terminal, fichiers, scripts et PoC.</li>
        <li>Le <strong>site de présentation</strong> montre les jours, les challenges et le score, mais il n’est pas la source de vérité pour ma tentative.</li>
        <li>Le <strong>Game Master</strong> connaît mon identité, ouvre ou reprend la tentative, attribue la donnée et valide la soumission.</li>
      </ul>
      <p>Dans mon parcours, la Homebase reste donc une possibilité prévue par le concours, pas l’environnement que j’ai utilisé pour cette première validation. Je travaillais depuis mon PC et je contactais directement le Game Master. Cette séparation m’a évité une mauvaise habitude : croire une ancienne capture, un flag copié dans un log ou un état affiché par une autre interface. Pour Welcome Robots comme pour les challenges suivants, je prends la réponse courante du Game Master comme référence.</p>
    </div></article>

    <h3>03 · Le cycle que je réutilise partout</h3>
    <pre>LIST → START → ARTIFACT / TARGET / VALUE → PoC → SUBMIT → VERDICT</pre>
    <p>Pour Welcome Robots, la branche <code>VALUE</code> est utilisée : le serveur renvoie directement <code>issued_flag</code>. Pour A Little Based, la branche devient <code>ARTIFACT</code>. Pour un challenge web, ce serait une <code>TARGET</code>. Le squelette reste identique, ce qui explique pourquoi ce petit challenge m’a servi de base à mon orchestrateur.</p>

    <h3>04 · Démarrer sans inventer l’identifiant</h3>
    <p>Je pars de l’identifiant officiel retourné par le catalogue, pas du titre saisi à la main. La requête reste générique et le secret reste dans l’environnement local :</p>
    <pre>export HUNTRESS_GM_TOKEN='[conservé localement]'
export HUNTRESS_GM_URL='https://2026.huntress.ctf.games/'

curl -sS -X POST "$HUNTRESS_GM_URL" \
  -H "Authorization: Bearer $HUNTRESS_GM_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"challenge":"welcome-robots"}'</pre>
    <p>Je n’affiche pas la valeur secrète dans un writeup. Ce qui m’intéresse dans la réponse est le contrat joueur :</p>
    <pre>{
  "attempt_id": "[tentative courante]",
  "mode": "single_solve",
  "name": "Welcome Robots",
  "issued_flag": "[valeur attribuée à cette tentative]",
  "answer_ids": ["flag"],
  "deadline": null
}</pre>
    <p>Le point important est <code>answer_ids: ["flag"]</code>. Le serveur ne me demande pas d’envoyer la clé <code>message</code>, ni <code>answer</code>, ni le titre du challenge : il demande exactement <code>flag</code>.</p>

    <h3>05 · Vérifier avant de soumettre</h3>
    <p>Mon PoC ne doit pas seulement récupérer une chaîne. Il doit vérifier que la réponse a bien la forme attendue et qu’elle vient du <code>START</code> courant :</p>
    <pre>started = post(session, {"challenge": "welcome-robots"})
issued_flag = started.get("issued_flag")
answer_ids = started.get("answer_ids") or []

if not isinstance(issued_flag, str) or not issued_flag:
    raise ValueError("issued_flag absent du START")
if "flag" not in answer_ids:
    raise ValueError("answer_id flag absent du contrat")</pre>
    <p>Je ne transforme pas la valeur : pas de décodage, pas de trim agressif, pas de guillemets ajoutés dans la réponse. Je vérifie seulement que le type et le champ sont cohérents, puis je conserve la valeur exacte reçue.</p>

    <h3>06 · Soumettre la bonne structure</h3>
    <pre>curl -sS -X POST "$HUNTRESS_GM_URL" \
  -H "Authorization: Bearer $HUNTRESS_GM_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"challenge":"welcome-robots","answers":{"flag":"[issued_flag exact]"}}'</pre>
    <p>La réponse attendue n’est pas « le script s’est terminé ». Je lis le verdict :</p>
    <pre>{
  "result": "CORRECT",
  "name": "Welcome Robots"
}</pre>
    <p>Une réponse HTTP correcte ne suffit pas. Si <code>result</code> n’est pas <code>CORRECT</code>, je considère la tentative comme non validée et je regarde l’erreur réelle. C’est ce contrôle qui m’a ensuite servi pour distinguer un calcul local réussi d’une validation effective par le Game Master.</p>

    <h3>07 · Les erreurs que je voulais éviter</h3>
    <div class="duo"><div class="boite w"><span class="t">Mauvais identifiant</span><p>Utiliser le titre « Welcome Robots » au lieu de <code>welcome-robots</code>, ou fabriquer un ID à partir du menu.</p></div><div class="boite w"><span class="t">Mauvais champ</span><p>Envoyer la valeur sous <code>message</code> alors que <code>answer_ids</code> impose <code>flag</code>.</p></div></div>
    <ul>
      <li><strong>Pas de START :</strong> je ne peux pas connaître la valeur attribuée à ma tentative.</li>
      <li><strong>Flag historique :</strong> une valeur d’un ancien log peut appartenir à une autre tentative ; je ne la réutilise pas.</li>
      <li><strong>Secret dans le code :</strong> le token reste dans l’environnement et ne passe jamais dans les notes publiques.</li>
      <li><strong>Redirection silencieuse :</strong> mon client HTTP refuse de suivre une redirection inattendue, afin de ne pas envoyer le secret ailleurs.</li>
      <li><strong>Faux succès :</strong> un JSON affiché ou un code HTTP <code>200</code> ne remplace pas le verdict <code>CORRECT</code>.</li>
      <li><strong>Artefact imaginaire :</strong> Welcome Robots ne livre pas de fichier ; je ne crée pas un faux chemin local pour faire croire que j’ai analysé quelque chose.</li>
    </ul>

    <h3>08 · Le moment où j’ai compris l’intérêt de l’automatisation</h3>
    <p>Faire ces deux POST à la main aurait suffi pour ce challenge, mais cela aurait répété les mêmes erreurs sur tous les suivants. J’ai donc séparé mon framework en deux responsabilités :</p>
    <pre>Game Master
  → LIST / STATUS / START / RETRY
  → attribution réelle
  → téléchargement éventuel
  → SUBMIT / verdict

PoC
  → reçoit la valeur, les octets ou la cible attribuée
  → vérifie le contrat
  → analyse sans deviner
  → renvoie {answer_id: réponse}</pre>
    <p>À partir de là, les challenges deviennent des variantes du même flux. Single Solve sert à comprendre, Time Trial à réduire le temps entre attribution et soumission, et Mastery à conserver l’état quand le serveur valide les réponses par étapes.</p>

    <h3>09 · À retenir</h3>
    <ol>
      <li>Le Game Master est la source de vérité de ma tentative.</li>
      <li><code>START</code> attribue la valeur : je ne devine pas et je ne réutilise pas un ancien flag.</li>
      <li><code>answer_ids</code> donne le nom exact du champ à soumettre.</li>
      <li>Je transmets la valeur sans la reformater.</li>
      <li>Seul le verdict serveur, et en particulier <code>CORRECT</code>, confirme la réussite.</li>
      <li>Le même contrat se réutilise ensuite pour les artefacts, les cibles, le Time Trial et le Mastery.</li>
    </ol>

    <h3>10 · Cheatsheet</h3>
    <pre># 1. récupérer l’ID officiel
curl -sS "$HUNTRESS_GM_URL?op=list"

# 2. démarrer / reprendre
curl -sS -X POST "$HUNTRESS_GM_URL" \
  -H "Authorization: Bearer $HUNTRESS_GM_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"challenge":"welcome-robots"}'

# 3. contrôler le contrat
issued_flag  != vide
answer_ids   contient flag
deadline     = null en Single Solve

# 4. soumettre exactement
{"challenge":"welcome-robots","answers":{"flag":"<issued_flag>"}}

# 5. valider
result == CORRECT</pre>
    <div class="boite"><span class="t">Le vrai apprentissage</span><p>Welcome Robots m’a appris à suivre une donnée depuis son attribution jusqu’à son verdict. C’est cette traçabilité qui me permet ensuite d’automatiser sans perdre le contrôle de ce que le serveur m’a réellement donné.</p></div>
  </div>`;

  const expert = String.raw`<div class="public"><b>[1] EXPERT</b> · Welcome Robots est le challenge d’orientation : il valide le contrat entre le client du joueur, le Game Master et la soumission.</div>
  <h3>Résumé technique</h3>
  <div class="chiffres"><div><b>0</b><span>artefact à télécharger</span></div><div><b>1</b><span>answer_id : flag</span></div><div><b>2</b><span>POST : START puis SUBMIT</span></div><div><b>1</b><span>verdict CORRECT</span></div></div>
  <div class="boite"><span class="t">[+] RÉSULTAT</span><p>Le Game Master attribue un <code>issued_flag</code> à la tentative courante. La valeur doit être renvoyée sans modification sous <code>answers.flag</code>. La validation historique a retourné <code>CORRECT</code> ; la valeur reste liée à l’identité et à la tentative qui l’a reçue.</p></div>

  <h3>Ce que Welcome Robots vérifie</h3>
  <p>Le challenge ne fournit pas de fichier et ne demande pas d’analyse locale. Il teste si le client sait lire une réponse de démarrage, conserver le contexte de tentative, utiliser le bon <code>answer_id</code> et interpréter le verdict du serveur.</p>
  <div class="win"><div class="barre"><b>START → issued_flag → SUBMIT</b><span>contrat minimal</span></div><pre>POST /
{"challenge":"welcome-robots"}

{
  "attempt_id": "…",
  "mode": "single_solve",
  "issued_flag": "…",
  "answer_ids": ["flag"],
  "deadline": null
}</pre></div>
  <p><code>issued_flag</code> est une donnée attribuée par le Game Master, pas une constante à mettre dans le code. La liste <code>answer_ids</code> est le contrat de routage : ici elle contient <code>flag</code>, donc la soumission doit utiliser exactement cette clé.</p>

  <h3>Exécution depuis le PC personnel</h3>
  <p>La Homebase fait partie de l’environnement proposé par le concours, mais elle n’est pas obligatoire pour ce parcours. Dans cette résolution, les appels ont été préparés et envoyés depuis le PC personnel, directement vers le Game Master, afin de ne pas consommer les tokens de la Homebase. Le token reste dans une variable d’environnement et n’apparaît ni dans le code, ni dans les sorties, ni dans les notes publiques.</p>
  <pre>GM_URL="https://2026.huntress.ctf.games/"

curl -sS -X POST "$GM_URL" \
  -H "Authorization: Bearer $HUNTRESS_GM_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"challenge":"welcome-robots"}'</pre>

  <h3>PoC déterministe</h3>
  <details class="script" open><summary>Lire le START sans inventer de réponse</summary><pre>started = post(session, {"challenge": "welcome-robots"})
issued_flag = started.get("issued_flag")
answer_ids = started.get("answer_ids") or []

if not isinstance(issued_flag, str) or not issued_flag:
    raise ValueError("issued_flag absent du START")
if "flag" not in answer_ids:
    raise ValueError("answer_id flag absent du contrat")

answers = {"flag": issued_flag}</pre></details>
  <p>Le PoC ne calcule pas un flag et ne cherche pas de fichier caché. Sa responsabilité est de vérifier le schéma reçu et de produire le dictionnaire de réponses attendu par le client Game Master.</p>

  <h3>Soumission et verdict</h3>
  <pre>POST /
{
  "challenge": "welcome-robots",
  "answers": {"flag": "[issued_flag exact]"}
}

Réponse attendue :
{"result":"CORRECT"}</pre>
  <p>Le code HTTP ne suffit pas. Le client doit lire <code>result</code> et arrêter la résolution uniquement sur <code>CORRECT</code>. Un <code>issued_flag</code> affiché localement, un JSON bien formé ou un script terminé sans exception ne prouvent pas la validation.</p>

  <h3>Contrôles de robustesse</h3>
  <ul><li>ID de challenge exact : <code>welcome-robots</code>.</li><li>Une tentative démarrée ou reprise avant toute soumission.</li><li><code>issued_flag</code> non vide et provenant du START courant.</li><li><code>answer_ids</code> contient bien <code>flag</code>.</li><li>Aucun reformatage de la valeur attribuée.</li><li>Token hors du dépôt, des logs et des captures.</li><li>Redirections HTTP inattendues refusées.</li><li>Verdict comparé à <code>CORRECT</code>, pas seulement au statut HTTP.</li></ul>

  <h3>Pourquoi ce challenge est important pour la suite</h3>
  <p>Welcome Robots fournit le contrat commun. La donnée de sortie peut ensuite être remplacée par un artefact à analyser ou une cible à attaquer, mais la logique reste la même : le Game Master attribue, le PoC vérifie et calcule, puis le client soumet sous les identifiants exacts. Le Single Solve, le Time Trial et le Mastery ne changent pas cette responsabilité ; ils changent surtout la pression temporelle, le nombre de livraisons et l’état à conserver.</p>
  <div class="boite w"><span class="t">[!] Point de vigilance</span><p>Ne jamais réutiliser une valeur issue d’un autre log ou d’une autre tentative. Pour ce challenge comme pour les suivants, l’identité, l’<code>attempt_id</code> et le verdict du Game Master font partie de la preuve.</p></div>`;

  const personalNotes = String.raw`<div class="personal-notes-sequence personal-notes-summary">
    <div class="personal-note-close"><h5>À retenir</h5><p>Welcome Robots m’a appris le contrat de base : depuis mon propre PC, je pars de l’ID officiel, je fais un START, je lis <code>issued_flag</code> et <code>answer_ids</code>, puis je soumets la valeur exacte sous la bonne clé. Je ne considère la résolution terminée qu’après le verdict <code>CORRECT</code> du Game Master. La Homebase était une option, mais je ne l’ai pas utilisée pour conserver ses tokens.</p></div>
    <div class="personal-note-close personal-note-cheatsheet"><h5>CHEATSHEET</h5><pre>poste perso → Game Master direct
LIST → START → issued_flag
answer_ids contient flag
SUBMIT : {"answers":{"flag":"&lt;issued_flag&gt;"}}
verdict attendu : CORRECT

# pas d’artefact ici
# ne jamais réutiliser un ancien flag
# token uniquement dans l’environnement local</pre></div>
  </div>`;

  window.MaviWriteupOverrides = window.MaviWriteupOverrides || {};
  window.MaviWriteupOverrides['day_01/welcome_robots'] = {
    fr: { modes: { notes, expert }, personalNotes }
  };
})();
