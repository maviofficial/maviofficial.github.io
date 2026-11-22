---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_05_rust_runtime_shapes"
title: "⚙️ Rust Belt"
day: 5
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

Rust Belt est le challenge où je dois résister à l’envie de lancer le binaire pour voir ce qu’il fait. Je garde le raisonnement par couches : archive, format, signature Rust, bloc HCFG, puis réponse rattachée à la bonne livraison.

#### 01 · Fixer l’identité des trois livraisons

Je commence par les empreintes parce que Single, delivery 1 et delivery 2 portent des fichiers proches mais pas interchangeables. Le SHA-256 me donne le lien entre l’archive, le PoC et le set de réponses.

```bash
sha256sum artifacts/single/evidence.zip \
+artifacts/mastery/attempts/08efd804-354b-4681-a575-af24749ee743/01_evidence.zip \
+artifacts/mastery/attempts/08efd804-354b-4681-a575-af24749ee743/02_evidence.zip
```

```text
SORTIE OBTENUE :
7735cc0254a9665fe465af53400aec47f7d59c089488e3b95fb454c556fd2958  artifacts/single/evidence.zip
ced8ad3a13290dec67441fd598cfeadd1df6c1959c2de70884174d535572727f  artifacts/mastery/attempts/08efd804-354b-4681-a575-af24749ee743/01_evidence.zip
61761604c1a69d959c6a7b6c1f0302311d388eae46ab4eb9f88aa1b2807ae  artifacts/mastery/attempts/08efd804-354b-4681-a575-af24749ee743/02_evidence.zip
```

Les trois empreintes sont différentes. Je garde donc le Single, set1 et set2 dans trois contextes séparés.

#### 02 · Repérer d05 sans faire confiance au nom

Je liste les membres avant de chercher Rust. Le but est de montrer que d05 est un membre de l’archive et non un fichier que j’aurais choisi arbitrairement.

```text
python3 -c "import zipfile; [print(name) for name in zipfile.ZipFile('artifacts/single/evidence.zip').namelist()]"
```

```text
SORTIE OBTENUE :
d01--sample.elf ; d02--sample.elf ou d02--sample.exe ; d03--sample.dll ; d03--sample.runtimeconfig.json ; d04--sample.elf ou d04--sample.exe ; d05--sample.elf.
```

Le membre d05--sample.elf apparaît avec les autres spécimens. Je peux ensuite filtrer celui-ci dans le PoC.

#### 03 · Lire le format puis la signature Rust

Le PoC travaille en mémoire : il vérifie la taille, le ZIP, les chemins et les limites, détecte le magic ELF, confirme la machine 0x3e et cherche les marqueurs Rust avant d’accepter le résultat.

```text
7z x -so -pinfected artifacts/single/evidence.zip d05--sample.elf | file -
```

```text
SORTIE OBTENUE :
/dev/stdin: ELF 64-bit LSB executable, x86-64, version 1 (SYSV), statically linked, with debug_info, not stripped
```

Les trois livraisons donnent ELF/x86-64 et des marqueurs Rust cohérents. Rien n’est exécuté : les valeurs viennent des octets et du parseur.

#### 04 · Décoder HCFG et contrôler le CRC

Après le triage, le PoC cherche une occurrence HCFG valide, lit version, clé et longueur little-endian, applique le XOR au payload, décode le JSON UTF-8 puis recalcule le CRC32 sur la portée prévue.

```bash
7z x -so -pinfected artifacts/single/evidence.zip d05--sample.elf | strings -a | grep -E 'HCFG|rustc version|rustc_demangle' | head -10
```

```text
SORTIE OBTENUE :
__rust_end_short_backtrace__rust_begin_short_backtraces      [... omitted  frame ...]
rustc version 1.90.0 (1159e78c4 2025-09-14)
_ZN3std3sys9backtrace10_print_fmt28_$u7b$u7b$closure$u7d$u7d$17h050fc947e6248c95E
_ZN14rustc_demangle2v07Printer10print_path17h9547046b4282927dE
```

Le CRC confirme que le JSON décodé n’est pas seulement une chaîne lisible. La même chaîne de contrôles produit BR05-007 pour set1 et BR05-002 pour set2.

**Ce que je retiens**

Un nom comme sample.elf ne suffit pas. Je veux d’abord le hash, ensuite le magic, ensuite la signature runtime et enfin une configuration dont la longueur et le CRC sont cohérents. Si une livraison change, je recalcule tout et je ne recopie aucune valeur du set précédent.

#### CHEATSHEET



```bash
sha256sum artifacts/single/evidence.zip
unzip -Z1 artifacts/single/evidence.zip
7z x -so -pinfected artifacts/single/evidence.zip d05--sample.elf | file -
7z x -so -pinfected artifacts/single/evidence.zip d05--sample.elf | strings -a | grep -E 'HCFG|rustc version|rustc_demangle' | head -10
```



## EXPERT

#### Objectif

Le prompt demande de reconnaître l’empreinte runtime de Rust dans un ELF 64 bits, puis de valider une configuration HCFG embarquée. Le binaire reste inerte : aucune exécution du spécimen. L’analyse se fait par couches, de l’intégrité du ZIP jusqu’au JSON décodé.

#### Empreintes et divergence Single

| Artefact | Taille | SHA-256 | Interprétation |
| --- | ---: | --- | --- |
| Archive Single locale | 1 915 989 octets | 7735cc0254a9665fe465af53400aec47f7d59c089488e3b95fb454c556fd2958 | Octets réellement disponibles |
| Archive Single référencée dans CherryTree | 1 916 070 octets | 6049e2c8cfdf9de77efbb58b283233edd7101bfb683b45a7f5277e5db4d3e117 | Archive historique absente du chemin local |
| d05 Single local | — | 4ac8f95bcaa5f6738e04ee5051fed2ea3d5a80e5a8a3d4e49295f2739bccc247 | Spécimen ELF Rust |
| d05 Mastery set1 | — | 327450a608b0fb9e40760b7bf22c2782e64f6cd250aac8141710c0816bb03624 | Livraison 1 |
| d05 Mastery set2 | — | 2edfa43c4d287a62b69fa1cdcd8be484e55c316bbaf50946fc6b687c51c1ac33 | Livraison 2 |

La divergence de SHA Single est conservée. La reproduction locale ne devient pas un verdict Game Master.

#### Identifier Rust sans lancer le binaire

Le PoC exige des marqueurs tels que __rust_, rustc/std/core et rustc_demangle, puis vérifie le format ELF et la machine 0x3e. La sortie de strings conserve notamment rustc version 1.90.0 et le symbole rustc_demangle. Le nom sample.elf n’est jamais utilisé comme preuve suffisante.

Les trois spécimens d05 disponibles sont ELF 64 bits x86-64. Les deux livraisons Mastery sont traitées séparément.

#### Décodage HCFG

Le bloc HCFG est validé par sa magie, sa version, sa longueur little-endian, sa clé XOR et son CRC32. Le payload est décodé en UTF-8, puis parsé en JSON. L’objet attendu contient campaign, domain, mutex et url.

| Livraison | Format | Architecture | Campaign connue dans la source |
| --- | --- | --- | --- |
| Single local | ELF | x86-64 | BR05-000 |
| Mastery set1 | ELF | x86-64 | BR05-007 |
| Mastery set2 | ELF | x86-64 | BR05-002 |

Les valeurs exactes domain, mutex, url et CRC32 ne sont pas conservées dans le résumé de preuves consulté ; elles ne sont pas reconstituées par supposition.

#### Extrait Python pédagogique : signature Rust et HCFG



```python
import json
import zlib

def has_rust_fingerprint(blob: bytes) -> bool:
    markers = (b"__rust_", b"rustc version", b"rustc_demangle")
    return all(marker in blob for marker in markers)

def decode_hcfg(payload: bytes, key: int, expected_crc32: int) -> dict:
    clear = bytes(value ^ key for value in payload)       # 1. XOR du payload
    actual = zlib.crc32(clear) & 0xffffffff               # 2. CRC32 non signé
    if actual != expected_crc32:                          # 3. contrôle d'intégrité
        raise ValueError("CRC32 invalide")
    return json.loads(clear.decode("utf-8"))              # 4. parser après validation
```



Explication pas à pas :

1. La fonction de fingerprint cherche trois marqueurs runtime ; elle ne remplace pas l’analyse du header ELF.
2. Le payload HCFG est XORé avec la clé issue du header.
3. Le CRC32 est recalculé sur les octets décodés.
4. Le JSON n’est parsé qu’après le contrôle d’intégrité.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un ensemble de spécimens ELF dont le dernier porte une empreinte Rust et une configuration HCFG. |
| **Qui ?** | Le runtime Rust, ses marqueurs de build/demangling et les données HCFG. |
| **Où ?** | Dans les sections ELF, les chaînes Rust et le bloc HCFG du membre d05. |
| **Quand ?** | Après vérification du hash et du format, avant tout décodage de configuration. |
| **Pourquoi ?** | Distinguer un vrai binaire Rust et valider que la configuration décodée est intègre. |
| **Comment ?** | Hash ZIP, inventaire, parse ELF, marqueurs Rust, lecture HCFG, XOR, CRC32 et JSON UTF-8. |

#### État réel des modes

| Mode | État documenté |
| --- | --- |
| Single Solve | 40 champs reproduits localement ; archive locale différente du SHA CherryTree ; aucun submit HTTP conservé |
| Time Trial | Assignment, answer_id, artefact et verdict absents ; run_for_time_supported=false dans le catalogue local |
| Mastery | 80 champs calculés sur deux livraisons ; manifest classé exception ; aucun CORRECT/ACCEPTED démontré |

Aucun flag n’est publié. La fiche ne transforme pas une reproduction locale ou une exception d’archivage en réussite Game Master.