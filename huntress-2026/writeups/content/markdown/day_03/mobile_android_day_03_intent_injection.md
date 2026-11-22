---
schema: "mavi-writeup/v1"
id: "mobile_android_day_03_intent_injection"
title: "📱 Intent Injection"
day: 3
lane: "mobile-android"
status: "reconstructed"
---

## MES NOTES

**À retenir**

Dans un deep link Android, suivre la source qui gagne en dernier. Ici getData() et getQueryParameter() peuvent écraser les extras. Le code à soumettre vient de l'asset Base64, alors que le case_id et le package servent à identifier la variante.

**CHEATSHEET**

```powershell
unzip -l intent_injection.apk
apktool d -f intent_injection.apk -o out
rg -n -i "getIntent|getStringExtra|getData|getQueryParameter|exported|BROWSABLE" out

# Asset
Get-Content -Raw out\assets\huntress_puzzle.json
[Convert]::FromBase64String($data)

Format : ANS- + 16 caractères hexadécimaux MAJUSCULES.
```

## EXPERT

**[1] EXPERT · INTENT INJECTION**

Le point intéressant n'est pas le Base64 de l'asset : c'est la frontière de confiance entre une activité exportée et les données qu'elle lit depuis l'Intent. Je reste en analyse statique : manifeste, smali et JSON.

- **1** — APK Single

- **3** — APK Mastery

- **ANS-…** — 16 hex uppercase

- **CORRECT** — modes validés

**ARTEFACT SINGLE**

- APK — vm\day_03\mobile_android_day_03_intent_injection\artifacts\single\intent_injection.apk, 12704 octets, SHA-256 3127e3a93000b594fe4555747aed236f6f77bd8daaf2be41cfe60849bf8708aa.

#### Réponses

| scope | case / package | answer |
| --- | --- | --- |
| Single | MOB-03-8006859B52 / com.huntress.mobile.d03.v8006859b5257 | `ANS-E4C8E35A8A9B5D67` |
| Mastery set1 | MOB-03-F422AFCB31 / com.huntress.mobile.d03.vf422afcb31dd | `ANS-351572968FE60220` |
| Mastery set2 | MOB-03-B7551DB30F / com.huntress.mobile.d03.vb7551db30ff3 | `ANS-B2216048938EAEF2` |
| Mastery set3 | MOB-03-EFEFF1A4A5 / com.huntress.mobile.d03.vefeff1a4a5b6 | `ANS-CB21BBA4D9600B3E` |

#### Trace du flux

```text
AndroidManifest.xml
→ ChallengeActivity exported=true
→ action VIEW + BROWSABLE + huntress03://intent-injection/unlock

ChallengeActivity.smali
→ getIntent()
→ getStringExtra("answer")
→ getStringExtra("case_id")
→ getData()
→ Uri.getQueryParameter("answer")
→ Uri.getQueryParameter("case_id")
→ mêmes valeurs écrasent les extras
→ navigation WebView vers le backend local
```

La mauvaise pensée serait de chercher une clé dans le code Java sans suivre l'ordre d'écrasement. Les extras du Intent sont lus, puis un URI peut les remplacer avec les paramètres answer et case_id. Le package, le case_id et le code ANS sont trois valeurs différentes : ne pas confondre l'identité du package avec la réponse.

#### Décodage de la preuve

L'asset assets/huntress_puzzle.json annonce codec=base64. Je décode la valeur data localement et j'obtiens le code exact. Je ne lance pas l'APK et je ne construis pas de requête réseau ; les littéraux internes qui ressemblent à des secrets ou à des endpoints ne sont pas nécessaires pour résoudre le contrat et ne sont pas recopiés ici.

#### Pièges

| Piège | Correction |
| --- | --- |
| Lire seulement les extras | Vérifier si getData() réécrit les mêmes clés. |
| Utiliser le package comme answer | Le package identifie la variante ; le JSON porte le code ANS. |
| Exécuter l'APK | Décompiler, lire smali et décoder l'asset statiquement. |
| Répondre avec une URL | Le format demande seulement ANS- + 16 hex uppercase. |

**VERDICT GAME MASTER**

Les journaux de soumission archivés donnent le verdict réel suivant pour chaque mode.

| Mode | Questions | Verdict |
| --- | --- | --- |
| Single Solve | 1 | CORRECT |
| Time Trial | 1 | CORRECT |
| Mastery | 3 | CORRECT |

#### Les cinq questions fondamentales

| Question | Réponse issue des artefacts |
| --- | --- |
| **Quoi ?** | Un APK Android avec une activité exportée qui traite un Intent et un deep link. |
| **Qui ?** | ChallengeActivity : elle lit d'abord les extras, puis les paramètres de l'URI peuvent écraser answer et case_id. |
| **Où ?** | AndroidManifest.xml, ChallengeActivity.smali et assets/huntress_puzzle.json. |
| **Quand ?** | Au traitement de l'Intent : les valeurs de getData() et getQueryParameter() prennent le dessus après la lecture des extras. |
| **Pourquoi ?** | Identifier la donnée réellement utilisée, sans confondre package, case_id et code ANS. |
| **Comment ?** | Décompiler statiquement, vérifier le filtre VIEW/BROWSABLE, suivre l'ordre des lectures et écrasements en smali, puis décoder le champ Base64 data de l'asset. Aucun lancement de l'APK ni accès réseau n'est requis. |

#### Validation rapportée dans les journaux archivés

| Mode | Questions | Verdict indiqué par la source |
| --- | ---: | --- |
| Single Solve | 1 | **CORRECT** |
| Time Trial | 1 | **CORRECT** |
| Mastery | 3 | **CORRECT** |

La source canonique classe encore cette fiche blocked ; le statut éditorial du nouveau Markdown reste donc reconstructed plutôt qu'une validation indépendante.
