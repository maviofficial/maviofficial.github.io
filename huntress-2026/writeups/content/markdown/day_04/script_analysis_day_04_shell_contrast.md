---
schema: "mavi-writeup/v1"
id: "script_analysis_day_04_shell_contrast"
title: "📜 Dim and Dimmer"
day: 4
lane: "script-analysis"
status: "verified"
---

## MES NOTES

Je commence par vérifier les octets et le contrat avant de regarder les valeurs. Je garde les trois modes séparés : le Single est rejoué avec le ZIP local, le Time Trial avec son assignment et son SHA-256, puis le Mastery avec deux livraisons liées aux préfixes set1/set2. Je lis les transformations sans exécuter les samples. La sortie locale me donne 231/231 en Single, 231/231 en Time Trial et 462/462 en Mastery ; je réserve le mot CORRECT aux journaux Game Master archivés.

#### CHEATSHEET



```powershell
Get-FileHash evidence.zip -Algorithm SHA256
Get-ChildItem evidence -File
rg -n "representation|transform|control|answer_id" evidence
```



## EXPERT

#### Objectif

Dim and Dimmer demande de reconstruire statiquement des descripteurs cachés dans des scripts PowerShell, JScript, Batch/CMD et VBScript, puis de classifier les comportements et les chaînes de stages. Le ZIP AES protège les octets au repos ; le PoC ouvre les membres en mémoire. Aucun script PS1, JS, CMD, BAT ou VBS n’est exécuté.

#### Inventaire et empreintes

Le ZIP Single contient 30 membres : 3 PS1, 9 JScript, 5 CMD, 4 BAT et 9 VBScript.

| Variante | Taille | SHA-256 |
| --- | ---: | --- |
| Single evidence.zip | 29 767 octets | 0d0dd7a9a5aeb504eb6c88dc3bb83e8864c4152ed5f3cf3ffd87e80f46bb2591 |
| Time 01_evidence.zip | 29 661 octets | 6830fecdf4b1bfdf85bb1568be19e50d933bc3848014965379f6974ed0f3f3aa |
| Mastery set1 | 30 528 octets | eec6399ce8327b97eb21f67c431ff01e35ccb337d7f96b5ac6f034a4674df701 |
| Mastery set2 | 30 339 octets | 50af14b668c7a862b297cf69641be9787fa25b621692b47a82419a97c5a5b4b8 |

#### Pipeline statique

1. Vérifier le SHA-256 du conteneur attribué.
2. Ouvrir le ZIP AES en mémoire et inventorier les fichiers sans extraction persistante.
3. Décoder les représentations : Base64/UTF-8/JSON, hexadécimal compact, octets décimaux, puis transformations réversibles.
4. Reconstruire le descripteur de chaque specimen sans eval, interpréteur ni réseau.
5. Router chaque champ selon son answer_id et son artifact SHA-256. En Mastery, set1 et set2 sont liés à leurs ZIP par hash ; l’ordre des fichiers ne sert jamais de preuve.

#### Familles et classification

| Famille | Ce qu’il faut reconstruire | Exemples observés |
| --- | --- | --- |
| PowerShell | Rôle, technique ATT&CK et indicateurs | resource_hijacking/T1496, synthetic_collection, synthetic_impact/T1486 |
| JScript | Rôle, adapter et chaîne de stage | stager/T1105, dropper/T1140, uploader/T1041, staged_chain/T1059.007 |
| Batch/CMD | Expansion, contrôle et graphe | percent, delayed, call_double, for_indirect ; direct, goto_dispatch, call_subroutine, if_guard, errorlevel_guard |
| VBScript | Représentation, transformation et contrôle | decimal_pipe, hex_compact ; reverse_bytes, repeating_key_xor, rolling_xor, identity |

Le premier téléchargement visible ne suffit pas à déterminer la technique finale. Il faut suivre le terminal du graphe et le handoff de stage. Les URLs, chemins, campagnes et indicateurs décodés sont des fixtures synthétiques : ils sont lus comme texte et ne sont jamais contactés.

#### Exemples de réponses

| answer_id | Valeur | Source |
| --- | --- | --- |
| resource-scenario | resource_hijacking | resource-sample.ps1 |
| resource-attack | T1496 | resource-sample.ps1 |
| collection-scenario | synthetic_collection | collection-sample.ps1 |
| impact-attack | T1486 | impact-sample.ps1 |
| jscript-stager-attack | T1105 | memory-stage.js |
| jscript-dropper-attack | T1140 | embedded-write.js |
| batch-stager-expansion | delayed | memory-stage.bat |
| batch-stager-control | call_subroutine | memory-stage.bat |
| batch-chain-graph | single | staged-handoff.bat |
| vbscript-stager-representation | hex_compact | memory-stage.vbs |
| vbscript-stager-transform | repeating_key_xor | memory-stage.vbs |
| vbscript-stager-control | direct | memory-stage.vbs |

#### Extrait Python pédagogique : transformations réversibles



```python
def reverse_bytes(data: bytes) -> bytes:
    return data[::-1]

def repeating_key_xor(data: bytes, key: bytes) -> bytes:
    if not key:
        raise ValueError("Clé XOR vide")
    return bytes(value ^ key[i % len(key)] for i, value in enumerate(data))

def decode_hex_compact(text: str) -> bytes:
    compact = "".join(text.split())
    return bytes.fromhex(compact)

# Ces helpers illustrent les transformations documentées.
# La représentation, les paramètres et le specimen viennent toujours du contrat.
```



Explication pas à pas :

1. reverse_bytes inverse l’ordre des octets sans interpréter le contenu.
2. repeating_key_xor applique une clé répétée ; la clé vide est refusée pour éviter une boucle invalide.
3. decode_hex_compact retire les séparateurs puis convertit les paires hexadécimales en octets.
4. Le descripteur indique quelle transformation appliquer et dans quel ordre. Ces helpers ne remplacent pas le moteur complet et n’exécutent jamais les scripts.

#### Les cinq questions fondamentales

| Question | Réponse |
| --- | --- |
| **Quoi ?** | Un pack AES de 30 scripts répartis entre PS1, JScript, CMD/BAT et VBScript. |
| **Qui ?** | Les rôles de scripts, leurs adapters, les techniques ATT&CK et les stages liés par les descripteurs. |
| **Où ?** | Dans les membres de evidence.zip et les descripteurs reconstruits à partir de chaque specimen. |
| **Quand ?** | À chaque couche de représentation et de transformation, puis au passage de contrôle vers le stage suivant. |
| **Pourquoi ?** | Une chaîne doit être classée selon son comportement terminal, pas selon un seul indice isolé. |
| **Comment ?** | Hash, ouverture en mémoire, décodage statique, reconstruction du graphe et routage par answer_id + SHA-256. |

#### Validation et limites

| Mode | Rejeu local | Verdict archivé |
| --- | ---: | --- |
| Single Solve | 231/231 | CORRECT dans VALID.txt ; assignment Single détaillé non conservé |
| Time Trial | 231/231 | CORRECT, attempt e47bb773-a735-4c32-b29a-6c5ed44fd864 |
| Mastery | 462/462 | CORRECT, attempt 75063888-7473-48dd-9e4c-44815133efbd |

Le contrôle indépendant Batch a corroboré 72/72 réponses CODEC/MATERIAL. Aucun START, RETRY ou SUBMIT réseau n’a été effectué pour produire cette fiche. Les flags archivés dans VALID.txt sont volontairement exclus du writeup.