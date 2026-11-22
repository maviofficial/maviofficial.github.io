---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_07_seven_zip_no_relation"
title: "🔎 Seven-Zip, No Relation"
day: 7
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

Je ne transforme pas l’état local solved, une reconstruction PoC ou un identifiant owned en flag ou en verdict supplémentaire. Je conserve la valeur 2 comme réponse Single reproduite et je sépare chaque variante dont le manifeste contredit ou ne conserve pas le résultat.

#### CHEATSHEET



```powershell
Get-FileHash -LiteralPath evidence.zip -Algorithm SHA256
unzip -l evidence.zip
```



## EXPERT

#### Objectif

Le challenge demande de compter ce que les archives déclarent, de distinguer l’espace vide des preuves et de trouver le recensement qui ne correspond pas. Il faut rattacher chaque answer_id au bon niveau ZIP, lire les compteurs EOCD et distinguer fichiers, dossiers explicites, dossiers implicites et espace vide.

#### Le piège : enveloppe et ZIP intérieur

Le Single demande le compteur EOCD de evidence-drop-001.zip, pas celui de l’enveloppe metadata-day-07-evidence.zip. L’enveloppe contient un membre ; le ZIP intérieur ciblé déclare deux entrées. Le nombre de membres du parent ne répond donc pas à la question.

#### Inventaire observé

| Niveau | Compteur déclaré | Observation |
| --- | ---: | --- |
| Enveloppe Single | 1/1 | Un membre |
| evidence-drop-001.zip | 2/2 | Deux entrées |
| Enveloppe Time | 5/5 | Cinq entrées |
| evidence-drop Time | 2/2 | Deux entrées |
| Enveloppe Mastery | 2/2 | Deux ZIP de set |
| Chaque archive de set | 5/5 | Cinq entrées |
| Chaque evidence-drop Mastery | 2/2 | Deux entrées |

Les chemins room-01/ et room-02/ sont des dossiers implicites. Aucune entrée de dossier explicite ni aucun fichier vide n’a été observé. Les compteurs EOCD et Central Directory concordent sur les archives contrôlées.

#### Résultats Single

| answer_id | Valeur |
| --- | ---: |
| d07-zip-001-zip-eocd-total-entries | 2 |

Archive Single : 339 octets, SHA-256 160901875ab2ef41499ba2ded8511765a9ae82e00196c6956067836ed7649f2a.

#### Résultats Time Trial — tentative 54527c31-aab3-4d93-a779-ad2670ad8f71

| answer_id | Valeur |
| --- | --- |
| evidence-note-filename | evidence-note.txt |
| evidence-note-size-bytes | 33 |
| evidence-note-md5 | 55eab235c8ef41004cbe4eb881885876 |
| evidence-note-sha1 | cd738e22ad69d38c1d14bcfddad9d59423a5abe0 |
| evidence-note-sha256 | e4051b9a21a6f29c996b4e6e40c0da40fe913a8d572e99b83cefc1c269016642 |
| evidence-note-magic-prefix-hex-16 | 43617365203730414246303935303235 |
| evidence-note-text-utf8-bom-present | false |
| d04-jpeg-001-jpeg-sof-dimensions-pixels | 257x146 |
| d05-png-001-png-ihdr-dimensions-pixels | 269x153 |
| d06-pdf-001-pdf-header-version | 1.4 |
| d07-zip-001-zip-eocd-total-entries | 2 |

Le manifeste Windows de cette tentative porte CORRECT sur les 11 answer_id. La copie WSL du même attempt_id porte exception sans résultat exploitable. La divergence est conservée.

#### Mastery : provenance set1/set2

Les questions set1.* ciblent metadata-day-07-evidence-01.zip ; set2.* ciblent metadata-day-07-evidence-02.zip. Les deux ZIP contiennent des membres homonymes, notamment evidence-note.txt : le nom seul ne suffit pas, et l’ordre d’énumération n’est jamais une preuve.

| Champ commun | set1, tentative locale 48ac6ddd | set2, tentative locale 48ac6ddd |
| --- | --- | --- |
| evidence-note-filename | evidence-note.txt | evidence-note.txt |
| evidence-note-size-bytes | 33 | 33 |
| evidence-note-md5 | b3bf893961ead553325f5c3441355659 | cdefd032a417ac94bbf58701aec9f265 |
| evidence-note-sha1 | f17ccdddd5d48baa91d1bbf7e6edb3b1a5624232 | 534b8fd329701fe2f276c65c20b80dea62982635 |
| evidence-note-sha256 | 5c02f8462126074b7a9bda81f992cbf139ecd657dadc8bdd3b23263761ad4ba5 | a6ee8fe8a023cf4300bebbe21b1416bfe86427f12cfd900a7d85d8c7868ad24e |
| evidence-note-magic-prefix-hex-16 | 43617365204533433933433038383232 | 43617365203130334436373733354643 |
| evidence-note-text-utf8-bom-present | false | false |
| d04-jpeg-001-jpeg-sof-dimensions-pixels | 257x146 | 257x146 |
| d05-png-001-png-ihdr-dimensions-pixels | 269x153 | 269x153 |
| d06-pdf-001-pdf-header-version | 1.4 | 1.4 |
| d07-zip-001-zip-eocd-total-entries | 2 | 2 |

Cinq manifestes Mastery sont archivés en exception. Les 22 valeurs par variante sont des reconstructions locales reproductibles, pas des réponses présentées comme ACCEPTED ou CORRECT.

#### Extrait Python pédagogique : lire l’EOCD du ZIP intérieur



```python
from io import BytesIO
import zipfile

def eocd_total_entries(raw: bytes) -> int:
    signature = b"PK\x05\x06"
    pos = raw.rfind(signature)
    if pos < 0 or pos + 22 > len(raw):
        raise ValueError("EOCD absent ou tronqué")
    entries_on_disk = int.from_bytes(raw[pos + 8:pos + 10], "little")
    total_entries = int.from_bytes(raw[pos + 10:pos + 12], "little")
    comment_length = int.from_bytes(raw[pos + 20:pos + 22], "little")
    if pos + 22 + comment_length != len(raw):
        raise ValueError("EOCD/comment length incohérent")
    if entries_on_disk != total_entries:
        raise ValueError("Archive multi-disque ou compteurs divergents")
    return total_entries

def count_inner_drop(outer_bytes: bytes) -> int:
    with zipfile.ZipFile(BytesIO(outer_bytes)) as outer:
        inner = outer.read("evidence-drop-001.zip")
    return eocd_total_entries(inner)
```



Explication pas à pas :

1. L’EOCD est recherché dans les octets du ZIP ciblé, pas dans le ZIP parent.
2. Les compteurs sont des entiers little-endian.
3. La longueur du commentaire doit terminer exactement le fichier.
4. Le compteur sur disque doit correspondre au total ; les archives multi-disques ou incohérentes sont rejetées.
5. Le ZIP intérieur est extrait en mémoire puis analysé séparément.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Des archives ZIP imbriquées et leurs compteurs EOCD/Central Directory. |
| **Qui ?** | Chaque enveloppe, chaque evidence-drop et les membres rattachés aux answer_id exacts. |
| **Où ?** | Dans les EOCD, Central Directory, Local Headers et les chemins implicites room-01/ et room-02/. |
| **Quand ?** | Après hash de la livraison et avant de compter les membres du mauvais niveau. |
| **Pourquoi ?** | Le nombre de fichiers visibles dans l’enveloppe n’est pas le nombre déclaré par le ZIP intérieur. |
| **Comment ?** | Lire les octets, parser EOCD, vérifier le commentaire, comparer les compteurs et préserver le mapping set1/set2. |

#### Validation et limites

| Mode | Résultat |
| --- | --- |
| Single Solve | CORRECT dans le reçu WSL ; valeur 2 reproduite localement |
| Time Trial | Manifeste Windows CORRECT ; copie WSL du même attempt_id en exception |
| Mastery | Cinq manifestes en exception ; valeurs locales seulement |

Aucun flag n’est conservé. Aucun START, RETRY ou SUBMIT réseau n’a été émis pendant cette reconstruction.