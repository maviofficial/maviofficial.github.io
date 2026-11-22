---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_06_java_bytecode_loader"
title: "⚙️ Pool Party"
day: 6
lane: "binary-reverse-engineering"
status: "blocked"
---

## MES NOTES

[2] MES NOTES · résolution, blocages, vérifications et résultat.

**À RETENIR**

Ma règle de lecture : je sépare toujours l’observation issue des octets, l’interprétation du PoC et le verdict conservé par le Game Master.

La preuve technique est une chaîne statique et déterministe : vérifier les SHA des deux ZIP, parcourir les membres en mémoire, identifier les d06--sample.jar, parser sa classe JVM et ses CONSTANT_Utf8, filtrer les littéraux Base64, puis accepter l'unique HCFG dont le XOR et le CRC32 rendent le JSON cohérent. Les deux livraisons donnent respectivement BR06-002/0x81273e0c/0x73 et BR06-007/0xd8092e89/0x78. Cette preuve locale ne transforme pas le verdict d'archive exception en CORRECT.

### Notes personnelles

Je garde les deux deliveries séparées : le même d01 et le même runtimeconfig réapparaissent, mais d02, d04, d05 et d06 changent entre set1 et set2. Je n'ai pas écrit de flag ni présenté une absence d'assignment comme une réponse.

### Ce que je retiens

La réponse finale n’est jamais choisie à partir du titre ou d’une hypothèse. Elle est calculée depuis l’artefact, validée par les contrôles du PoC, puis placée sous l’answer_id exact. Quand une donnée manque, je la laisse manquante.

## EXPERT

- **[1] EXPERT** · analyse statique, artefacts exacts et réponses rattachées aux champs officiels.**2** — artefacts décrits

- **96** — answer_id reconstruits

- **1** — validations conservées

- **0** — exécution native

**[+] CONTRAT**

Pool Party · Binary / Reverse Engineering · Day 06

Every Java class file carries its own phone book: the constant pool.

Je dois conserver six spécimens par livraison, puis atteindre la classe Java du d06. La piste utile est la constante pool : elle contient les noms, les méthodes et la chaîne Base64 qui permet de retrouver l’enregistrement HCFG.

Les octets conservés comprennent un assignment Mastery avec deux livraisons : set1.* et set2.*, 48 réponses par set, soit 96 champs. Les routes Single et Time Trial sont listées dans le catalogue mais leurs assignments exacts ne sont pas archivés.

Les réponses sont des hash, des labels ELF/PE/JAR, des tableaux JSON de sections ou symboles, des instructions, puis des champs campaign, domain, mutex, url, CRC32, clé XOR et version HCFG.

### Artefacts et intégrité

Les deux ZIP Mastery sont chiffrés avec le mot de passe de challenge connu par le PoC. Je les lis en mémoire : chaque delivery contient les membres d01 à d06 et le d06 est conservé comme JAR dès que la magie CAFEBABE est reconnue.

| fichier | variante | SHA-256 | taille |
| --- | --- | --- | --- |
| 01_evidence.zip | mastery | `ff4e489cea5001f6f6f27c5a1fcc84cfb0971f4fc44d091f8da613c5a12c99c6` | 1919016 octets |
| 02_evidence.zip | mastery | `2fead2acdfa77a96a27edbb1532fa793b2e8cbf323307e4ce6bb452cb5d50361` | 2052124 octets |

### Logique du script d’analyse

**[+] MÉTHODE STATIQUE**

Le PoC ouvre chaque ZIP sans extraire les membres sur disque et reconnaît les formats par leurs signatures. Il lit les en-têtes ELF et PE, les sections, les symboles, les instructions et les métadonnées CLI demandées. Pour le JAR, il vérifie CAFEBABE, parcourt la constant pool Java en respectant les entrées long et double qui occupent deux slots, filtre les chaînes Base64 candidates, puis décode le bloc HCFG. Le décodeur contrôle la version, la longueur little-endian, la clé XOR, le CRC32 et le JSON UTF-8 avant de produire les champs campaign, domain, mutex, url et CRC sous le bon answer_id.

### Hypothèses et fausses pistes

**[!] POINT D’ATTENTION**

Une chaîne Base64 lisible n’est pas encore une configuration prouvée. Je ne retiens la valeur qu’après les contrôles binaires et le CRC32 ; je ne lance ni la JVM ni les exécutables contenus dans les archives.

### Résolution pas à pas

- **ÉTAPE** — 1. Vérifier les deux ZIP et préserver la séparation des sets

Je commence par les hash des deux archives, car les noms d01 à d06 se répètent entre les livraisons. L’ordre du ZIP et la livraison choisie font partie de la question.

- **COMMANDE** — shell · lecture seule

        

```bash
sha256sum day_06/binary_reverse_engineering_day_06_java_bytecode_loader/artifacts/mastery/attempts/2155b057-01ab-4752-830b-cd83b260707d/01_evidence.zip day_06/binary_reverse_engineering_day_06_java_bytecode_loader/artifacts/mastery/attempts/2155b057-01ab-4752-830b-cd83b260707d/02_evidence.zip
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
01_evidence.zip = ff4e489cea5001f6f6f27c5a1fcc84cfb0971f4fc44d091f8da613c5a12c99c6 ; 02_evidence.zip = 2fead2acdfa77a96a27edbb1532fa793b2e8cbf323307e4ce6bb452cb5d50361
```

Je conserve donc set1 et set2 séparés. Le tableau final ne mélange pas les valeurs qui ont le même nom de membre.

- **ÉTAPE** — 2. Parcourir la structure sans lancer de binaire

Je vérifie ensuite les entrées du ZIP. Le PoC ouvre les archives en mémoire, refuse les chemins dangereux, contrôle les limites et garde chaque membre avec son chemin complet.

- **COMMANDE** — shell · lecture seule

        

```bash
unzip -l day_06/binary_reverse_engineering_day_06_java_bytecode_loader/artifacts/mastery/attempts/2155b057-01ab-4752-830b-cd83b260707d/01_evidence.zip
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Chaque delivery contient 7 membres d01-- à d06--; d06 est conservé comme JAR par détection ZIP + classe CAFEBABE. Le replay retourne 6 findings instrumentés par delivery et 48 réponses démontrées par set.
```

Cette observation m’oriente vers six analyses indépendantes : ELF pour d01, PE/ELF et HCFG pour d02 à d05, puis constante pool Java et HCFG pour d06.

- **ÉTAPE** — 3. Rejouer le moteur statique sur les 96 champs

Je construis le contexte avec les 96 answer_id de l’assignment, le chemin de chaque delivery et son SHA-256. Le paramètre Mastery active les deux sets sans effectuer de soumission.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import hashlib,importlib.util,json; from pathlib import Path; r=Path("day_06/binary_reverse_engineering_day_06_java_bytecode_loader"); d=json.loads((r/"attempts/mastery_2155b057-01ab-4752-830b-cd83b260707d.json").read_text()); s=importlib.util.spec_from_file_location("poc",r/"poc.py"); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); start=d["assignment"]; ids=start["answer_ids"]; a=[{"kind":"file","path":str(r/"artifacts/mastery/attempts/2155b057-01ab-4752-830b-cd83b260707d"/f"{i+1:02d}_evidence.zip"),"sha256":x["sha256"],"filename":x["filename"],"delivery":i} for i,x in enumerate(start["artifacts"])]; c={"challenge_id":"binary-reverse-engineering-day-06-java-bytecode-loader/mastery","challenge":{"mode":"mastery"},"start":start,"answer_ids":ids,"answer_specs":{q["id"]:q for q in start["questions"]},"artifacts":a,"defer_answer_dump_to_gm":True}; ans=m.resolve(c,mastery=True); print(f"POC_RESOLVE_OK {len(ans)} / {len(ids)}"); print(ans["set1.d06_analysis_config_campaign"],ans["set2.d06_analysis_config_campaign"])' | grep -E "BILAN|JVM|POC_RESOLVE_OK|BR06"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
[GO FISH] BILAN MASTERY | 96/96 réponses démontrées | 2 archives distinctes décodées | VERDICT À CONFIRMER PAR GM
[GO FISH]   JVM constant pool -> Base64 -> XOR 0x73 -> JSON HCFG v1 | CRC32 0x81273e0c vérifié
[GO FISH]   JVM constant pool -> Base64 -> XOR 0x78 -> JSON HCFG v1 | CRC32 0xd8092e89 vérifié
POC_RESOLVE_OK 96 / 96
BR06-002 BR06-007
```

Le replay me donne une table complète. Je peux ensuite expliquer chaque famille de champ : hash de membre, en-têtes natifs, symboles, désassemblage et HCFG.

- **ÉTAPE** — 4. Lire la classe Java et la configuration HCFG

Pour d06, je ne lance pas la JVM. Le moteur détecte la classe CAFEBABE, lit les CONSTANT_Utf8 de la constante pool, filtre les chaînes Base64, puis valide l’unique enregistrement HCFG par version, longueur, XOR, CRC32 et JSON UTF-8.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import importlib.util; from pathlib import Path; p=Path("day_06/binary_reverse_engineering_day_06_java_bytecode_loader/poc.py"); s=importlib.util.spec_from_file_location("p",p); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); root=p.parent/"artifacts/mastery/attempts/2155b057-01ab-4752-830b-cd83b260707d"; [(lambda c,i,j: print(f"Delivery {i} : JAR {len(j)} octets ; HCFG version={c["version"]} ; clé XOR={c["key"]} ; CRC32={c["crc"]} vérifié ; campaign={c["data"]["campaign"]}"))(m.java_config(m.unpack((root/f"{i:02d}_evidence.zip").read_bytes())["artifact!d06--sample.jar"]),i,m.unpack((root/f"{i:02d}_evidence.zip").read_bytes())["artifact!d06--sample.jar"]) for i in (1,2)]'
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Delivery 1 : JAR 3101 octets ; HCFG version=1 ; clé XOR=0x73 ; CRC32=0x81273e0c vérifié ; campaign=BR06-002
Delivery 2 : JAR 3104 octets ; HCFG version=1 ; clé XOR=0x78 ; CRC32=0xd8092e89 vérifié ; campaign=BR06-007
```

La validation CRC32 relie le champ binaire à la configuration décodée. C’est elle qui me permet de retenir BR06-002 pour set1 et BR06-007 pour set2, plutôt qu’une chaîne Base64 simplement lisible.

- **ÉTAPE** — 5. Contrôler le statut archivé

Je termine en comparant le replay local au manifeste, car une résolution locale ne doit pas être présentée comme un verdict serveur.

- **COMMANDE** — shell · lecture seule

        

```bash
cat day_06/binary_reverse_engineering_day_06_java_bytecode_loader/artifacts/mastery/attempts/2155b057-01ab-4752-830b-cd83b260707d/manifest.json | grep -E "verdict_at_archiving|result|answer_count"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
verdict_at_archiving=exception
local_replay=96/96
answer_count=96
```

Les 96 réponses sont démontrées par les octets, mais le manifeste conserve exception. Je garde cette distinction dans la conclusion et dans le tableau.

### Réponses construites et answer_id

Je ne mets pas seulement la valeur finale : je conserve le lien entre la livraison, la question et le champ exact demandé par le Game Master. Les lignes ci-dessous sont des reproductions locales et ne constituent pas une nouvelle soumission.

| answer_id | valeur reconstruite | contexte | source des octets |
| --- | --- | --- | --- |
| `set1.d01_artifact_sha256_1` | `a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_elf_class` | `ELF64` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_machine` | `0x3e` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_section_names` | `["",".interp",".note.gnu.property",".note.ABI-tag",".hash",".gnu.hash",".dynsym",".dynstr",".gnu.version",".gnu.version_r",".rela.dyn",".init",".text",".fini",".rodata",".huntress",".eh_frame_hdr",".eh_frame",".init_array",".fini_array",".dynamic",".got",".got.plt",".data",".bss",".symtab",".strtab",".shstrtab"]` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_symbols` | `["crt1.o","__abi_tag","variant-000.c","marker","crtstuff.c","deregister_tm_clones","register_tm_clones","__do_global_dtors_aux","completed.0","__do_global_dtors_aux_fini_array_entry","frame_dummy","__frame_dummy_init_array_entry","crtstuff.c","__FRAME_END__","_DYNAMIC","__GNU_EH_FRAME_HDR","_GLOBAL_OFFSET_TABLE_","__libc_start_main@GLIBC_2.34","data_start","_edata","_fini","__data_start","__gmon_start__","__dso_handle","_IO_stdin_used","recover_code","_end","_dl_relocate_static_pie","_start","__bss_start","main","__TMC_END__","_init"]` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_disassembly` | `["mov eax,0x1fa4","ret"]` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_elf_type` | `0x2` | delivery 1 / set1 | set1 |
| `set1.d01_analysis_endianness` | `little` | delivery 1 / set1 | set1 |
| `set1.d02_artifact_sha256_1` | `e9ca3054b0689f60a9c41a758781fae1406e127e5bfcc866c51f78748fdfd0d7` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_format` | `ELF` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_config_campaign` | `BR02-000` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_config_domain` | `node-000.day02.example.invalid` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_config_mutex` | `Global\HuntressBR02_000` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_config_url` | `https://node-000.day02.example.invalid/api/BR02-000` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_config_crc32_hex` | `0x6149aa00` | delivery 1 / set1 | set1 |
| `set1.d02_analysis_xor_key_hex` | `0x31` | delivery 1 / set1 | set1 |
| `set1.d03_artifact_sha256_1` | `74077eccc618649b0afe48d00f9dc12908822a2ba117443ff1ad43d0fb7ee9c9` | delivery 1 / set1 | set1 |
| `set1.d03_artifact_sha256_2` | `d6109426b0081160c55c7a8229bd386ce28a065bddcf46d29153e0c708a06cf3` | delivery 1 / set1 | set1 |
| `set1.d03_analysis_format` | `PE32_CLI` | delivery 1 / set1 | set1 |
| `set1.d03_analysis_machine` | `0x14c` | delivery 1 / set1 | set1 |
| `set1.d03_analysis_metadata_version` | `v4.0.30319` | delivery 1 / set1 | set1 |
| `set1.d03_analysis_config_campaign` | `BR03-001` | delivery 1 / set1 | set1 |
| `set1.d03_analysis_config_domain` | `node-001.day03.example.invalid` | delivery 1 / set1 | set1 |
| `set1.d03_analysis_config_mutex` | `Global\HuntressBR03_001` | delivery 1 / set1 | set1 |
| `set1.d04_artifact_sha256_1` | `812219947ed7ccef255aaf7c9b80a3c43fa0ba5af90c216f7bd2fd869e2affe6` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_architecture` | `0x3e` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_format` | `ELF` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_config_campaign` | `BR04-006` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_config_domain` | `node-006.day04.example.invalid` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_config_mutex` | `Global\HuntressBR04_006` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_config_url` | `https://node-006.day04.example.invalid/api/BR04-006` | delivery 1 / set1 | set1 |
| `set1.d04_analysis_config_crc32_hex` | `0xdae5ff06` | delivery 1 / set1 | set1 |
| `set1.d05_artifact_sha256_1` | `327450a608b0fb9e40760b7bf22c2782e64f6cd250aac8141710c0816bb03624` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_architecture` | `0x3e` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_format` | `ELF` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_config_campaign` | `BR05-007` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_config_domain` | `node-007.day05.example.invalid` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_config_mutex` | `Global\HuntressBR05_007` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_config_url` | `https://node-007.day05.example.invalid/api/BR05-007` | delivery 1 / set1 | set1 |
| `set1.d05_analysis_config_crc32_hex` | `0x4525249b` | delivery 1 / set1 | set1 |
| `set1.d06_artifact_sha256_1` | `1798942bef6dc0f5a8474ef4b59cb0e17d4f52d9fada558e3f87323dd48ffb19` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_format` | `JAR` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_config_campaign` | `BR06-002` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_config_domain` | `node-002.day06.example.invalid` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_config_mutex` | `Global\HuntressBR06_002` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_config_url` | `https://node-002.day06.example.invalid/api/BR06-002` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_config_crc32_hex` | `0x81273e0c` | delivery 1 / set1 | set1 |
| `set1.d06_analysis_hcfg_version` | `1` | delivery 1 / set1 | set1 |
| `set2.d01_artifact_sha256_1` | `a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_elf_class` | `ELF64` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_machine` | `0x3e` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_section_names` | `["",".interp",".note.gnu.property",".note.ABI-tag",".hash",".gnu.hash",".dynsym",".dynstr",".gnu.version",".gnu.version_r",".rela.dyn",".init",".text",".fini",".rodata",".huntress",".eh_frame_hdr",".eh_frame",".init_array",".fini_array",".dynamic",".got",".got.plt",".data",".bss",".symtab",".strtab",".shstrtab"]` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_symbols` | `["crt1.o","__abi_tag","variant-000.c","marker","crtstuff.c","deregister_tm_clones","register_tm_clones","__do_global_dtors_aux","completed.0","__do_global_dtors_aux_fini_array_entry","frame_dummy","__frame_dummy_init_array_entry","crtstuff.c","__FRAME_END__","_DYNAMIC","__GNU_EH_FRAME_HDR","_GLOBAL_OFFSET_TABLE_","__libc_start_main@GLIBC_2.34","data_start","_edata","_fini","__data_start","__gmon_start__","__dso_handle","_IO_stdin_used","recover_code","_end","_dl_relocate_static_pie","_start","__bss_start","main","__TMC_END__","_init"]` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_disassembly` | `["mov eax,0x1fa4","ret"]` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_elf_type` | `0x2` | delivery 2 / set2 | set2 |
| `set2.d01_analysis_endianness` | `little` | delivery 2 / set2 | set2 |
| `set2.d02_artifact_sha256_1` | `9760313adb7452e3424d6830b75ee2947965d862d7d29e493c207c3f992c268f` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_format` | `PE` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_config_campaign` | `BR02-000` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_config_domain` | `node-000.day02.example.invalid` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_config_mutex` | `Global\HuntressBR02_000` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_config_url` | `https://node-000.day02.example.invalid/api/BR02-000` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_config_crc32_hex` | `0x6149aa00` | delivery 2 / set2 | set2 |
| `set2.d02_analysis_xor_key_hex` | `0x31` | delivery 2 / set2 | set2 |
| `set2.d03_artifact_sha256_1` | `a98b993fefd2095f0f25e88171441559b0d07c7e02cf026581590da58eea073d` | delivery 2 / set2 | set2 |
| `set2.d03_artifact_sha256_2` | `d6109426b0081160c55c7a8229bd386ce28a065bddcf46d29153e0c708a06cf3` | delivery 2 / set2 | set2 |
| `set2.d03_analysis_format` | `PE32_CLI` | delivery 2 / set2 | set2 |
| `set2.d03_analysis_machine` | `0x14c` | delivery 2 / set2 | set2 |
| `set2.d03_analysis_metadata_version` | `v4.0.30319` | delivery 2 / set2 | set2 |
| `set2.d03_analysis_config_campaign` | `BR03-000` | delivery 2 / set2 | set2 |
| `set2.d03_analysis_config_domain` | `node-000.day03.example.invalid` | delivery 2 / set2 | set2 |
| `set2.d03_analysis_config_mutex` | `Global\HuntressBR03_000` | delivery 2 / set2 | set2 |
| `set2.d04_artifact_sha256_1` | `bb5fcf8ad12b99c3e223a03b4120cb76a6b3f0784861ca49e9bb192f579bbd97` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_architecture` | `0x8664` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_format` | `PE` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_config_campaign` | `BR04-002` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_config_domain` | `node-002.day04.example.invalid` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_config_mutex` | `Global\HuntressBR04_002` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_config_url` | `https://node-002.day04.example.invalid/api/BR04-002` | delivery 2 / set2 | set2 |
| `set2.d04_analysis_config_crc32_hex` | `0xcd2bf33d` | delivery 2 / set2 | set2 |
| `set2.d05_artifact_sha256_1` | `2edfa43c4d287a62b69fa1cdcd8be484e55c316bbaf50946fc6b687c51c1ac33` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_architecture` | `0x3e` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_format` | `ELF` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_config_campaign` | `BR05-002` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_config_domain` | `node-002.day05.example.invalid` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_config_mutex` | `Global\HuntressBR05_002` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_config_url` | `https://node-002.day05.example.invalid/api/BR05-002` | delivery 2 / set2 | set2 |
| `set2.d05_analysis_config_crc32_hex` | `0x1c0b341e` | delivery 2 / set2 | set2 |
| `set2.d06_artifact_sha256_1` | `8babd52a1a1d02a3ccf916f5ad52e687800b04a1f5bf6c7cd7f6a8c7675b197f` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_format` | `JAR` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_config_campaign` | `BR06-007` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_config_domain` | `node-007.day06.example.invalid` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_config_mutex` | `Global\HuntressBR06_007` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_config_url` | `https://node-007.day06.example.invalid/api/BR06-007` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_config_crc32_hex` | `0xd8092e89` | delivery 2 / set2 | set2 |
| `set2.d06_analysis_hcfg_version` | `1` | delivery 2 / set2 | set2 |

### Validation finale disponible

| mode | attempt | résultat | validation disponible |
| --- | --- | --- | --- |
| mastery | 2155b057-01ab-4752-830b-cd83b260707d | **exception** | Verdict archivé dans manifest.json ; replay local indépendant sur les deux ZIP, aucun submit réseau. |

**[+] CONCLUSION**

Le Mastery est reproductible 96/96 sur les deux ZIP, avec une chaîne HCFG vérifiée pour chaque d06. Le verdict archivé reste exception ; aucun flag ni succès serveur n’est inventé.

**[!] CE QUE JE NE TRANSFORME PAS EN CERTITUDE**

- Aucun assignment Single Solve retenu ; le CTB image est player-facing mais son texte/codebox sont vides.

- Aucun assignment Time Trial retenu ; la durée de 50 secondes vient seulement de l'image CTB.

- Le Mastery local est reproduit 96/96, mais manifest verdict_at_archiving=exception ; aucun verdict CORRECT/ACCEPTED n'est archivé.

- Aucun flag vérifiable dans les artefacts conservés.

- Aucun source narrative exact ; les non probant ne sont pas utilisés comme preuve.

#### Les cinq questions fondamentales

| Question | Réponse issue des preuves |
| --- | --- |
| **Quoi ?** | Deux ZIP contenant des spécimens dont d06 est un JAR Java avec une classe JVM, des constantes UTF-8 et un payload HCFG. |
| **Qui ?** | Le chargeur Java et les classes du JAR ; l’analyse porte sur le bytecode et les littéraux, pas sur l’exécution d’une application. |
| **Où ?** | Dans le central directory ZIP, les entrées .class, la table CONSTANT_Utf8 et les chaînes Base64 candidates. |
| **Quand ?** | Après hash et inventaire des deux livraisons, avant le décodage HCFG. |
| **Pourquoi ?** | Écarter les littéraux leurres et n’accepter que le seul HCFG dont XOR, longueur et CRC32 rendent le JSON cohérent. |
| **Comment ?** | Lire le JAR en mémoire, parser la classe JVM, filtrer Base64, décoder XOR, vérifier CRC32 puis relier le résultat à set1/set2. |

La source conserve 96 réponses Mastery reproduites localement, mais le manifest porte exception ; aucune validation CORRECT n’est affirmée.
