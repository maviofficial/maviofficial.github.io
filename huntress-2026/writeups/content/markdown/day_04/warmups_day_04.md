---
schema: "mavi-writeup/v1"
id: "warmups_day_04"
title: "👶 Two of a Kind"
day: 4
lane: "warmups"
status: "reconstructed"
---

## MES NOTES

Aucune note personnelle contemporaine n’est conservée dans la source. Les points ci-dessous sont une synthèse de méthode tirée des preuves : vérifier la livraison exacte, décoder toutes les couches, assembler le message, puis prendre sa dernière ligne non vide. En Mastery, le mapping delivery 1 à 18 doit rester strictement lié à set1.message à set18.message.

#### CHEATSHEET



```bash
sha256sum blob.txt
file blob.txt
xxd -g 1 -l 64 blob.txt
```



## EXPERT

#### Objectif

Two of a Kind demande de décoder un blob attribué et de soumettre le slug indiqué par sa dernière ligne non vide. Single et Time utilisent un flux ASCII binaire sur 8 bits. Mastery contient 18 blobs composés de quatre fragments qui ne sont pas tous encodés de la même façon.

#### Artefacts et empreintes

| Variante | Livraison | Taille | SHA-256 |
| --- | --- | ---: | --- |
| Single | blob.txt | 998 octets | 4958f43368b10c3c430fff8c73a4db9d99de4c02dbcc006909ea7750a57fb851 |
| Time attempt 1809050f | 01_blob.txt | 962 octets | 68fd742d14f721df305046b3e7a05744fee0783f43ffd0a1e2855f0c0f91004c |
| Time attempt 5a70c661 | 01_blob.txt | 989 octets | d52438dafa71b9ced61cf71801af9577852cff79d536c97d2bc9137ca0efda34 |
| Time attempt d179e2ae | 01_blob.txt | 962 octets | 9794b993ed8fdb3315f7ac9267a8647a83c3841ad061d6e77dc7b62d8457a017 |

La livraison Mastery canonique db142787-5d7d-4036-8367-3dcac2d00313 contient les 18 fichiers 01_blob.txt à 18_blob.txt, chacun associé à son setN.message par l’assignment.

#### Méthode de décodage

1. Vérifier taille et SHA-256 sur les octets exacts.
2. Pour Single et Time, regrouper les bits par blocs de huit, convertir chaque bloc en octet puis décoder l’UTF-8.
3. Pour Mastery, traiter séparément les quatre fragments numérotés : fragment 01 en Base64, fragments 02 et 03 en ROT13, fragment 04 en binaire ASCII 8 bits.
4. Assembler le message complet et extraire uniquement la dernière ligne non vide.
5. Vérifier le format : trois mots minuscules séparés par des tirets, puis un tiret et deux chiffres.

#### Réponses Single et Time

| Mode / tentative | answer_id | Valeur | État |
| --- | --- | --- | --- |
| Single 0810a456-d653-4c43-b1b2-659302e8d0e4 | message | witty-starfish-turtle-96 | Reproduction locale ; aucun manifest de submit détaillé |
| Time 1809050f-fff7-46b0-b631-fe5181ee9d8a | message | handy-sprout-onyx-57 | CORRECT |
| Time 5a70c661-563f-411e-8bd9-16abfc2e1a79 | message | snappy-signal-beaver-12 | CORRECT |
| Time d179e2ae-ccb9-4fb7-b08a-f7da7461c56e | message | brisk-river-quill-58 | CORRECT |

#### Réponses Mastery — tentative db142787-5d7d-4036-8367-3dcac2d00313

| answer_id | Valeur |
| --- | --- |
| set1.message | sturdy-tent-laurel-45 |
| set2.message | fancy-blanket-brook-91 |
| set3.message | happy-scooter-petal-11 |
| set4.message | happy-meadow-mosaic-69 |
| set5.message | sturdy-cactus-boulder-37 |
| set6.message | daring-candle-birch-44 |
| set7.message | calm-canyon-tiger-76 |
| set8.message | fancy-signal-onyx-81 |
| set9.message | jaunty-sailor-hazel-37 |
| set10.message | tidy-chimney-onyx-93 |
| set11.message | eager-sparrow-bison-41 |
| set12.message | dapper-lantern-quartz-54 |
| set13.message | proud-sunset-quartz-70 |
| set14.message | spiffy-banner-quartz-90 |
| set15.message | spry-prairie-wizard-78 |
| set16.message | daring-meadow-fern-35 |
| set17.message | speedy-quilt-boulder-56 |
| set18.message | spiffy-cabin-hazel-62 |

#### Extrait Python pédagogique : bits, fragments et dernière ligne



```python
import base64
import codecs

def decode_ascii_bits(text: str) -> str:
    bits = "".join(text.split())
    if len(bits) % 8:
        raise ValueError("Flux binaire non aligné sur 8 bits")
    raw = bytes(int(bits[i:i + 8], 2) for i in range(0, len(bits), 8))
    return raw.decode("utf-8")

def final_non_empty_line(message: str) -> str:
    return next(line.strip() for line in reversed(message.splitlines()) if line.strip())

def decode_mastery_fragment(fragment: bytes, codec: str) -> str:
    if codec == "base64":
        return base64.b64decode(fragment, validate=True).decode("utf-8")
    if codec == "rot13":
        return codecs.decode(fragment.decode("utf-8"), "rot_13")
    if codec == "binary8":
        return decode_ascii_bits(fragment.decode("ascii"))
    raise ValueError("Codec non documenté")
```



Explication pas à pas :

1. decode_ascii_bits retire seulement les séparateurs de présentation, vérifie l’alignement sur huit bits et reconstruit les octets.
2. decode_mastery_fragment applique uniquement le codec déclaré pour le fragment : Base64, ROT13 ou binaire 8 bits.
3. Les quatre fragments sont assemblés dans leur ordre numéroté avant l’extraction de la réponse.
4. final_non_empty_line évite de prendre une ligne de leurre ou une phrase intermédiaire.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un message encodé dont la dernière ligne non vide contient un slug. |
| **Qui ?** | Chaque blob et chaque réponse sont associés à un answer_id ; en Mastery, set1 à set18. |
| **Où ?** | Dans blob.txt pour Single, 01_blob.txt pour Time et les 18 blobs canoniques Mastery. |
| **Quand ?** | Après réception de la livraison exacte et vérification de son hash et de sa taille. |
| **Pourquoi ?** | Une chaîne ressemblante au milieu du texte n’est pas la réponse ; le contrat désigne la dernière ligne non vide. |
| **Comment ?** | Binaire ASCII 8 bits pour Single/Time ; Base64, ROT13 et binaire pour les fragments Mastery ; assemblage puis extraction du slug final. |

#### Validation et limites

| Mode | État |
| --- | --- |
| Single Solve | Localement reproduit ; cache solved, mais aucun submit CORRECT détaillé n’est archivé |
| Time Trial | Trois manifests CORRECT |
| Mastery | 18 answer_id, manifest CORRECT pour la tentative canonique |

Aucune valeur de flag n’est présente dans les preuves retenues ; aucune n’est publiée.