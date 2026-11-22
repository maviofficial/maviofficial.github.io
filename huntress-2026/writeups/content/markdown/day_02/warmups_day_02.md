---
schema: "mavi-writeup/v1"
id: "warmups_day_02"
title: "👶 Half a Turn"
day: 2
lane: "warmups"
status: "verified"
---

## MES NOTES

### À retenir

Le titre « Half a Turn » me fait penser à ROT13. Je dois décoder le blob complet, garder la dernière ligne non vide et conserver l'association exacte entre la livraison et son answer_id. Un texte lisible au milieu du fichier n'est pas forcément la réponse.

### CHEATSHEET

Vérifier l'empreinte avant toute analyse. Le format attendu est strict : trois mots minuscules, des tirets, puis deux chiffres.

```powershell
Get-FileHash .\blob.txt -Algorithm SHA256
py -c "import codecs,pathlib; b=pathlib.Path('blob.txt').read_bytes(); print(codecs.decode(b.decode(),'rot_13'))"
answer = [x.strip() for x in decoded.splitlines() if x.strip()][-1]
```

## EXPERT

### FR · Write-up expert

#### Intention du challenge

Le titre donne le vrai indice : « Half a Turn » et la phrase « Thirteen steps forward » pointent vers ROT13. Le piège est de voir un blob qui ressemble à du Base64 et de s'arrêter au premier décodage lisible. La bonne méthode est de prendre chaque fichier attribué, de supprimer uniquement les séparateurs de présentation, de décoder toutes les couches annoncées, puis de garder la dernière ligne non vide décodée.

Dans le Mastery, il y a huit livraisons indépendantes. Les identifiants de réponse sont set1.message à set8.message. Chaque réponse doit être un slug de trois mots minuscules séparés par des tirets, suivi d'un tiret et de deux chiffres.

#### Réflexion, mauvais tests et pièges

- Mauvaise première pensée : traiter le contenu comme du Base64 pur parce que l'alphabet en contient les caractères. Ce test produit parfois une sortie partiellement lisible, mais il ne valide ni la couche ni l'instruction finale.

- Mauvais test : prendre la première chaîne qui ressemble à un slug. Les blobs contiennent des lignes intermédiaires et la consigne demande explicitement la dernière ligne décodée non vide.

- Piège d'association : les huit fichiers ont le même nom logique, blob.txt. Je lie donc chaque fichier à son setN.message par la livraison officielle, jamais par un tri de noms ou par l'ordre de découverte sur disque.

- Piège de bytes : je ne recopie pas les chaînes dans un script. Je lis les fichiers téléchargés, calcule le SHA-256, puis je décode ces octets exacts.

#### Procédure reproductible

```powershell
Get-FileHash .\01_blob.txt -Algorithm SHA256
py -c "import codecs,pathlib; b=pathlib.Path(r'.\\01_blob.txt').read_bytes(); print(codecs.decode(b.decode(), 'rot_13'))"
```

Pour les variantes Mastery, mon PoC applique le décodage sur le contenu complet. Il ignore les lignes vides uniquement au moment de choisir la sortie. Il valide ensuite le résultat avec une expression régulière du type ^[a-z]+-[a-z]+-[a-z]+-\d{2}$. Cette validation évite de soumettre un texte de diagnostic ou une ligne ROT13 intermédiaire.

```python
raw = path.read_bytes()
decoded = codecs.decode(raw.decode('utf-8'), 'rot_13')
lines = [line.strip() for line in decoded.splitlines() if line.strip()]
answer = lines[-1]
assert re.fullmatch(r'[a-z]+-[a-z]+-[a-z]+-\d{2}', answer)
```

#### Valeurs calculées localement depuis les huit blobs — acceptation partielle

| Answer ID | SHA-256 du blob | Slug à soumettre |
| --- | --- | --- |
| `set1.message` | `1d7aaca3694625f32db3a0ef5ff8ebc08a5b2dca715a9839e5ff31d256803bdf` | lucky-cactus-harbor-18 |
| `set2.message` | `0da793d985756f50391cb119d6f43c003384bec0dce5b003142735cb89bf3d11` | proud-sailor-coral-13 |
| `set3.message` | `32c6342e1dd76bcd955527fae36b89042b26acfd30dab98bf8fbe0740b75ba` | witty-garden-pepper-98 |
| `set4.message` | `b32c95fc5aa2bd40a35899c7af98413d00a4aff688c5abcf403fd13312a30797` | handy-rocket-hazel-66 |
| `set5.message` | `5281eb804e35217bb18ef88c735dbfded08df4266c223c08cd0a9f72dc9b74e5` | spry-sailor-dune-75 |
| `set6.message` | `35e5defd90b25d346859a8a9395f515ff2e9d699e07584bae2cf03b3783e7264` | plucky-compass-flint-49 |
| `set7.message` | `570d8dbe7bdf38e1c07b888eeb7701636180bff3313af59a93521083ea55c2a0` | droll-meadow-wagon-37 |
| `set8.message` | `a229b535b7dc29a87f851ef0a6c9ddb583b89b1f5c4629f06ff92005a0fc11ef` | speedy-crater-hazel-56 |

À retenir : ROT13 est une rotation de 13 caractères, pas une preuve suffisante à elle seule. La réponse est la dernière ligne non vide après décodage complet, et l'association fichier/answer_id reste obligatoire.

#### Les cinq questions + la méthode

| Question | Réponse fondée sur l'artefact |
| --- | --- |
| **Quoi ?** | Un fichier texte attribué par le GM, dont le contenu est encodé en ROT13. |
| **Qui ?** | Le message du challenge ; aucune identité ou exécution de programme n'est à déduire. |
| **Où ?** | Dans la dernière ligne non vide du texte après décodage complet. |
| **Quand ?** | Les valeurs changent à chaque tentative ; chaque hash et réponse restent liés à son `attempt_id`. |
| **Pourquoi ?** | « Half a Turn » et « Thirteen steps forward » donnent l'indice ROT13 ; le premier texte lisible peut être un leurre. |
| **Comment ?** | Lire les octets, vérifier le SHA-256, décoder ROT13, retirer les lignes vides puis valider le format du slug. |

#### Code Python minimal expliqué

```python
from pathlib import Path
import codecs
import re


def solve_blob(path: str) -> str:
    raw = Path(path).read_bytes()                 # 1. conserver les octets attribués
    decoded = codecs.decode(raw.decode("utf-8"), "rot_13")  # 2. appliquer ROT13
    lines = [line.strip() for line in decoded.splitlines() if line.strip()]  # 3. ignorer le vide
    if not lines:
        raise ValueError("Aucune ligne décodée")
    answer = lines[-1]                            # 4. la dernière ligne non vide est la consigne
    if not re.fullmatch(r"[a-z]+-[a-z]+-[a-z]+-\\d{2}", answer):  # 5. valider le format
        raise ValueError("Slug inattendu")
    return answer
```

Le script ne choisit pas la première chaîne lisible et ne réécrit pas le blob. Le SHA-256 est calculé avant le décodage, sur les octets réellement téléchargés.

#### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | **CORRECT confirmé par le GM** | Tentative `cba101cf-c206-4d94-a3a8-189298e435dc`, fichier `blob_1.txt`, 108 octets, SHA-256 `0698182543e3a96a86452235b5ae4479c097aa994079b98e9306547627520c7c`, réponse `plucky-clock-flint-94` |
| Time Trial | **CORRECT confirmé par le GM** | Tentative `5ccf2061-e843-4ba0-84b3-255609edabf5`, `01_blob.txt`, SHA-256 `b52175c26846fe9cd6d6fd5dc0ed68c2ec265233e90ff6bb10e237e6ca609297`, réponse `daring-chimney-cocoa-42`, PoC `half-a-turn-day02-v2-rot13-zip-mastery-trace` |
| Mastery | Acceptation partielle ; tentative expirée avant le verdict final | Tentative `aacf8785-3fba-4318-9f2d-13abce1a9ff3`, huit `setN.message`, échéance `2026-10-14T18:43:52.865Z`. Sets 1–3 : `ACCEPTED`. Aucun `CORRECT` final ; échec de transport/timeout, pas une preuve que le décodage était faux |

Les valeurs set4 à set8 restent des calculs locaux : elles ne sont pas marquées `ACCEPTED`. Je ne transforme pas l'acceptation partielle en victoire Mastery.
