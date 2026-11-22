---
schema: "mavi-writeup/v1"
id: "warmups_day_07"
title: "👶 Percent Chance"
day: 7
lane: "warmups"
status: "reconstructed"
---

## MES NOTES

Aucune note personnelle contemporaine n’est conservée dans la source. La méthode ci-dessous est reconstruite à partir des octets, des assignments et du PoC : conserver les bytes, décoder les couches de percent-encoding jusqu’à stabilisation, puis prendre la dernière ligne non vide. Le Mastery complémentaire reste séparé des reçus personnels Mavi.

#### CHEATSHEET



```bash
sha256sum blob.txt
xxd -g 1 -l 64 blob.txt
```



## EXPERT

#### Objectif

Percent Chance donne un blob dont l’adresse est volontairement encodée. Il faut lire les octets exacts, reconnaître les couches de percent-encoding, reconstruire le texte et soumettre le slug de la dernière ligne non vide.

#### Intégrité des livraisons

| Mode | Fichier | Taille | SHA-256 |
| --- | --- | ---: | --- |
| Single Solve | blob.txt | 318 octets | 210648ada053fb7d20c65ba66f379abc17b4e02cff6d9a3508a3b595f0195a89 |
| Time Trial | 01_blob.txt | 327 octets | 58a06d1b643e6599deb23503f5114b16a791a6f65e8c1d010a7df0daf7e08c04 |
| Mastery complémentaire | 01_warmups-day-07-mastery.zip | 16 353 octets | fd493b096951e3209cce6ef9e5c6d7c3d5320273d11a16ed45e8ea348637006a |

Le ZIP Mastery contient 33 membres blob-01.txt à blob-33.txt. Le mapping de ces noms vers set1.message à set33.message vient de l’assignment et du manifest complémentaire.

#### Pipeline

1. Vérifier le SHA-256 de la livraison exacte.
2. Conserver les octets bruts ; ne pas normaliser l’URL ou convertir les signes plus.
3. Détecter les séquences %HH et décoder couche par couche.
4. Décoder le texte final en UTF-8.
5. Retirer les lignes vides et prendre la dernière ligne non vide.
6. Vérifier le format trois mots minuscules, puis deux chiffres, et associer au bon answer_id.



```python
import re
from urllib.parse import unquote_to_bytes

def decode_percent_layers(raw: bytes) -> str:
    current = raw
    while re.search(rb"%[0-9A-Fa-f]{2}", current):
        decoded = unquote_to_bytes(current.decode("ascii"))
        if decoded == current:
            break
        current = decoded
    return current.decode("utf-8")

def last_non_empty_line(text: str) -> str:
    return next(line.strip() for line in reversed(text.splitlines()) if line.strip())
```



Explication pas à pas :

1. La regex repère les séquences percent-encoded valides.
2. unquote_to_bytes décode une couche en octets ; le code recommence tant qu’une autre couche %HH subsiste.
3. Le résultat final est décodé en UTF-8, sans conversion en formulaire web.
4. last_non_empty_line sélectionne la ligne demandée, pas une phrase intermédiaire.

#### Single et Time Trial — reçus personnels Mavi

| Mode | Tentative | answer_id | Valeur | Verdict |
| --- | --- | --- | --- | --- |
| Single Solve | d135fc80-01d7-4dd1-89e0-a7e754683b34 | message | witty-storm-fern-77 | CORRECT |
| Time Trial | f420a5f2-16ab-4f55-af9a-71ce0fe0e77c | message | funky-cactus-copper-20 | CORRECT |

#### Mastery — archive complémentaire, non reçue personnelle Mavi

Le scoreboard personnel conserve un statut Mastery CORRECT, mais pas l’assignment détaillé ni les 33 answer_id personnels. Les 33 valeurs ci-dessous proviennent de l’archive complémentaire c841d0e4-29af-4a6a-b758-548b0b788db9 ; elles ne sont pas présentées comme un reçu personnel Mavi. La variante test_1 2197ac29 est distincte et n’est pas fusionnée.

| answer_id | Valeur |
| --- | --- |
| set1.message | quick-basket-nugget-20 |
| set2.message | plucky-stream-butter-54 |
| set3.message | quiet-cactus-marble-66 |
| set4.message | lucky-forest-butter-60 |
| set5.message | jaunty-cactus-maple-42 |
| set6.message | sturdy-tent-bridge-76 |
| set7.message | jolly-rocket-petal-80 |
| set8.message | calm-crater-flint-97 |
| set9.message | spiffy-comet-pepper-10 |
| set10.message | kind-compass-juniper-11 |
| set11.message | jolly-sprout-ivy-31 |
| set12.message | spry-sprout-ripple-31 |
| set13.message | groovy-button-opal-13 |
| set14.message | peppy-sparrow-harbor-80 |
| set15.message | plucky-piano-grove-45 |
| set16.message | fancy-piano-glade-72 |
| set17.message | proud-forest-brook-32 |
| set18.message | quick-garden-blossom-78 |
| set19.message | merry-quilt-quill-25 |
| set20.message | cozy-prairie-coral-32 |
| set21.message | jovial-tent-laurel-58 |
| set22.message | speedy-cactus-cocoa-66 |
| set23.message | zesty-stream-grove-47 |
| set24.message | tidy-summit-waterfall-22 |
| set25.message | speedy-meadow-blossom-93 |
| set26.message | cozy-starfish-bridge-81 |
| set27.message | jazzy-button-hazel-81 |
| set28.message | speedy-sprout-pepper-73 |
| set29.message | silly-meadow-cocoa-51 |
| set30.message | jaunty-sprout-cider-20 |
| set31.message | bright-squirrel-onyx-62 |
| set32.message | dapper-signal-flint-35 |
| set33.message | clever-coral-trail-74 |

Le manifest complémentaire c841d0e4 porte CORRECT sur les 33 answer_id. La provenance reste explicitement complémentaire.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un blob URL/texte encodé en percent-encoding dont la dernière ligne non vide contient un slug. |
| **Qui ?** | Le blob et son answer_id exact ; pour Mastery, set1.message à set33.message dans l’archive complémentaire. |
| **Où ?** | Dans blob.txt, le blob Time et les 33 membres du ZIP Mastery complémentaire. |
| **Quand ?** | Après vérification du hash et décodage complet de toutes les couches. |
| **Pourquoi ?** | Un slug plausible au milieu du texte n’est pas nécessairement la réponse ; le contrat désigne la dernière ligne non vide. |
| **Comment ?** | Décoder les couches percent-encoding en bytes, UTF-8, extraire la dernière ligne et router par answer_id. |

#### Validation et limites

Single et Time Trial sont CORRECT avec des reçus personnels Mavi. Le scoreboard personnel conserve Mastery CORRECT sans les answer_id ; les 33 valeurs détaillées sont uniquement issues de l’archive complémentaire. Aucun flag n’est copié.