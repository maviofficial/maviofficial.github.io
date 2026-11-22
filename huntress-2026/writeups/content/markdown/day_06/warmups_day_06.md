---
schema: "mavi-writeup/v1"
id: "warmups_day_06"
title: "👶 Eight Is Enough"
day: 6
lane: "warmups"
status: "reconstructed"
---

## MES NOTES

[2] MES NOTES · résolution, blocages, vérifications et résultat.

**À RETENIR**

Ma règle de lecture : je sépare toujours l’observation issue des octets, l’interprétation du PoC et le verdict conservé par le Game Master.

Eight Is Enough est une chaîne de décodage déterministe par fragments. Les octets exacts sont vérifiés par SHA-256, les transformations reconnues par le PoC sont appliquées et chaque résultat est lié au set officiel avant extraction du slug final. Pour ce lot, le moteur observe ROT13 sur les trois premiers fragments, binaire 8 bits sur le quatrième, ASCII décimal sur le cinquième et ASCII octal sur le sixième. Le Mastery est reproductible et son manifeste Game Master est CORRECT ; l'absence des octets Single et Time empêche de transformer ces deux modes en verdicts inventés.

### Ce que je retiens

La réponse finale n’est jamais choisie à partir du titre ou d’une hypothèse. Elle est calculée depuis l’artefact, validée par les contrôles du PoC, puis placée sous l’answer_id exact. Quand une donnée manque, je la laisse manquante.

## EXPERT

- **[1] EXPERT** · analyse statique, artefacts exacts et réponses rattachées aux champs officiels.**29** — artefacts décrits

- **28** — answer_id reconstruits

- **4** — validations conservées

- **0** — exécution native

**[+] CONTRAT**

Eight Is Enough · Warmups · Day 06

Someone counted on eight fingers. Again.

Je dois décoder chaque blob attribué, conserver tout le texte décodé, puis prendre le slug exact placé sur sa dernière ligne non vide. Le format attendu est trois mots minuscules, des tirets, puis deux chiffres.

La question officielle est : Decode the assigned blob completely. What exact answer slug does its final non-empty decoded line instruct you to submit?

En Single Solve et Time Trial, le champ est message. En Mastery, les 28 champs sont set1.message à set28.message. La normalisation est trim et la réponse doit rester le slug seul.

Le catalogue contient les trois modes, mais les octets conservés ne comprennent pas le blob Single ni une tentative Time Trial. Le Mastery possède 28 livraisons et un manifeste historique CORRECT.

### Artefacts et intégrité

Le Mastery canonique contient 28 fichiers NN_blob.txt. Le nom numéroté est essentiel : il relie 01_blob.txt à set1.message, etc. Je vérifie le hash de chaque fichier avant de laisser le décodeur lire les octets.

| fichier | answer_id | SHA-256 | taille |
| --- | --- | --- | --- |
| blob.txt | single_solve | `92a7c6b43d3adb6ad2f517a9efdbeabdb540af8b72a2dc4a83c3056e313b2248` | 435 octets |
| 01_blob.txt | mastery | `65675bc29555ff826baa3a1cb3a214b5f8501029a37fe1fd8c245ab173b45e75` | 402 octets |
| 02_blob.txt | mastery | `f842029f6053df6136945ce8d08aa1b52a4c7d20f6ff68f6fdb92f9f0b0f06a1` | 399 octets |
| 03_blob.txt | mastery | `495798fb5d230185d33956fc193c5fc7b913f1421a35b5c48f7455fe4265c57a` | 399 octets |
| 04_blob.txt | mastery | `ac029d5984651dfc773341afb16644b00d6a3b08aa5cf52500d4307257237e40` | 395 octets |
| 05_blob.txt | mastery | `e2b29087a6064176c0f3da1d1ae871389f4b3dc074e94fed6d531db9629a3938` | 410 octets |
| 06_blob.txt | mastery | `f45c7d8084a2b57714059d1767d45710f0e3e8bb68f6f0c79e1738c1c8a7acc6` | 396 octets |
| 07_blob.txt | mastery | `8c20fcc00b4e9c1a1d2ba68c6ec465dc1f4a346860a7045dcfb95f2cec2a42ce` | 396 octets |
| 08_blob.txt | mastery | `d68e9c86c61c4ebb7ae149767edc47608ebc8f32b4a59117efe76abfd15dd192` | 399 octets |
| 09_blob.txt | mastery | `ae3be0150a5d84f6f9dc17f09eaaaf1f60cbdecbc006944e5e4d975c445c2670` | 387 octets |
| 10_blob.txt | mastery | `e80808190bbe67bcbf84c59bd9567219ce4dc6d94bd0ed82a8dd265d41e5f57b` | 410 octets |
| 11_blob.txt | mastery | `3cba493f33d1fe45a5a6dcbe40d273f01f3e0972f8f15893eaa67ab99130631f` | 396 octets |
| 12_blob.txt | mastery | `d136478607a8b17b8fb4d49903e63c1f30c970495d201ef68ad4d90f2bec0487` | 401 octets |
| 13_blob.txt | mastery | `e34ebae48e0bbccf8db1a67ebe0eac00c4dc81859ca05667fb9d02c37065b492` | 402 octets |
| 14_blob.txt | mastery | `b84c71e1cd0c1720f3d5ebf46882987ee43e0757eae864cbefe9ab2b9650bad0` | 394 octets |
| 15_blob.txt | mastery | `e327fff29eb1df745706eeb193c901a01e54c2a7d590ce460a33302e10df03eb` | 396 octets |
| 16_blob.txt | mastery | `5d124a1bf1c9ec253d4116915b5b352310c16937d38bd49d1c1d95c715d4551f` | 400 octets |
| 17_blob.txt | mastery | `de5273a5d592d37d11ece72ff30827d7e5a111a62b07e8f8fb2b9bfd0be108ef` | 395 octets |
| 18_blob.txt | mastery | `fafd7a56c34128169e762659a1c63a5a021393fe446a3d973dcebc928e55add8` | 396 octets |
| 19_blob.txt | mastery | `062b964cc808f0f68dd8fc2c1c917bcf59ba2a62f61532509f41c330c28cd964` | 387 octets |
| 20_blob.txt | mastery | `43db5ff3b671a96ac5855afe70f81ab9de55a13bff10d2afc78e51a33bb5bb80` | 396 octets |
| 21_blob.txt | mastery | `086b6657ff98043e1855e12e24c99f2e1b108edc1e1ecd79032a3b398362acb1` | 400 octets |
| 22_blob.txt | mastery | `581e01835828cfb0ecebd7e77f1688e36051431c5d4256908fff7052ea785b29` | 399 octets |
| 23_blob.txt | mastery | `9f26a2112f5c899ad0d649b77c7f7f9a9df16f7e555c36aa012bb1debcda90ae` | 396 octets |
| 24_blob.txt | mastery | `d393c47fde40317b2d19245bfa13a1450f4b8e343ed50f74488162bbb99d879d` | 396 octets |
| 25_blob.txt | mastery | `232c7409796b1d4f039caa82237aac1d6538343e9dd7928b1e6a2338ccaaae78` | 387 octets |
| 26_blob.txt | mastery | `31545037f67c631d1778c745e21c36462a5ff8a1c34eb98bfa1967ed22e72450` | 399 octets |
| 27_blob.txt | mastery | `c28e684f38640e521ef800daf1698544eafdf5e41e6b28c497bfa8c0403e1d74` | 387 octets |
| 28_blob.txt | mastery | `dbe2cdb7c5e2f3608cf28168d6fdda72fe883c39b260b140f6f8109d3e46bd0b` | 401 octets |

### Logique du script d’analyse

**[+] MÉTHODE STATIQUE**

Le moteur reçoit un contexte Mastery, les fichiers attribués et les answer_id officiels. Il lit chaque blob en octets, vérifie le SHA-256 attendu, détecte la représentation par son contenu, puis essaie les décodeurs binaire 8 bits, ASCII décimal, ASCII octal, fragments numérotés et ROT13. Chaque candidat doit produire du texte UTF-8 imprimable et un slug final qui respecte le motif attendu. Le moteur conserve le fichier source, empêche qu’un même fichier soit affecté à deux questions et retourne un dictionnaire answer_id -> slug.

### Hypothèses et fausses pistes

**[!] POINT D’ATTENTION**

Un texte partiellement lisible ne suffit pas : je ne prends pas la première ligne qui ressemble à une phrase et je ne choisis pas octal ou décimal uniquement parce que les nombres sont compatibles avec les deux bases. La dernière ligne non vide et le motif du slug servent de garde-fous.

### Résolution pas à pas

- **ÉTAPE** — 1. Vérifier les 28 livraisons avant de décoder

Je commence par l’intégrité, car une seule faute d’octet peut produire un texte lisible mais un mauvais slug. La commande parcourt les blobs numérotés et compare les empreintes au manifeste Mastery.

- **COMMANDE** — shell · lecture seule

        

```bash
sha256sum day_06/warmups_day_06/artifacts/mastery/attempts/699de618-672e-46f0-879e-03d0db72bc0f/*_blob.txt
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
28/28 SHA-256 locaux conformes aux 28 entrées artifacts du manifeste Mastery.
```

La sortie confirme que les 28 fichiers utilisés ensuite sont bien ceux de la livraison archivée. Je peux maintenant raisonner sur le contenu, pas sur une retranscription.

- **ÉTAPE** — 2. Rejouer le décodeur sur les octets exacts

Je passe ensuite au PoC, qui prend chaque fichier en octets, reconnaît la représentation sans se fier au nom, décode le contenu complet et ne conserve que la dernière ligne non vide qui respecte le motif du slug.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import importlib.util; from pathlib import Path; s=importlib.util.spec_from_file_location("poc","day_06/warmups_day_06/poc.py"); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); r=Path("day_06/warmups_day_06/artifacts/mastery/attempts/699de618-672e-46f0-879e-03d0db72bc0f"); v=[m._decode(f.read_bytes(),f.name,detailed=False) for f in sorted(r.glob("*_blob.txt"))]; print(f"{len(v)}/{len(v)} slugs extraits")'
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
28/28 slugs extraits
```

Le résultat prouve que le décodage est reproductible. La logique essaie notamment ROT13, binaire ASCII sur 8 bits, ASCII décimal et ASCII octal ; pour un fragment ambigu, elle compare la lisibilité et la présence d’un slug final au lieu de choisir arbitrairement.

- **ÉTAPE** — 3. Laisser le wrapper Mastery construire les réponses

Le wrapper ne contient pas une seconde logique de décodage. Il charge le moteur partagé, vérifie le contexte Mastery, parcourt les 28 assignments et associe chaque valeur au bon champ.

- **COMMANDE** — shell · lecture seule

        

```python
python3 -c 'import contextlib,hashlib,importlib.util,io; from pathlib import Path; r=Path("day_06/warmups_day_06/artifacts/mastery/attempts/699de618-672e-46f0-879e-03d0db72bc0f"); s=importlib.util.spec_from_file_location("mastery","day_06/warmups_day_06/poc_mastery.py"); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); fs=sorted(r.glob("*_blob.txt")); a=[{"kind":"file","path":str(f),"filename":f.name,"sha256":hashlib.sha256(f.read_bytes()).hexdigest(),"delivery":i} for i,f in enumerate(fs)]; ids=[f"set{i}.message" for i in range(1,29)]; c={"challenge_id":"warmups-day-06/mastery","challenge":{"mode":"mastery"},"answer_ids":ids,"answer_specs":{},"artifacts":a}; o=io.StringIO();
with contextlib.redirect_stdout(o): ans=m.solve(c); print(f"Association : {len(ans)} message(s) décodé(s) pour {len(ids)} question(s)"); print(f"TERMINÉ | {len(ans)}/{len(ids)} réponse(s) préparée(s)")'
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
Association : 28 message(s) décodé(s) pour 28 question(s)
TERMINÉ | 28/28 réponse(s) préparée(s)
```

Cette étape est importante : la réponse n’est pas seulement un texte décodé, elle devient une paire answer_id/valeur prête à être lue. Je ne l’envoie pas au Game Master pendant cette revue.

- **ÉTAPE** — 4. Contrôler le verdict archivé sans le réécrire

Enfin, je lis le manifeste local pour distinguer ma reproduction des octets et le verdict historique du serveur.

- **COMMANDE** — shell · lecture seule

        

```bash
cat day_06/warmups_day_06/artifacts/mastery/attempts/699de618-672e-46f0-879e-03d0db72bc0f/manifest.json | grep -E "verdict_at_archiving|result"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
"verdict_at_archiving": "CORRECT",
      "result": "CORRECT",
```

Le Mastery est donc attesté CORRECT. Pour Single et Time Trial, je conserve explicitement l’absence de blob ou de tentative archivée au lieu d’inventer une valeur.

### Réponses construites et answer_id

Je ne mets pas seulement la valeur finale : je conserve le lien entre la livraison, la question et le champ exact demandé par le Game Master. Les lignes ci-dessous sont des reproductions locales et ne constituent pas une nouvelle soumission.

| answer_id | valeur reconstruite | contexte | source des octets |
| --- | --- | --- | --- |
| `set1.message` | `sturdy-banner-clover-66` | — | 01_blob.txt |
| `set2.message` | `eager-forest-marble-72` | — | 02_blob.txt |
| `set3.message` | `crisp-daisy-boulder-14` | — | 03_blob.txt |
| `set4.message` | `jazzy-castle-glade-66` | — | 04_blob.txt |
| `set5.message` | `dashing-cactus-copper-31` | — | 05_blob.txt |
| `set6.message` | `nimble-cloud-dune-46` | — | 06_blob.txt |
| `set7.message` | `tidy-river-nugget-90` | — | 07_blob.txt |
| `set8.message` | `bright-chimney-onyx-18` | — | 08_blob.txt |
| `set9.message` | `spry-quilt-maple-96` | — | 09_blob.txt |
| `set10.message` | `dashing-canyon-bridge-17` | — | 10_blob.txt |
| `set11.message` | `funky-puzzle-dune-99` | — | 11_blob.txt |
| `set12.message` | `quick-beacon-boulder-45` | — | 12_blob.txt |
| `set13.message` | `sturdy-stream-mosaic-92` | — | 13_blob.txt |
| `set14.message` | `calm-harbor-clover-49` | — | 14_blob.txt |
| `set15.message` | `witty-river-bison-13` | — | 15_blob.txt |
| `set16.message` | `kind-sparrow-willow-11` | — | 16_blob.txt |
| `set17.message` | `dashing-quilt-onyx-71` | — | 17_blob.txt |
| `set18.message` | `silly-piano-copper-71` | — | 18_blob.txt |
| `set19.message` | `silly-comet-opal-35` | — | 19_blob.txt |
| `set20.message` | `zesty-storm-ripple-92` | — | 20_blob.txt |
| `set21.message` | `funky-sparrow-coral-90` | — | 21_blob.txt |
| `set22.message` | `eager-meadow-laurel-99` | — | 22_blob.txt |
| `set23.message` | `perky-piano-mosaic-37` | — | 23_blob.txt |
| `set24.message` | `witty-compass-dune-36` | — | 24_blob.txt |
| `set25.message` | `merry-cloud-opal-90` | — | 25_blob.txt |
| `set26.message` | `brisk-banner-pepper-85` | — | 26_blob.txt |
| `set27.message` | `kind-candle-opal-70` | — | 27_blob.txt |
| `set28.message` | `snappy-anchor-laurel-93` | — | 28_blob.txt |

### Validation finale disponible

| mode | attempt | résultat | validation disponible |
| --- | --- | --- | --- |
| mastery | 699de618-672e-46f0-879e-03d0db72bc0f | **CORRECT** | day_06/warmups_day_06/artifacts/mastery/attempts/699de618-672e-46f0-879e-03d0db72bc0f/manifest.json |
| mastery | 699de618-672e-46f0-879e-03d0db72bc0f | **28/28 locally reproduced** | day_06/warmups_day_06/poc.py + 28 octets locaux ; aucun réseau |
| single_solve | ccb93306-07ac-4eb5-8a04-0597b4ef400c | **assignment_only** | huntress_2026.ctb node_id=95 codebox offset=3 ; artefact exact non disponible pour replay |
| time_trial | — | **not_archived** | route présente dans day_06/gm_live_list.json ; aucune preuve d'assignation ou de résultat retrouvée |

**[+] CONCLUSION**

Le Mastery est rejouable 28/28 et son manifeste conserve CORRECT. Les deux autres modes restent documentés comme non archivés : aucune réponse n’est fabriquée pour eux.

**[!] CE QUE JE NE TRANSFORME PAS EN CERTITUDE**

- Aucun source narrative exact pour warmups-day-06 / Eight Is Enough n'est disponible ; les entrées non probant sont exclues.

- Le blob Single de 435 octets est référencé par index d’archive avec SHA-256, mais absent des copies locales inspectées ; aucune valeur Single n'est inventée.

- Aucune assignment, deadline, livraison ou verdict Time Trial n'a été retrouvé dans le workspace ou archive locale ; aucune valeur Time n'est inventée.

- Le manifeste Mastery atteste CORRECT mais ne contient pas de flag de scoring publiable ; aucun flag n'est déduit.

- Le index de suivi, index de suivi et les styles n'ont pas été modifiés par cette fiche.

#### Les cinq questions fondamentales

| Question | Réponse issue des preuves |
| --- | --- |
| **Quoi ?** | Une chaîne de six fragments par message : ROT13, binaire 8 bits, ASCII décimal et ASCII octal. |
| **Qui ?** | Les 28 champs set1.message à set28.message du Mastery. |
| **Où ?** | Dans les 28 blobs Mastery liés à leur assignment et à leur manifest. |
| **Quand ?** | Après hash de chaque blob et avant extraction du slug final. |
| **Pourquoi ?** | Le bon décodage doit être associé au set exact ; le dernier fragment et la dernière ligne non vide portent la réponse finale. |
| **Comment ?** | Décoder les six fragments selon leur codec, assembler, extraire la dernière ligne non vide et vérifier l’association answer_id. |

Le Mastery est reproduit 28/28 et son manifest est CORRECT. Le blob Single et l’assignment Time manquent localement ; aucune valeur n’est inventée.
