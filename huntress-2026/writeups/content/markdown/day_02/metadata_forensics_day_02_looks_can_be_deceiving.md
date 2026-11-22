---
schema: "mavi-writeup/v1"
id: "metadata_forensics_day_02_looks_can_be_deceiving"
title: "🔎 Looks Can Be Deceiving"
day: 2
lane: "metadata-forensics"
status: "reconstructed"
---

## MES NOTES

### À retenir

Je ne fais jamais confiance au nom ou à l'extension du conteneur. Je décompresse jusqu'à l'objet demandé, puis je hash les bytes exacts de la note. Le hash du ZIP extérieur serait une réponse au mauvais niveau.

### CHEATSHEET

Pour une empreinte, préserver les octets : pas de read_text(), pas de changement de fin de ligne, pas de réencodage.

```powershell
Get-FileHash .\evidence.zip -Algorithm SHA256
py -c "import hashlib,pathlib; b=pathlib.Path('evidence-note.txt').read_bytes(); print(len(b)); print(hashlib.md5(b).hexdigest()); print(hashlib.sha1(b).hexdigest()); print(hashlib.sha256(b).hexdigest()); print(b[:16].hex())"
```

## EXPERT

### FR · Write-up expert

#### Ce que le challenge veut tester

Le challenge fournit des ZIP externes contenant chacun un ZIP interne qui contient evidence-note.txt. Le nom et l'extension sont volontairement peu fiables : la preuve utile est le fichier après décompression, pas le nom du conteneur. Les deux sets ont exactement six questions : nom, taille, MD5, SHA-1, SHA-256 et les 16 premiers octets en hexadécimal.

Le Mastery demande de répondre sous set1.* et set2.*. Les deux livraisons externes ont le même format, mais je garde leur association avec le set officiel. Je ne prends pas le « premier ZIP rencontré » comme preuve.

#### Pièges et mauvaises hypothèses

- Hash du mauvais niveau : hasher l'archive extérieure donne une valeur correcte pour l'archive, mais pas la réponse demandée pour la note.

- Lire le nom : evidence-note.txt est le nom exact, mais les octets magiques doivent confirmer ce que j'analyse.

- Confondre les niveaux : le hash du ZIP interne n'est pas celui des 126 octets de la note.

- Normalisation : MD5, SHA-1 et SHA-256 sont écrits en hexadécimal minuscule ; le préfixe demandé est lui aussi une chaîne hexadécimale exacte.

- Ordre des sets : même contenu structurel ne veut pas dire même artefact. Je lie set1/set2 par les métadonnées de livraison et pas par un tri local.

#### Procédure

```powershell
Get-FileHash .\01_metadata-forensics-day-02-looks-can-be-deceiving-mastery.zip -Algorithm SHA256
py -c "import zipfile,hashlib; z=zipfile.ZipFile('evidence.zip'); print(z.namelist())"
py -c "from pathlib import Path; import hashlib; b=Path('evidence-note.txt').read_bytes(); print(len(b),hashlib.md5(b).hexdigest(),hashlib.sha1(b).hexdigest(),hashlib.sha256(b).hexdigest(),b[:16].hex())"
```

Le SHA-256 de chaque ZIP extérieur est b440817993a8b1dfa992205092e62b3a99806b756bfc357cbf2f4f7865a34dd4. Après extraction, la note fait 126 octets et commence par les octets ASCII 48756e7472657373204d657461646174, ce qui correspond à Huntress Metadata. J'ai donc calculé les empreintes sur les bytes bruts de la note, sans conversion de fin de ligne ni réencodage.

#### Valeurs calculées localement — non validées par le GM

| Champ | set1 | set2 |
| --- | --- | --- |
| filename | evidence-note.txt | evidence-note.txt |
| size-bytes | 126 | 126 |
| md5 | a9d3ed4af9dac332cae41979d6d328cd | 6e1f1a14d8f1766a78fab0b95e0234d4 |
| sha1 | f168fce556d41d1b9f7a096ef725e59ca86770ba | 6633b141d27e69867c4c5bc49fcd13c5ccc0e325 |
| sha256 | bdebecf1db6581dd2b675119979b338f827ede29a3e0ca3a61432c9eac2ed8e8 | 53564fe3e471d718f18af2fdc5d60bc3edf18bf40fa9ddee4c26f330b6002bb4 |
| magic-prefix-hex-16 | 48756e7472657373204d657461646174 | 48756e7472657373204d657461646174 |

À retenir : « metadata forensics » signifie ici : sélectionner le bon niveau de l'objet, préserver ses octets, puis calculer les six attributs sans faire confiance au nom du conteneur.

#### Les cinq questions + la méthode

| Question | Réponse fondée sur l'artefact |
| --- | --- |
| **Quoi ?** | Un ZIP externe qui transporte un ZIP interne contenant `evidence-note.txt`. |
| **Qui ?** | Aucun processus à exécuter : l'objet d'intérêt est le fichier de preuve lui-même. |
| **Où ?** | Dans le ZIP interne, après décompression ; pas dans les octets du conteneur extérieur. |
| **Quand ?** | Les timestamps d'archive ne sont pas nécessaires pour calculer les empreintes. |
| **Pourquoi ?** | Les six questions demandent l'identité et l'empreinte exacte des octets de la note. |
| **Comment ?** | Ouvrir les ZIP imbriqués, lire le fichier en binaire, calculer MD5/SHA-1/SHA-256 et afficher les 16 premiers octets en hexadécimal. |

#### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | Aucun `attempt_id`, artefact attribué ou verdict officiel retrouvé dans les sources consultées | Les valeurs du tableau sont des calculs locaux ; pas de `CORRECT` démontré |
| Time Trial | Arrêt avant soumission | Artefact SHA-256 `c0bfe4b6578c8afc2c1665dd80fb5146196af866f7b205efc22c656f0c6ccc43` ; le PoC ne reconnaissait pas `evidence-note-filename` |
| Mastery | Arrêt avant soumission | Tentative `46621a65-4abe-49b4-b2b5-81fe2daf5a9c`, artefact SHA-256 `41062f8fe5a60b10d0ce233e13b78076b5c8956669ddb5f0e77949a0eead5246` ; ambiguïté sur `set1.evidence-note-filename`. V4.1 a corrigé la sélection des membres en test local, sans verdict GM |

Aucune réponse de ces tentatives ne doit être présentée comme `ACCEPTED` ou `CORRECT`. Le point technique est démontré localement ; la validation serveur ne l'est pas.
