---
schema: "mavi-writeup/v1"
id: "mobile_android_day_02_deep_link_drift"
title: "📱 Deep Link Drift"
day: 2
lane: "mobile-android"
status: "reconstructed"
---

## MES NOTES

### À retenir

Un APK est d'abord une archive ZIP. Je lis l'asset JSON, je suis le codec déclaré et je vérifie la cohérence case/package. Le deep link indique comment l'application peut être appelée, pas le code à soumettre. Je n'installe pas l'APK.

### CHEATSHEET

Le motif de réponse est ANS-[A-F0-9]{16}. Lier chaque APK à son set par les métadonnées, jamais par l'ordre des fichiers.

```powershell
Get-FileHash .\deep_link_drift.apk -Algorithm SHA256
py -c "import zipfile,json; z=zipfile.ZipFile('deep_link_drift.apk'); print(json.loads(z.read('assets/huntress_puzzle.json')))"
answer = encoded[::-1]
```

## EXPERT

### FR · Write-up expert

#### Lecture de l'APK

Un APK est un ZIP. Je n'ai pas besoin de l'installer ni de lancer une activité pour répondre. Le challenge demande le code backend associé au cas mobile. Le bon signal est dans assets/huntress_puzzle.json, pas seulement dans le manifeste Android ou dans le nom du fichier.

Le codec peut être reverse, plain, base64 ou hex. Pour cette variante, le JSON indique codec: reverse : je renverse la chaîne encodée, je la compare au schéma attendu et je vérifie en même temps le package et le case marker.

#### Pièges, tests ratés et choix de méthode

- Piège deep link : le scheme/host déclaré dans le manifeste décrit une route, pas la réponse. Je ne déduis pas le code depuis le deep link.

- Piège du nom APK : le nom externe n'est pas une preuve de package. Je lis le JSON et le manifeste présents dans les bytes attribués.

- Mauvais réflexe : installer l'APK ou lancer une activité. C'est inutile et cela transforme une analyse statique en exécution de contenu non fiable.

- Association : le Mastery contient trois APK ; je lie chaque résultat à setN.answer avec le case/package, jamais par ordre d'extraction.

#### Procédure reproductible

```powershell
Get-FileHash .\deep_link_drift.apk -Algorithm SHA256
py -c "import zipfile,json; z=zipfile.ZipFile('deep_link_drift.apk'); print(z.namelist())"
py -c "import zipfile,json; z=zipfile.ZipFile('deep_link_drift.apk'); j=json.loads(z.read('assets/huntress_puzzle.json')); print(j)"
```

Le PoC parcourt l'APK comme une archive, refuse les chemins dangereux, sélectionne le JSON par son chemin réel, parse les champs, applique le codec déclaré, puis valide ANS-[A-F0-9]{16}. Il contrôle aussi que l'answer_id du JSON correspond au champ demandé par le serveur.

#### Réponse calculée localement — non soumise au GM

| Livraison / fichier | SHA-256 APK | Case | Package | Réponse |
| --- | --- | --- | --- | --- |
| Single | `9211e52f1844b86ef8f75622dc36df52e6e7e9935b48cf1d24ded475148cac07` | `MOB-02-15B6E1B835` | `com.huntress.mobile.d02.v15b6e1b8356f` | ANS-A7900B567A0EEA49 |
| `set1.answer` | `d4fc8be22d0197dafdb8d0980d5a8547e5fbeb661b8b88c4b4ec58a5d6173cbb` | `MOB-02-4A1200AF32` | `com.huntress.mobile.d02.v4a1200af3236` | ANS-F96A68C4A6A29FBE |
| `set2.answer` | `94464a726a4ad802a23333043c4941d73298378dcab70449879e790c551d8385` | `MOB-02-55556139E9` | `com.huntress.mobile.d02.v55556139e9ac` | ANS-AEBAD906C4ED0A6D |
| `set3.answer` | `de970e5e8533d0e67c02573a973f74845d94cc071eed145b7059f958e24d9cb8` | `MOB-02-0F67445B89` | `com.huntress.mobile.d02.v0f67445b890b` | ANS-DD567984C2573B0E |

À retenir : un deep link est une piste de routage ; la preuve de réponse vient du contenu structuré de l'APK et de la correspondance case/package/answer.

#### Les cinq questions + la méthode

| Question | Réponse fondée sur l'artefact |
| --- | --- |
| **Quoi ?** | Un APK Android contenant un JSON de puzzle avec un codec déclaré. |
| **Qui ?** | Le package Android et les composants déclarés dans le manifeste ; ils servent à vérifier l'identité du cas, pas à fabriquer la réponse. |
| **Où ?** | `assets/huntress_puzzle.json` pour la donnée décodée ; `AndroidManifest.xml` pour les filtres d'intent et le deep link. |
| **Quand ?** | Aucune installation ni exécution n'est nécessaire ; les métadonnées APK ne remplacent pas une preuve de soumission. |
| **Pourquoi ?** | Distinguer la route d'entrée Android de la valeur backend réellement encodée dans l'asset. |
| **Comment ?** | Lire l'APK comme un ZIP, parser le JSON, appliquer `reverse` selon le champ `codec`, puis valider le format `ANS-[A-F0-9]{16}`. |

#### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | Valeur calculée localement ; aucune réponse backend confirmée | Tentative `8622ce94-ef79-4a06-bd0e-fee18d4f1157`, APK SHA-256 `9211e52f1844b86ef8f75622dc36df52e6e7e9935b48cf1d24ded475148cac07`, réponse locale `ANS-A7900B567A0EEA49` |
| Time Trial | Aucune tentative réelle retrouvée | Aucun `attempt_id`, hash d'APK attribué ou verdict `ACCEPTED`/`CORRECT` |
| Mastery | Analyse locale non soumise ; aucune validation officielle | Les trois réponses Mastery du vieux HTML ne disposent pas d'un `attempt_id` ni d'une preuve d'attribution vérifiable ; elles sont volontairement exclues |

Le manifeste et le deep link expliquent comment Android peut router une intention vers l'application. Ils ne prouvent ni l'identité du package à eux seuls, ni la réponse attendue. La preuve utilisée ici est le JSON réellement lu dans l'APK.
