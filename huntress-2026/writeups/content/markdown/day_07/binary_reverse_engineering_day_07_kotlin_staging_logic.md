---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_07_kotlin_staging_logic"
title: "⚙️ Routine Check"
day: 7
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

J’ai rejoué les octets Single, Time et Mastery avec le PoC local, sans réseau et sans exécuter de classe. Je peux soutenir 56/56 pour Time et 112/112 pour les deux ZIP Mastery comme résultats calculés ; je ne les transforme pas en verdict Mastery faute de reçu serveur local.

#### CHEATSHEET



```bash
sha256sum evidence.zip
unzip -Z1 evidence.zip
unzip -p evidence.zip d07--sample.jar | jar tf -
unzip -p evidence.zip d07--sample.jar | strings -a | grep -E '\.kotlin_module|Lkotlin/Metadata;|HCFG'
```



## EXPERT

#### Objectif

Le prompt demande de reconnaître un JAR Kotlin et de comprendre ce que le spécimen d07 prépare. Les preuves permettent d’identifier le conteneur Kotlin et d’extraire une configuration HCFG. Elles ne démontrent pas l’exécution des coroutines ni la reconstruction sémantique complète de leur machine à états.

#### Identifier le JAR Kotlin

Le PoC conserve le JAR complet pour son SHA-256, inspecte les membres et vérifie deux marqueurs : un fichier .kotlin_module et une classe dont le constant pool contient Lkotlin/Metadata;. Il parse ensuite les entrées CONSTANT_Utf8 des fichiers .class. Aucun bytecode n’est lancé.

#### HCFG dans le constant pool

Les constantes UTF-8 d’au moins 80 caractères appartenant à l’alphabet Base64 sont décodées. Le candidat n’est retenu que si le bloc commence par HCFG, si la longueur little-endian est cohérente, si le XOR donne un payload UTF-8 et si le CRC32 correspond. Le JSON doit être unique et contenir les champs attendus.



```python
import json
import zlib

def decode_hcfg(record: bytes) -> tuple[int, dict]:
    if record[:4] != b"HCFG":
        raise ValueError("Magic HCFG absente")
    version = record[4]
    key = record[5]
    length = int.from_bytes(record[6:8], "little")
    expected_crc = int.from_bytes(record[8:12], "little")
    payload = record[12:12 + length]
    if len(payload) != length:
        raise ValueError("Payload tronqué")
    clear = bytes(value ^ key for value in payload)
    if (zlib.crc32(clear) & 0xffffffff) != expected_crc:
        raise ValueError("CRC32 invalide")
    return version, json.loads(clear.decode("utf-8"))
```



Explication pas à pas :

1. Les octets 0 à 3 identifient HCFG.
2. L’octet 4 est la version ; l’octet 5 est la clé XOR.
3. Les octets 6 à 7 donnent la longueur little-endian.
4. Les octets 8 à 11 contiennent le CRC32 little-endian du payload décodé.
5. Le XOR est appliqué octet par octet ; le JSON n’est parsé qu’après validation du CRC.

#### Résultats spécifiques d07

| Mode / set | SHA-256 du membre d07 | Format | Campaign | Domain | Mutex | CRC32 | Version |
| --- | --- | --- | --- | --- | --- | --- | ---: |
| Single | 13238011183076ed4d2c689f4e46d51a95c895b5c45bd2a374dcaed75de7959b | JAR | BR07-000 | node-000.day07.example.invalid | Global\HuntressBR07_000 | 0xcf3ea232 | 1 |
| Time Trial | 11dbb9528cf20e34c8a2af9f540c83230f58de1cbeb9c11ff2a792d9d6e7a4a8 | JAR | BR07-004 | node-004.day07.example.invalid | Global\HuntressBR07_004 | 0x32364a09 | 1 |
| Mastery set1 | a0def379f0da44b0dd1e4f1c8aa526f0b3a58ec4f648eda2f638f3ef6f33804f | JAR | BR07-005 | node-005.day07.example.invalid | Global\HuntressBR07_005 | 0x9610b2b7 | 1 |
| Mastery set2 | 11dbb9528cf20e34c8a2af9f540c83230f58de1cbeb9c11ff2a792d9d6e7a4a8 | JAR | BR07-004 | node-004.day07.example.invalid | Global\HuntressBR07_004 | 0x32364a09 | 1 |

Les domaines .example.invalid et les URL extraites sont des indicateurs statiques ; ils ne sont pas contactés. Les campagnes changent selon la livraison : les valeurs ne sont pas mutualisées.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un bundle de sept jours d’artefacts, dont un JAR Kotlin portant une configuration HCFG. |
| **Qui ?** | Le conteneur JAR, les classes Kotlin et les constantes UTF-8 du constant pool. |
| **Où ?** | Dans .kotlin_module, Lkotlin/Metadata; et les constantes Base64 des fichiers .class. |
| **Quand ?** | Pendant l’analyse statique, après le hash et avant toute interprétation du JSON. |
| **Pourquoi ?** | Identifier le staging embarqué sans exécuter la coroutine ni confondre un littéral Base64 avec une configuration valide. |
| **Comment ?** | Hash, inventaire ZIP, parsing classfile, filtrage Base64, décodage HCFG, XOR, CRC32 et JSON. |

#### Validation et limites

| Mode | Tentative | Résultat conservé |
| --- | --- | --- |
| Single Solve | Reçu WSL owned:3b3257a74d47e9e7f7b6 | CORRECT au niveau challenge ; rejeu local 56/56 |
| Time Trial | 5943e83d-4c14-40a5-b86f-643e99e069da | CORRECT ; rejeu local 56/56 |
| Mastery | 3160d537-e905-4a64-9165-035bf1ed410e | LOCAL_REPLAY_OK 112/112 ; aucun verdict Game Master archivé |

La reconstruction du state machine Kotlin reste hors de portée des preuves disponibles. Aucun bytecode n’est exécuté et aucune soumission réseau n’est effectuée.