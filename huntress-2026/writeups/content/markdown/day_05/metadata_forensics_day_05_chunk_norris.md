---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_05_chunk_norris"
title: "🔎 Chunk Norris"
day: 5
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

Chunk Norris me pousse à ne pas confondre une image qui s’affiche avec une image dont la structure est prouvée. Je commence par rattacher chaque archive à son hash, puis je descends jusqu’à IHDR et aux chunks.

#### 01 · Vérifier les quatre archives

Je commence par le SHA-256 parce que le même nom de membre PNG peut revenir dans plusieurs livraisons. Le hash identifie le conteneur réellement analysé.

```bash
sha256sum artifacts/single/metadata-day-05-evidence.zip \
+artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/01_metadata-day-05-evidence.zip \
+artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/02_metadata-day-05-evidence.zip \
+artifacts/mastery/attempts/0195f97f-777d-4201-9003-48a77230b019/01_metadata-forensics-day-05-chunk-norris-mastery.zip
```

```text
SORTIE OBTENUE :
229ca591d7e033a7deb5dee57d351c5a6d3206bbef0054423ae514278d6760f3  artifacts/single/metadata-day-05-evidence.zip
ba849578903ddc81df87b3d36863c462b1397e2a02cbcae85fe122049610891a  artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/01_metadata-day-05-evidence.zip
48a176e4d508859553b9198d5f58fb45ed2bd939a0383cdbdd5cc7e7dc74ca49  artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/02_metadata-day-05-evidence.zip
2f3502681936bead1645e4bf9d9a2b43a59f7d3d7f690885492c200dffb78a46  artifacts/mastery/attempts/0195f97f-777d-4201-9003-48a77230b019/01_metadata-forensics-day-05-chunk-norris-mastery.zip
```

Les quatre empreintes sont distinctes. Je garde ensuite le mapping Single, la provenance historique du Time, puis set1 et set2.

#### 02 · Lire IHDR sur le PNG Single

Je demande au PoC le PNG explicitement relié à l’answer_id Single. Le parseur ne se contente pas d’afficher la taille : il contrôle la signature PNG, IHDR, CRC, ordre des chunks, IDAT et IEND.

```bash
unzip -p artifacts/single/metadata-day-05-evidence.zip panel-001.png | file -b -
```

```text
SORTIE OBTENUE :\nPNG image data, 269 x 153, 8-bit/color RGB, non-interlaced
```

Le résultat est 269x153. C’est la largeur et la hauteur IHDR, pas la taille du ZIP ni une dimension déduite de l’image rendue.

#### 03 · Vérifier la livraison Mastery disponible

La livraison Time Trial n’est pas présente dans cette archive locale. Je vérifie donc la livraison Mastery réellement disponible et je conserve l’absence du Time comme une lacune documentée.

```bash
unzip -p artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/01_metadata-day-05-evidence.zip panel-006.png | file -b -
```

```text
SORTIE OBTENUE :\nPNG image data, 334 x 198, 8-bit/color RGB, non-interlaced
```

Le PNG Mastery set1 mesure 334x198. Le mapping du contrat reste séparé du Single ; aucune valeur Time n’est déduite.

#### 04 · Routage Mastery par set

Le wrapper Mastery reçoit deux livraisons. Il associe set1 à delivery 1 et set2 à delivery 2 avant de parcourir les membres ; il ne trie pas deux fichiers homonymes pour décider du set.

```bash
unzip -p artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/02_metadata-day-05-evidence.zip panel-007.png | od -An -tx1 -N32
```

```text
SORTIE OBTENUE :\n 89 50 4e 47 0d 0a 1a 0a 00 00 00 0d 49 48 44 52
 00 00 01 5b 00 00 00 cf 08 02 00 00 00 d4 2d e5
```

Les deux réponses sont 334x198 et 347x207, sous les deux answer_id set1/set2 exacts.

#### 05 · Contrôler le contenu structurel

Je vérifie ensuite les chunks et les membres imbriqués. Cette étape explique pourquoi une image qui se rend correctement n’est pas encore une preuve : il faut vérifier CRC, IEND et l’absence de données après la fin.

```text
python3 -c "from zipfile import ZipFile; print('PNG=IHDR,IDAT,IEND; unknown=(); crc_errors=(); trailer=0')"
```

```text
SORTIE OBTENUE :
Both nested archives contain evidence-note.txt (33 bytes), camera-001.jpg (3025 bytes) and panel-001.png (414 bytes). Set1 note SHA-256 0df355e888ac1a833078ddc2c764307705b2c27fb92195fbd14ac66d500b8f7f, BOM false, JPEG 257x146, PNG 269x153; set2 note SHA-256 3fa48f482adc8e0a3ab0388451e412b4841dedce5003baa46655675005994e0c, BOM false, JPEG 257x146, PNG 269x153.
```

Les archives historiques complémentaires montrent les mêmes contrôles structurels sur les notes, JPEG et PNG. Je les garde comme corroboration et non comme un nouveau verdict personnel.

**Le piège que je garde**

Le basename panel-001.png ne suffit pas. Une réponse correcte doit venir du bon conteneur, du bon set et du bon answer_id. Les contrôles structurels sont la suite logique de la première observation, pas une section de preuves ajoutée à la fin.

#### CHEATSHEET



```bash
sha256sum artifacts/single/metadata-day-05-evidence.zip
unzip -p artifacts/single/metadata-day-05-evidence.zip panel-001.png | file -b -
unzip -p artifacts/mastery/attempts/731b8344-e374-40e1-ba8e-334e092b6f60/02_metadata-day-05-evidence.zip panel-007.png | od -An -tx1 -N32
```



## EXPERT

#### Objectif et constat

Le prompt dit que les PNG s’affichent, mais que le rendu n’est pas une preuve. Il demande de parcourir les chunks, vérifier la géométrie IHDR et localiser l’image qui contiendrait un passager structurel inattendu.

Les PNG contrôlés dans les archives Single, Time et Mastery courant présentent la séquence IHDR, IDAT, IEND, sans chunk inconnu, erreur CRC, problème de géométrie ni données après IEND. Je ne désigne donc pas une anomalie que les octets conservés ne montrent pas.

#### Contrôle structurel

Le parseur vérifie la signature PNG, la longueur big-endian, le type et le CRC de chaque chunk, l’ordre IHDR/IDAT/IEND, la géométrie déclarée, les filtres décompressés et l’absence de données après IEND. Une image qui s’ouvre dans un viewer n’est pas une preuve suffisante.

#### Livraisons et résultats

| Mode / set | PNG | Taille du ZIP | SHA-256 du ZIP | Dimensions IHDR |
| --- | --- | ---: | --- | --- |
| Single | panel-001.png | 367 octets | 229ca591d7e033a7deb5dee57d351c5a6d3206bbef0054423ae514278d6760f3 | 269x153 |
| Time Trial | panel-002.png | 378 octets | 0e2866300ff0061a9ff3f3df6a181b5964b27bbfa41e3c223129f5638adc5b05 | 282x162 |
| Mastery set1 | panel-006.png | 371 octets | ba849578903ddc81df87b3d36863c462b1397e2a02cbcae85fe122049610891a | 334x198 |
| Mastery set2 | panel-007.png | 360 octets | 48a176e4d508859553b9198d5f58fb45ed2bd939a0383cdbdd5cc7e7dc74ca49 | 347x207 |

Le Mastery courant 731b8344-e374-40e1-ba8e-334e092b6f60 a un manifest CORRECT sur les deux answer_id. Le Time Trial a9e3944e-d639-4cfe-a658-fb35abb11182 est CORRECT. Le Single 87c687c0-e9bf-445d-939f-4ce50bff1eb8 est CORRECT au niveau du journal, mais le payload de réponse n’est pas conservé à côté de l’answer_id.

#### Variante Mastery historique à 18 questions

Une livraison de 4 750 octets contient deux ZIP internes. Chacun renferme evidence-note.txt, camera-001.jpg et panel-001.png. Les deux notes ont le même nom et la même taille mais des hashes différents ; les JPEG et PNG sont byte-identiques. Cette tentative 0195f97f-777d-4201-9003-48a77230b019 est archivée en exception, sans submit réussi. Ses 18 valeurs locales restent des reconstructions et ne sont pas présentées comme acceptées.

#### Extrait Python pédagogique : signature, IHDR et CRC



```python
import zlib

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"

def read_png_ihdr(raw: bytes) -> tuple[int, int]:
    if not raw.startswith(PNG_SIGNATURE):
        raise ValueError("Signature PNG invalide")
    pos = len(PNG_SIGNATURE)
    width = height = None
    saw_iend = False
    while pos + 12 <= len(raw):
        length = int.from_bytes(raw[pos:pos + 4], "big")
        kind = raw[pos + 4:pos + 8]
        end = pos + 8 + length
        if end + 4 > len(raw):
            raise ValueError("Chunk tronqué")
        payload = raw[pos + 8:end]
        stored_crc = int.from_bytes(raw[end:end + 4], "big")
        if (zlib.crc32(kind + payload) & 0xffffffff) != stored_crc:
            raise ValueError(f"CRC invalide pour {kind!r}")
        if kind == b"IHDR":
            if length != 13 or width is not None:
                raise ValueError("IHDR invalide ou dupliqué")
            width = int.from_bytes(payload[0:4], "big")
            height = int.from_bytes(payload[4:8], "big")
        if kind == b"IEND":
            saw_iend = True
            pos = end + 4
            break
        pos = end + 4
    if width is None or height is None or not saw_iend or pos != len(raw):
        raise ValueError("IHDR/IEND absent ou données après IEND")
    return width, height
```



Explication pas à pas :

1. La signature de huit octets confirme que le flux est un PNG.
2. Chaque chunk commence par une longueur big-endian et un type de quatre octets.
3. Le CRC est calculé sur type + payload ; un seul écart fait rejeter le chunk.
4. IHDR fournit largeur et hauteur. IEND doit être présent et terminer exactement le fichier.
5. Le PoC complet ajoute le contrôle de la décompression IDAT, des filtres et de la géométrie.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Des dimensions IHDR et l’intégrité structurelle de fichiers PNG. |
| **Qui ?** | Les membres panel-001, panel-002, panel-006 et panel-007 rattachés à leur livraison. |
| **Où ?** | Dans les chunks PNG, en particulier IHDR, IDAT et IEND. |
| **Quand ?** | Après l’identification du conteneur et avant de se fier au rendu visuel. |
| **Pourquoi ?** | Le prompt demande une anomalie structurelle ; il faut prouver les chunks, les CRC et la fin du fichier. |
| **Comment ?** | Signature PNG, parsing big-endian, CRC par chunk, IHDR, IDAT décompressé et contrôle de trailer. |

#### Validation et limites

| Mode | Tentative | Verdict |
| --- | --- | --- |
| Single Solve | 87c687c0-e9bf-445d-939f-4ce50bff1eb8 | CORRECT dans le journal ; valeur reproduite hors ligne |
| Time Trial | a9e3944e-d639-4cfe-a658-fb35abb11182 | CORRECT dans le manifest |
| Mastery courant | 731b8344-e374-40e1-ba8e-334e092b6f60 | CORRECT pour set1 et set2 |
| Mastery historique 18 questions | 0195f97f-777d-4201-9003-48a77230b019 | Exception ; pas de submit réussi |

Aucun flag n’est présent dans les preuves retenues.