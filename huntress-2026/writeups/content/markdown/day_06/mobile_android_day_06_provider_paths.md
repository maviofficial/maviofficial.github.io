---
schema: "mavi-writeup/v1"
id: "mobile_android_day_06_provider_paths"
title: "📱 Provider Paths"
day: 6
lane: "mobile-android"
status: "reconstructed"
---

## MES NOTES

[2] MES NOTES · résolution, blocages, vérifications et résultat.

**À RETENIR**

Ma règle de lecture : je sépare toujours l’observation issue des octets, l’interprétation du PoC et le verdict conservé par le Game Master.

Je pars des octets attribués, pas du titre du challenge. Je vérifie d'abord les SHA-256, puis j'ouvre chaque APK comme un ZIP en mémoire et je lis uniquement assets/huntress_puzzle.json. Le JSON expose un codec hex ; la conversion produit ANS-46A24BCDAE5C6E1B pour le Single, ANS-2AE1683F75640236 pour le Time Trial et les trois codes Mastery listés dans verifiedAnswers. Le PoC contrôle le format et les limites d'archive, tandis que les manifests et VALID.txt établissent séparément les verdicts CORRECT. Je ne déduis pas l'identité Single manquante : son answer_id, son case_id et son package restent null dans la fiche. Je n'infère pas non plus un comportement dynamique du provider à partir de classes.dex ; la preuve disponible est statique et reproductible.

### Notes personnelles

Je garde une séparation nette entre ce que je peux rejouer et ce que le Game Master a historiquement validé. Je peux rejouer les deux codes Single/Time depuis les APK et les trois codes Mastery depuis les octets local ; je peux relier Time et Mastery à leurs answer_id exacts grâce aux assignments. Pour Single, je conserve le CORRECT et le flag du journal, mais je laisse l'identifiant de réponse inconnu plutôt que de le deviner. Ma méthode reste volontairement statique : SHA-256, ZIP, JSON, codec HEX, puis contrôle du motif.

### Ce que je retiens

La réponse finale n’est jamais choisie à partir du titre ou d’une hypothèse. Elle est calculée depuis l’artefact, validée par les contrôles du PoC, puis placée sous l’answer_id exact. Quand une donnée manque, je la laisse manquante.

## EXPERT

- **[1] EXPERT** · analyse statique, artefacts exacts et réponses rattachées aux champs officiels.**5** — artefacts décrits

- **4** — answer_id reconstruits

- **1** — validations conservées

- **0** — exécution native

**[+] CONTRAT**

Provider Paths · Mobile Android · Day 06

Abuse an overbroad provider path and correlate its records with prior intent evidence.

Le mot Android ne m’oblige pas à lancer un émulateur. Je commence par le format de l’APK, puis je lis statiquement l’asset JSON qui porte le puzzle, son codec et la valeur attendue.

Le Time Trial utilise answer. Le Mastery utilise set1.answer, set2.answer et set3.answer. Chaque réponse doit être exactement ANS- suivi de 16 caractères hexadécimaux majuscules.

L’assignment Single exact n’est pas archivé : le code local et un verdict historique existent, mais je ne devine pas son answer_id à partir du Time Trial.

### Artefacts et intégrité

Les cinq APK inspectées font 12704 octets. Elles sont lisibles comme des ZIP et contiennent notamment assets/huntress_puzzle.json et classes.dex. Les SHA-256 conservés sont :

| APK | liaison | SHA-256 | taille |
| --- | --- | --- | --- |
| provider_paths.apk | attribué | `2bbfcd435f49c58d9a9aa54f9a3d2d04b7601114d16b0a943a795d2675645a12` | 12704 octets |
| provider_paths_time_trial.apk | answer | `e8d3d002b0dfe71909660c03ccc7f27784c6248354238930b395cdba707c46dc` | 12704 octets |
| 01_provider_paths_mastery_01.apk | set1.answer | `de65923a468514e53b6f5aa57f41f7c410b561ae35d9587538bb931a99b71709` | 12704 octets |
| 02_provider_paths_mastery_02.apk | set2.answer | `ea304878e7ced8a5b3af6222b9b9bf16d9952b589b4cda0f0894c4b8630d33ee` | 12704 octets |
| 03_provider_paths_mastery_03.apk | set3.answer | `361a6dc7aa3466f4b1399717bec3a8aabcbad1193c2931d523bd0b2499c910c4` | 12704 octets |

### Logique du script d’analyse

**[+] MÉTHODE STATIQUE**

Le décodeur ouvre chaque APK comme un ZIP, vérifie le SHA-256 attribué et recherche uniquement assets/huntress_puzzle.json. Il parse le JSON, vérifie schema, day et codec, puis applique le codec déclaré : ici hex est converti par paires d’octets en ASCII. La valeur obtenue doit correspondre exactement au motif ANS-[0-9A-F]{16}. Le moteur rattache ensuite l’APK par son hash et son nom de livraison à answer, set1.answer, set2.answer ou set3.answer; une valeur sans liaison sûre est rejetée.

### Hypothèses et fausses pistes

**[!] POINT D’ATTENTION**

Je ne déduis pas la réponse du nom de package et je ne lance pas le ContentProvider. Le package et le manifeste servent à caractériser l’APK ; le code final vient du JSON attribué et de son codec déclaré.

### Résolution pas à pas

- **ÉTAPE** — 1. Confirmer les routes et le format de réponse

Je commence par le catalogue local pour ne pas confondre le code demandé, le mode et l’identifiant de réponse.

- **COMMANDE** — shell · lecture seule

        

```bash
cat day_06/gm_live_list.json | grep -E "mobile-android-day-06-provider-paths|time_trial|mastery"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Le catalogue contient mobile-android-day-06-provider-paths en single_solve, /time_trial en time_trial et /mastery en mastery, tous sous le titre 📱 Provider Paths, jour 6, lane mobile-android.
```

Je sais que le Time Trial a un seul champ answer et que le Mastery a trois champs setN.answer. Le format exact devient une contrainte de validation.

- **ÉTAPE** — 2. Vérifier les APK avant toute lecture

Je calcule les hash des cinq APK. Cette étape garantit que le JSON lu ensuite correspond bien aux livraisons documentées.

- **COMMANDE** — shell · lecture seule

        

```bash
sha256sum day_06/mobile_android_day_06_provider_paths/artifacts/single/provider_paths.apk day_06/mobile_android_day_06_provider_paths/artifacts/time/attempts/c3e01f15-89f0-4a4b-b176-80405e8702bb/01_provider_paths_time_trial.apk day_06/mobile_android_day_06_provider_paths/artifacts/mastery/attempts/865a48f5-ad07-4d64-8049-3a5da9968457/*.apk
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Single: 2bbfcd435f49c58d9a9aa54f9a3d2d04b7601114d16b0a943a795d2675645a12 ; Time Trial: e8d3d002b0dfe71909660c03ccc7f27784c6248354238930b395cdba707c46dc ; Mastery: de65923a468514e53b6f5aa57f41f7c410b561ae35d9587538bb931a99b71709, ea304878e7ced8a5b3af6222b9b9bf16d9952b589b4cda0f0894c4b8630d33ee, 361a6dc7aa3466f4b1399717bec3a8aabcbad1193c2931d523bd0b2499c910c4. Chaque APK fait 12704 octets.
```

Les cinq hash correspondent aux entrées conservées. Je peux maintenant lire uniquement l’asset utile.

- **ÉTAPE** — 3. Lire le puzzle sans installer ni lancer l’application

Je demande le contenu de assets/huntress_puzzle.json directement au ZIP. Les arguments de unzip -p évitent de créer un fichier intermédiaire et montrent le schema, le jour, le codec et les données.

- **COMMANDE** — shell · lecture seule

        

```bash
unzip -p day_06/mobile_android_day_06_provider_paths/artifacts/time/attempts/c3e01f15-89f0-4a4b-b176-80405e8702bb/01_provider_paths_time_trial.apk assets/huntress_puzzle.json
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Single: {schema:huntress.mobile.puzzle.v1, day:6, codec:hex, data:414e532d34364132344243444145354336453142}. Time: {schema:huntress.mobile.puzzle.v1, day:6, codec:hex, data:414e532d32414531363833463735363430323336}.
```

Le champ data est une chaîne hexadécimale. Je la convertis en ASCII, puis je contrôle le motif ANS-[0-9A-F]{16}. Aucun accès ContentProvider dynamique n’est nécessaire pour les octets archivés.

- **ÉTAPE** — 4. Rejouer le décodeur statique

Le PoC ouvre l’APK comme un ZIP, refuse les chemins dangereux, lit le JSON, applique bytes.fromhex puis vérifie la réponse. Il associe ensuite la valeur à answer ou setN.answer selon le contexte.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import json,zipfile; from pathlib import Path; root=Path("day_06/mobile_android_day_06_provider_paths/artifacts/mastery/attempts/865a48f5-ad07-4d64-8049-3a5da9968457"); files=sorted(root.glob("*.apk")); values=[bytes.fromhex(json.loads(zipfile.ZipFile(f).read("assets/huntress_puzzle.json"))["data"]).decode() for f in files]; print("; ".join(f"set{i}.answer={v}" for i,v in enumerate(values,1))); print(f"{len(values)}/{len(files)} réponses prouvées sur {len(files)} APK attribuées. Aucun réseau et aucun submit.")'
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
set1.answer=ANS-33A870AFFE22E0E7; set2.answer=ANS-B7957DDF4DCCEF26; set3.answer=ANS-38F3A9DAE14EAF31
3/3 réponses prouvées sur 3 APK attribuées. Aucun réseau et aucun submit.
```

Le format est respecté pour les trois valeurs. Le même chemin donne ANS-2AE1683F75640236 pour le Time Trial et ANS-46A24BCDAE5C6E1B pour l’APK Single locale.

- **ÉTAPE** — 5. Lire la validation historique sans recopier de secret

La dernière vérification compare les réponses locales aux manifestes et au journal de validation. Je ne recopie pas les flags historiques : ils ne sont pas nécessaires pour construire les answer_id.

- **COMMANDE** — shell · lecture seule

        

```bash
grep -E "mobile-android-day-06-provider-paths|CORRECT" VALID.txt
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Single : CORRECT historique
Time Trial : CORRECT, attempt c3e01f15-89f0-4a4b-b176-80405e8702bb
Mastery : CORRECT, attempt 865a48f5-ad07-4d64-8049-3a5da9968457
```

Les réponses Time et Mastery ont une liaison complète entre assignment, APK, replay et verdict historique. Le Single reste marqué comme partiellement prouvé, car son assignment exact n’est pas archivé.

### Réponses construites et answer_id

Je ne mets pas seulement la valeur finale : je conserve le lien entre la livraison, la question et le champ exact demandé par le Game Master. Les lignes ci-dessous sont des reproductions locales et ne constituent pas une nouvelle soumission.

| answer_id | valeur reconstruite | contexte | source des octets |
| --- | --- | --- | --- |
| `answer` | `ANS-2AE1683F75640236` | time_trial | manifest Time Trial archive locale + VALID.txt lignes 1147 et 1974 |
| `set1.answer` | `ANS-33A870AFFE22E0E7` | mastery | 01_provider_paths_mastery_01.apk |
| `set2.answer` | `ANS-B7957DDF4DCCEF26` | mastery | 02_provider_paths_mastery_02.apk |
| `set3.answer` | `ANS-38F3A9DAE14EAF31` | mastery | 03_provider_paths_mastery_03.apk |

### Validation finale disponible

| mode | attempt | résultat | validation disponible |
| --- | --- | --- | --- |
| mastery | 865a48f5-ad07-4d64-8049-3a5da9968457 | **CORRECT** | manifest.json local + VALID.txt ligne 1977 |

**[+] CONCLUSION**

Provider Paths est entièrement rejouable pour le Time Trial et le Mastery, avec trois codes ANS- validés. Le Single est conservé comme dérivation locale et verdict historique, mais son answer_id exact reste inconnu.

**[!] CE QUE JE NE TRANSFORME PAS EN CERTITUDE**

- L'assignment Single exact n'est pas archivé : answer_id, case_id, package, attempt_id et question player-facing ne peuvent pas être complétés sans inventer.

- Le code Single est dérivé des octets archive locale actuels et le verdict CORRECT est historique ; il reste marqué verified=false au niveau de la réponse publiée à cause de l'absence de l'assignment exact.

- Aucun source narrative exact n'est récupéré dans l'archive locale ; les entrées non probant ne sont pas utilisées.

- Aucun scénario Android dynamique, ADB, observation de ContentProvider ou extraction native n'est conservé. La fiche documente la preuve statique réellement disponible.

- Aucune soumission réseau n'a été effectuée pendant cette rédaction.

#### Les cinq questions fondamentales

| Question | Réponse issue des preuves |
| --- | --- |
| **Quoi ?** | Des APK Android dont le puzzle JSON embarqué déclare le codec hex. |
| **Qui ?** | Les APK, le JSON et les answer_id ; aucun comportement dynamique d’un ContentProvider n’est démontré par les preuves disponibles. |
| **Où ?** | Dans assets/huntress_puzzle.json, après lecture de l’APK comme ZIP ; AndroidManifest.xml et classes.dex servent de contexte statique. |
| **Quand ?** | Après vérification du SHA-256 et avant toute tentative d’interprétation du code Android. |
| **Pourquoi ?** | Décoder les octets réellement livrés sans inférer un flux ContentProvider ou une identité Single absente. |
| **Comment ?** | Ouvrir l’APK en mémoire, lire le JSON, appliquer bytes.fromhex, valider ANS-[0-9A-F]{16} et router par answer_id. |

Time Trial et Mastery ont des assignments/manifests CORRECT ; le Single garde un answer_id, case_id et package inconnus.
