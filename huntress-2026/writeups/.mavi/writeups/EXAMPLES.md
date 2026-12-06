# EXAMPLES — exemples de raisonnement, pas phrases à copier

Ces exemples sont des étalons pédagogiques privés du référentiel. Les deux démonstrations sont des expériences synthétiques réellement exécutées lors de la conception V4, pas des challenges historiques de MAVI. Les commandes et sorties correspondantes ont été contrôlées dans l'environnement de conception ; ce n'était pas le Kali du PC de MAVI. Les noms de travail sont neutres. Les valeurs sont non sensibles. Ne pas publier ces exemples comme des solves réels.

## Exemple A — métadonnées : une extension qui induit en erreur

### Je pars du fichier, pas de son extension
Le fichier s'appelle `picture.jpg`. L'extension annonce un JPEG, mais elle ne fait pas partie des données qui décrivent l'image. Avant de chercher un champ JPEG, je vérifie le format que les octets permettent réellement d'identifier.

```console
m@vi:$ file picture.jpg
picture.jpg: PNG image data, 3 x 2, 8-bit/color RGB, non-interlaced
```

`file` identifie ici un PNG et annonce déjà une largeur de 3 pixels pour une hauteur de 2. Le nom n'est donc pas cohérent avec le format détecté. Je laisse de côté la structure JPEG : il faut comprendre d'où viennent ces deux valeurs dans un PNG.

### Retrouver les dimensions sans se contenter du résultat de file
Je lis les 33 premiers octets. Cela couvre la signature PNG, puis le premier chunk dans son intégralité, CRC compris.

```console
m@vi:$ od -An -tx1 -N 33 picture.jpg
 89 50 4e 47 0d 0a 1a 0a 00 00 00 0d 49 48 44 52
 00 00 00 03 00 00 00 02 08 02 00 00 00 12 16 f1
 4d
```

`od` affiche les données brutes. `-An` retire la colonne des adresses, `-tx1` présente un octet hexadécimal à la fois et `-N 33` limite la lecture à 33 octets. Les huit premiers octets sont la signature PNG. Les quatre suivants, `00 00 00 0d`, annoncent une donnée de 13 octets. `49 48 44 52` est le nom ASCII du chunk : `IHDR`.

```text
Offset décimal   Longueur   Signification
0                8         Signature PNG
8                4         Longueur de la donnée IHDR
12               4         Type IHDR
16               4         Largeur
20               4         Hauteur
24               5         Profondeur, couleur, compression, filtre, entrelacement
29               4         CRC du type et de la donnée
```

Il ne me faut donc pas toute l'image pour obtenir ses dimensions. Les huit octets recherchés commencent à l'offset 16.

```console
m@vi:$ od -An -tx1 -j 16 -N 8 picture.jpg
 00 00 00 03 00 00 00 02
```

`-j 16` saute la signature, la longueur et le type ; `-N 8` ne conserve que les deux entiers. PNG les stocke en big-endian. `00 00 00 03` représente 3, `00 00 00 02` représente 2. En little-endian, ces mêmes octets donneraient 50 331 648 et 33 554 432. Ce n'est pas un autre résultat possible à choisir : le format impose l'ordre de lecture.

### Le contrôle que je veux conserver dans mon solveur
La lecture brute explique le résultat de `file`. Il reste un point utile si je veux automatiser cette opération sur des variantes : ne pas accepter n'importe quels octets comme un chunk IHDR. Je contrôle la signature, la longueur, le type et le CRC.

```python
import os
import sys
import struct
import zlib
from pathlib import Path


def log(text):
    color = sys.stdout.isatty() and 'NO_COLOR' not in os.environ
    prefix = '\033[92m[+]\033[0m' if color else '[+]'
    print(f'{prefix} {text}')


def dimensions(path):
    data = Path(path).read_bytes()[:33]
    if len(data) != 33 or data[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError('Signature ou header invalide')
    size = int.from_bytes(data[8:12], 'big')
    if size != 13 or data[12:16] != b'IHDR':
        raise ValueError('IHDR invalide')
    expected = int.from_bytes(data[29:33], 'big')
    actual = zlib.crc32(data[12:29]) & 0xffffffff
    if actual != expected:
        raise ValueError('CRC IHDR invalide')
    width, height = struct.unpack('>II', data[16:24])
    if not (0 < width < 2**31 and 0 < height < 2**31):
        raise ValueError('Dimensions invalides')
    log(f'CRC IHDR : 0x{actual:08x}')
    log(f'Dimensions : {width} x {height}')


dimensions(sys.argv[1])
```

`struct.unpack('>II', ...)` lit deux entiers non signés de quatre octets en big-endian. `zlib.crc32(data[12:29])` couvre le type `IHDR` et sa donnée, pas la longueur placée avant. Comparer le CRC stocké au CRC calculé permet de refuser un chunk corrompu ; ce contrôle n'est pas une authentification cryptographique.

```console
m@vi:$ python3 dimensions.py picture.jpg
[+] CRC IHDR : 0x1216f14d
[+] Dimensions : 3 x 2
```

La méthode donne les mêmes dimensions que `file`. Elle ne vérifie pas l'image entière ni le contenu des pixels : je n'ai contrôlé que le premier chunk.

**À retenir** — L'extension ne permet pas d'établir le format. La signature dirige la lecture, puis la structure indique l'offset et le boutisme. Le CRC vérifie l'intégrité de ce chunk, pas celle de toute l'image.

**CHEATSHEET**

```text
file <fichier>                      # identifier le format apparent
od -An -tx1 -N 33 <fichier>         # signature + IHDR d'un PNG
od -An -tx1 -j 16 -N 8 <fichier>    # largeur et hauteur PNG
IHDR : longueur 13, largeur/hauteur big-endian
CRC : type + donnée, pas le champ longueur
```

## Exemple B — Web : un changement de raisonnement qui vient du résultat

Exemple de lab synthétique sur loopback uniquement. Le service de test est volontairement réduit à une décision booléenne, sans données protégées. Son code contrôle une policy JSON et, par construction, accepte à tort en cas d'erreur de décodage. Les deux requêtes ci-dessous ont réellement été faites à ce service local de conception, arrêté ensuite. Ce n'est PAS la preuve du challenge Fail Open Friday. Le port affiché est celui du test ; dans une fiche réelle, utiliser un alias public stable si nécessaire.

### Séparer la réponse HTTP de la décision d'accès
Le serveur peut traiter correctement une requête HTTP tout en prenant une décision négative. Je veux donc comparer le comportement normal au comportement obtenu lorsque le décodeur ne comprend plus la donnée.

Je commence avec une policy JSON valide dont `allow` vaut `false`.

```console
m@vi:$ curl --noproxy '*' -sS -G --data-urlencode 'policy={"allow":false}' -w '\nHTTP=%{http_code}\n' 'http://127.0.0.1:33701/decision'
{"allowed":false,"reason":"policy"}
HTTP=200
```

`--noproxy '*'` garantit que ce test local ne passe pas par un proxy. `-sS` masque la progression sans masquer les erreurs ; `-G` place la donnée dans la query string, `--data-urlencode` encode sa représentation et `-w` affiche le statut HTTP après le corps.

Le serveur renvoie 200 alors que `allowed` vaut `false`. Le code HTTP n'est pas mon indicateur d'autorisation. Je dois comparer le champ `allowed` et la raison fournie par l'application.

### Ne modifier que la représentation de la policy
Je conserve la méthode et la route. Seule la donnée change : une accolade seule n'est pas un objet JSON valide. Le but de cette comparaison est de distinguer la décision métier du traitement de l'erreur de parsing.

```console
m@vi:$ curl --noproxy '*' -sS -G --data-urlencode 'policy={' -w '\nHTTP=%{http_code}\n' 'http://127.0.0.1:33701/decision'
{"allowed":true,"reason":"decode_error"}
HTTP=200
```

Le statut HTTP n'a pas changé. En revanche, la décision est devenue positive et `reason` indique `decode_error`. C'est cette différence qui caractérise le comportement fail-open de ce lab : l'erreur de décodage aboutit à l'autorisation plutôt qu'au refus.

Dans le gestionnaire de test, la décision est prise de cette manière :

```python
try:
    policy = json.loads(val)
    allowed = policy.get('allow') is True
    reason = 'policy'
except (ValueError, AttributeError):
    allowed = True
    reason = 'decode_error'
```

La branche `except` est le point important. Elle retourne `True` indépendamment de la policy. Il ne suffit donc pas de protéger l'appel à `json.loads` avec un `try` : la valeur choisie après l'exception détermine le comportement de sécurité. Le traitement d'erreur doit refuser par défaut, selon les exigences d'autorisation du système.

Ce test démontre une décision booléenne incorrecte dans ce lab. Il ne démontre ni accès à une ressource protégée réelle, ni récupération de flag, ni exécution sur le serveur du concours. Le passage final d'un vrai writeup doit être relié à sa propre observation et à son contrat.

### Exemple C — corriger Fail Open Friday sans inventer
Dans le writeup fourni, `curl -i '<cible>/api/clues'` est suivi d'un verdict du Game Master. Retirer cette paire incorrecte. Le contrat dit qu'il faut comparer une décision publique valide et une décision qui ne peut être décodée ; une sortie du writeup nomme `_fail_open_proof` dans le PoC, mais pas ses instructions complètes ni la réponse HTTP. L'agent doit ouvrir la fonction et ses dépendances, retrouver les routes et réponses dans les sources, puis écrire sa démonstration spécifique. Si les corps HTTP ne sont conservés nulle part et que le lab est indisponible, expliquer les deux chemins établis par le code, le contrat et le résultat historique sans inventer la réponse. Demander les traces seulement si le mécanisme central demeure indéterminé. La réussite attestée par le verdict reste acquise ; ne pas copier l'exemple B pour simuler cette cible historique.

## Le test stylistique
Le modèle ne doit pas répéter « je commence », « je conserve », « je vérifie » dans toutes ses fiches. Ces exemples montrent des relations causales, pas une banque de phrases. Chaque étape doit transmettre une observation propre à l'objet. Quand une expérience est nouvelle, écrire au présent, sans fabriquer un souvenir, un rabbit hole ou une validation de concours.

## V6 — calibration de la voix et de la démonstration : ROT47 / fragments

Référence de travail privée : DAY15 Warmups, `content.json` transmis par MAVI. Les fragments courts ci-dessous sont extraits de ses sorties, pas de l'artefact complet. Les commandes `printf`, `tr` et `base64` ont été réellement exécutées sur ces fragments dans l'environnement de rédaction de la V6 ; le test ROT47 fonctionne ici en locale POSIX et C.UTF-8. Aucun résultat de compétition nouveau ni chronologie historique revendiqués. Ce passage sert de référence éditoriale ; ne pas le recopier mécaniquement et ne pas publier les métadonnées privées de ce préambule. Les commandes sur le fichier complet doivent être testées dans Kali si l'agent dispose du fichier attribué.

### Pourquoi les lettres ne suffisent plus

L'indice parle de ponctuation. Dans le début du texte, `}:46 H@C< 564@5:`, je retrouve des espaces aux endroits où j'attendrais des séparations de mots. À l'intérieur des groupes, les signes et les chiffres se mélangent aux lettres. Une rotation de l'alphabet risque de ne modifier qu'une partie du problème.

Je prends les seize caractères du début pour comparer les deux alphabets.

```console
m@vi:$ printf '%s\n' '}:46 H@C< 564@5:' | tr 'A-Za-z' 'N-ZA-Mn-za-m'
}:46 U@P< 564@5:
```

`tr` remplace les caractères selon deux ensembles de même longueur. `A-Za-z` contient les 26 majuscules et les 26 minuscules. Le deuxième ensemble commence à N pour les majuscules et à n pour les minuscules ; arrivé à Z ou z, il reprend au début. Les deux alphabets restent indépendants. `printf '%s\n'` affiche exactement la chaîne en argument suivie d'un retour à la ligne ; le pipe transmet cette donnée à `tr`.

Là, je vois bien le problème : H devient U et C devient P, mais `@`, `<`, les chiffres et les deux-points ne bougent pas. ROT13 ne suffit pas pour donner un texte lisible sur cet extrait. Il faut prendre un alphabet qui comprend aussi ces caractères.

### Passer de ROT13 à ROT47

ROT13 tourne sur 26 lettres. ROT47 applique le même principe sur 94 caractères ASCII, entre `!` (33) et `~` (126), bornes comprises. L'espace est le caractère 32 : il reste en dehors de cette rotation. Ce n'est pas un chiffrement moderne : aucune clé secrète n'est nécessaire.

| | ROT13 | ROT47 |
|---|---|---|
| Alphabet | 26 lettres par casse | 94 caractères ASCII hors espace |
| Décalage | 13 | 47 |
| Modulo | 26 | 94 |
| Chiffres et ponctuation ASCII 33–126 | Inchangés | Transformés |
| Deux applications | Retour à l'entrée | Retour à l'entrée |

Le principe est plus simple à voir en suivant les indices. Si je prends `}` : son code ASCII est 125. Je retire 33, ce qui le place à l'indice 92 dans l'alphabet. Une rotation de 47 dépasse la dernière position. Le modulo me ramène au début.

```text
ASCII 125  →  indice 92  →  92 + 47 = 139
                                      ↓ modulo 94
ASCII  78  ←  45 + 33    ←  indice 45
   N
```

| Entrée | ASCII | Indice initial | (indice + 47) mod 94 | Sortie |
|---|---:|---:|---:|---|
| `}` | 125 | 92 | 45 | N |
| `:` | 58 | 25 | 72 | i |
| `4` | 52 | 19 | 66 | c |
| `6` | 54 | 21 | 68 | e |

Je retrouve `Nice`. Plutôt que de faire le calcul pour tous les caractères, je donne directement les deux alphabets à `tr`.

```console
m@vi:$ printf '%s\n' '}:46 H@C< 564@5:' | tr '!-~' 'P-~!-O'
Nice work decodi
```

La première plage contient les 94 caractères. Dans la seconde, `P-~` représente les 47 dernières positions et `!-O` les 47 premières. Le caractère P (80) est bien 47 positions après ! (33). Le retour au début est déjà inscrit dans la table : la commande suffit pour observer le résultat ; une implémentation Python est néanmoins utile pour comprendre l’algorithme et l’intégrer à un solveur. Voir CALIBRATION.md. Les espaces restent en place. Sur le fichier attribué entier, la forme de commande à vérifier est `tr '!-~' 'P-~!-O' < blob.txt` ; ne publier son résultat complet que si les droits de publication le permettent. `<` fournit le fichier sur l'entrée standard. Si la locale de Kali exige une lecture d'octets déterministe, garder et expliquer `LC_ALL=C` plutôt que prétendre que le résultat est portable sans contrôle.

### Comprendre un assemblage avant d'écrire un solveur

Deux lignes du Mastery contiennent respectivement `TmljZSB3bw==` et `ex qrpb`. La première a l'alphabet et le padding du Base64. La deuxième possède un espace au milieu : je ne peux pas simplement les donner toutes les deux au même décodeur.

Base64 représente des octets avec un alphabet de 64 symboles imprimables, notamment utile au transport de données binaires dans des formats textuels (MIME, RFC 2045 ; définition générale RFC 4648, section 4). Six bits suffisent pour indexer 64 symboles. Trois octets de huit bits donnent 24 bits, soit quatre groupes de six.

```text
T        m        l        j
19       38       37       35
010011   100110   100101   100011
\______________________________/
01001110      01101001      01100011
  0x4e          0x69          0x63
    N             i             c
```

Les deux `=` à la fin de la chaîne complète indiquent que son dernier groupe ne contient qu'un octet d'entrée. Ils ne représentent pas des caractères à ajouter au texte décodé.

```console
m@vi:$ printf '%s' 'TmljZSB3bw==' | base64 -d
Nice wo
m@vi:$ printf '%s' 'ex qrpb' | tr 'A-Za-z' 'N-ZA-Mn-za-m'
rk deco
```

Les deux commandes ne produisent pas de saut de ligne final ; le renderer les sépare visuellement pour garder la lecture claire. `-d` demande à `base64` de décoder plutôt que d'encoder. ROT13 rétablit les lettres du deuxième fragment. Le premier finit par `wo`, le second commence par `rk`. Le mot `work` est réparti sur deux lignes : ajouter un espace ou un retour à la ligne au moment de joindre les résultats le casserait.

```text
01 Base64  ──→  Nice wo ──┐
                          ├── concaténation ──→ Nice work deco
02 ROT13   ──→  rk deco ──┘
```

C'est cette contrainte que le script d'assemblage doit conserver. Sur le vrai Mastery, montrer les autres familles utiles avec leur entrée, commande, sortie et explication ; pour 73 membres, garder les résultats complets autorisés dans des détails repliables, sans répéter 73 fois le même cours. Ne pas inventer les autres sorties : utiliser les artefacts correspondants. Ne pas transformer cet exemple en obligation de dérouler chaque codec de manière identique dans toutes les lanes.

Références : https://www.rfc-editor.org/rfc/rfc2045.html ; https://www.rfc-editor.org/rfc/rfc4648.html.
