---
schema: "mavi-writeup/v1"
id: "binary_reverse_engineering_day_04_go_runtime_fingerprints"
title: "⚙️ Go Fish"
day: 4
lane: "binary-reverse-engineering"
status: "reconstructed"
---

## MES NOTES

Je pars des octets exacts et je vérifie d’abord l’archive avant de lire les membres. Dans le Single WSL, je vois cinq fichiers : le d01 ELF de contrôle, d02, d03 avec son runtimeconfig et d04. Pour Go Fish, je retiens les sections Go puis HCFG : le format et l’architecture viennent de l’en-tête, tandis que campaign, domain, mutex et url ne sont gardés qu’après validation du CRC32 du JSON décodé. Je conserve les deux deliveries Mastery séparément, car d04 change de variant et de conteneur. Je distingue aussi ma reproduction locale du verdict historique : Time et Mastery ont un result=CORRECT dans leurs manifests, alors que le Single n’a pas de submit archivé.

#### CHEATSHEET



```powershell
Get-FileHash evidence.zip -Algorithm SHA256
unzip -l evidence.zip
readelf -h d04--variant-000.elf
readelf -SW d04--variant-000.elf
readelf -Ws d04--variant-000.elf
```



## EXPERT

#### Objectif et périmètre

Go Fish demande d’identifier un binaire Go à partir de ses empreintes de build/runtime, puis d’extraire une configuration HCFG uniquement après vérification de sa structure. Le bundle mélange quatre familles de preuves : un ELF d’orientation d01, un ELF HCFG d02, un PE32_CLI d03 avec son runtimeconfig JSON, et le binaire Go d04.

Aucun ELF ou PE n’est exécuté. Le PoC parcourt les membres ZIP en mémoire, vérifie les empreintes, puis analyse les headers, sections, symboles et données structurées.

#### Artefacts et empreintes

| Variante | Archive | Taille | SHA-256 |
| --- | --- | ---: | --- |
| Single | evidence.zip | 852 723 octets | 7c99f149a6aeebecdee3f614cbbc24d9d762c819033a3a3b26a0b31a1fd19fdf |
| Time Trial | 01_evidence.zip | 852 137 octets | 43a3e807f5a2e996164868148a4ab6d51f572eafcc87e38144a2e86562aeb20b |
| Mastery set1 | 01_evidence.zip | 852 665 octets | 93537bddeb841b4b712483d4a1c484bdede885532d3d141cd356e850929ebafd |
| Mastery set2 | 02_evidence.zip | 985 781 octets | a7630c86ca22c9173a2b8624dad91f2cd792d57898b72dbea7534a0ffe8879b2 |

Le membre d04 est le spécimen Go. Dans le Single, il s’agit d’un ELF de 1 867 924 octets, SHA-256 d5aa218b11ca0d94d7186c01a0eae9547ba88a0ec93f61ae2c1e9f964512182f.

#### Méthode d’analyse

1. Vérifier le SHA-256 du ZIP attribué, puis énumérer ses membres dans l’ordre du central directory.
2. Identifier chaque membre par ses octets et ses structures, pas par son extension.
3. Pour d04, rechercher les sections .go.buildinfo et .gopclntab ainsi que la signature Go buildinf: dans .go.buildinfo. C’est cette combinaison qui distingue le binaire Go d’un ELF générique.
4. Lire le champ Machine de l’en-tête pour distinguer l’architecture et le conteneur ELF ou PE.
5. Rechercher le bloc HCFG, lire sa version, sa clé, sa longueur et son CRC32 little-endian, appliquer le XOR, vérifier le CRC puis parser le JSON UTF-8.
6. Relier chaque résultat à l’answer_id et au set explicitement fournis. Les valeurs set1 et set2 ne sont jamais déduites de l’ordre des fichiers.

#### Ce que contient HCFG

Le parseur n’accepte pas une simple chaîne qui ressemble à une configuration. Il exige une structure cohérente : magic, version, longueur, clé, payload, CRC32, puis JSON contenant campaign, domain, mutex et url. Le runtimeconfig JSON de d03 sert à l’empreinte d03_artifact_sha256_2 ; ce n’est pas la configuration HCFG de d04.

#### Résultats d04

| Mode | Format / architecture | Campaign | Domain | CRC32 | Verdict archivé |
| --- | --- | --- | --- | --- | --- |
| Single | ELF / x86-64 (0x3e) | BR04-000 | node-000.day04.example.invalid | 0x2b747600 | Reproduction locale seulement |
| Time Trial | ELF / x86-64 (0x3e) | BR04-003 | node-003.day04.example.invalid | 0x53bcb283 | CORRECT |
| Mastery set1 | ELF / x86-64 (0x3e) | BR04-006 | node-006.day04.example.invalid | 0xdae5ff06 | CORRECT |
| Mastery set2 | PE / x86-64 (0x8664) | BR04-002 | node-002.day04.example.invalid | 0xcd2bf33d | CORRECT |

Les domaines et URLs en example.invalid sont des données synthétiques du challenge : ils ne sont pas contactés. Le changement ELF → PE en set2 montre pourquoi l’extension ne peut pas servir de preuve.

#### Extrait Python pédagogique : XOR et CRC32



```python
import json
import zlib

def decode_hcfg(payload: bytes, key: int, expected_crc32: int) -> dict:
    decoded = bytes(value ^ key for value in payload)  # 1. XOR octet par octet
    actual = zlib.crc32(decoded) & 0xffffffff          # 2. CRC32 non signé
    if actual != expected_crc32:                       # 3. vérifier l'intégrité
        raise ValueError("CRC32 invalide")
    return json.loads(decoded.decode("utf-8"))        # 4. parser le JSON validé
```



Explication pas à pas :

1. Le payload doit contenir les octets HCFG chiffrés, pas l’archive ZIP entière.
2. Le XOR est appliqué octet par octet avec la clé lue dans le header.
3. Le CRC32 est recalculé sur les octets décodés ; s’il diffère, la configuration est rejetée.
4. Le JSON n’est parsé qu’après validation. Le snippet explique le mécanisme ; il ne remplace pas le PoC complet.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un bundle de quatre spécimens, dont un binaire Go avec configuration HCFG. |
| **Qui ?** | Le runtime Go, ses métadonnées de build, les headers ELF/PE et la configuration embarquée. |
| **Où ?** | Dans .go.buildinfo, .gopclntab, les headers et sections, puis le bloc HCFG du membre d04. |
| **Quand ?** | Pendant l’analyse statique, après vérification des empreintes et avant toute interprétation de la configuration. |
| **Pourquoi ?** | Distinguer le vrai binaire Go et sa configuration d’un simple fichier ELF, d’un PE .NET ou d’un runtimeconfig. |
| **Comment ?** | Empreinte ZIP, parsing des membres, détection des sections Go, lecture du header, décodage XOR, contrôle CRC32 et parsing JSON. |

#### Validation et limites

| Mode | Tentative | Résultat |
| --- | --- | --- |
| Single Solve | 693c9eaa-5cfb-4010-a146-6c7ec82c92db | 32 champs reproduits localement ; aucun submit Game Master Single archivé |
| Time Trial | 78f00ee2-b41f-41d7-bcf5-58a8c3a88b1d | 32 answer_id, CORRECT dans le manifest |
| Mastery | 2243349a-c0f4-4f8b-9e33-984e4d5c5beb | 64 answer_id répartis entre set1 et set2, CORRECT dans le manifest |

Trois autres tentatives Time Trial sont également archivées CORRECT. Aucun flag n’est présent dans les preuves retenues et aucun flag n’est publié.