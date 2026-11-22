---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_04_picture_this"
title: "🔎 Picture This"
day: 4
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

Je pars toujours des octets réellement attribués. Je vérifie le conteneur, puis le membre demandé, et je sépare la structure JPEG lue dans le SOF des métadonnées optionnelles. Je ne transforme pas une réponse dérivée en flag quand aucun flag n'est conservé avec une provenance complète.

#### CHEATSHEET



```python
from pathlib import Path
raw = Path("evidence-note.txt").read_bytes()
len(raw)
raw[:16].hex()
raw.startswith(bytes.fromhex("efbbbf"))
```



## EXPERT

#### Objectif

Picture This mélange des notes texte et des photographies JPEG. Le Single demande les dimensions de camera-001.jpg ; Time Trial et Mastery demandent aussi le nom, la taille, les empreintes et le préfixe binaire d’evidence-note.txt. Les ZIP Mastery contiennent deux ZIP internes.

Le point central est de lire les propriétés structurelles dans les octets : les dimensions sont prises dans le marqueur JPEG SOF, pas déduites du nom de fichier ni d’un champ EXIF de présentation.

#### Artefacts et empreintes représentatifs

| Variante | Artefact | Taille | SHA-256 |
| --- | --- | ---: | --- |
| Single | metadata-day-04-evidence.zip | 1 698 octets | 27bf2675d0c7e6cbd642180cfb8edd38157f75de3c09f5001d5623487c821ba6 |
| Time Trial | 01_metadata-day-04-evidence.zip | 1 881 octets | 297094a695c286b2e5cee83bccf5407cfa664f7b2412d2e1e1e057c53dde4287 |
| Mastery | 01_metadata-forensics-day-04-picture-this-mastery.zip | 4 060 octets | 17d12cdf4760eea2d940b6739b67998e6eb785b1f1486e4921c2feec8fe47d07 |

La note extraite du ZIP Time fait 33 octets. Son SHA-256 pour l’attempt 3aeb4c84 est 2b7f6969cefc9af6a32097cc6bcd0ba42dd0abd0de82551f191b7f1678f303d2. Le JPEG camera-001.jpg fait 3 025 octets et son SHA-256 est bc79a152e217a8e4178a25fcefcaf02dfb2884d37ec4e8881e7d1909a3488318.

#### Méthode

1. Ouvrir le ZIP attribué en mémoire et lire uniquement le membre demandé.
2. Pour evidence-note.txt, conserver les octets bruts : taille, préfixe des 16 premiers octets, MD5, SHA-1, SHA-256 et test BOM UTF-8 sur EF BB BF.
3. Pour le JPEG, vérifier SOI FF D8, parcourir les segments et lire largeur/hauteur dans le premier marqueur SOF cohérent.
4. Pour Mastery, ouvrir les ZIP internes et associer set1/set2 à leur livraison explicite. Ne pas réutiliser une note d’une autre tentative.

#### Résultats Single

| answer_id | Valeur |
| --- | --- |
| d04-jpeg-001-jpeg-sof-dimensions-pixels | 257x146 |

Le SOF est FF C0. Aucun champ EXIF dimensionnel n’est nécessaire pour répondre.

#### Résultats Time Trial — tentative 3aeb4c84-e74a-43b2-9daa-2dd1b8f32359

| answer_id | Valeur |
| --- | --- |
| evidence-note-filename | evidence-note.txt |
| evidence-note-size-bytes | 33 |
| evidence-note-md5 | f1859cbdf94612fbe9540ba3e8b412ac |
| evidence-note-sha1 | 2a70a837dd7067089c124a62de98ea24f4581c4e |
| evidence-note-sha256 | 2b7f6969cefc9af6a32097cc6bcd0ba42dd0abd0de82551f191b7f1678f303d2 |
| evidence-note-magic-prefix-hex-16 | 43617365203736364541343945463435 |
| evidence-note-text-utf8-bom-present | false |
| d04-jpeg-001-jpeg-sof-dimensions-pixels | 257x146 |

Les quatre tentatives Time Trial archivées portent CORRECT ; chaque livraison doit néanmoins être recalculée car le contenu de la note change.

#### Résultats Mastery — tentative a7ee5b05-18cf-4d11-bd7e-ea784b865a5f

| answer_id | Valeur |
| --- | --- |
| set1.evidence-note-filename | evidence-note.txt |
| set1.evidence-note-size-bytes | 33 |
| set1.evidence-note-md5 | 18a3666d070ce110f86eac8561f39cc0 |
| set1.evidence-note-sha1 | 2accae78d5cda42a02de4db1f554d73e20bd09be |
| set1.evidence-note-sha256 | 8cee641479882985eed198f0591a076169a4ad809e3a312381e46cd95812bfe6 |
| set1.evidence-note-magic-prefix-hex-16 | 43617365203441313131304231344144 |
| set1.evidence-note-text-utf8-bom-present | false |
| set1.d04-jpeg-001-jpeg-sof-dimensions-pixels | 257x146 |
| set2.evidence-note-filename | evidence-note.txt |
| set2.evidence-note-size-bytes | 33 |
| set2.evidence-note-md5 | 4009608eafdf6935da7a08da55d89e1e |
| set2.evidence-note-sha1 | e621080c4d428335d9145b7860712c623d16f6ec |
| set2.evidence-note-sha256 | ee6c73d57bc6f2c1dc82b71d1e4507df55c37585d88468d20f34d3338fe14530 |
| set2.evidence-note-magic-prefix-hex-16 | 43617365203646393145433745433741 |
| set2.evidence-note-text-utf8-bom-present | false |
| set2.d04-jpeg-001-jpeg-sof-dimensions-pixels | 257x146 |

Le manifest archive la progression ACCEPTED puis CORRECT. La variante compacte 6bf3cec1-… est également CORRECT et donne 342x201 pour camera-006.jpg et 359x212 pour camera-007.jpg. Une autre tentative est explicitement archivée comme exception ; elle n’est pas comptée comme succès.

#### Extrait Python pédagogique : lire le SOF



```python
from pathlib import Path
import hashlib

SOF = {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
       0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}

def jpeg_sof_dimensions(raw: bytes) -> tuple[int, int]:
    if raw[:2] != b"\xff\xd8":
        raise ValueError("SOI JPEG absent")
    i = 2
    while i < len(raw):
        if raw[i] != 0xff:
            i += 1
            continue
        while i < len(raw) and raw[i] == 0xff:
            i += 1
        if i >= len(raw):
            break
        marker = raw[i]
        i += 1
        if marker in (0xd8, 0xd9, 0x01) or 0xd0 <= marker <= 0xd7:
            continue
        if i + 2 > len(raw):
            break
        size = int.from_bytes(raw[i:i + 2], "big")
        if size < 2 or i + size > len(raw):
            raise ValueError("Segment JPEG invalide")
        if marker in SOF:
            height = int.from_bytes(raw[i + 3:i + 5], "big")
            width = int.from_bytes(raw[i + 5:i + 7], "big")
            return width, height
        i += size
    raise ValueError("Aucun marqueur SOF trouvé")

raw = Path("evidence-note.txt").read_bytes()
print(len(raw), raw[:16].hex(), raw.startswith(b"\xef\xbb\xbf"))
print(hashlib.sha256(raw).hexdigest())
```



Explication pas à pas :

1. Le marqueur SOI confirme que le flux commence comme un JPEG.
2. Le parcours avance segment par segment en utilisant la longueur big-endian.
3. Seuls les marqueurs SOF autorisés donnent la hauteur et la largeur structurelles.
4. Le hash et le test BOM sont calculés sur les octets bruts de la note, sans normalisation de texte.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Des propriétés binaires d’une note et les dimensions structurelles de photos JPEG. |
| **Qui ?** | Les membres evidence-note.txt et camera-001.jpg, puis leurs variantes explicitement associées aux sets. |
| **Où ?** | Dans les ZIP attribués, et dans les deux ZIP internes pour Mastery. |
| **Quand ?** | Avant tout décodage texte qui pourrait retirer un BOM ou normaliser les octets ; pour les images, au parcours des segments JPEG. |
| **Pourquoi ?** | Les noms et les métadonnées de présentation ne prouvent pas la structure réelle du fichier. |
| **Comment ?** | Lire en bytes, hasher le membre, tester EF BB BF, parser le SOF et respecter le mapping set1/set2. |

#### Validation et limites

| Mode | Résultat archivé |
| --- | --- |
| Single Solve | 1/1 CORRECT |
| Time Trial | 4 tentatives CORRECT |
| Mastery | 3 tentatives complètes ACCEPTED puis CORRECT, une variante compacte CORRECT, une tentative exception |

Aucun flag n’est présent dans les manifests Picture This ; aucune valeur de réponse n’est transformée en flag.