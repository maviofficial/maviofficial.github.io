---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_07_kotlin_staging_logic"
title: "⚙️ Routine Check"
day: 7
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

<div class="public"><b>Fiche de challenge</b> · L’archive locale disponible est une tentative Mastery avec deux livraisons AES WinZip. Le manifeste historique est marqué <code>exception</code> : les 112 réponses ont été démontrées localement par le PoC, mais aucune validation Game Master archivée ne doit être annoncée comme <code>CORRECT</code>.</div>
<div class="d7-step"><h3>01 · Fixer les deux archives et leur intégrité</h3>
<p>Je commence par les SHA-256 des ZIP extérieurs. Ils contiennent des fichiers de natures différentes et l’archive Mastery réutilise la même famille de questions ; le hash garde les deux livraisons séparées.</p>
<p><a href="../../../day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/01_evidence.zip">Télécharger la livraison Mastery 1</a><br><a href="../../../day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/02_evidence.zip">Télécharger la livraison Mastery 2</a></p>
<pre class="language-bash">sha256sum day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/01_evidence.zip day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/02_evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
2d60c897e252afb3dfcd4ba3ecd3052fda0aa8ebf98bea4294b164f1187ee0f7  day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/01_evidence.zip
04ee69fe8463ac722385f043945e0bdee6460dbc20b4c7e34090539fcad3b8a8  day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/02_evidence.zip</pre>
<p>Les tailles annoncées sont respectivement 6485406 et 6618515 octets. Le PoC lit les ZIP en mémoire, déchiffre WinZip AES-256 avec le mot de passe fourni par le contexte, contrôle PBKDF2-SHA1, vérification de mot de passe et HMAC-SHA1, puis refuse toute extraction disque ou exécution.</p></div>

<div class="d7-step"><h3>02 · D’abord vérifier un ELF avec les outils classiques</h3>
<p>Je prends le premier membre D01 comme point d’ancrage. <code>file</code> confirme le format ; <code>readelf -h</code> répond à la classe, l’endianness, le type et la machine ; <code>readelf -SW</code> révèle les sections ; <code>nm</code> permet de vérifier que <code>recover_code</code> existe ; enfin <code>objdump</code> lit seulement la fonction ciblée.</p>
<pre class="language-bash">7z e -so -pinfected 01_evidence.zip d01--sample.elf > /tmp/d01--sample.elf
file /tmp/d01--sample.elf
sha256sum /tmp/d01--sample.elf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
/tmp/d01--sample.elf: ELF 64-bit LSB executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, not stripped
a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b  /tmp/d01--sample.elf</pre>
<pre class="language-bash">readelf -h /tmp/d01--sample.elf | head -n 16</pre><pre class="language-output d7-out">SORTIE OBTENUE :
ELF Header:
  Class:                             ELF64
  Data:                              2's complement, little endian
  Type:                              EXEC (Executable file)
  Machine:                           Advanced Micro Devices X86-64
  Entry point address:               0x401040
  Number of section headers:         28
  Section header string table index: 27</pre>
<pre class="language-bash">readelf -SW /tmp/d01--sample.elf | grep -E "huntress|symtab|strtab|text"; nm -a /tmp/d01--sample.elf | grep -E "marker|recover_code|variant"</pre><pre class="language-output d7-out">SORTIE OBTENUE :
[ 6] .dynsym           DYNSYM          00000000004003c8 0003c8 0000a8 18   A  3   1  8
[12] .text             PROGBITS        0000000000401040 001040 0000f1 00  AX  0   0 16
[15] .huntress         PROGBITS        0000000000402004 002004 000010 00   A  0   0  1
[25] .symtab           SYMTAB          0000000000000000 003060 000348 18     26  24  8
[26] .strtab           STRTAB          0000000000000000 0033a8 0001b5 00      0   0  1
0000000000402004 R marker
0000000000401126 T recover_code
0000000000000000 a variant-000.c</pre>
<pre class="language-bash">objdump -d -M intel --disassemble=recover_code /tmp/d01--sample.elf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
0000000000401126 <recover_code>:
  401126:	b8 a4 1f 00 00	mov    eax,0x1fa4
  40112b:	c3	ret</pre>
<p>La fonction ne fait qu’un <code>mov eax,0x1fa4</code> puis un <code>ret</code>. Cette valeur fait partie du contrat D01, mais je ne l’interprète pas comme une réponse générale aux autres spécimens.</p></div>

<div class="d7-step"><h3>03 · Lire HCFG : format, XOR et CRC</h3>
<p>Le cœur du PoC cherche la signature binaire <code>HCFG</code> dans les sections ou les données des membres, lit la version, la clé XOR, la longueur little-endian et le CRC32 little-endian, puis dé-XOR le payload. Le JSON n’est accepté que si sa longueur, son format et son CRC correspondent. Cette vérification empêche de prendre une chaîne ressemblante pour une configuration.</p>
<pre class="language-bash">python3 poc_mastery.py --delivery 1 01_evidence.zip --delivery 2 02_evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Delivery 1 : 8 membres AES contrôlés, 8 spécimens analysés en RAM
D01 ELF : sections=28, symbols=35, recover_code=mov eax,0x1fa4; ret
D02 ELF : HCFG v1, XOR=0x31, CRC=0x6149aa00, campaign=BR02-000, domain=node-000.day02.example.invalid, mutex=Global\HuntressBR02_000, url=https://node-000.day02.example.invalid/api/BR02-000
D03 PE32_CLI : HCFG v1, XOR=0x42, CRC=0x55fbb381, campaign=BR03-001, domain=node-001.day03.example.invalid, mutex=Global\HuntressBR03_001
D04 ELF : HCFG v1, XOR=0x57, CRC=0xdae5ff06, campaign=BR04-006, domain=node-006.day04.example.invalid, mutex=Global\HuntressBR04_006, url=https://node-006.day04.example.invalid/api/BR04-006
D05 ELF : HCFG v1, XOR=0x68, CRC=0x4525249b, campaign=BR05-007, domain=node-007.day05.example.invalid, mutex=Global\HuntressBR05_007, url=https://node-007.day05.example.invalid/api/BR05-007
D06 JAR : HCFG v1, XOR=0x73, CRC=0x81273e0c, campaign=BR06-002, domain=node-002.day06.example.invalid, mutex=Global\HuntressBR06_002, url=https://node-002.day06.example.invalid/api/BR06-002
D07 JAR : HCFG v1, XOR=0x36, CRC=0x9610b2b7, campaign=BR07-005, domain=node-005.day07.example.invalid, mutex=Global\HuntressBR07_005, url=https://node-005.day07.example.invalid/api/BR07-005
Delivery 2 : 8 membres AES contrôlés, 8 spécimens analysés en RAM
D02 PE : HCFG v1, XOR=0x31, CRC=0x6149aa00, campaign=BR02-000, domain=node-000.day02.example.invalid, mutex=Global\HuntressBR02_000, url=https://node-000.day02.example.invalid/api/BR02-000
D03 PE32_CLI : HCFG v1, XOR=0x41, CRC=0xcb6cf23f, campaign=BR03-000, domain=node-000.day03.example.invalid, mutex=Global\HuntressBR03_000
D04 PE : HCFG v1, XOR=0x53, CRC=0xcd2bf33d, campaign=BR04-002, domain=node-002.day04.example.invalid, mutex=Global\HuntressBR04_002, url=https://node-002.day04.example.invalid/api/BR04-002
D05 ELF : HCFG v1, XOR=0x63, CRC=0x1c0b341e, campaign=BR05-002, domain=node-002.day05.example.invalid, mutex=Global\HuntressBR05_002, url=https://node-002.day05.example.invalid/api/BR05-002
D06 JAR : HCFG v1, XOR=0x78, CRC=0xd8092e89, campaign=BR06-007, domain=node-007.day06.example.invalid, mutex=Global\HuntressBR06_007, url=https://node-007.day06.example.invalid/api/BR06-007
D07 JAR : HCFG v1, XOR=0x35, CRC=0x32364a09, campaign=BR07-004, domain=node-004.day07.example.invalid, mutex=Global\HuntressBR07_004, url=https://node-004.day07.example.invalid/api/BR07-004</pre>
<p>Chaque résultat est relié à D01–D07 par le contrat de questions, pas par le tri alphabétique des membres. Les champs communs sont campagne, domaine, mutex et URL lorsqu’elle est demandée ; les champs spécifiques D01 sont les sections, symboles et instruction de <code>recover_code</code>.</p></div>

<div class="d7-step"><h3>04 · JAR et classes Kotlin : pourquoi je reste statique</h3>
<p>Pour D06 et D07, le PoC ouvre le JAR en mémoire, lit le constant pool des fichiers <code>.class</code>, repère les constantes Base64 suffisamment longues et ne garde que les candidats dont le décodage mène à un HCFG avec CRC valide. Il ne lance ni la JVM, ni Kotlin, ni une coroutine. La présence de classes de bibliothèque n’est pas une raison pour modifier cette règle.</p>
<div class="d7-table"><table><tr><th>Livraison</th><th>D06</th><th>D07</th></tr><tr><td>1</td><td><code>Day06Variant002.class</code>, XOR <code>0x73</code>, <code>BR06-002</code></td><td><code>Day07Variant005.class</code>, 183 constantes texte, 14 candidats Base64, XOR <code>0x36</code>, <code>BR07-005</code></td></tr><tr><td>2</td><td><code>Day06Variant007.class</code>, XOR <code>0x78</code>, <code>BR06-007</code></td><td><code>Day07Variant004.class</code>, XOR <code>0x35</code>, <code>BR07-004</code></td></tr></table></div>
<p>Le PoC vérifie aussi les chemins internes, les limites de taille, les doublons et les CRC. Ce sont des garde-fous contre une archive mal formée ou une constante qui ne serait qu’un leurre.</p></div>

<div class="d7-step"><h3>05 · Associer les 112 réponses</h3>
<p>Le manifeste Mastery contient 112 questions, réparties en deux livraisons de sept spécimens. Le moteur prend les <code>answer_ids</code> exacts du contexte Game Master, conserve le préfixe de set et place les valeurs du tableau sous le champ demandé. Il refuse une correspondance par simple nom de fichier si une autre source est possible.</p>
<div class="d7-table"><table><tr><th>Famille de questions</th><th>Valeur produite</th><th>Association</th></tr><tr><td>D01 ELF</td><td><code>ELF64</code>, little-endian, machine <code>0x3e</code>, 28 sections, 35 symboles, <code>mov eax,0x1fa4; ret</code></td><td>IDs D01 de la livraison indiquée par le contrat.</td></tr><tr><td>D02–D07</td><td>format, SHA-256, version HCFG, clé XOR, CRC32, campagne, domaine, mutex, URL</td><td>IDs spécifiques au jour/spécimen, jamais le nom seul.</td></tr><tr><td>Mastery</td><td>112 valeurs locales démontrées</td><td>Préfixes de livraison/set conservés par <code>poc_mastery.py</code>.</td></tr></table></div>
<pre class="language-bash">python3 poc_mastery.py --delivery 1 01_evidence.zip --delivery 2 02_evidence.zip | tail -n 1</pre><pre class="language-output d7-out">SORTIE OBTENUE :
BILAN MASTERY | 112/112 réponses démontrées | 2 archive(s) distincte(s) décodée(s) | 4.720s | VERDICT À CONFIRMER PAR GM</pre>
<p>La sortie signifie exactement ce qu’elle dit : les 112 associations sont démontrées par l’analyse locale, mais le manifeste ne fournit pas de verdict Game Master exploitable. Je conserve donc les valeurs et leur mapping sans annoncer de score.</p></div>
<div class="d7-warn"><strong>Limite volontaire :</strong> je n’ajoute pas ici une fausse confirmation <code>CORRECT</code>. La validation finale disponible est la sortie locale <code>112/112</code> et le manifeste <code>exception</code>; une validation serveur nécessiterait une soumission, qui est explicitement hors périmètre de cette reprise.</div>
<div class="d7-ok"><strong>Conclusion :</strong> la résolution repose sur une chaîne reproductible : intégrité des deux archives, déchiffrement AES authentifié en mémoire, identification ELF/PE/JAR, lecture statique, décodage HCFG avec CRC et routage par les answer_ids officiels. Aucun binaire n’est exécuté.</div>

## EXPERT

<div class="public"><b>Fiche de challenge</b> · L’archive locale disponible est une tentative Mastery avec deux livraisons AES WinZip. Le manifeste historique est marqué <code>exception</code> : les 112 réponses ont été démontrées localement par le PoC, mais aucune validation Game Master archivée ne doit être annoncée comme <code>CORRECT</code>.</div>
<div class="d7-step"><h3>01 · Fixer les deux archives et leur intégrité</h3>
<p>Je commence par les SHA-256 des ZIP extérieurs. Ils contiennent des fichiers de natures différentes et l’archive Mastery réutilise la même famille de questions ; le hash garde les deux livraisons séparées.</p>
<p><a href="../../../day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/01_evidence.zip">Télécharger la livraison Mastery 1</a><br><a href="../../../day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/02_evidence.zip">Télécharger la livraison Mastery 2</a></p>
<pre class="language-bash">sha256sum day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/01_evidence.zip day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/02_evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
2d60c897e252afb3dfcd4ba3ecd3052fda0aa8ebf98bea4294b164f1187ee0f7  day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/01_evidence.zip
04ee69fe8463ac722385f043945e0bdee6460dbc20b4c7e34090539fcad3b8a8  day_07/binary_reverse_engineering_day_07_kotlin_staging_logic/artifacts/mastery/attempts/3160d537-e905-4a64-9165-035bf1ed410e/02_evidence.zip</pre>
<p>Les tailles annoncées sont respectivement 6485406 et 6618515 octets. Le PoC lit les ZIP en mémoire, déchiffre WinZip AES-256 avec le mot de passe fourni par le contexte, contrôle PBKDF2-SHA1, vérification de mot de passe et HMAC-SHA1, puis refuse toute extraction disque ou exécution.</p></div>

<div class="d7-step"><h3>02 · D’abord vérifier un ELF avec les outils classiques</h3>
<p>Je prends le premier membre D01 comme point d’ancrage. <code>file</code> confirme le format ; <code>readelf -h</code> répond à la classe, l’endianness, le type et la machine ; <code>readelf -SW</code> révèle les sections ; <code>nm</code> permet de vérifier que <code>recover_code</code> existe ; enfin <code>objdump</code> lit seulement la fonction ciblée.</p>
<pre class="language-bash">7z e -so -pinfected 01_evidence.zip d01--sample.elf > /tmp/d01--sample.elf
file /tmp/d01--sample.elf
sha256sum /tmp/d01--sample.elf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
/tmp/d01--sample.elf: ELF 64-bit LSB executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, not stripped
a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b  /tmp/d01--sample.elf</pre>
<pre class="language-bash">readelf -h /tmp/d01--sample.elf | head -n 16</pre><pre class="language-output d7-out">SORTIE OBTENUE :
ELF Header:
  Class:                             ELF64
  Data:                              2's complement, little endian
  Type:                              EXEC (Executable file)
  Machine:                           Advanced Micro Devices X86-64
  Entry point address:               0x401040
  Number of section headers:         28
  Section header string table index: 27</pre>
<pre class="language-bash">readelf -SW /tmp/d01--sample.elf | grep -E "huntress|symtab|strtab|text"; nm -a /tmp/d01--sample.elf | grep -E "marker|recover_code|variant"</pre><pre class="language-output d7-out">SORTIE OBTENUE :
[ 6] .dynsym           DYNSYM          00000000004003c8 0003c8 0000a8 18   A  3   1  8
[12] .text             PROGBITS        0000000000401040 001040 0000f1 00  AX  0   0 16
[15] .huntress         PROGBITS        0000000000402004 002004 000010 00   A  0   0  1
[25] .symtab           SYMTAB          0000000000000000 003060 000348 18     26  24  8
[26] .strtab           STRTAB          0000000000000000 0033a8 0001b5 00      0   0  1
0000000000402004 R marker
0000000000401126 T recover_code
0000000000000000 a variant-000.c</pre>
<pre class="language-bash">objdump -d -M intel --disassemble=recover_code /tmp/d01--sample.elf</pre><pre class="language-output d7-out">SORTIE OBTENUE :
0000000000401126 <recover_code>:
  401126:	b8 a4 1f 00 00	mov    eax,0x1fa4
  40112b:	c3	ret</pre>
<p>La fonction ne fait qu’un <code>mov eax,0x1fa4</code> puis un <code>ret</code>. Cette valeur fait partie du contrat D01, mais je ne l’interprète pas comme une réponse générale aux autres spécimens.</p></div>

<div class="d7-step"><h3>03 · Lire HCFG : format, XOR et CRC</h3>
<p>Le cœur du PoC cherche la signature binaire <code>HCFG</code> dans les sections ou les données des membres, lit la version, la clé XOR, la longueur little-endian et le CRC32 little-endian, puis dé-XOR le payload. Le JSON n’est accepté que si sa longueur, son format et son CRC correspondent. Cette vérification empêche de prendre une chaîne ressemblante pour une configuration.</p>
<pre class="language-bash">python3 poc_mastery.py --delivery 1 01_evidence.zip --delivery 2 02_evidence.zip</pre><pre class="language-output d7-out">SORTIE OBTENUE :
Delivery 1 : 8 membres AES contrôlés, 8 spécimens analysés en RAM
D01 ELF : sections=28, symbols=35, recover_code=mov eax,0x1fa4; ret
D02 ELF : HCFG v1, XOR=0x31, CRC=0x6149aa00, campaign=BR02-000, domain=node-000.day02.example.invalid, mutex=Global\HuntressBR02_000, url=https://node-000.day02.example.invalid/api/BR02-000
D03 PE32_CLI : HCFG v1, XOR=0x42, CRC=0x55fbb381, campaign=BR03-001, domain=node-001.day03.example.invalid, mutex=Global\HuntressBR03_001
D04 ELF : HCFG v1, XOR=0x57, CRC=0xdae5ff06, campaign=BR04-006, domain=node-006.day04.example.invalid, mutex=Global\HuntressBR04_006, url=https://node-006.day04.example.invalid/api/BR04-006
D05 ELF : HCFG v1, XOR=0x68, CRC=0x4525249b, campaign=BR05-007, domain=node-007.day05.example.invalid, mutex=Global\HuntressBR05_007, url=https://node-007.day05.example.invalid/api/BR05-007
D06 JAR : HCFG v1, XOR=0x73, CRC=0x81273e0c, campaign=BR06-002, domain=node-002.day06.example.invalid, mutex=Global\HuntressBR06_002, url=https://node-002.day06.example.invalid/api/BR06-002
D07 JAR : HCFG v1, XOR=0x36, CRC=0x9610b2b7, campaign=BR07-005, domain=node-005.day07.example.invalid, mutex=Global\HuntressBR07_005, url=https://node-005.day07.example.invalid/api/BR07-005
Delivery 2 : 8 membres AES contrôlés, 8 spécimens analysés en RAM
D02 PE : HCFG v1, XOR=0x31, CRC=0x6149aa00, campaign=BR02-000, domain=node-000.day02.example.invalid, mutex=Global\HuntressBR02_000, url=https://node-000.day02.example.invalid/api/BR02-000
D03 PE32_CLI : HCFG v1, XOR=0x41, CRC=0xcb6cf23f, campaign=BR03-000, domain=node-000.day03.example.invalid, mutex=Global\HuntressBR03_000
D04 PE : HCFG v1, XOR=0x53, CRC=0xcd2bf33d, campaign=BR04-002, domain=node-002.day04.example.invalid, mutex=Global\HuntressBR04_002, url=https://node-002.day04.example.invalid/api/BR04-002
D05 ELF : HCFG v1, XOR=0x63, CRC=0x1c0b341e, campaign=BR05-002, domain=node-002.day05.example.invalid, mutex=Global\HuntressBR05_002, url=https://node-002.day05.example.invalid/api/BR05-002
D06 JAR : HCFG v1, XOR=0x78, CRC=0xd8092e89, campaign=BR06-007, domain=node-007.day06.example.invalid, mutex=Global\HuntressBR06_007, url=https://node-007.day06.example.invalid/api/BR06-007
D07 JAR : HCFG v1, XOR=0x35, CRC=0x32364a09, campaign=BR07-004, domain=node-004.day07.example.invalid, mutex=Global\HuntressBR07_004, url=https://node-004.day07.example.invalid/api/BR07-004</pre>
<p>Chaque résultat est relié à D01–D07 par le contrat de questions, pas par le tri alphabétique des membres. Les champs communs sont campagne, domaine, mutex et URL lorsqu’elle est demandée ; les champs spécifiques D01 sont les sections, symboles et instruction de <code>recover_code</code>.</p></div>

<div class="d7-step"><h3>04 · JAR et classes Kotlin : pourquoi je reste statique</h3>
<p>Pour D06 et D07, le PoC ouvre le JAR en mémoire, lit le constant pool des fichiers <code>.class</code>, repère les constantes Base64 suffisamment longues et ne garde que les candidats dont le décodage mène à un HCFG avec CRC valide. Il ne lance ni la JVM, ni Kotlin, ni une coroutine. La présence de classes de bibliothèque n’est pas une raison pour modifier cette règle.</p>
<div class="d7-table"><table><tr><th>Livraison</th><th>D06</th><th>D07</th></tr><tr><td>1</td><td><code>Day06Variant002.class</code>, XOR <code>0x73</code>, <code>BR06-002</code></td><td><code>Day07Variant005.class</code>, 183 constantes texte, 14 candidats Base64, XOR <code>0x36</code>, <code>BR07-005</code></td></tr><tr><td>2</td><td><code>Day06Variant007.class</code>, XOR <code>0x78</code>, <code>BR06-007</code></td><td><code>Day07Variant004.class</code>, XOR <code>0x35</code>, <code>BR07-004</code></td></tr></table></div>
<p>Le PoC vérifie aussi les chemins internes, les limites de taille, les doublons et les CRC. Ce sont des garde-fous contre une archive mal formée ou une constante qui ne serait qu’un leurre.</p></div>

<div class="d7-step"><h3>05 · Associer les 112 réponses</h3>
<p>Le manifeste Mastery contient 112 questions, réparties en deux livraisons de sept spécimens. Le moteur prend les <code>answer_ids</code> exacts du contexte Game Master, conserve le préfixe de set et place les valeurs du tableau sous le champ demandé. Il refuse une correspondance par simple nom de fichier si une autre source est possible.</p>
<div class="d7-table"><table><tr><th>Famille de questions</th><th>Valeur produite</th><th>Association</th></tr><tr><td>D01 ELF</td><td><code>ELF64</code>, little-endian, machine <code>0x3e</code>, 28 sections, 35 symboles, <code>mov eax,0x1fa4; ret</code></td><td>IDs D01 de la livraison indiquée par le contrat.</td></tr><tr><td>D02–D07</td><td>format, SHA-256, version HCFG, clé XOR, CRC32, campagne, domaine, mutex, URL</td><td>IDs spécifiques au jour/spécimen, jamais le nom seul.</td></tr><tr><td>Mastery</td><td>112 valeurs locales démontrées</td><td>Préfixes de livraison/set conservés par <code>poc_mastery.py</code>.</td></tr></table></div>
<pre class="language-bash">python3 poc_mastery.py --delivery 1 01_evidence.zip --delivery 2 02_evidence.zip | tail -n 1</pre><pre class="language-output d7-out">SORTIE OBTENUE :
BILAN MASTERY | 112/112 réponses démontrées | 2 archive(s) distincte(s) décodée(s) | 4.720s | VERDICT À CONFIRMER PAR GM</pre>
<p>La sortie signifie exactement ce qu’elle dit : les 112 associations sont démontrées par l’analyse locale, mais le manifeste ne fournit pas de verdict Game Master exploitable. Je conserve donc les valeurs et leur mapping sans annoncer de score.</p></div>
<div class="d7-warn"><strong>Limite volontaire :</strong> je n’ajoute pas ici une fausse confirmation <code>CORRECT</code>. La validation finale disponible est la sortie locale <code>112/112</code> et le manifeste <code>exception</code>; une validation serveur nécessiterait une soumission, qui est explicitement hors périmètre de cette reprise.</div>
<div class="d7-ok"><strong>Conclusion :</strong> la résolution repose sur une chaîne reproductible : intégrité des deux archives, déchiffrement AES authentifié en mémoire, identification ELF/PE/JAR, lecture statique, décodage HCFG avec CRC et routage par les answer_ids officiels. Aucun binaire n’est exécuté.</div>
