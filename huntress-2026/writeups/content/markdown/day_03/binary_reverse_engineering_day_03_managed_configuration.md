---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_03_managed_configuration"
title: "⚙️ Table Manners"
day: 3
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

#### À retenir

Séparer archive, membre, format et configuration. D01 = ELF + sections/symboles. D02 = HCFG + XOR + CRC + JSON. D03 = PE32 + CLI/.NET + HCFG. Toujours hasher le membre demandé, jamais deviner depuis le nom du ZIP.

#### CHEATSHEET

```bash
unzip -l evidence.zip
sha256sum d01--variant-000.elf d02--variant-000.elf d03--variant-000.dll
readelf -h file.elf
readelf -SW file.elf
readelf -Ws file.elf
objdump -d -M intel --disassemble=recover_code file.elf

ELF : class · endian · machine · type · sections · symbols
HCFG : magic · version · key · length · payload · CRC32
PE/.NET : MZ/PE · machine · CLI · metadata version · HCFG
Ne jamais exécuter les payloads.
```

## EXPERT

#### [1] EXPERT · TABLE MANNERS

Le binaire est une base de données déguisée : une archive contient un ELF d'orientation, un ELF avec configuration HCFG et un PE32/.NET dont la configuration est stockée après les tables managées. Je traite les trois couches séparément et je n'exécute aucun binaire.

**3** payloads

**ELF** DWARF-free static read

**HCFG** configuration XOR + CRC

**PE32** CLI .NET

#### ARTEFACTS

- Evidence ZIP — vm\day_03\binary_reverse_engineering_day_03_managed_configuration\artifacts\single\evidence.zip, 10238 octets, SHA-256 9d7a0aee73c18b68c60bb8b8785ec1a6407ca54f9ae7c2df0d0890adcc37d777.

- D01 ELF — vm\day_03\binary_reverse_engineering_day_03_managed_configuration\artifacts\single\d01--variant-000.elf, 15616 octets, SHA-256 a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b.

- D02 ELF — vm\day_03\binary_reverse_engineering_day_03_managed_configuration\artifacts\single\d02--variant-000.elf, 16640 octets, SHA-256 e9ca3054b0689f60a9c41a758781fae1406e127e5bfcc866c51f78748fdfd0d7.

- D03 DLL — vm\day_03\binary_reverse_engineering_day_03_managed_configuration\artifacts\single\d03--variant-000.dll, 9216 octets, SHA-256 a98b993fefd2095f0f25e88171441559b0d07c7e02cf026581590da58eea073d.

#### Réponses exactes

| bloc | réponse |
| --- | --- |
| d01_artifact_sha256_1 | `a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b` |
| d01_analysis_elf_class | `ELF64` |
| d01_analysis_machine | `0x3e` |
| d01_analysis_disassembly | `["mov eax,0x1fa4","ret"]` |
| d01_analysis_elf_type | `0x2` |
| d01_analysis_endianness | `little` |
| d02_artifact_sha256_1 | `e9ca3054b0689f60a9c41a758781fae1406e127e5bfcc866c51f78748fdfd0d7` |
| d02_analysis_format | `ELF` |
| d02_analysis_config_campaign | `BR02-000` |
| d02_analysis_config_domain | `node-000.day02.example.invalid` |
| d02_analysis_config_mutex | `Global\HuntressBR02_000` |
| d02_analysis_config_url | `https://node-000.day02.example.invalid/api/BR02-000` |
| d02_analysis_config_crc32_hex | `0x6149aa00` |
| d02_analysis_xor_key_hex | `0x31` |
| d03_artifact_sha256_1 | `a98b993fefd2095f0f25e88171441559b0d07c7e02cf026581590da58eea073d` |
| d03_artifact_sha256_2 | `d6109426b0081160c55c7a8229bd386ce28a065bddcf46d29153e0c708a06cf3` |
| d03_analysis_format | `PE32_CLI` |
| d03_analysis_machine | `0x14c` |
| d03_analysis_metadata_version | `v4.0.30319` |
| d03_analysis_config_campaign | `BR03-000` |
| d03_analysis_config_domain | `node-000.day03.example.invalid` |
| d03_analysis_config_mutex | `Global\HuntressBR03_000` |

Section names D01

```text
["",".interp",".note.gnu.property",".note.ABI-tag",".hash",".gnu.hash",".dynsym",".dynstr",".gnu.version",".gnu.version_r",".rela.dyn",".init",".text",".fini",".rodata",".huntress",".eh_frame_hdr",".eh_frame",".init_array",".fini_array",".dynamic",".got",".got.plt",".data",".bss",".symtab",".strtab",".shstrtab"]
```

Symboles D01 calculés par la table .symtab

```text
["crt1.o","__abi_tag","variant-000.c","marker","crtstuff.c","deregister_tm_clones","register_tm_clones","__do_global_dtors_aux","completed.0","__do_global_dtors_aux_fini_array_entry","frame_dummy","__frame_dummy_init_array_entry","crtstuff.c","__FRAME_END__","_DYNAMIC","__GNU_EH_FRAME_HDR","_GLOBAL_OFFSET_TABLE_","__libc_start_main@GLIBC_2.34","data_start","_edata","_fini","__data_start","__gmon_start__","__dso_handle","_IO_stdin_used","recover_code","_end","_dl_relocate_static_pie","_start","__bss_start","main","__TMC_END__","_init"]
```

#### Chemin d'analyse

D01 : je vérifie le header ELF, puis la machine 0x3e, le type 0x2, le little endian et les sections. La section .huntress porte le marqueur. Je consulte la table statique des symboles, localise recover_code, puis lis son désassemblage : mov eax,0x1fa4 suivi de ret. La valeur de retour est donc 8100, mais le champ demandé est la liste d'instructions, pas la valeur décimale.

D02 : je localise la signature HCFG, lis la version, la clé XOR, la longueur et le CRC32, puis je déchiffre exactement le payload et je vérifie le CRC avant de parser le JSON. Le hash demandé pour D02 est celui du membre ELF, pas celui du ZIP.

D03 : je reconnais un PE32 par sa signature et sa machine 0x14c, puis la présence CLI/.NET et la version de métadonnées v4.0.30319. Le runtimeconfig accompagne le DLL mais ne remplace pas l'analyse de la configuration. Je cherche le bloc HCFG de manière bornée, applique le XOR, vérifie le CRC et lis les trois indicateurs BR03-000.

#### Mauvaises pistes

| Mauvais test | Pourquoi | Bon réflexe |
| --- | --- | --- |
| Utiliser seulement strings | Les champs peuvent être XORés et le texte ne prouve pas la structure. | Parser header, section HCFG, taille et CRC. |
| Haser evidence.zip | Les questions demandent les hashes des membres. | Hasher chaque fichier attribué. |
| Lire D03 comme ELF | Le troisième payload est PE32_CLI. | Commencer par la signature et machine. |
| Confondre machine et type | 0x14c/0x3e décrivent la machine, 0x2 le type ELF. | Conserver chaque champ séparé. |
| Exécuter ilspycmd sans besoin | Un outil peut charger du code hostile. | Utiliser métadonnées et parseurs statiques, sans lancement. |

```bash
unzip -t evidence.zip
unzip -l evidence.zip
readelf -h d01--variant-000.elf
readelf -SW d01--variant-000.elf
readelf -Ws d01--variant-000.elf
objdump -d -M intel --disassemble=recover_code d01--variant-000.elf
# D02/D03 : hexdump borné + parseur HCFG + CRC32
xxd -g 1 d03--variant-000.dll | Select-Object -First 40
```

#### VERDICT GAME MASTER

Les journaux de soumission archivés donnent le verdict réel suivant pour chaque mode.

| Mode | Questions | Verdict |
| --- | --- | --- |
| Single Solve | 24 | CORRECT |
| Time Trial | 24 | CORRECT |
| Mastery | 48 | CORRECT |

### Les cinq questions + la méthode

| Question | Réponse fondée sur l'artefact |
| --- | --- |
| **Quoi ?** | Une archive contenant trois payloads : deux ELF et un PE32/.NET avec une configuration HCFG. |
| **Qui ?** | Le composant managé .NET et ses métadonnées CLI ; les symboles et fonctions sont identifiés statiquement. |
| **Où ?** | Dans les headers ELF/PE, les sections, la table des symboles, les métadonnées CLI et le bloc HCFG. |
| **Quand ?** | Aucun binaire n'est exécuté ; les dates de fichier ne prouvent pas un comportement runtime. |
| **Pourquoi ?** | Séparer les formats et les couches de configuration pour éviter de confondre le conteneur, le membre et les données décodées. |
| **Comment ?** | Identifier le format, parser les headers, localiser HCFG, appliquer le XOR avec la clé extraite puis vérifier le CRC32. |

### Code Python : vérifier le payload HCFG

```python
import zlib


def decode_hcfg(payload: bytes, key: int, expected_crc32: int) -> bytes:
    decoded = bytes(value ^ key for value in payload)  # XOR octet par octet
    actual_crc32 = zlib.crc32(decoded) & 0xffffffff   # CRC32 non signé
    if actual_crc32 != expected_crc32:
        raise ValueError("CRC32 invalide : configuration non vérifiée")
    return decoded
```

1. `payload` contient uniquement les octets chiffrés, pas le ZIP ni le fichier complet.
2. `key` est la clé extraite du header HCFG ; elle ne doit pas être devinée.
3. Le XOR est réversible, mais ne suffit pas : le CRC32 confirme que le payload décodé est cohérent.
4. Le résultat reste une donnée à parser, jamais un programme à exécuter.

### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | **CORRECT confirmé par le GM : 24/24** | Tentative `16c44a92-3d74-45d2-92c1-846c93ee8677`, `evidence.zip`, 10 238 octets, SHA-256 `9d7a0aee73c18b68c60bb8b8785ec1a6407ca54f9ae7c2df0d0890adcc37d777`, PoC `table-manners-2026-10-18-v1-static-aes-cli` |
| Time Trial | Aucun essai officiel retrouvé | Les valeurs éventuellement affichées dans le brouillon ne sont pas associées à un `attempt_id` ni à un verdict serveur |
| Mastery | Pas de tentative officielle retrouvée | Les 48 champs du brouillon sont des résultats locaux ; aucun `ACCEPTED`/`CORRECT` du GM n'est conservé |

La fiche est donc vérifiée pour le Single Solve. Les tableaux Time Trial et Mastery restent documentaires et ne sont pas présentés comme des validations.
