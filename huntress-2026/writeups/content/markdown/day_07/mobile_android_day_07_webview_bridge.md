---
schema: "mavi-writeup/v1"
id: "mobile_android_day_07_webview_bridge"
title: "📱 Provider Paths"
day: 7
lane: "mobile-android"
status: "verified"
---

## MES NOTES

Je pars des APK attribuées et je garde séparés le décodage local, la liaison aux answer_id et le verdict du Game Master. Je vérifie les SHA-256 avant de lire l’asset JSON, je traite la seconde APK Single comme une copie identique et je ne transforme pas le prompt WebView en observation dynamique absente des preuves. Je ne fais aucun submit pendant cette rédaction.

#### CHEATSHEET



```powershell
Get-FileHash -Algorithm SHA256 webview_bridge.apk, 01_webview_bridge_time_trial.apk, 01_webview_bridge_mastery_01.apk, 02_webview_bridge_mastery_02.apk, 03_webview_bridge_mastery_03.apk
```



## EXPERT

#### Objectif et limite

Le prompt parle d’un bridge WebView et d’une origine non fiable. Les preuves conservées pour cette fiche sont toutefois les APK, leurs assets JSON, les assignments, les manifests et le décodeur statique. Le writeup ne prétend pas avoir observé un WebView Android dynamique ou un échange réseau.

#### Structure et empreintes des APK

Chaque APK est un ZIP de six membres : AndroidManifest.xml, assets/huntress_puzzle.json, classes.dex et trois entrées META-INF. Les JSON annoncent schema=huntress.mobile.puzzle.v1, day=7 et codec=caesar.

| Livraison | Taille | SHA-256 |
| --- | ---: | --- |
| Single webview_bridge.apk | 12 704 octets | 160ca9fa498ffbd877275ba226dde6f919d1a20511c3c1ed6b00811ca44df55a |
| Copie Single webview_bridge_1.apk | 12 704 octets | 160ca9fa498ffbd877275ba226dde6f919d1a20511c3c1ed6b00811ca44df55a |
| Time Trial | 12 704 octets | db13db76bd24866262387f7e12f61e1da5b6df59ff5eb902791959bc0bd831be |
| Mastery delivery 1 | 12 704 octets | 97ddeecbcc1d0a68d3cb8a478e94e931af473f01fbf6ea478c1e26bdc260e2a5 |
| Mastery delivery 2 | 12 704 octets | a6c23965ffc1ae3dd3a0d2b7f2a94befd1cf5abfa232b4cad5b78d76dd0adc42 |
| Mastery delivery 3 | 12 704 octets | c271aa7e2e35151a3b2f181f7d1f36f737fbdb9b7ad75414b446e4cd574152d2 |

#### Décodage

1. Ouvrir l’APK comme ZIP en mémoire.
2. Lire assets/huntress_puzzle.json et vérifier le schéma, day=7 et codec=caesar.
3. Appliquer le décalage à la table ASCII imprimable 32..126 avec la clé de cette variante.
4. Vérifier le résultat ANS- suivi de 16 caractères hexadécimaux majuscules.
5. Associer le code à answer, set1.answer, set2.answer ou set3.answer selon l’assignment, les noms de fichiers et les SHA-256.



```python
def shift_printable_ascii(text: str, delta: int) -> str:
    result = []
    for char in text:
        value = ord(char)
        if not 32 <= value <= 126:
            raise ValueError("Caractère hors ASCII imprimable")
        result.append(chr(32 + ((value - 32 + delta) % 95)))
    return "".join(result)

# delta est signé selon le sens de décodage indiqué par la variante JSON.
# La clé ne doit pas être supposée identique entre les APK.
```



Explication pas à pas :

1. Chaque caractère doit appartenir à la plage ASCII imprimable.
2. La table contient 95 caractères ; le modulo 95 permet le retour au début de la plage.
3. delta est signé : le sens exact vient de la variante et du PoC, pas d’une supposition.
4. La clé est lue dans chaque JSON ; elle n’est pas mutualisée entre les APK.

#### Réponses et validation

| Mode / answer_id | Réponse | Tentative | Verdict |
| --- | --- | --- | --- |
| Single answer | ANS-8AFEA54099F3106E | 34c681b5-6bb9-458f-927a-6e86cb62bd67 | CORRECT |
| Time answer | ANS-3EAAC9BF2A76B272 | 7b371d22-8c98-4a9e-bcda-fcfff5ca707c | CORRECT |
| Mastery set1.answer | ANS-16253A1B7808CAEB | b2e292ab-12e4-4533-a3e9-42445eae3b35 | CORRECT |
| Mastery set2.answer | ANS-6BBBC3AE4F0C841E | b2e292ab-12e4-4533-a3e9-42445eae3b35 | CORRECT |
| Mastery set3.answer | ANS-8A0B92D866C90B33 | b2e292ab-12e4-4533-a3e9-42445eae3b35 | CORRECT |

Le Single a une copie miroir identique en taille et en SHA-256 ; elle n’est pas comptée comme une variante supplémentaire.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un APK Android qui embarque un puzzle encodé par Caesar dans un asset JSON. |
| **Qui ?** | Les livraisons APK, leur JSON, la clé de variante et les answer_id associés. |
| **Où ?** | Dans assets/huntress_puzzle.json ; Manifest et DEX apportent le contexte statique. |
| **Quand ?** | Après vérification du SHA-256 et avant toute tentative d’interprétation dynamique du scénario WebView. |
| **Pourquoi ?** | Décoder la donnée réellement livrée et ne pas confondre le prompt WebView avec une observation runtime absente. |
| **Comment ?** | Lire l’APK comme ZIP, parser JSON, décaler la table ASCII imprimable, valider ANS et router par answer_id. |

#### Validation et limites

Single, Time Trial et Mastery sont CORRECT dans les journaux archivés. Aucun submit réseau n’a été effectué pendant la rédaction. Aucun flag n’est recopié depuis VALID.txt.