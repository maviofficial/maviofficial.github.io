import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { day01NotesFr } from './day01-public-notes.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const day = resolve(root, 'WRITEUP', 'day_01');

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const pre = (title, body, lang = 'text') => `<details class="script" open><summary>${title}</summary><pre class="code code-${lang}">${esc(body)}</pre></details>`;
const win = (title, body) => `<div class="win"><div class="barre"><b>${title}</b><span>preuve CTB · lecture statique</span></div><pre>${esc(body)}</pre></div>`;
const box = (title, body, cls = '') => `<div class="boite ${cls}"><span class="t">[+] ${title}</span><p>${body}</p></div>`;
const step = (n, title, body) => `<article class="etape"><div class="tt"><b>${String(n).padStart(2, '0')}.</b><span>${title}</span></div><div class="cp">${body}</div></article>`;

const legacyNotes = {
  read_the_rules: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">Premier test, première règle de méthode : l’écran n’est pas forcément la source de vérité. J’ai gardé la capture dans CherryTree, puis j’ai vérifié le document réellement livré par le navigateur.</p>
${step(1, 'Je pars de l’indice, pas du décor', '<p>L’énoncé dit que la réponse est invisible à l’écran mais présente dans le HTML. Je ne cherche donc pas une animation, un cookie ou une valeur calculée par le CSS : je demande au navigateur headless de restituer le DOM final.</p>')}
${step(2, 'Je reproduis la collecte', pre('POC · DOM rendu par Chromium', `import subprocess\nimport re\n\nresult = subprocess.run([\n    "chromium", "--headless", "--disable-gpu",\n    "--virtual-time-budget=10000", "--dump-dom",\n    "https://ctf.huntress.com/rules"\n], capture_output=True, text=True, timeout=30, check=True)\n\nfor numero, ligne in enumerate(result.stdout.replace("<!--", "\\n<!--").splitlines(), 1):\n    for flag in re.findall(r"flag\\{[0-9a-f]{32}\\}", ligne):\n        print(f"Ligne {numero} : {flag}")\n        print(f"FLAG IS: {flag}")`, 'python'))}
${step(3, 'Je confirme le commentaire', '<p>La sortie de la note indique <code>flag{bf61aced6e7f9335385a70f33b20d188}</code>. La capture n’est qu’une preuve visuelle ; la preuve reproductible est la ligne du DOM et le motif <code>flag{32 hex}</code>.</p>')}
${win('résultat CherryTree', 'Ligne 4 : flag{bf61aced6e7f9335385a70f33b20d188}\nFLAG IS: flag{bf61aced6e7f9335385a70f33b20d188}\nProcess finished with exit code 0')}
${box('À retenir', 'Le bon réflexe est de comparer rendu, source et DOM final. Un commentaire HTML est une donnée de l’artefact, pas une information à deviner.')}
</div>`,

  welcome_robots: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">Welcome Robots est le vrai démarrage opérationnel du Day 01 : comprendre la Homebase, le Game Master et le contrat de soumission avant d’automatiser les challenges suivants.</p>
${step(1, 'Je rejoins la Homebase', '<p>Le bloc SSH de mes notes confirme l’environnement attribué. Le mot de passe fourni pendant la session reste volontairement masqué ici ; je ne publie ni secret, ni token, ni en-tête d’identité.</p>')}
${step(2, 'Je laisse le GM attribuer la réponse', pre('flux conservé dans le CTB', `START {"challenge":"welcome-robots"}\n→ le Game Master renvoie issued_flag et answer_ids=["flag"]\n\nSUBMIT {"challenge":"welcome-robots","answers":{"flag":"<issued_flag>"}}\n→ result: CORRECT`, 'json'))}
${step(3, 'Je transforme le geste en POC', pre('POC · contrat minimal, secret local', `URL = "https://2026.huntress.ctf.games/"\nCHALLENGE = "welcome-robots"\nENV_KEY = "HUNTRESS_GM_TOKEN"\n\nstart = post(session, {"challenge": CHALLENGE})\nflag = start.get("issued_flag")\nassert flag and "flag" in start.get("answer_ids", [])\nresult = post(session, {"challenge": CHALLENGE, "answers": {"flag": flag}})\nassert str(result.get("result", "")).upper() == "CORRECT"`, 'python'))}
${step(4, 'Je valide la preuve', '<p>La réponse conservée dans le CTB est <code>62d25463ecfe3c508a527590fd051666</code>, avec le verdict <code>CORRECT</code> et l’identité <code>mavi</code>. L’intérêt du challenge est le flux attribué, pas une valeur recopiée d’une autre session.</p>')}
${box('Sécurité de publication', 'Les notes originales contiennent une séquence de connexion. Dans le site public, je conserve la procédure et les résultats, mais je remplace les identifiants par des marqueurs neutres.')}
</div>`,

  warmups_day_01: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">A Little Based est le petit fichier qui m’a servi de banc d’essai pour tout le framework GM. Le point important n’est pas seulement de décoder Base64 : c’est de prouver les octets, de comprendre les modes et de reprendre une tentative partielle.</p>
${step(1, 'Je travaille sur l’artefact attribué', win('téléchargement local', `file a_little_based.txt\na_little_based.txt: ASCII text, with no line terminators\n\nSHA-256 utilisé par le POC : 18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa`))}
${step(2, 'Je lis avant de décoder', pre('contenu exact observé', `TmljZSB3b3JrIGRlY29kaW5nIHRoaXMg d2FybXVwISBUbyBzb2x2ZSwgc3VibWl0IHRoaXMgZXhhY3QgYW5zd2VyIHRvIHRoZSBHYW1lIE1hc3RlcjogZGFzaGluZy10ZW50LW1vc2FpYy0xNw==`, 'text'))}
${step(3, 'Je nettoie puis je valide Base64', pre('décodage contrôlé', `raw = Path(path).read_bytes()\ncompact = b"".join(raw.split())\ntext = base64.b64decode(compact, validate=True).decode("utf-8")\nlast = next(line for line in reversed(text.splitlines()) if line.strip())\nslug = re.search(r"([a-z]+(?:-[a-z]+){2}-[0-9]{2})", last).group(1)`, 'python'))}
${step(4, 'Je lis l’instruction finale', win('sortie décodée', 'Nice work decoding this warmup! To solve, submit this exact answer to the Game Master: dashing-tent-mosaic-17'))}
${step(5, 'Je comprends enfin Mastery', '<p>Le premier passage Single Solve donne <code>CORRECT</code> et le flag <code>2925efe5704d696cab7c5589d519a594</code>. En Mastery, le serveur livre trois artefacts et répond d’abord <code>accepted</code> : ce n’est pas un échec, il reste des questions.</p><ul><li><code>blob_4</code> · SHA-256 <code>c6e5610741ce4a97aca1dce5905dd7c786f0f7691e6d7de840645aff40279737</code> · <code>calm-scooter-juniper-37</code></li><li><code>blob_5</code> · SHA-256 <code>f3ec88ee2b12277c7d8cc808617f605f4bf880af2206b81fbc42ed87a6fbe4ad</code> · <code>spiffy-forest-lagoon-11</code></li><li><code>blob_6</code> · SHA-256 <code>5f619aada4872a42f6480c22870d8214c57c6cfbf931069835a5038a1d553809</code> · <code>brave-button-juniper-78</code></li></ul><p>La troisième soumission renvoie <code>CORRECT</code> et <code>3c607bc55c3eaed3de357854c39033d3</code>.</p>')}
${box('Leçon de framework', 'Chaque réponse est liée à son <code>answer_id</code>. Le POC ne suppose jamais l’ordre des fichiers : il vérifie taille, SHA-256, alphabet Base64, UTF-8 et forme du slug, puis laisse GM.py gérer START, RETRY et SUBMIT.')}
</div>`,

  metadata_forensics_day_01_hash_to_ride: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">Je me suis d’abord demandé ce que voulait dire « be the hash ». La phrase sur le filename, la longueur et les digests m’a ramené à une analyse de métadonnées : le zip est une enveloppe, la note est l’élément à mesurer.</p>
${step(1, 'Je vérifie l’enveloppe', win('artefact attribué', `metadata-day-01-evidence.zip\nSHA-256 : a511416df9e58c2a85f93a35a3c342c6cf8e03abc10d4b8eef1483394a5b64e5\nTaille : 372 octets\nMembre : evidence-note.txt`))}
${step(2, 'Je préserve les octets', pre('extraction et contenu', `unzip metadata-day-01-evidence.zip\nfile evidence-note.txt\n→ Unicode text, UTF-8\n\nHuntress CTF 2026 — Metadata Forensics\nCase marker: CASE-DED50DC2F828\nEndpoint: WS-0142E587\nCollected sequence: 8273759354\nAnalyst: analyst-457fe211\n\nPreserve these bytes exactly. Filename, length, and cryptographic digests are evidence.`, 'sh'))}
${step(3, 'Je ne remplace pas les mesures par une intuition', '<p>Le fichier fait exactement <code>240</code> octets. Le POC calcule MD5, SHA-1 et SHA-256 sur les bytes du membre, sans normaliser les retours à la ligne. Les cinq answer IDs Single Solve sont <code>evidence-note-filename</code>, <code>evidence-note-size-bytes</code>, <code>evidence-note-md5</code>, <code>evidence-note-sha1</code> et <code>evidence-note-sha256</code>.</p>')}
${step(4, 'Je rends le POC résistant', pre('logique de sélection', `for member in zip.infolist():\n    reject traversal, symlink, encrypted or oversized entries\n    if member.filename matches the question metadata:\n        measure exact filename / byte length / MD5 / SHA-1 / SHA-256\n\n# jamais : prendre le premier fichier ou deviner un préfixe`, 'python'))}
${box('Leçon', 'Une empreinte ne décrit pas « à peu près » un fichier : elle engage le nom du membre, sa taille et ses octets exacts. Le mapping par <code>answer_id</code> protège contre les archives de Mastery qui changent de contenu.')}
</div>`,

  script_analysis_day_01_native_signals: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">Power Play est le premier défi où l’analyse pouvait devenir dangereuse. J’ai donc traité les trois PowerShell comme des données : déchiffrer, décoder le descripteur, corréler avec le code source, mais ne jamais exécuter.</p>
${step(1, 'Je caractérise le ZIP', win('7z · conteneur', `evidence.zip · 2465 octets\nWinZip AES-256 · version 51\nresource-sample.ps1   1038 octets\ncollection-sample.ps1   957 octets\nimpact-sample.ps1       942 octets\nMot de passe de distribution : infected`))}
${step(2, 'Je sépare les trois signaux', '<p><code>resource-sample.ps1</code> décrit un scénario <code>resource_hijacking</code>, ATT&amp;CK <code>T1496</code>, une URL CDN, un wallet et <code>Global\\HuntressLab_6460b4f6aa72</code>. <code>collection-sample.ps1</code> décrit <code>synthetic_collection</code>, <code>T1555.003</code> (ou le regroupement T1005), <code>Login Data</code>, <code>Cookies</code>, un User-Agent <code>Mozilla/5.0 HuntressLab/3.3</code> et sa mutex. <code>impact-sample.ps1</code> décrit <code>synthetic_impact</code>, <code>T1486</code>, l’extension <code>.locked-1d685</code>, la note <code>RECOVERY-1d6858b777.txt</code> et l’URL correspondante.</p>')}
${step(3, 'Je contrôle l’intégrité des scripts', pre('SHA-256 des membres déchiffrés', `resource-sample.ps1  38A42A39A2E37B92625F6A9A8E32715308EEFEDD9515D1A6DAA17A54EA540FDC\ncollection-sample.ps1 AAD21D27FE12AC5144B9D5AF74C1891918614AEE7D9F0E647CA73B84B0D4BE7D\nimpact-sample.ps1     FE190C23DF4E86AE1805D9CB489CFD0EBD51BBF87F42A0EEFE30377CBB2C53D4`, 'text'))}
${step(4, 'Je construis le destager sans PowerShell', pre('garde-fous du POC', `ZIP imbriqué → PBKDF2 → AES-CTR → HMAC-SHA1\n→ Base64/JSON descriptor uniquement\n→ classification par scénario + source\n→ réponse answer_id → valeur\n\nAucun Invoke-Expression, aucun subprocess PowerShell, aucune exécution de l’hôte.`, 'text'))}
${step(5, 'Je réponds aux quinze champs', '<p>Le contrat conserve les groupes <code>resource-*</code>, <code>collection-*</code> et <code>impact-*</code> : scénario, technique ATT&amp;CK, URL, wallet/mutex, fichiers et User-Agent, extension/note. Le POC lit les noms de champs du GM au lieu de compter sur l’ordre des trois fichiers.</p>')}
${box('Leçon', 'Le mot de passe <code>infected</code> ouvre l’échantillon, il ne justifie jamais son exécution. La preuve est la combinaison archive, descripteur décodé, source et hash.')}
</div>`,

  mobile_android_day_01_exported_trust: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">Exported Trust m’a fait passer de l’archive à la frontière de confiance Android : manifest, smali et asset JSON racontent chacun une partie du même parcours.</p>
${step(1, 'Je décompile avant de chercher', pre('apktool', `apktool d exported_trust.apk -o exported_trust\n→ AndroidManifest.xml, smali/, assets/ et ressources copiés\n→ classes.dex baksmalées`, 'sh'))}
${step(2, 'Je repère la surface exportée', pre('extrait du manifest', `<activity android:name=".ChallengeActivity" android:exported="true">\n  <intent-filter>\n    <action android:name="android.intent.action.VIEW" />\n    <category android:name="android.intent.category.BROWSABLE" />\n    <data android:scheme="huntress01" android:host="exported-trust" android:pathPrefix="/unlock" />\n  </intent-filter>\n</activity>`, 'xml'))}
${step(3, 'Je suis les valeurs dans le smali', pre('grep puis lecture de ChallengeActivity.smali', `getData → getQueryParameter("answer")\ngetData → getQueryParameter("case_id")\n\nhttp://127.0.0.1:19090/mobile/attempt/d01-ec1629b73a8465b3/evidence?case_id=...&client_secret=<valeur interne non publiée>&proof=...\nWebView.loadUrl(url)`, 'text'))}
${step(4, 'Je lis le JSON sans lancer l’APK', '<p>Le POC parcourt l’APK ou les ZIP imbriqués en mémoire, identifie un JSON par son schéma <code>huntress.mobile.puzzle.*</code>, décode <code>plain</code>, <code>base64</code> ou <code>hex</code>, puis exige le format <code>ANS-[0-9A-F]{16}</code>. Il refuse les chemins traversants, les liens symboliques, les archives chiffrées et les tailles excessives.</p>')}
${step(5, 'Je relie chaque answer_id', '<p>Quand plusieurs JSON existent, le solveur demande une correspondance explicite par <code>answer_id</code>, <code>case_id</code> ou nom de fichier. Il ne prend pas « le premier asset ». La preuve finale est le JSON authentifié, pas un lancement Android improvisé.</p>')}
${box('Leçon', 'Une Activity exportée et un deep-link BROWSABLE élargissent la frontière d’appel. L’analyse statique suffit ici : comprendre le contrôle de l’appelant, puis extraire la donnée attribuée sans exécuter l’application.')}
</div>`,

  binary_reverse_engineering_day_01_c_elf_orientation: `<div class="personal-notes-sequence detailed-notes">
<p class="personal-note-intro">ELF Aware m’a remis dans le bon ordre : identifier le format, lire les headers, inspecter les sections et les symboles, puis seulement désassembler la fonction utile.</p>
${step(1, 'Je lis l’en-tête avant le code', win('readelf -e symbol-orientation.elf', `Class: ELF64\nData: 2's complement, little endian\nType: EXEC (Executable file)\nMachine: Advanced Micro Devices X86-64\nEntry point address: 0x401030\nNumber of section headers: 27`))}
${step(2, 'Je retrouve le marqueur custom', pre('section .huntress', `[14] .huntress PROGBITS 0000000000402010\n\nString dump of section '.huntress':\n  [0] BR01-SYMBOL-ORIENTATION`, 'text'))}
${step(3, 'Je ne confonds pas dynsym et symtab', '<p><code>.symtab</code> existe. Dans la table complète, <code>recover_code</code> est un symbole global à <code>0x401120</code>. Il n’apparaît pas comme simple export dynamique : c’est précisément le piège pédagogique de la note.</p>')}
${step(4, 'Je confirme la constante', pre('objdump ciblé', `0000000000401120 <recover_code>:\n  401120: b8 39 05 00 00   mov eax,0x539\n  401125: c3               ret\n\n0x539 = 1337`, 'text'))}
${step(5, 'Je généralise au Time Trial', '<p>Le bundle de quatre slots n’est pas une répétition aveugle. Les journaux POC montrent les valeurs par slot : slot 0 <code>BR01-SYMBOL-ORIENTATION</code>, <code>recover_code</code>, <code>1337</code> ; slots 1 et 2 <code>BR01-SECTION-BEACON</code>, <code>inspect_section</code>, <code>none</code> ; slot 3 <code>BR01-STRIPPED-PROFILE</code>, pas de <code>.symtab</code>, symbole <code>none</code>. Les 36 champs sont liés à leur slot et le verdict final est <code>CORRECT</code>.</p>')}
${box('Leçon', 'Le format ELF donne la carte. Le marqueur de section, la présence de <code>.symtab</code>, le symbole désigné et le point d’entrée doivent tous venir des bytes attribués, jamais d’une supposition sur le nom du fichier.')}
</div>`
};

const notes = day01NotesFr;
const folders = Object.keys(notes);
for (const folder of folders) {
  const sourceDir = resolve(day, folder);
  const fragment = notes[folder];
  await writeFile(resolve(sourceDir, 'source', 'notes_personnelles.fragment.html'), fragment, 'utf8');
  const names = await readdir(sourceDir);
  const htmlName = names.find(name => /^writeup.*\.html$/i.test(name));
  if (!htmlName) continue;
  const path = resolve(sourceDir, htmlName);
  let html = await readFile(path, 'utf8');
  const expertMatch = html.match(/<section\s+class="mode\s+on"\s+data-mode="expert"[^>]*>([\s\S]*?)<\/section>/i) || html.match(/<section\s+class="mode"\s+data-mode="expert"[^>]*>([\s\S]*?)<\/section>/i);
  if (!expertMatch) throw new Error(`Expert absent: ${folder}`);
  const expert = expertMatch[1].replace(/^(?:\s*<div class="public">[\s\S]*?<\/div>\s*)+/i, '').trim();
  const nav = `<nav class="menu" aria-label="Public"><div class="menu-in" role="tablist"><span class="invite">┌──(root㉿vi)-[~/day_01] └─# ./lire --pour</span><button role="tab" data-go="notes" aria-selected="true"><span class="k">[1]</span> MES NOTES</button><button role="tab" data-go="expert" aria-selected="false"><span class="k">[2]</span> EXPERT</button></div></nav>`;
  const main = `<main><section class="mode on" data-mode="notes" id="notes"><div class="public"><b>[1] MES NOTES</b> · résolution, vérifications et résultat.</div>${fragment}</section><section class="mode" data-mode="expert" id="expert"><div class="public"><b>[2] EXPERT</b> · l’essentiel technique, directement exploitable.</div>${expert}</section></main>`;
  html = html.replace(/<nav class="menu"[\s\S]*?<\/nav>\s*<main>[\s\S]*?<\/main>/i, `${nav}${main}`);
  html = html.replaceAll('SECRET-A8614359B0F872F166A024', '&lt;secret embarqué masqué&gt;');
  await writeFile(path, html, 'utf8');
}
console.log(`Notes détaillées Day 01 écrites : ${folders.length} challenges`);
