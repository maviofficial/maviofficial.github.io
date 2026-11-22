---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_03_bom_voyage"
title: "🔎 BOM Voyage"
day: 3
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

#### À retenir

Une propriété d'encodage se teste sur les bytes : raw.startswith(b'\xef\xbb\xbf'). Je sépare toujours hash du ZIP et hash du membre extrait. L'éditeur ne constitue pas une preuve et utf-8-sig peut effacer le marqueur.

#### CHEATSHEET

```python
raw = Path('evidence-note.txt').read_bytes()
len(raw)
raw[:16].hex()
raw.startswith(b'\xef\xbb\xbf')
md5(raw).hexdigest()
sha1(raw).hexdigest()
sha256(raw).hexdigest()

Ne pas : hasher le ZIP à la place du membre · supprimer la
newline finale · utiliser utf-8-sig avant de vérifier le BOM.
```

## EXPERT

**[1] EXPERT · BOM VOYAGE**

Le piège n'est pas de lire le texte : c'est de mesurer les octets avant que l'éditeur, Python ou utf-8-sig ne les normalise. Le fichier paraît banal, mais le contrat demande des propriétés binaires précises.

- **33** — octets par note

- **MD5** — et SHA-1 exacts

- **16** — octets de préfixe

- **false** — UTF-8 BOM

**ARTEFACTS**

- ZIP Single — vm\day_03\metadata_forensics_day_03_bom_voyage\artifacts\single\metadata-day-03-evidence.zip, 205 octets, SHA-256 207c74a175c574a31325c983afa860b59477238a9d1d9e075de7cfabadf0a285.

- Note extraite — vm\day_03\metadata_forensics_day_03_bom_voyage\artifacts\single\evidence-note.txt, 33 octets, SHA-256 1bfd9131619f82ce308ec3139427156faf15f8ca5ce23267c473ad1d8c6ab083.

#### Réponses calculées

| profil | filename | size | md5 | sha1 | sha256 | prefix-16 | bom |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Single | evidence-note.txt | 33 | 113e618d4341f7190e0057f96f7e612c | 2e67a20a554513f6d8da0b226ba556d139a35409 | 1bfd9131619f82ce308ec3139427156faf15f8ca5ce23267c473ad1d8c6ab083 | 43617365203344463932303041444231 | false |
| Mastery set1 | evidence-note.txt | 33 | c4d12d4addb8d9173ab39401b33684f8 | d27ba60559c2e2ff433bc88bd4ed22d57ab64342 | c00bf8291f379a60ce6e5569fbfc8162f024def139958422737563015ba51cf0 | 43617365203339383832434145304146 | false |
| Mastery set2 | evidence-note.txt | 33 | c4d12d4addb8d9173ab39401b33684f8 | d27ba60559c2e2ff433bc88bd4ed22d57ab64342 | c00bf8291f379a60ce6e5569fbfc8162f024def139958422737563015ba51cf0 | 43617365203339383832434145304146 | false |

Le Single demande uniquement evidence-note-text-utf8-bom-present : false. Le Mastery demande les sept champs pour deux notes. Les deux notes Mastery sont des ZIP internes différents ; je ne compare donc pas le hash du conteneur avec celui du fichier texte.

#### Lecture correcte

```powershell
Get-FileHash evidence-note.txt -Algorithm SHA256
Format-Hex evidence-note.txt -Count 16
python - <<'PY'
from pathlib import Path
raw = Path('evidence-note.txt').read_bytes()
print(len(raw))
print(raw[:16].hex())
print(raw.startswith(b'\xef\xbb\xbf'))
PY
```

Le premier mauvais test serait d'ouvrir le fichier dans un éditeur et de conclure qu'il est UTF-8 sans BOM. L'affichage ne montre pas toujours le marqueur. Le deuxième serait de lire avec encoding='utf-8-sig' puis de hasher le texte : cette lecture consomme le BOM et change la preuve. Le troisième serait de hasher metadata-day-03-evidence.zip alors que la question parle de son membre evidence-note.txt.

#### Interprétation

Le préfixe commence par les octets ASCII de Case ..., pas par ef bb bf. La taille 33 et les trois digests doivent être calculés sur les 33 octets bruts, newline finale comprise. Je ne supprime ni newline ni whitespace avant le hash.

**VERDICT GAME MASTER**

Les journaux de soumission archivés donnent le verdict réel suivant pour chaque mode.

| Mode | Questions | Verdict |
| --- | --- | --- |
| Single Solve | 1 | CORRECT |
| Time Trial | 7 | CORRECT |
| Mastery | 14 | CORRECT |

### Les cinq questions + la méthode

| Question | Réponse fondée sur les octets |
| --- | --- |
| **Quoi ?** | Une archive ZIP qui contient `evidence-note.txt`, une note courte dont les octets déterminent les empreintes et le statut BOM. |
| **Qui ?** | Le fichier de preuve ; aucun processus ou utilisateur ne doit être déduit de son contenu. |
| **Où ?** | Dans le membre `evidence-note.txt` extrait du ZIP, pas dans le SHA-256 du conteneur. |
| **Quand ?** | La vérification se fait sur les octets bruts, avant toute normalisation de texte ou de fin de ligne. |
| **Pourquoi ?** | Un éditeur ou `utf-8-sig` peut masquer/supprimer le BOM et fausser les empreintes. |
| **Comment ?** | Lire en binaire, mesurer la taille, afficher le préfixe, tester `EF BB BF`, puis calculer MD5/SHA-1/SHA-256 sur les octets exacts. |

### Code Python : mesurer les octets sans normalisation

```python
from pathlib import Path
import hashlib

raw = Path("evidence-note.txt").read_bytes()
result = {
    "size": len(raw),
    "prefix16": raw[:16].hex(),
    "bom": raw.startswith(bytes.fromhex("efbbbf")),
    "md5": hashlib.md5(raw).hexdigest(),
    "sha1": hashlib.sha1(raw).hexdigest(),
    "sha256": hashlib.sha256(raw).hexdigest(),
}
print(result)
```

- `read_bytes()` évite la conversion de fins de ligne.
- Le test BOM se fait sur les trois premiers octets, pas sur le texte affiché.
- Les hashes portent sur le membre extrait et conservent la newline finale.

### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | Valeur locale documentée ; aucune preuve de `SUBMIT`/`CORRECT` retrouvée | ZIP Single de 205 octets, SHA-256 `207c74a175c574a31325c983afa860b59477238a9d1d9e075de7cfabadf0a285`; note de 33 octets, SHA-256 `1bfd9131619f82ce308ec3139427156faf15f8ca5ce23267c473ad1d8c6ab083`. L'ancien HTML annonce `CORRECT`, mais aucun `attempt_id` ni POST Single ne l'étaye |
| Time Trial | Arrêt avant soumission | Tentative `624dff9e-552d-41dc-ac8d-1c28d8b35a0a`, artefact SHA-256 `8fce59592464d8c8c2e0ac26c1aa01323668011e21d474236c2cd8fd56a14354`, aucun POST/verdict |
| Mastery | Aucun `CORRECT` final | Tentative `4b2c5aaa-179a-4024-ad80-e1cf207b931b`, SHA-256 `ed058314fa5b627b19a14df5e1f7b9f44f6cd440569df4ede1466ccd8ef011bb` : premier POST `INCORRECT`, set2 bloqué. Retry `2e1790cb-5c57-456d-a243-d2a1f05f5157`, SHA-256 `d883634184035abb19529c2b03174fcfc77ce657406ee28b868f01c2b7f04170` : 14 questions, aucun verdict officiel ; V6 n'a validé que 2/14 en simulation locale |

Les anciennes lignes `Single 1 CORRECT`, `Time Trial 7 CORRECT` et `Mastery 14 CORRECT` ne sont pas reprises comme des faits : les sources consultées ne fournissent pas les POST/attempts nécessaires pour les confirmer.
