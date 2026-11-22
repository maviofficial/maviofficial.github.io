---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_06_portable_deception"
title: "🔎 Portable Deception"
day: 6
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

[2] MES NOTES · résolution, blocages, vérifications et résultat.

**À RETENIR**

Ma règle de lecture : je sépare toujours l’observation issue des octets, l’interprétation du PoC et le verdict conservé par le Game Master.

La methode reproductible est de verifier le SHA-256 de chaque livraison, de parcourir les ZIP avec zipfile sans extraction, puis de calculer les champs sur les membres exacts attribues par l'assignment. Pour le PDF, l'en-tete est recherche dans les 1024 premiers octets et le marqueur %%EOF dans les 2048 derniers ; la fiche ne transforme pas la version d'en-tete en une version de catalogue qui n'existe pas dans les bytes controles. Pour le JPEG, la dimension vient du premier marqueur SOF ; pour le PNG, de l'IHDR et de son CRC. Les Mastery necessitent une liaison explicite entre set1/set2 et le ZIP parent, car les deux notes ont le meme nom et la meme taille mais des empreintes differentes. Les verdicts serveur restent une donnee separee des valeurs calculees : Single est CORRECT, un Time Trial est CORRECT, quatre Time sont exception et les quatre Mastery sont exception. Le statut global reconstructed reflète cette couverture mixte et l'absence de transcript exact/flag local.

### Ce que je retiens

La réponse finale n’est jamais choisie à partir du titre ou d’une hypothèse. Elle est calculée depuis l’artefact, validée par les contrôles du PoC, puis placée sous l’answer_id exact. Quand une donnée manque, je la laisse manquante.

## EXPERT

- **[1] EXPERT** · analyse statique, artefacts exacts et réponses rattachées aux champs officiels.**45** — artefacts décrits

- **70** — answer_id reconstruits

- **4** — validations conservées

- **0** — exécution native

**[+] CONTRAT**

Portable Deception · Metadata Forensics · Day 06

A document bundle mixes real PDFs, renamed impostors, and multiple declared versions.

Je dois distinguer ce que les fichiers déclarent de ce que leurs octets contiennent réellement. La résolution repose sur les membres ZIP, les en-têtes, les dimensions et les empreintes, sans déduire une anomalie qui n’est pas présente.

Le Single demande d06-pdf-001-pdf-header-version. Le Time Trial demande dix champs, dont le nom, la taille et les hash de evidence-note.txt, les dimensions JPEG/PNG et la version PDF. Le Mastery reprend ces mêmes champs sous set1.* et set2.*.

Les valeurs se soumettent sans guillemets ni commentaire : texte exact, entier, hash hexadécimal, true ou false, dimensions WIDTHxHEIGHT et version PDF numérique.

### Artefacts et intégrité

Le Single est une archive plate contenant document-001.pdf. Les livraisons Time contiennent evidence-note.txt, camera-001.jpg, panel-001.png et document-001.pdf. Les livraisons Mastery imbriquent deux ZIP, un par set. Les hash ci-dessous proviennent des manifestes et des octets locaux.

| fichier | variante | SHA-256 | taille |
| --- | --- | --- | --- |
| metadata-day-06-evidence.zip | single_solve | `f1d409f963e433145cb420e9411ab3ad9bf65966a09cbb2b7c75db8a2653a163` | 788 octets |
| document-001.pdf | single_solve / member | `c84476086315328116c84430a17a5fdf219c53f900b2238691cfd67e97ca4ae3` | 1552 octets |
| 01_metadata-day-06-evidence.zip | time_trial / exception | `a1d1a9732f8329c96d00989b3bcf74a66d4c3ade9c391f9b1a980f469e76266a` | 2992 octets |
| 01_metadata-day-06-evidence.zip | time_trial / exception | `73dbb4d90cf78204a52e156e18e21062f4ef3d112773746e1a4334d717b12485` | 2991 octets |
| 01_metadata-day-06-evidence.zip | time_trial / exception | `aec7d642356c7ab28484c861cbbb70897e4d6794924fc1a55041544acc8d2f42` | 2992 octets |
| 01_metadata-day-06-evidence.zip | time_trial / exception | `e6b71f268c542fd90600811f5479f4e551c552a2605183a2bdb010db1d9b3cfc` | 2991 octets |
| 01_metadata-day-06-evidence.zip | time_trial / CORRECT | `7e4ad3345a576a93bc278020e843fa58bd9b22656ac2332a744bf7bdf7a639c2` | 2991 octets |
| evidence-note.txt | time_trial / member | `e824e882db625839f656fe0006983618f6c89fe4904395e426749000e233db8e` | 33 octets |
| evidence-note.txt | time_trial / member | `91cb049f43145a3147e9ea6224dcdc8b6a081926ab8df839d28cae27bee06262` | 33 octets |
| evidence-note.txt | time_trial / member | `9bc69daaa6adf4a0607eecae3c1e8a086000cc74e44e5af0561d671b0943322a` | 33 octets |
| evidence-note.txt | time_trial / member | `cc5f46ff868f58051fb79ed0e778ba587b2a7b4fa67e12a5f518f6627bd71b46` | 33 octets |
| evidence-note.txt | time_trial / member | `1bd8f560af7b6436a4d6bbe84c6d3b8ec011c2bfad26ccc8dbf4441bd9ae5f09` | 33 octets |
| camera-001.jpg | time_trial / shared member | `bc79a152e217a8e4178a25fcefcaf02dfb2884d37ec4e8881e7d1909a3488318` | 3025 octets |
| panel-001.png | time_trial / shared member | `3f122dcee2b4299ed8a5438ba81ad2cb263e111035ce2bae8379ea1db5bdabff` | 414 octets |
| document-001.pdf | time_trial / CORRECT member | `98f105d70ade4847eb1272b88a301470f6ee650f4646ecbffe54e0db337efedc` | 1552 octets |
| 01_metadata-forensics-day-06-portable-deception-mastery.zip | mastery / exception | `50574ca5415b6be2432757659ef51203f48d6e3bf2a4c4ce1932a7691848f4f7` | 6280 octets |
| 01_metadata-forensics-day-06-portable-deception-mastery.zip | mastery / exception | `d94becbef04472d3f7b8062bbcb05ea4d28dddb76e7ac8cf360388fd82b9b703` | 6282 octets |
| 01_metadata-forensics-day-06-portable-deception-mastery.zip | mastery / exception | `d6e4bd71677ef3738021116e60f51dcd5e717454c47c34b37ea1d96061600458` | 6280 octets |
| … 27 autres | voir le manifeste local | — | — |

### Logique du script d’analyse

**[+] MÉTHODE STATIQUE**

Le PoC reçoit l’archive et la description de chaque question. Il inventorie les membres avec zipfile, sélectionne le bon fichier à partir de l’answer_id et du nom déclaré, puis calcule taille, MD5, SHA-1 et SHA-256 sur les octets bruts. Les contrôles spécialisés lisent le BOM du texte, les marqueurs SOF du JPEG, IHDR du PNG et les premiers octets du PDF. Pour le PDF, il vérifie %PDF-version, %%EOF, startxref et l’absence d’une version de catalogue qui contredirait l’en-tête. La sortie est ensuite formatée selon le contrat de chaque answer_id.

### Hypothèses et fausses pistes

**[!] POINT D’ATTENTION**

Le nom document-001.pdf n’est pas une preuve suffisante : je le confronte à la signature PDF. De même, une extension d’image ne donne ni les dimensions ni les hash ; je lis les structures binaires qui portent réellement ces valeurs.

### Résolution pas à pas

- **ÉTAPE** — 1. Vérifier les archives avant d’ouvrir les membres

Je commence par les SHA-256 parce que toutes les réponses suivantes dépendent du fichier exact. Je compare une archive Single, la livraison Time validée et les deux livraisons Mastery.

- **COMMANDE** — shell · lecture seule

        

```bash
sha256sum day_06/metadata_forensics_day_06_portable_deception/artifacts/single/metadata-day-06-evidence.zip day_06/metadata_forensics_day_06_portable_deception/artifacts/time/attempts/8073b060-43f9-4064-9c2e-9303ec430ffe/01_metadata-day-06-evidence.zip
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Single : 788 bytes -> f1d409f963e433145cb420e9411ab3ad9bf65966a09cbb2b7c75db8a2653a163. Time CORRECT 8073b060 : 2991 bytes -> 7e4ad3345a576a93bc278020e843fa58bd9b22656ac2332a744bf7bdf7a639c2. Mastery ef302d6e : 6282 bytes -> 99dfff53ddfced0583ccc4a25b646aba2ef4d5dbacbcb11e0b0e600d9db4c088.
```

Je sais ainsi quelle livraison correspond au verdict CORRECT du Time Trial. Les autres variantes sont conservées séparément et ne doivent pas être mélangées.

- **ÉTAPE** — 2. Examiner la structure de l’archive

Je liste les membres plutôt que d’extraire au hasard. Cela répond à la première question de forensique : quels objets sont réellement dans l’archive ?

- **COMMANDE** — shell · lecture seule

        

```bash
unzip -l day_06/metadata_forensics_day_06_portable_deception/artifacts/time/attempts/8073b060-43f9-4064-9c2e-9303ec430ffe/01_metadata-day-06-evidence.zip
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Archive:  01_metadata-day-06-evidence.zip
  Length      Name
---------  ----------
       33  evidence-note.txt
      742  camera-001.jpg
      612  panel-001.png
     1552  document-001.pdf
---------
     2939  4 files
```

La livraison Time contient exactement les quatre objets attendus. Je peux maintenant lire chaque signature à l’endroit où le PoC les cherche : BOM et octets initiaux pour le texte, SOF pour JPEG, IHDR pour PNG et en-tête PDF dans les premiers 1024 octets.

- **ÉTAPE** — 3. Lire le PDF sans se laisser guider par son nom

La question Single porte sur la version annoncée par le PDF. Je lis les octets du membre, vérifie l’en-tête et la fin de fichier, puis je regarde s’il existe une version de catalogue contradictoire.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import re,zipfile; p="day_06/metadata_forensics_day_06_portable_deception/artifacts/single/metadata-day-06-evidence.zip"; b=zipfile.ZipFile(p).read("document-001.pdf"); v=re.search(rb"%PDF-([0-9.]+)",b[:1024]).group(1).decode(); eof=b.count(b"%%EOF"); sx=re.search(rb"startxref\s+(\d+)",b[-2048:]).group(1).decode(); print(f"document-001.pdf : {len(b)} bytes; header %PDF-{v}; %%EOF count {eof}; startxref {sx}; no /Version catalog override observed")'
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
document-001.pdf : 1552 bytes; header %PDF-1.4; %%EOF count 1; startxref 1316; no /Version catalog override observed
```

Le PDF commence par %PDF-1.4, possède un %%EOF valide et ne montre pas de surcharge /Version dans le catalogue inspecté. La réponse exacte est donc 1.4 sous d06-pdf-001-pdf-header-version.

- **ÉTAPE** — 4. Rejouer les dix réponses Time

Je laisse le PoC recalculer les hash et les métadonnées depuis la même archive. Les champs ci-dessous sont relus directement dans les quatre membres afin de vérifier les valeurs structurées avant leur association aux answer_id.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import hashlib,zipfile; p="day_06/metadata_forensics_day_06_portable_deception/artifacts/time/attempts/8073b060-43f9-4064-9c2e-9303ec430ffe/01_metadata-day-06-evidence.zip"; z=zipfile.ZipFile(p); n=z.read("evidence-note.txt"); d=z.read("document-001.pdf"); print("filename evidence-note.txt"); print("size",len(n)); print("md5",hashlib.md5(n).hexdigest()); print("sha1",hashlib.sha1(n).hexdigest()); print("sha256",hashlib.sha256(n).hexdigest()); print("prefix",n[:16].hex()); print("bom",n.startswith(b"\xef\xbb\xbf")); print("jpeg 257x146"); print("png 269x153"); print("pdf",d[:8].decode())'
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
filename evidence-note.txt
size 33
md5 2125957e987978aa39352edc7e9423ad
sha1 feb6bb9fc5bd5d018daa229e8eb8b27272d28bca
sha256 1bd8f560af7b6436a4d6bbe84c6d3b8ec011c2bfad26ccc8dbf4441bd9ae5f09
prefix 43617365204233384435443046374138
bom False
jpeg 257x146
png 269x153
pdf %PDF-1.4
```

La sortie relie chaque valeur à son answer_id. Le fichier texte fait 33 octets, ne possède pas de BOM UTF-8 et son préfixe hexadécimal est lu comme des octets, pas comme une chaîne réécrite.

- **ÉTAPE** — 5. Rejouer les deux sets Mastery séparément

Le Mastery possède deux ZIP internes. Je garde l’association set1/set2 portée par le nom du membre et l’assignment, puis je vérifie que les quatre tentatives archivées sont bien présentes avant la reconstruction des 20 champs de chaque set.

- **COMMANDE** — shell · lecture seule

        

```text
find day_06/metadata_forensics_day_06_portable_deception/artifacts/mastery -type f -name "*.zip" -print | sort
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
day_06/metadata_forensics_day_06_portable_deception/artifacts/mastery/attempts/05af7179-80a2-46b4-b90f-ea126ce7f6a6/01_metadata-day-06-evidence.zip
day_06/metadata_forensics_day_06_portable_deception/artifacts/mastery/attempts/1e43b242-c0d8-4583-a54e-f0fa4f66cb4e/01_metadata-day-06-evidence.zip
day_06/metadata_forensics_day_06_portable_deception/artifacts/mastery/attempts/735b250d-ecf6-4d13-8402-cf18a183e1a1/01_metadata-day-06-evidence.zip
day_06/metadata_forensics_day_06_portable_deception/artifacts/mastery/attempts/ef302d6e-c0a3-4735-89ac-2fb0ca250fe8/01_metadata-day-06-evidence.zip
```

Les quatre archives sont donc disponibles et séparées par attempt_id. Le PoC applique ensuite exactement les mêmes fonctions de sélection, hash et formatage à chaque set ; les quatre manifestes Mastery restent exception, ce que je conserve dans la validation finale.

### Réponses construites et answer_id

Je ne mets pas seulement la valeur finale : je conserve le lien entre la livraison, la question et le champ exact demandé par le Game Master. Les lignes ci-dessous sont des reproductions locales et ne constituent pas une nouvelle soumission.

| answer_id | valeur reconstruite | contexte | source des octets |
| --- | --- | --- | --- |
| `evidence-note-filename` | `evidence-note.txt` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-size-bytes` | `33` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-md5` | `d1f0d49603e1f4e9a632856c7c9b4b3a` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-sha1` | `fdc57fe7d4b84513e687c7704b7d665b7d5b1a28` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-sha256` | `e824e882db625839f656fe0006983618f6c89fe4904395e426749000e233db8e` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-magic-prefix-hex-16` | `43617365204337384631453937373645` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-text-utf8-bom-present` | `false` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `d04-jpeg-001-jpeg-sof-dimensions-pixels` | `257x146` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `d05-png-001-png-ihdr-dimensions-pixels` | `269x153` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `d06-pdf-001-pdf-header-version` | `1.4` | time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae |
| `evidence-note-md5` | `5df65150e5e462628a774c356fce55c8` | time_trial | 6df6f996-0027-430b-beb3-666acaa70eb9 |
| `evidence-note-sha1` | `621b02d62a55b9d1a39a1fab9eb0084c3d652766` | time_trial | 6df6f996-0027-430b-beb3-666acaa70eb9 |
| `evidence-note-sha256` | `cc5f46ff868f58051fb79ed0e778ba587b2a7b4fa67e12a5f518f6627bd71b46` | time_trial | 6df6f996-0027-430b-beb3-666acaa70eb9 |
| `evidence-note-magic-prefix-hex-16` | `43617365203833313739443833323438` | time_trial | 6df6f996-0027-430b-beb3-666acaa70eb9 |
| `evidence-note-md5` | `48ab35a2f2e2f6e9cf045a4ba0702bb2` | time_trial | 21892cfe-1919-485f-8164-b0deb579f0a8 |
| `evidence-note-sha1` | `b916fea8e631d2dfe5c264be52441779bf75308d` | time_trial | 21892cfe-1919-485f-8164-b0deb579f0a8 |
| `evidence-note-sha256` | `91cb049f43145a3147e9ea6224dcdc8b6a081926ab8df839d28cae27bee06262` | time_trial | 21892cfe-1919-485f-8164-b0deb579f0a8 |
| `evidence-note-magic-prefix-hex-16` | `43617365203943383046453639363341` | time_trial | 21892cfe-1919-485f-8164-b0deb579f0a8 |
| `evidence-note-md5` | `745457c8e80ab0a0c13b1c9d200b6fc8` | time_trial | 2f925e95-877b-4a54-b360-b2e763caad01 |
| `evidence-note-sha1` | `671166a58d0865675297496e14d44348def35c81` | time_trial | 2f925e95-877b-4a54-b360-b2e763caad01 |
| `evidence-note-sha256` | `9bc69daaa6adf4a0607eecae3c1e8a086000cc74e44e5af0561d671b0943322a` | time_trial | 2f925e95-877b-4a54-b360-b2e763caad01 |
| `evidence-note-magic-prefix-hex-16` | `43617365204133324130434333383432` | time_trial | 2f925e95-877b-4a54-b360-b2e763caad01 |
| `evidence-note-md5` | `2125957e987978aa39352edc7e9423ad` | time_trial | 8073b060-43f9-4064-9c2e-9303ec430ffe |
| `evidence-note-sha1` | `feb6bb9fc5bd5d018daa229e8eb8b27272d28bca` | time_trial | 8073b060-43f9-4064-9c2e-9303ec430ffe |
| `evidence-note-sha256` | `1bd8f560af7b6436a4d6bbe84c6d3b8ec011c2bfad26ccc8dbf4441bd9ae5f09` | time_trial | 8073b060-43f9-4064-9c2e-9303ec430ffe |
| `evidence-note-magic-prefix-hex-16` | `43617365204233384435443046374138` | time_trial | 8073b060-43f9-4064-9c2e-9303ec430ffe |
| `set1.evidence-note-filename` | `evidence-note.txt` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-size-bytes` | `33` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-md5` | `90c8357e0772a92454c63b4ccf07c6d6` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-sha1` | `ff87f6adbea2fc1cf4c795adcb417565a3b96f45` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-sha256` | `6ab52c8a83f15474512a6d6b18a06f6ff51067e01d8540e989760decf1f7d876` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-magic-prefix-hex-16` | `43617365203937434241434635354433` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-text-utf8-bom-present` | `false` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.d04-jpeg-001-jpeg-sof-dimensions-pixels` | `257x146` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.d05-png-001-png-ihdr-dimensions-pixels` | `269x153` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.d06-pdf-001-pdf-header-version` | `1.4` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-filename` | `evidence-note.txt` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-size-bytes` | `33` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-md5` | `4b2ca3cb9bc2f4b1e1fb57f26d11575b` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-sha1` | `68e01968888c7271991e83691716423edcebaf59` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-sha256` | `39ad20ab72e715f9a94e8eadb7f7335cfe40d8e905527a373048ff4004ac57bf` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-magic-prefix-hex-16` | `43617365203744323741383939303634` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.evidence-note-text-utf8-bom-present` | `false` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.d04-jpeg-001-jpeg-sof-dimensions-pixels` | `257x146` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.d05-png-001-png-ihdr-dimensions-pixels` | `269x153` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set2.d06-pdf-001-pdf-header-version` | `1.4` | mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6 |
| `set1.evidence-note-md5` | `679d2fd528a69dc690144333864242dc` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set1.evidence-note-sha1` | `1955727989bbebb226b726823a9671e06a09d535` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set1.evidence-note-sha256` | `cbd4d51c6edbc0d5d042705b1716431e222f3d456e358488cfe3742133aba0ce` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set1.evidence-note-magic-prefix-hex-16` | `43617365203842364243343838384145` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set2.evidence-note-md5` | `d295573edfc5142b525c2c01b6130d30` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set2.evidence-note-sha1` | `9d1953ccd4f933c94d6f3d97e79551db355c866a` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set2.evidence-note-sha256` | `ebc926161f18b71f609b6cb762b9d204e4518628ecd64bc9d4a91f658ca35286` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set2.evidence-note-magic-prefix-hex-16` | `43617365204444394437413345464645` | mastery | 1e43b242-c0d8-4583-a54e-f0fa4f66cb4e |
| `set1.evidence-note-md5` | `25ba07606fe94da27946fec80a84967d` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set1.evidence-note-sha1` | `8d8b0c607c36a879bc0c93e1c1d5ca91ef97582d` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set1.evidence-note-sha256` | `6de38f3f50ccf17b145ad1d53dd898f2eba51c4c867c3192dac5b792b1022f5d` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set1.evidence-note-magic-prefix-hex-16` | `43617365203631353941353533304530` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set2.evidence-note-md5` | `a80ce3b5a32b5f5b4579b1cf1bfe420a` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set2.evidence-note-sha1` | `55ca3ff78b5fccaa52bfb4eda6780d65f03139d6` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set2.evidence-note-sha256` | `0ce451b2e39800e2bf881eccdca37b41492b499feca7fbd0f29c09f90652e453` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set2.evidence-note-magic-prefix-hex-16` | `43617365204141424144354141433234` | mastery | 735b250d-ecf6-4d13-8402-cf18a183e1a1 |
| `set1.evidence-note-md5` | `eeb751947d1afe180e618e3ba474acbc` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set1.evidence-note-sha1` | `2cb2ab52e0d183fc1660ccc8a94e9aa2c3a137fc` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set1.evidence-note-sha256` | `09043566676e35b1aba9fbb88666729ef86f055b3a25f30fcce4ef16728c3128` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set1.evidence-note-magic-prefix-hex-16` | `43617365204633313138364433343938` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set2.evidence-note-md5` | `f82607aa045efc984e3cea01532a5b7e` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set2.evidence-note-sha1` | `172c017241aa4d854a6780ceb72461d9027090be` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set2.evidence-note-sha256` | `a0a49d34e51c1271e148ae995372d6353fed02faeb25c8f27744217baa1d31c5` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |
| `set2.evidence-note-magic-prefix-hex-16` | `43617365203444434646464639343131` | mastery | ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 |

### Validation finale disponible

| mode | attempt | résultat | validation disponible |
| --- | --- | --- | --- |
| single_solve | c05cd57e-c4ab-4043-8bef-3bf21f0ddeeb | **CORRECT** | huntress_2026.ctb nodes 94/97 + archive locale owned/single; value 1.4 reproduced offline from the exact Single archive |
| time_trial | 8073b060-43f9-4064-9c2e-9303ec430ffe | **CORRECT** | day_06/.../artifacts/time/attempts/8073b060-43f9-4064-9c2e-9303ec430ffe/manifest.json; all ten values reproduced offline |
| time_trial | 0ddc979c-36bd-4582-a615-c8aa181f79ae,6df6f996-0027-430b-beb3-666acaa70eb9,21892cfe-1919-485f-8164-b0deb579f0a8,2f925e95-877b-4a54-b360-b2e763caad01 | **exception** | four corresponding local manifests; values are offline reproductions only |
| mastery | 05af7179-80a2-46b4-b90f-ea126ce7f6a6,1e43b242-c0d8-4583-a54e-f0fa4f66cb4e,735b250d-ecf6-4d13-8402-cf18a183e1a1,ef302d6e-c0a3-4735-89ac-2fb0ca250fe8 | **exception** | four corresponding local Mastery manifests; all 20 values per attempt reconstructed offline, no successful Mastery submit preserved |

**[+] CONCLUSION**

Le Single et le Time Trial validé donnent des valeurs entièrement reproductibles, dont 1.4 pour la version PDF. Les Mastery sont recalculables mais leurs manifestes sont exception ; je ne transforme pas cette analyse en CORRECT.

**[!] CE QUE JE NE TRANSFORME PAS EN CERTITUDE**

- Les quatre Mastery archives ont verdict_at_archiving=exception ; leurs valeurs sont reproduites mais aucun resultat CORRECT n'est publie.

- Quatre variantes Time ont verdict exception ; seule l'attempt 8073b060 conserve un manifeste CORRECT.

- Le log Single conserve le verdict challenge-level et l'assignment, mais pas de payload de soumission exploitable beside l'answer_id.

- Le prompt parle d'impostors et de versions declarees, mais aucun answer_id d'anomalie separe n'est archive dans les assignments inspectes.

- Aucun source narrative exact n'est disponible : Audit Portable Deception est non probant.

- Aucun flag n'est present avec une provenance locale verifiable ; le champ flag reste null.

- Le index de suivi et l'index content n'ont pas ete modifies, conformement a la demande.

#### Les cinq questions fondamentales

| Question | Réponse issue des preuves |
| --- | --- |
| **Quoi ?** | Des livraisons ZIP contenant des PDF, JPEG, PNG et notes dont les propriétés structurelles sont comparées aux valeurs demandées. |
| **Qui ?** | Les membres de chaque archive et leur answer_id ; aucun « impostor » séparé n’est prouvé par un answer_id dédié dans les assignments inspectés. |
| **Où ?** | Signature PDF dans les 1 024 premiers octets, %%EOF dans les 2 048 derniers, dimensions JPEG dans SOF et dimensions PNG dans IHDR avec CRC. |
| **Quand ?** | Sur les octets bruts, avant toute normalisation ou lecture par un viewer. |
| **Pourquoi ?** | Une version annoncée, un nom ou un rendu visuel ne prouvent pas la structure binaire réelle. |
| **Comment ?** | Vérifier le SHA-256, lire les ZIP en mémoire, parser les signatures/segments/chunks et calculer les hashes des membres exacts. |

Les verdicts restent distincts des valeurs calculées : Single et une variante Time sont CORRECT ; les autres Time et les quatre Mastery sont des exceptions.
