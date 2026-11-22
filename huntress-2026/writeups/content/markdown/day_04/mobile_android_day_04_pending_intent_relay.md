---
schema: "mavi-writeup/v1"
id: "mobile_android_day_04_pending_intent_relay"
title: "📱 Pending Intent Relay"
day: 4
lane: "mobile-android"
status: "blocked"
---

## MES NOTES

Je pars des octets attribués et je garde séparés le décodage local, l'association answer_id et le verdict du Game Master. Je ne réutilise pas une valeur Single absente de son assignment, et je ne transforme pas la note CherryTree sur la clé 29 en règle pour les variantes Time ou Mastery. Je retiens surtout qu'un PendingIntent mutable n'est pas une raison pour abandonner la traçabilité : chaque étape doit rester reliée au cas, à la livraison et au verdict documenté.

#### CHEATSHEET



```powershell
Get-ChildItem artifacts -Recurse -Filter *.apk | Get-FileHash -Algorithm SHA256
zipinfo pending_intent_relay_time_trial.apk
```



## EXPERT

#### Objectif et limite des preuves

Le prompt demande de récupérer et rediriger un PendingIntent mutable tout en préservant les contrôles de composant précédents. Les preuves locales disponibles démontrent la structure des APK, le contrat de réponse et le décodage de la charge utile. Elles ne démontrent pas une exécution Android dynamique complète ; le writeup ne prétend donc pas avoir observé un flux runtime qui n’est pas dans les preuves.

#### Structure des APK

Les 27 APK locales font chacune 12 704 octets. Chaque APK est un ZIP de six membres : AndroidManifest.xml, assets/huntress_puzzle.json, classes.dex et trois entrées META-INF. Le JSON embarqué annonce schema=huntress.mobile.puzzle.v1, day=4 et codec=xor.

Les marqueurs statiques relevés dans classes.dex comprennent PendingIntent, ChallengeActivity, getIntent, getStringExtra, answer et case_id. Les marqueurs send et component ne sont pas présents dans la lecture locale ; il ne faut pas en déduire une séquence d’exécution Android complète.

#### Décodage et association

1. Lire l’APK comme une archive ZIP en mémoire, sans installation ni ADB.
2. Lire assets/huntress_puzzle.json et vérifier le schéma, le jour et le codec annoncés.
3. Décoder le champ Base64, puis appliquer le XOR avec la clé numérique de cette variante.
4. Valider le texte obtenu avec le format ANS- suivi de 16 caractères hexadécimaux majuscules.
5. Relier le résultat au case_id, au package et à l’answer_id exacts. En Mastery, delivery 1/2/3 correspond à set1.answer/set2.answer/set3.answer ; l’ordre d’énumération n’est pas une preuve.

La clé 29 est observée dans la note CherryTree et les trois copies Single. Elle ne doit pas être réutilisée pour Time ou Mastery : les clés sont lues dans le JSON de chaque variante.

#### Extrait Python pédagogique : Base64 puis XOR



```python
import base64
import re

def decode_answer(encoded_b64: str, xor_key: int) -> str:
    encrypted = base64.b64decode(encoded_b64, validate=True)  # 1. Base64 strict
    clear = bytes(value ^ xor_key for value in encrypted)      # 2. XOR avec la clé du JSON
    answer = clear.decode("utf-8")                             # 3. décoder le texte
    if not re.fullmatch(r"ANS-[0-9A-F]{16}", answer):
        raise ValueError("Format ANS inattendu")
    return answer
```



Explication pas à pas :

1. Le décodage Base64 est strict ; un contenu invalide déclenche une erreur.
2. Le XOR utilise la clé portée par le JSON de cette APK, pas une constante globale.
3. Les octets sont décodés en UTF-8.
4. Le motif ANS est contrôlé avant d’associer la réponse à son answer_id.

#### Valeurs locales et provenance

| Mode / answer_id | Valeur locale |
| --- | --- |
| Time Trial — answer | ANS-A07EDE7BB636B795 |
| Mastery — set1.answer | ANS-09D59AE51CD271CE |
| Mastery — set2.answer | ANS-DA58A60086DFFD99 |
| Mastery — set3.answer | ANS-50A5DB691ED94A88 |

Les trois valeurs Mastery ci-dessus sont la reproduction locale de l’assignment e860aac5-9601-449f-af1c-3ca8cc65b280. Elles ne sont pas réattribuées à une autre tentative.

#### Validation réelle des modes

| Mode | Tentative / provenance | État |
| --- | --- | --- |
| Single Solve | Assignment locale, answer_id et manifest absents ; VALID.txt conserve une validation historique CORRECT sans lien local complet | **Bloqué / non vérifiable localement** |
| Time Trial | 3eeac5d2-0a8a-4f61-ac58-f176e2a981e4 ; answer ; manifest local | **CORRECT** |
| Mastery | aa2c0343-d66f-4bd5-a149-6f76689497aa ; set1/set2/set3.answer ; manifest et VALID.txt | **CORRECT** |

Le PoC local a relu trois bundles Time et sept bundles Mastery, soit dix reproductions sans réseau. Les valeurs listées pour l’assignment e860 sont séparées de la tentative aa2c qui porte le verdict Mastery CORRECT. Le statut global reste blocked car l’assignment Single manque localement.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un APK Android contenant un puzzle JSON encodé et un scénario de redirection d’un PendingIntent mutable. |
| **Qui ?** | L’activité ChallengeActivity, les champs answer/case_id et le code backend ANS ; l’analyse statique ne prouve pas un flux runtime complet. |
| **Où ?** | AndroidManifest.xml, classes.dex et assets/huntress_puzzle.json. |
| **Quand ?** | À la lecture de l’Intent et du puzzle embarqué ; la clé XOR varie par livraison. |
| **Pourquoi ?** | Préserver la chaîne de confiance et les contrôles de composant au lieu de traiter un PendingIntent mutable comme une autorisation suffisante. |
| **Comment ?** | Lire l’APK en mémoire, parser le JSON, décoder Base64, appliquer le XOR propre à la variante, valider ANS et lier chaque résultat au case_id/package/answer_id. |

Aucun flag n’est recopié depuis VALID.txt. Le writeup conserve uniquement les preuves nécessaires à l’analyse et à la validation des modes.