---
schema: "mavi-writeup/v1"
id: "warmups_day_03"
title: "👶 Hex Appeal"
day: 3
lane: "warmups"
status: "verified"
---

## MES NOTES

**À retenir**

Je travaille toujours sur le blob attribué, jamais sur une chaîne recopiée. Je vérifie hash + taille, je décode toutes les couches, puis je prends la dernière ligne non vide. En Mastery, je garde strictement le mapping answer_id → set → livraison. Un slug ressemblant à la bonne forme n'est pas une preuve.

**CHEATSHEET**

```python
sha256sum blob.txt
file blob.txt
xxd -g 1 -l 64 blob.txt

# Hex sans modifier les octets
python -c "from pathlib import Path; raw=Path('blob.txt').read_text(encoding='utf-8-sig'); print(bytes.fromhex(''.join(raw.split())).decode('utf-8'))"

# Dernière ligne non vide
message.splitlines() → reversed() → strip()

Pièges : première ligne ≠ réponse · strings ne décode rien ·
blob.txt peut être réutilisé dans plusieurs sets · ne pas exécuter.
```

## EXPERT

**[1] EXPERT · HEX APPEAL**

Le nom du défi donne une direction, mais pas la réponse : je dois traiter les octets attribués, reconstruire le message et conserver sa dernière ligne non vide. Le Single Solve donne une couche hexadécimale ; le Mastery mélange plusieurs codecs et plusieurs livraisons.

- **224** — octets du blob Single

- **13** — réponses Mastery

- **HEX** — couche initiale

- **CORRECT** — trois modes validés

**ARTEFACTS ET EMPREINTES**

- Blob Single — vm\day_03\warmups_day_03\artifacts\single\blob_1.txt, 224 octets, SHA-256 8a5302f05b0a7a2b6bfd542f11a5de1e4a842ff3db18a3fe2fa5f68f4e5a92b8.

- Première livraison Mastery — vm\day_03\warmups_day_03\artifacts\mastery\attempts\17b56a42-a61d-487b-9ae5-822f1303f2ec\01_blob.txt, 167 octets, SHA-256 188749dbc3aab0966dcfb4c3f50aee504dc565faf2caceb7ee8698e976084dfa.

#### Réponses exactes

| answer_id | slug |
| --- | --- |
| message | `nimble-scooter-boulder-88` |
| set1.message | `happy-anchor-trail-75` |
| set2.message | `jolly-sparrow-clover-81` |
| set3.message | `dapper-tent-cider-42` |
| set4.message | `plucky-tent-glade-45` |
| set5.message | `plucky-lantern-copper-63` |
| set6.message | `handy-pillow-petal-20` |
| set7.message | `spiffy-raven-opal-11` |
| set8.message | `dandy-pillow-willow-81` |
| set9.message | `sunny-cloud-tulip-41` |
| set10.message | `clever-stream-pebble-71` |
| set11.message | `jovial-button-maple-15` |
| set12.message | `spiffy-raven-beaver-67` |
| set13.message | `quick-coral-hazel-94` |

#### Méthode reproductible

Je commence par le hash et la taille, puis je lis le fichier en binaire. Je ne recopie pas la chaîne hex à la main : un seul caractère modifié produit un message plausible mais faux. L’espace, le saut de ligne et les fragments numérotés sont de la mise en forme à interpréter avec prudence, tandis que les octets 0a/0d décodés appartiennent au message et doivent être conservés.

```python
sha256sum blob_1.txt
file blob_1.txt
xxd -g 1 -l 64 blob_1.txt
python - <<'PY'
from pathlib import Path
raw = Path('blob_1.txt').read_text(encoding='utf-8-sig')
clear = bytes.fromhex(''.join(raw.split())).decode('utf-8')
print(clear)
print(next(line.strip() for line in reversed(clear.splitlines()) if line.strip()))
PY
```

Le premier test naïf serait de chercher un slug dans le texte brut avec strings ou grep. Ce test ne prouve rien : la réponse n'existe qu'après décodage. Le deuxième piège est de prendre la première ligne décodée ; l'énoncé demande la dernière ligne non vide. Enfin, pour le Mastery, je ne réutilise pas le blob précédent : chaque answer_id doit rester lié à sa livraison et à son numéro de set.

#### Pourquoi les mauvais tests échouent

| Mauvaise idée | Pourquoi elle échoue | Correction |
| --- | --- | --- |
| Décoder seulement la première couche | Le texte peut encore être hex, Base64, ROT13, César, octal, Base16 ou Base32 en Mastery. | Identifier le codec depuis les marqueurs et confirmer par UTF-8 lisible. |
| Supprimer tous les retours à la ligne | On risque de détruire un retour codé dans le message ou la frontière entre fragments. | Ne retirer que les séparateurs prouvés par le format. |
| Prendre un slug trouvé au milieu | Le contrat désigne la dernière ligne non vide. | Décoder complètement puis lire la dernière ligne. |
| Supposer blob.txt = set1 | Les livraisons portent souvent le même nom. | Utiliser l'association serveur et le scope set/manifest. |

**VALIDATION**

Le PoC lit les fichiers réels, vérifie le SHA-256, décode sans réseau et prépare les réponses sous les IDs exacts. Les trois modes apparaissent comme CORRECT dans les journaux archivés.

Dernier réflexe : la chaîne finale doit respecter trois-mots-minuscules-NN. Si le motif ne correspond pas, je n'envoie rien et je reprends l'étape de décodage.

#### Les cinq questions fondamentales

| Question | Réponse issue des artefacts |
| --- | --- |
| **Quoi ?** | Un blob encodé : le Single Solve part d'une couche hexadécimale ; le Mastery combine plusieurs codecs et treize réponses. |
| **Qui ?** | Chaque réponse est associée à un answer_id, un numéro de set et une livraison précise. |
| **Où ?** | Dans blob_1.txt pour le Single et dans les livraisons Mastery archivées ; le nom du fichier seul ne suffit pas à identifier le set. |
| **Quand ?** | Après réception de la livraison attribuée et vérification de son hash et de sa taille, avant toute préparation de réponse. |
| **Pourquoi ?** | Un slug plausible trouvé au milieu du texte n'est pas la réponse : le contrat désigne la dernière ligne non vide après décodage complet. |
| **Comment ?** | Vérifier SHA-256 et taille, lire les octets, identifier et décoder toutes les couches, reconstruire les fragments sans détruire les retours codés, puis extraire et valider la dernière ligne non vide. |

#### Validation rapportée dans la source

La fiche source indique que Single Solve, Time Trial et Mastery apparaissent CORRECT dans les journaux archivés. Les valeurs sont conservées sous leurs answer_id respectifs ; elles ne doivent pas être réaffectées à un autre set ou à une autre livraison.
