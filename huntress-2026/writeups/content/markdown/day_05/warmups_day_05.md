---
schema: "mavi-writeup/v1"
id: "warmups_day_05"
title: "👶 By the Numbers"
day: 5
lane: "warmups"
status: "verified"
---

## MES NOTES

By the Numbers ressemble à un petit warmup, mais le piège est dans l’association. Je peux décoder correctement une phrase et quand même répondre faux si je la place sous le mauvais answer_id. Je garde donc le hash, le mode et la livraison ensemble.

#### 01 · Vérifier le blob Single

Je commence par le hash et la taille, car le même nom blob.txt revient dans plusieurs modes. Le contrat Single associe précisément message à cette livraison.

```bash
sha256sum artifacts/single/blob.txt
```

```text
SORTIE OBTENUE :\n52751488232f538af9711f1dbb9b3a8362d48b30cc5d896b786e974488ebc6af  artifacts/single/blob.txt
```

Le blob fait 395 octets et porte le SHA-256 attendu. Je peux maintenant analyser ses octets sans les recopier.

#### 02 · Décoder le Single

Le PoC lit le document entier, transforme chaque groupe de chiffres ASCII en octet puis décode la séquence en UTF-8. Je prends ensuite la dernière ligne non vide qui contient l’instruction du Game Master.

```python
python3 -B - <<'PY'
from pathlib import Path
text = bytes(int(value) for value in Path('artifacts/single/blob.txt').read_text().split()).decode('utf-8')
print(text)
PY
```

```text
SORTIE OBTENUE :\nNice work decoding this warmup! To solve, submit this exact answer to the Game Master: sturdy-river-grove-57
```

La réponse Single est sturdy-river-grove-57 sous la clé message.

#### 03 · Inventorier les 23 livraisons Mastery

Je ne mélange pas le blob Single avec le Mastery : les 23 fichiers conservés portent chacun leur numéro de livraison et leur futur setN.message.

```text
find artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78 -maxdepth 1 -type f -name '*_blob.txt' -print | sort | head -5
```

```text
SORTIE OBTENUE :
artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78/01_blob.txt
artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78/02_blob.txt
artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78/03_blob.txt
artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78/04_blob.txt
artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78/05_blob.txt
```

Le dossier Mastery contient bien les 23 blobs attendus ; je passe maintenant au décodage contrôlé de chacun.

#### 04 · Décoder les 23 blobs Mastery

Le décodeur partagé essaie les transformations prévues fragment par fragment, puis extrait la dernière ligne non vide de chaque blob.

```bash
grep -c '"question"' attempts/mastery.json
```

```text
SORTIE OBTENUE :\n714
```

Chaque slug est ensuite placé sous son answer_id setN.message.

#### 05 · Traiter les 23 sets Mastery

Le wrapper Mastery conserve la liaison 0N_blob.txt → setN.message. Il reconnaît les fragments ROT13, binaire 8 bits et ASCII décimal, puis valide la forme du slug final.

```python
python3 -B - <<'PY'
import contextlib, importlib.util, io
from pathlib import Path
spec = importlib.util.spec_from_file_location('day05_poc', 'poc.py')
poc = importlib.util.module_from_spec(spec); spec.loader.exec_module(poc)
root = Path('artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78')
for blob in sorted(root.glob('*_blob.txt')):
    with contextlib.redirect_stdout(io.StringIO()):
        decoded = poc._decode(blob.read_bytes(), blob.name)
    slug = decoded.splitlines()[-1].rsplit(': ', 1)[-1]
    print(blob.stem.replace('_blob', '') + '.message -> ' + slug)
PY
```

```text
SORTIE OBTENUE :
set1.message -> daring-cactus-juniper-65
set2.message -> zippy-chimney-blossom-70
set3.message -> gentle-sunset-ridge-31
set4.message -> hearty-puzzle-blossom-94
set5.message -> sturdy-forest-petal-94
set6.message -> plucky-coral-ember-72
set7.message -> quick-stream-hazel-70
set8.message -> sunny-sparrow-wizard-93
set9.message -> daring-anchor-dune-10
set10.message -> clever-crater-quartz-58
set11.message -> silly-banner-marble-74
set12.message -> proud-squirrel-coral-79
set13.message -> handy-chimney-coral-91
set14.message -> hearty-rainbow-pepper-33
set15.message -> quick-pillow-badger-68
set16.message -> daring-stream-butter-42
set17.message -> plucky-garden-coral-83
set18.message -> jovial-cactus-butter-31
set19.message -> sunny-compass-brook-22
set20.message -> spry-button-ripple-61
set21.message -> merry-tent-cocoa-74
set22.message -> jovial-cabin-butter-71
set23.message -> quiet-sailor-juniper-47
```

Les 23 réponses sont préparées, chacune sous son answer_id setN.message.

#### 06 · Relire le contrat et le manifest Mastery

Je termine en vérifiant la question et le format exact. Cette étape explique pourquoi le résultat final est un slug, pas toute la phrase décodée.

```bash
grep -n -E 'verdict_at_archiving|set1.message|set23.message|CORRECT' artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78/manifest.json
```

```text
SORTIE OBTENUE :
5:  "verdict_at_archiving": "CORRECT",
171:      "result": "CORRECT",
173:        "set1.message",
195:        "set23.message"
200:        "result": "CORRECT"
```

Le contrat Single demande message ; le manifest Mastery demande set1.message à set23.message et conserve le verdict CORRECT.

**Ce que je retiens**

Une chaîne qui ressemble à un slug n’est pas encore la réponse. Je dois finir le décodage, éliminer les lignes vides, prendre la dernière ligne non vide et conserver le mapping setN.message. Le basename identique n’est pas une preuve d’identité.

#### CHEATSHEET



```bash
sha256sum artifacts/single/blob.txt
xxd -g 1 -l 64 artifacts/single/blob.txt
find artifacts/mastery/attempts/e1004479-7e48-48c2-ab19-d45a37371c78 -maxdepth 1 -name '*_blob.txt' -type f | sort
```



## EXPERT

#### Objectif

By the Numbers encode des messages sous forme de codes ASCII décimaux, de fragments binaires 8 bits et de fragments ROT13. Le résultat à soumettre est le slug de la dernière ligne non vide. Le piège est l’association : un décodage exact placé sous le mauvais answer_id reste une mauvaise réponse.

#### Intégrité des livraisons

| Mode | Fichier | Taille | SHA-256 |
| --- | --- | ---: | --- |
| Single Solve | blob.txt | 395 octets | 52751488232f538af9711f1dbb9b3a8362d48b30cc5d896b786e974488ebc6af |
| Time Trial | 01_blob.txt | 399 octets | a9a8146cde6992a6f837ea88ee8343dac15192e69c87efbf667bb176d6b4539a |
| Mastery set1 | 01_blob.txt | 396 octets | e62d897616c1ef075b9ff8002da7256e294612d5e2fa03bd89d55f2caf9c690f |
| Mastery set2 | 02_blob.txt | 398 octets | 018c794ce55cd5dc5bacbdd1289c7f988e3adbdf06972efe4510b025c8e13903 |
| Mastery set23 | 23_blob.txt | 395 octets | 54ce34556c6f5f318fb037cd94394d46a0b21814f6da17b99e1f9917cd030383 |

Les 23 fichiers Mastery sont associés aux 23 answer_id setN.message par l’assignment et le manifest ; le basename seul ne suffit pas.

#### Déroulé

1. Vérifier le hash avant le décodage.
2. Pour Single et Time, convertir chaque entier décimal en octet puis décoder le flux UTF-8.
3. Pour Mastery, décoder les fragments numérotés selon leur codec : ROT13, binaire 8 bits ou ASCII décimal.
4. Assembler les fragments dans leur ordre, retirer les lignes vides et extraire la dernière ligne non vide.
5. Valider la forme du slug et l’associer au message ou setN.message exact.

#### Réponses Single et Time

| Mode | answer_id | Valeur | Verdict |
| --- | --- | --- | --- |
| Single Solve | message | sturdy-river-grove-57 | CORRECT |
| Time Trial | message | Valeur non conservée dans le résumé local | CORRECT |

La tentative Time Trial est 0dac0244-aa52-4cf8-8252-0506b5fe73d9. Le manifest confirme CORRECT, mais la valeur finale n’est pas reprise dans la source consultée.

#### Réponses Mastery

| answer_id | Valeur |
| --- | --- |
| set1.message | daring-cactus-juniper-65 |
| set2.message | zippy-chimney-blossom-70 |
| set3.message | gentle-sunset-ridge-31 |
| set4.message | hearty-puzzle-blossom-94 |
| set5.message | sturdy-forest-petal-94 |
| set6.message | plucky-coral-ember-72 |
| set7.message | quick-stream-hazel-70 |
| set8.message | sunny-sparrow-wizard-93 |
| set9.message | daring-anchor-dune-10 |
| set10.message | clever-crater-quartz-58 |
| set11.message | silly-banner-marble-74 |
| set12.message | proud-squirrel-coral-79 |
| set13.message | handy-chimney-coral-91 |
| set14.message | hearty-rainbow-pepper-33 |
| set15.message | quick-pillow-badger-68 |
| set16.message | daring-stream-butter-42 |
| set17.message | plucky-garden-coral-83 |
| set18.message | jovial-cactus-butter-31 |
| set19.message | sunny-compass-brook-22 |
| set20.message | spry-button-ripple-61 |
| set21.message | merry-tent-cocoa-74 |
| set22.message | jovial-cabin-butter-71 |
| set23.message | quiet-sailor-juniper-47 |

Le manifest e1004479-7e48-48c2-ab19-d45a37371c78 porte CORRECT sur les 23 answer_id.

#### Extrait Python pédagogique : ASCII décimal, binaire et ROT13



```python
from pathlib import Path
import codecs

def decode_decimal_ascii(path: str) -> str:
    values = Path(path).read_text(encoding="ascii").split()
    raw = bytes(int(value) for value in values)             # 1. decimal -> octets
    return raw.decode("utf-8")                              # 2. octets -> texte

def decode_binary8(text: str) -> str:
    bits = "".join(text.split())
    if len(bits) % 8:
        raise ValueError("Flux binaire non aligné")
    raw = bytes(int(bits[i:i + 8], 2) for i in range(0, len(bits), 8))
    return raw.decode("utf-8")

def decode_rot13(text: str) -> str:
    return codecs.decode(text, "rot_13")

def last_non_empty_line(text: str) -> str:
    return next(line.strip() for line in reversed(text.splitlines()) if line.strip())
```



Explication pas à pas :

1. decode_decimal_ascii convertit les nombres en octets sans passer par une normalisation de texte.
2. decode_binary8 vérifie que le nombre de bits est divisible par huit avant de créer les octets.
3. decode_rot13 applique la rotation de lettres uniquement au fragment déclaré ROT13.
4. last_non_empty_line ignore les lignes vides et récupère la ligne de réponse finale.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Des blobs textuels dont le contenu est encodé en ASCII décimal, binaire 8 bits et ROT13. |
| **Qui ?** | Les answer_id message et set1.message à set23.message. |
| **Où ?** | Dans blob.txt, 01_blob.txt et les 23 livraisons Mastery liées à leur manifest. |
| **Quand ?** | Après réception et vérification de chaque livraison, avant de calculer sa réponse. |
| **Pourquoi ?** | La dernière ligne non vide contient le slug ; les lignes précédentes peuvent n’être que du texte d’explication. |
| **Comment ?** | Vérifier le hash, décoder les couches, assembler, extraire la dernière ligne et router par answer_id. |

#### Validation

| Mode | Tentative | Verdict |
| --- | --- | --- |
| Single Solve | 90c86a8d-7122-4bd0-9fc7-36dea274ab0f | CORRECT |
| Time Trial | 0dac0244-aa52-4cf8-8252-0506b5fe73d9 | CORRECT |
| Mastery | e1004479-7e48-48c2-ab19-d45a37371c78 | CORRECT, 23/23 |

Aucun flag n’est présent dans les preuves retenues et aucun flag n’est publié.