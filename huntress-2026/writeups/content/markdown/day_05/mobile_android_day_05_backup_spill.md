---
schema: "mavi-writeup/v1"
id: "mobile_android_day_05_backup_spill"
title: "📱 Backup Spill"
day: 5
lane: "mobile-android"
status: "blocked"
---

## MES NOTES

Je ne commence pas par installer Backup Spill. Je commence par ouvrir l’APK comme une archive et par vérifier les trois livraisons. Le puzzle est dans les données embarquées, pas dans une exécution nécessaire de l’application.

#### 01 · Fixer les trois APK Mastery

Je commence par les empreintes parce que chaque APK correspond à un set différent. Je ne mets jamais les trois réponses dans une liste sans conserver delivery et answer_id.

```bash
sha256sum artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1/*.apk
```

```text
SORTIE OBTENUE :
f753e9cba23a02b19916f519d6c52d1b2256f43aacab6aaf5171df44fed00746  artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1/01_backup_spill_mastery_01.apk
93d510784a744062fe604f590608c22375666c59475875f3f70429ad58e7309f  artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1/02_backup_spill_mastery_02.apk
b40bb7a28d1fb86523d6c437a8277ff6a1b414b78e294a277aeb660b6942848b  artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1/03_backup_spill_mastery_03.apk
```

Les trois fichiers font 12704 octets mais leurs SHA-256 sont différents. La taille seule ne permet donc pas de les distinguer.

#### 02 · Lire l’APK comme un ZIP et inspecter le JSON

Je traite l’APK comme une archive : je lis seulement AndroidManifest.xml, assets/huntress_puzzle.json et classes.dex. Je n’installe pas l’application et je ne lance pas son code.

```text
python3 -c "import zipfile,json; z=zipfile.ZipFile('backup_spill.apk'); print(z.namelist()); print(json.loads(z.read('assets/huntress_puzzle.json')))"
```

```text
SORTIE OBTENUE :
Chaque APK est un ZIP de 6 membres : AndroidManifest.xml, assets/huntress_puzzle.json, classes.dex et trois entrées META-INF. classes.dex fait 2588 octets. Les JSON portent schema=huntress.mobile.puzzle.v1, day=5, codec=split et order=[2,0,1]. Les marqueurs statiques ChallengeActivity, getIntent, getStringExtra, answer, case_id et backup sont présents dans les trois DEX.
```

Les trois puzzles indiquent schema=v1, day=5, codec=split et order=[2,0,1]. Les marqueurs DEX confirment le contexte sans prouver un comportement dynamique.

#### 03 · Reconstituer les réponses Mastery

Le codec split impose de placer les fragments selon order=[2,0,1]. Le wrapper reçoit les APK et leurs hashes, lit le JSON, vérifie le DEX et construit ensuite la valeur sous le champ answer du set correspondant.

```python
python3 - <<'PY'
import glob, json, zipfile
root = 'artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1'
for index, name in enumerate(sorted(glob.glob(root + '/*.apk')), 1):
    with zipfile.ZipFile(name) as archive:
        puzzle = json.loads(archive.read('assets/huntress_puzzle.json'))
    answer = ''.join(part for _, part in sorted(zip(puzzle['order'], puzzle['parts'])))
    print(f'set{index}.answer={answer}')
PY
```

```text
SORTIE OBTENUE :
set1.answer=ANS-5C0FFD4E9D125126
set2.answer=ANS-47041998B0057DDC
set3.answer=ANS-D5567D49A864EB0E
```

Le résultat est 3/3 : set1, set2 et set3 ont chacun une valeur ANS-[0-9A-F]{16}.

#### 04 · Comparer avec le contrat Single

Je relis l’assignment historique pour ne pas transformer une réponse Mastery en réponse Single. Le contrat Single fournit un autre hash et un autre identifiant MOB-05.

```bash
grep -n -E 'verdict_at_archiving|set1.answer|set2.answer|set3.answer|CORRECT' artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1/manifest.json
```

```text
SORTIE OBTENUE :\n5:  "verdict_at_archiving": "CORRECT",
36:        "set1.answer": {
43:        "set2.answer": {
50:        "set3.answer": {
62:      "result": "CORRECT",
71:        "result": "CORRECT"
```

La reconstruction Single donne ANS-5709E180A353BE7B. L’APK correspondant n’est plus disponible localement, donc je distingue cette valeur historique du rejeu Mastery.

#### 05 · Lire les validations archivées

Je termine par le journal de verdicts déjà présent. Cette commande ne soumet rien : elle confirme seulement les trois états historiques et leur provenance.

```bash
grep -n -i -E 'backup.?spill|MOB-05-|mobile-android-day-05' ../../VALID.txt
```

```text
SORTIE OBTENUE :
688: CORRECT (single_solve) : valide par Game Master
1138: CORRECT (time_trial) : valide par Game Master
1627: CORRECT (mastery) : valide par Game Master
```

Single, Time Trial et Mastery sont archivés CORRECT, avec des flags historiques séparés. Je n’utilise pas ces lignes pour fabriquer une nouvelle soumission.

**La séparation importante**

Les trois valeurs Mastery sont reconstruites sur les APK disponibles. Le Single est une reconstruction historique à partir de l’assignment, et le Time Trial possède seulement son statut archivé dans les sources retenues. Je garde donc les modes séparés au lieu de présenter une seule réponse comme universelle.

#### CHEATSHEET



```bash
sha256sum artifacts/mastery/attempts/7b294756-0aa9-44b1-8b6f-52da8fb62fe1/*.apk
unzip -Z1 01_backup_spill_mastery_01.apk
```



## EXPERT

#### Objectif et périmètre

Backup Spill est un challenge Android. Les preuves locales décrivent un APK lu comme archive ZIP, un JSON embarqué et un codec split. Le PoC ne lance pas l’application, n’utilise pas ADB et ne fait aucun appel réseau. Les marqueurs DEX confirment le contexte, mais ne démontrent pas un scénario Android dynamique complet.

#### Structure APK et JSON

Chaque APK Mastery fait 12 704 octets et contient six membres : AndroidManifest.xml, assets/huntress_puzzle.json, classes.dex et trois entrées META-INF. Les JSON annoncent schema=huntress.mobile.puzzle.v1, day=5, codec=split et order=[2,0,1]. Les marqueurs DEX observés comprennent ChallengeActivity, getIntent, getStringExtra, answer, case_id et backup.

#### Empreintes Mastery

| Livraison | Taille | SHA-256 | answer_id |
| --- | ---: | --- | --- |
| 01_backup_spill_mastery_01.apk | 12 704 octets | f753e9cba23a02b19916f519d6c52d1b2256f43aacab6aaf5171df44fed00746 | set1.answer |
| 02_backup_spill_mastery_02.apk | 12 704 octets | 93d510784a744062fe604f590608c22375666c59475875f3f70429ad58e7309f | set2.answer |
| 03_backup_spill_mastery_03.apk | 12 704 octets | b40bb7a28d1fb86523d6c437a8277ff6a1b414b78e294a277aeb660b6942848b | set3.answer |

#### Décodage du codec split

Le décodeur lit le JSON, contrôle le schéma et le jour, puis remet les fragments dans leur ordre final selon la permutation order. La réponse est validée au format ANS- suivi de 16 caractères hexadécimaux majuscules.



```python
from io import BytesIO
import json
import re
import zipfile

def answer_from_apk(apk_bytes: bytes) -> str:
    with zipfile.ZipFile(BytesIO(apk_bytes)) as apk:       # 1. APK lu comme ZIP en mémoire
        puzzle = json.loads(apk.read("assets/huntress_puzzle.json"))
    if puzzle.get("schema") != "huntress.mobile.puzzle.v1":
        raise ValueError("Schéma inattendu")
    if puzzle.get("day") != 5 or puzzle.get("codec") != "split":
        raise ValueError("Variante inattendue")
    answer = "".join(part for _, part in sorted(zip(puzzle["order"], puzzle["parts"])))
    if not re.fullmatch(r"ANS-[0-9A-F]{16}", answer):
        raise ValueError("Format ANS invalide")
    return answer
```



Explication pas à pas :

1. BytesIO permet d’ouvrir l’APK en mémoire ; aucune extraction persistante n’est nécessaire.
2. ZipFile lit uniquement assets/huntress_puzzle.json.
3. Le schéma, le jour et le codec évitent de traiter une autre variante comme Backup Spill.
4. sorted(zip(order, parts)) remet chaque fragment à son rang, puis join reconstruit la chaîne.
5. La regex valide le format avant de l’associer à l’answer_id du set.

#### Réponses Mastery

| answer_id | Valeur |
| --- | --- |
| set1.answer | ANS-5C0FFD4E9D125126 |
| set2.answer | ANS-47041998B0057DDC |
| set3.answer | ANS-D5567D49A864EB0E |

Ces trois valeurs proviennent des APK Mastery locales de l’attempt 7b294756-0aa9-44b1-8b6f-52da8fb62fe1. Le manifest de cette tentative porte CORRECT pour les trois answer_id.

#### État des modes

| Mode | État des preuves |
| --- | --- |
| Single Solve | Assignment CherryTree et hash 50345aca4361eb555258e7bbf3afd862d01c64945c52b8e5af8d1498f7f99719 conservés ; APK absente du workspace. La réponse ANS-5709E180A353BE7B est une reconstruction historique, pas un rejeu local. |
| Time Trial | VALID.txt conserve CORRECT, mais assignment, answer_id et APK ne sont pas disponibles. Aucune réponse n’est inventée. |
| Mastery | Trois APK, trois hashes, mapping set1/set2/set3 et manifest CORRECT disponibles. |

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un APK Android contenant un puzzle JSON fragmenté et un code ANS. |
| **Qui ?** | Le puzzle, les champs case_id/package et les answer_id setN.answer ; le code DEX ne prouve pas à lui seul un flux runtime. |
| **Où ?** | AndroidManifest.xml, classes.dex et assets/huntress_puzzle.json. |
| **Quand ?** | À la lecture de la livraison attribuée ; le mapping est fait avant la reconstruction de la réponse. |
| **Pourquoi ?** | Le codec split rend l’ordre des fragments important et empêche de traiter les parties comme une simple concaténation. |
| **Comment ?** | Ouvrir l’APK en mémoire, parser le JSON, vérifier schema/day/codec, trier selon order, joindre parts et valider le format ANS. |

#### Limites

Le Time Trial ne peut pas être reproduit avec les éléments locaux disponibles. Le Single est reconstruit depuis CherryTree mais son APK n’est plus dans le workspace. Le statut global reste blocked. Aucun flag issu de VALID.txt n’est recopié.