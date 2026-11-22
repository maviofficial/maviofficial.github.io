---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_02_cpp_and_pe_orientation"
title: "⚙️ Mangled"
day: 2
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

### À retenir

Identifier le format par les magic bytes, puis lire headers, sections et symboles. Le symbole demandé reste manglé : je ne soumets pas le démangled. Pour le vtable, choisir la classe propriétaire de score, pas le premier symbole RTTI. Décrypter HCFG et vérifier le CRC sur le payload prévu. Ne pas exécuter.

### CHEATSHEET

La séquence fiable est : ZIP → magic bytes → ELF/PE → sections → symboles → HCFG → valeurs. Pour PE, regarder aussi COFF et les imports.

```powershell
Get-FileHash .\evidence.zip -Algorithm SHA256
readelf -h sample.elf
readelf -S sample.elf
readelf -s sample.elf | grep -E 'score|ZTV|ZTI'
objdump -s -j .hcfg sample.elf
```

## EXPERT

### FR · Write-up expert

#### But du challenge

Le bundle contient un spécimen C et un spécimen C++. Le premier sert à faire de la triage ELF classique ; le second sert à reconnaître du C++ compilé, ses symboles manglés, le vtable/typeinfo et une configuration HCFG protégée par XOR avec CRC32. L'analyse reste statique : je ne lance aucun ELF ni PE.

Le point important est de conserver le nom manglé brut. Pour la fonction de score, la réponse demandée est _ZNK15DiscoveryEngine5scoreEPKc, pas une version démanglée du type DiscoveryEngine::score(char const*) const.

#### Ce qui m'aurait fait partir dans le décor

- Se fier à l'extension : .exe ne suffit pas à conclure sur la structure. J'inspecte les magic bytes : 7f 45 4c 46 pour ELF et MZ pour PE.

- Choisir le premier vtable : un PE peut contenir des symboles de runtime, notamment _ZTVSt9type_info. Le vtable pertinent est celui de la classe qui possède la méthode score, _ZTV15DiscoveryEngine.

- Démangler trop tôt : le démanglé aide à comprendre, mais la soumission attend le symbole brut.

- Inventer le CRC : je décode le bloc HCFG, vérifie sa version, sa taille, le XOR et le CRC32 sur le payload exact. Je ne calcule pas un CRC sur tout le fichier.

- Exécuter pour voir : inutile et dangereux. Les headers, sections, COFF/.symtab et données de configuration suffisent.

#### Commandes de triage

```powershell
Get-FileHash .\evidence.zip -Algorithm SHA256
7z l -slt .\evidence.zip
# sous Linux / WSL, après extraction contrôlée :
readelf -h assigned-day01-c.elf
readelf -S assigned-day02-cpp.elf
readelf -s assigned-day02-cpp.elf | grep -E 'score|ZTV|ZTI'
objdump -s -j .hcfg assigned-day02-cpp.elf
```

Le PoC lit les archives en mémoire, vérifie les magic bytes, parse ELF/PE, repère les sections et les symboles, décode HCFG et compare les résultats. Il vérifie aussi les empreintes des deux exécutables avant de répondre.

#### Single Solve : sortie complète

| Champ | Valeur |
| --- | --- |
| c_sha256 | a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b |
| c_marker | BR01-CATALOG-000 |
| c_has_symtab | true |
| c_recover_code | 8100 |
| c_machine | x86-64 |
| cpp_sha256 | e9ca3054b0689f60a9c41a758781fae1406e127e5bfcc866c51f78748fdfd0d7 |
| cpp_format | ELF64 |
| cpp_xor_key | 0x31 |
| cpp_config_crc32 | 0x6149aa00 |
| campaign | BR02-000 |
| domain | node-000.day02.example.invalid |
| url | https://node-000.day02.example.invalid/api/BR02-000 |
| mutex | Global\HuntressBR02_000 |
| has_cpp_vtable | true |
| has_cpp_typeinfo | true |
| mangled_score_symbol | _ZNK15DiscoveryEngine5scoreEPKc |
| vtable_symbol | _ZTV15DiscoveryEngine |

L'archive Single utilisée pour cette lecture a le SHA-256 7c4e11a97d97bda53d42ec4ea8ed096fec210454daaaf24f29329c5b9a418a13. Elle contient assigned!day01-c.elf et assigned!day02-cpp.elf.

#### Mastery : deux familles de spécimens

| Champ | set1 · PE32+ | set2 · ELF64 |
| --- | --- | --- |
| c_sha256 | a0d3aeddb90dccf579e0262704dc7d7c2828121d8cc988f085de169601737b9b | 803b860cb2bcf0046e32dd5ad87fe880371241519f0578b3c93533786b8f9ecd |
| c_marker | BR01-CATALOG-000 | BR01-CATALOG-005 |
| c_recover_code | 8100 | 8105 |
| cpp_sha256 | 1db6cd34482281e61ef34dd5695745b9370549e63a5241afbc7c5f9bda911cfc | 018d4f5fe9eeb93de91d43101effb31e2da31e3606622da433653d35f333e6f5 |
| cpp_format | PE32+ | ELF64 |
| cpp_xor_key | 0x32 | 0x36 |
| cpp_config_crc32 | 0xffdeebbe | 0xe810e785 |
| campaign | BR02-001 | BR02-005 |
| domain | node-001.day02.example.invalid | node-005.day02.example.invalid |
| url | https://node-001.day02.example.invalid/api/BR02-001 | https://node-005.day02.example.invalid/api/BR02-005 |
| mutex | Global\HuntressBR02_001 | Global\HuntressBR02_005 |
| mangled_score_symbol | `.text$_ZNK15DiscoveryEngine5scoreEPKc` | `_ZNK15DiscoveryEngine5scoreEPKc` |
| vtable_symbol | `.rdata$_ZTV15DiscoveryEngine` | `_ZTV15DiscoveryEngine` |
| imports | KERNEL32.dll, msvcrt.dll | — |

La tentative Mastery officiellement validée est `ecb73609-2ee9-4b9a-a6f3-a106fd2db0b6`. Les deux artefacts attribués à cette tentative portent les SHA-256 `8c78c4eaa6235a25e4b3f033b6e5d562c0d321889fd0a4459be723158479d1ca` et `9b07769d1bc97535a8a1294ba506ca666845937ae2cc1fb4d232ba1bc9d37815`. Le PoC V14 a corrigé la sélection des symboles PE/COFF ; le Game Master a alors répondu `CORRECT`. Pour le set1 PE32+, les réponses acceptées sont les alias COFF qualifiés par section `.text$_ZNK15DiscoveryEngine5scoreEPKc` et `.rdata$_ZTV15DiscoveryEngine`. Pour le set2 ELF64, les symboles Itanium bruts restent `_ZNK15DiscoveryEngine5scoreEPKc` et `_ZTV15DiscoveryEngine`.

Conclusion : la difficulté n'est pas de faire tourner le binaire : c'est de relier format, section, symbole, classe C++ et configuration à la bonne livraison. Le lot Mastery a été validé par CORRECT.

#### Les cinq questions + la méthode

| Question | Réponse fondée sur l'artefact |
| --- | --- |
| **Quoi ?** | Un bundle avec un exécutable C ELF et un spécimen C++ dont le format varie entre PE32+ et ELF64. |
| **Qui ?** | La classe C++ `DiscoveryEngine`, sa méthode `score`, son vtable et son RTTI. |
| **Où ?** | Dans les headers, `.huntress`, `.symtab`, `.text`, `.hcfg` et, pour PE, les symboles COFF qualifiés par section. |
| **Quand ?** | Aucun comportement runtime n'est nécessaire ; les timestamps d'archive ne prouvent pas une exécution. |
| **Pourquoi ?** | Distinguer format, symbole applicatif, vtable de la classe et configuration décodée sans confondre les symboles du runtime. |
| **Comment ?** | Triage statique, parsing des headers/sections/symboles, XOR du payload HCFG puis contrôle CRC32 sur la plage exacte. |

#### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | Analyse locale documentée ; verdict GM individuel non retrouvé | Archive `evidence.zip`, SHA-256 `7c4e11a97d97bda53d42ec4ea8ed096fec210454daaaf24f29329c5b9a418a13` et sorties du cours Mangled |
| Time Trial | Aucune tentative démontrée | Aucun `attempt_id`, hash d'artefact ou verdict Time Trial retrouvé ; aucune valeur Single/Mastery n'est réutilisée |
| Mastery | **CORRECT confirmé par le GM** | Tentative `ecb73609-2ee9-4b9a-a6f3-a106fd2db0b6`, PoC V14 et deux SHA-256 ci-dessus |

Le point qui a débloqué le Mastery n'était pas un nouveau décodage du binaire : c'était la sélection exacte des symboles PE/COFF. Le set1 PE32+ exige les noms qualifiés par section ; réutiliser les noms ELF bruts provoquait le refus.
