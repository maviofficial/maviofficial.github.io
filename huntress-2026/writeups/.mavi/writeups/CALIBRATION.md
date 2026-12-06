# CALIBRATION — étalon court pour petits modèles (V7)

## V10.1 — mini-démonstration Web, contexte pédagogique indépendant
Exemple de lecture d'une réponse HTTP, sans cible réelle de concours : un service pédagogique local peut retourner un document JSON contenant `{"status":"ready","items":2}`. Le point est de comprendre le protocole et la différence entre le statut HTTP et les données applicatives. Ne jamais réutiliser cette réponse comme preuve de challenge.

1. Dans une trace réelle, montrer la ligne de requête, le header `Host` si pertinent, puis la ligne de statut, `Content-Type`, la ligne vide et le corps. Dans un laboratoire local autorisé, `curl -i http://127.0.0.1:8000/status` permet de voir headers et corps ; `-i` inclut les headers de réponse. Ne pas annoncer une sortie avant d'avoir exécuté la commande.
2. Le code HTTP 200 renseigne sur le traitement de la requête ; les champs JSON sont propres à l'application. `jq '.items'` extrait la valeur, sans prouver seul l'autorisation ou un effet serveur. Expliquer le type de donnée, l'indice, la comparaison utile et ce que le résultat ne permet pas de déduire.
3. Montrer une figure qui sépare la réponse en statut, headers et corps ; une autre figure seulement si la décision ou l'état doit être comparé. Relier les figures aux données réelles du défi.
4. Python vient ensuite si utile pour la manipulation structurée : `json.loads()` décode le corps, `obj["items"]` récupère le champ et un contrôle de type protège l'interprétation. Exécuter sur le corps réellement disponible, avec sortie colorée et sans hardcoder le résultat. Ce traitement ne crée pas une preuve d'interaction HTTP.

Contre-exemple observé dans l'archive MAVI : afficher `print({"ok": True})` ou rechercher `ok` dans le PoC et présenter la sortie comme verdict serveur. Correction : afficher la vraie trace si disponible, sinon dire ce que le code contrôle ; compléter la connaissance avec une expérience explicitement pédagogique et demander le fichier de trace seulement si un fait central reste irremplaçable. Afficher ensuite la vraie validation historique séparément lorsque disponible et publiable. Les mentions de corrections éditoriales ci-dessus ne doivent jamais être copiées dans l'article.

Ce fichier est obligatoire dans le noyau. Il montre la qualité attendue, pas un gabarit à recopier. Avant une rédaction longue, lire l'exemple approprié et réaliser une première séquence de même densité. Les passages ci-dessous sont des démonstrations pédagogiques exécutées sur un extrait du DAY15 fourni, pas une nouvelle résolution historique. Les réponses et verdicts complets restent dans les preuves du propriétaire. Ne pas publier ce préambule dans un article.

## Échec à ne pas reproduire
`LC_ALL=C tr ... | sed ... | tail ... | grep ...` puis résultat final et trois paragraphes sur le contrat : le mécanisme est noyé. Autre échec : 15 transformations réalisées par un seul script sans expliquer les entrées/sorties. Échec inverse : supprimer Python parce que `tr` fonctionne. Troisième échec : inventer des essais historiques pour donner du rythme. Une démo courte mais substantielle est meilleure que dix titres génériques.

## Exemple de rédaction : ROT47, de la manipulation à l'implémentation

L'indice parle de ponctuation. Sur les seize premiers caractères, on voit bien que les espaces séparent des groupes, mais à l'intérieur des groupes il n'y a pas que des lettres. Une rotation de 13 positions laisse justement les chiffres et les signes inchangés. Pour comprendre ce qui se passe, prenons `}:46`. Si j'utilise ROT13, rien ne change dans ce groupe. Je veux donc voir ce que donne une rotation sur l'ensemble des caractères ASCII imprimables hors espace.

L'intervalle commence à `!` (33) et se termine à `~` (126). Il contient 126 - 33 + 1 = 94 caractères. Pourquoi 47 ? Parce que 47 est la moitié de 94 : appliquer deux fois la rotation revient à avancer de 94 positions, donc à revenir au point de départ. Ce n'est pas un chiffrement moderne et il n'y a pas de clé secrète.

| Caractère | ASCII | Indice (ASCII - 33) | Après +47 modulo 94 | Résultat |
|---|---:|---:|---:|---|
| `}` | 125 | 92 | 45 | N |
| `:` | 58 | 25 | 72 | i |
| `4` | 52 | 19 | 66 | c |
| `6` | 54 | 21 | 68 | e |

```text
! … O  |  P … ~    alphabet d'origine
P … ~  |  ! … O    alphabet de substitution
```

La formule revient à `33 + (125 - 33 + 47) % 94 = 78` pour `}`. Le code 78 est N. Il faut donc effectuer une correspondance caractère par caractère. Plutôt que calculer toute la table à la main, je donne directement les deux alphabets à `tr`.

```console
m@vi:$ printf '%s' '}:46 H@C< 564@5:' | tr '!-~' 'P-~!-O'
Nice work decodi
```

`printf '%s'` envoie exactement la chaîne, sans retour à la ligne supplémentaire ; `|` transmet cette sortie à `tr`. `!-~` définit l'alphabet d'origine. Le deuxième commence à P et revient à ! après ~. Les caractères absents de l'alphabet de départ restent inchangés. Le résultat obtenu nous donne le début d'une phrase anglaise, pas simplement un motif de slug.

### Et si je veux faire cette rotation en Python ?
La commande `tr` est parfaite pour lire le texte. Mais pour traiter un ensemble de transformations différentes, je veux pouvoir intégrer cette opération dans mon propre décodeur. Python permet de parcourir les octets et d'appliquer le même calcul sans construire une commande shell pour chaque fragment.

```python
import sys
import os
from pathlib import Path

color = sys.stdout.isatty() and "NO_COLOR" not in os.environ
GREEN = "\033[92m" if color else ""
CYAN = "\033[96m" if color else ""
RESET = "\033[0m" if color else ""


def rot47(data):
    return bytes(
        33 + (value - 33 + 47) % 94 if 33 <= value <= 126 else value
        for value in data
    )


if len(sys.argv) != 2:
    raise SystemExit("Usage : python3 rot47.py fichier.txt")
data = Path(sys.argv[1]).read_bytes()
result = rot47(data)
print(f"{CYAN}[*] Entrée : {len(data)} octets{RESET}")
print(f"{GREEN}[+] Texte : {result.decode('ascii', errors='backslashreplace')}{RESET}")
if rot47(result) != data:
    raise SystemExit("Échec du contrôle de réversibilité")
print(f"{GREEN}[+] Double rotation : entrée retrouvée{RESET}")
```

`Path(...).read_bytes()` lit les octets sans conversion de fins de ligne. `for value in data` les fournit comme entiers de 0 à 255. La condition limite la rotation aux codes 33 à 126 ; sinon, l'octet traverse le décodeur inchangé. Le modulo reproduit exactement la table que je viens de donner à `tr`. Je contrôle ensuite la réversibilité : cela vérifie la propriété du codec, pas l'identité d'une réponse de concours. Les couleurs servent à différencier l'entrée et les résultats ; aucune séquence ANSI si la sortie est redirigée ou NO_COLOR est défini.

```console
m@vi:$ python3 rot47.py extrait.txt
[*] Entrée : 16 octets
[+] Texte : Nice work decodi
[+] Double rotation : entrée retrouvée
```

La sortie utile est identique à celle de `tr`. L'argument `extrait.txt` est le fichier contenant exactement les seize caractères de l'exemple (sans retour à la ligne). Dans le vrai writeup, utiliser le fichier attribué en entier et capturer ses propres résultats. Si la locale de Kali permet la commande minimale, ne pas ajouter de locale ; dans le cas contraire expliquer et tester la solution retenue. Ne pas recopier une sortie fictive de blob entier.

## Assemblage : ce que le modèle doit reproduire pour un gros Mastery
Le DAY29 transmis organise la matière en une carte des familles et deux détails distincts pour les 143 membres et les 143 réponses. C'est l'étalon de couverture. Pour DAY15, les 15 positions observées dans le premier membre demandent 15 familles de conversion, dont Base64, ROT13, hex, binaire, décimal, octal, URL, HTML, JSON, Base32, Base64 sans padding, inversion, Atbash, César et ROT47. Montrer les commandes et sorties pertinentes de chaque famille nouvelle (ou expliquer pourquoi on ne la redémontre pas), puis une implémentation Python du mécanisme et de l'assemblage complet. Le tableau n'est pas le cours entier. Pour illustrer la jonction :

```console
m@vi:$ printf '%s' 'TmljZSB3bw==' | base64 -d
Nice wo
m@vi:$ printf '%s' 'ex qrpb' | tr 'A-Za-z' 'N-ZA-Mn-za-m'
rk deco
```

```text
Nice wo ──┐
          ├── Nice work deco
rk deco ──┘
```

Les sorties réelles ne terminent pas par une nouvelle ligne ; la console les sépare visuellement. Le script doit concaténer exactement, sans insertion d'espace ni nettoyage destructeur. Montrer les fonctions du vrai PoC qui gèrent les ambiguïtés, l'ordre, les tailles et les associations. Si plusieurs versions existent, distinguer code historique et code pédagogique. Les deux détails complets sont générés depuis les données vérifiées, pas depuis une prose en boucle. Les réponses interdites restent privées. DAY29 n'est pas un modèle à copier mot pour mot ni à imposer à HTB.

## Transposer à d'autres disciplines
- Forensics : lire `file` / `xxd` ou l'outil spécialisé, expliquer les octets, puis parser les champs en Python, contrôler la taille, les unités et le boutisme. Le PNG d'EXAMPLES.md sert de seconde référence.
- Reverse : montrer le désassemblage et le rôle de l'instruction, les valeurs ou registres nécessaires, puis implémenter la transformation si utile en Python (ou dans le langage pertinent), comparer au résultat de l'analyse ; ne pas exécuter de sample hostile.
- Web / API : montrer les requêtes/réponses autorisées et la logique, puis expliquer le traitement des données ou le code du solveur réellement utilisé, sans fabriquer une réponse ni lancer de requête distante. Ne pas produire d'automatisation d'exploitation supplémentaire hors périmètre.
- OSINT / diagnostic : un script n'est pas obligatoire si aucune automatisation utile n'existe. Prouver la recherche, la décision et sa limite.

## Rendu : contrat d'acceptation
Un terminal, une invite, une commande sur la même ligne, sortie contiguë. Prompt dans l'accent de lane, commande contrastée (cyan), options en vert clair ou accent, chaîne de caractères distincte (ambre), sortie neutre, valeurs/événements décisifs accentués ; erreur en rose/rouge, succès en vert. Ne pas confondre syntaxe et signification. Les labels sont facultatifs, pas trois cartes imbriquées. Un script long garde sa propre coloration syntaxique. Contraste et copie des commandes exactes ; pas de couleur arbitraire sur chaque caractère. Respecter les tokens de PALETTE.md et le renderer réel. Le contrôle final exige une capture ou inspection réelle ; signaler un blocage de renderer sans prétendre qu'il est corrigé.

Maquette autonome de référence : `.mavi/writeups/reference/terminal.html` (hors site public). Ouvrir pour comparer le rendu, pas pour copier un CSS par challenge.

## V10.1 — référence visuelle
Pour reproduire cette densité sans se limiter au tableau, ouvrir `reference/pedagogy.html` (séquence ROT47 complète et neutre) puis `reference/diagrams.html` (rotation, base64, assembly, xor ou autre). Remplacer les données par celles du challenge, construire effectivement la figure et vérifier le rendu. Voir PEDAGOGY.md et VISUALS.md.

## V10.1 — exemple de cahier spécifique et test de profondeur
Exemple pédagogique (pas un texte à recopier dans chaque fiche) sur le mécanisme ROT47 du Day15 déjà vérifié dans ce référentiel :
**À retenir — la rotation porte sur un intervalle, pas sur les 256 octets.** En ASCII, `!` vaut 33 et `~` vaut 126 ; cela donne 94 positions. La valeur `}` (125) est à l'indice 92. Après +47, 139 modulo 94 = 45, puis 45 + 33 = 78 (`N`). Un espace vaut 32 : il ne doit pas tourner. Ce détail explique pourquoi le texte conserve ses frontières de mots. Une rotation de 13 sur les lettres laisse la ponctuation intacte, et ne suffit pas ici. Deux rotations de 47 donnent 94, donc l'identité sur cet alphabet ; l'aller-retour est un contrôle de cohérence, pas la preuve que toute chaîne imprimable est du ROT47. Une phrase lisible et le contrat du défi apportent un autre contrôle. Pour un lot de fragments, conserver les séparateurs et l'ordre, ne pas joindre automatiquement avec des espaces : les coupures peuvent tomber au milieu d'un mot. Le cahier retient la règle et ses limites, pas la réponse du concours.
**CHEATSHEET — reconnaître, vérifier, automatiser.** `cat blob.txt` pour regarder la donnée ; `xxd -g 1 blob.txt` si la représentation des octets est nécessaire (`-g 1` : un octet par groupe). `tr '!-~' 'P-~!-O' < blob.txt` pour la substitution, si les plages ont été vérifiées dans l'environnement ; `tr` transforme le premier ensemble selon le second, les caractères hors ensemble restent intacts. En Python, la formule `33 + (value - 33 + 47) % 94` ne s'applique que pour 33 à 126 ; conserver le reste. Pour vérifier le résultat, comparer les sorties Linux/Python sur les mêmes octets. Pour les lots, vérifier les numéros, les positions et l'association à la question avant de rendre la valeur. Si un autre alphabet est annoncé, ne réutiliser ni 33 ni 94 sans vérifier ses bornes. Cet exemple est un développement d'une seule notion, pas un cahier complet ni un texte type.
**Contre-exemple** : « Je pars du contrat, je vérifie le hash, le PoC décode, je conserve les modes. CHEATSHEET : file / sha256sum / python3 poc.py ». Cela pourrait s'appliquer à n'importe quel défi et n'explique pas la rotation. Ne pas livrer. Une fiche longue comme SHA1-Hulud doit garder les chapitres et le raisonnement technique utiles même quand de nouvelles figures sont ajoutées. Le modèle ne doit jamais prendre l'exemple ROT47 de quelques paragraphes comme plafond de longueur.


## Exemple historique : une cible HTTP fermée, un client et une validation conservés
Ce cas est conceptuel, pas une trace Huntress : un client reçoit un document de configuration et construit une requête JSON selon ce contrat. Si la réponse originale n'est plus conservée, montrer le code qui produit le corps, les types, la sérialisation et le format réellement exigé. Une représentation de requête issue du code indique sa provenance (« Le client construit cette requête ») sans fournir de réponse inventée. Si une route est lue depuis la configuration, représenter cette relation dans un schéma, sans deviner le chemin exact. Une petite démonstration JSON sur des données non sensibles permet de comprendre la transformation, mais ne valide pas le service. Enfin, afficher séparément la réponse exacte autorisée et le verdict réellement archivés, s'ils existent. Ne pas imposer une reconstitution de l'application, une nouvelle tentative ni des captures impossibles. Un article qui explique ainsi tous les mécanismes établis peut être complet ; seules les lacunes centrales restent en privé. Développer autant que dans une investigation active, avec les mêmes exigences de profondeur, figures et code.
