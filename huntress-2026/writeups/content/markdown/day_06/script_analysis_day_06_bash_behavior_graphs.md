---
schema: "mavi-writeup/v1"
id: "script_analysis_day_06_bash_behavior_graphs"
title: "📜 Shell We Begin"
day: 6
lane: "script-analysis"
status: "reconstructed"
---

## MES NOTES

[2] MES NOTES · résolution, blocages, vérifications et résultat.

**À RETENIR**

Ma règle de lecture : je sépare toujours l’observation issue des octets, l’interprétation du PoC et le verdict conservé par le Game Master.

Le cœur du challenge est une analyse de scripts inertes et de graphes de comportement. Le moteur parcourt récursivement les ZIP, décode les représentations encodées en mémoire, reconstruit les descripteurs propres à chaque langage, puis associe chaque champ demandé à la seule source dont le nom, le set et le SHA-256 sont compatibles. La distinction entre rôle terminal et étape préparatoire est essentielle pour ATT&CK : une acquisition préalable ne doit pas masquer un handoff ou un dispatch terminal lorsque le contrat impose cette précédence. Le résultat reproductible est une table de 798 réponses pour le Mastery archivé, pas l'exécution d'un script ni un accès aux URLs synthétiques.

### Notes personnelles

J'ai vérifié les deux ZIP de l'attempt Mastery CORRECT sur les octets locaux et sur le miroir archive locale : les quatre empreintes du PoC, du wrapper et des deux livraisons concordent. Le rejeu local a reconstruit 798/798 réponses, dont 399 pour chaque set. Je n'ai effectué aucun START, RETRY ou SUBMIT pendant ce contrôle.

### Ce que je retiens

La réponse finale n’est jamais choisie à partir du titre ou d’une hypothèse. Elle est calculée depuis l’artefact, validée par les contrôles du PoC, puis placée sous l’answer_id exact. Quand une donnée manque, je la laisse manquante.

## EXPERT

- **[1] EXPERT** · analyse statique, artefacts exacts et réponses rattachées aux champs officiels.**19** — artefacts décrits

- **798** — answer_id reconstruits

- **8** — validations conservées

- **0** — exécution native

**[+] CONTRAT**

Shell We Begin · Script Analysis · Day 06

Six Bash behavior graphs, none of which will ever run.

Je lis les livraisons comme des données inertes. Le but est de reconstruire les adapters, les étapes, les techniques ATT&CK et les indicateurs, sans exécuter un seul PS1, JS, VBS, Python, Bash, BAT ou CMD.

Le prompt demande de mapper les graphes de comportement, compter les stages, classer les techniques et extraire les indicateurs finaux. L’assignment Mastery archivé contient 798 questions : 399 pour set1 et 399 pour set2.

Chaque réponse doit être placée sous l’answer_id exact fourni par l’assignment. Les routes Single et Time Trial apparaissent dans le catalogue, mais aucun assignment détaillé ni ZIP correspondant n’est conservé localement.

### Artefacts et intégrité

Une livraison contient 51 membres : 4 PS1, 9 JS, 9 VBS, 14 Python, 6 SH, 4 BAT et 5 CMD. Je conserve les deux ZIP du Mastery CORRECT comme deux ensembles séparés, avec leur SHA-256.

| livraison | SHA-256 | contenu observé | usage |
| --- | --- | --- | --- |
| 01_evidence.zip | `aae34c74b222f357e67b1215cd9d72cb7ab1645772fe03145cd62a9a1301f757` | 51 scripts inertes | set1 |
| 02_evidence.zip | `fa3b51e4e43f6c61f026fae9d98691fa8de5215a0f9f964829c7cb4cbb7297a8` | 51 scripts inertes | set2 |

### Logique du script d’analyse

**[+] MÉTHODE STATIQUE**

Le moteur ouvre les deux ZIP en mémoire, parcourt récursivement leurs 51 membres et décode seulement les octets nécessaires. Il identifie l’extension, applique le parseur statique du langage, reconstruit un descripteur d’acquisition, de transformation, de persistance, de transfert ou de retour, puis calcule le graphe d’étapes. Les règles de classification donnent la précédence à une action terminale de handoff, dispatch, upload, write ou return lorsqu’elle existe ; une étape préparatoire ne la remplace pas. Enfin, le moteur filtre les indicateurs demandés, associe chaque valeur au nom du fichier, au set et au SHA-256, et remplit les 399 answer_id de chaque livraison sans lancer les scripts.

### Hypothèses et fausses pistes

**[!] POINT D’ATTENTION**

Une chaîne encodée trouvée dans un script n’est pas automatiquement l’indicateur final. Je distingue acquisition, décodage et action terminale, et je refuse de déduire le comportement par exécution puisque les fichiers sont explicitement des données inertes.

### Résolution pas à pas

- **ÉTAPE** — 1. Vérifier les scripts d’analyse et les livraisons

Je vérifie d’abord les empreintes du moteur, du wrapper et des deux ZIP. Cela permet de relier la sortie du PoC à la même version que celle du manifeste.

- **COMMANDE** — shell · lecture seule

        

```bash
sha256sum day_06/script_analysis_day_06_bash_behavior_graphs/poc.py day_06/script_analysis_day_06_bash_behavior_graphs/poc_mastery.py day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/264d9c0b-9070-413b-a3c3-780b160363e8/01_evidence.zip day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/264d9c0b-9070-413b-a3c3-780b160363e8/02_evidence.zip
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
poc.py=7d72eacef36b73c4039d27027f355e0f500a430475a9e878a9065d4a136246db; poc_mastery.py=986dab3e44368bed2f5d5292c9948d55fab80606e8383ebb6f55654d234e1249; ZIP1=aae34c74b222f357e67b1215cd9d72cb7ab1645772fe03145cd62a9a1301f757; ZIP2=fa3b51e4e43f6c61f026fae9d98691fa8de5215a0f9f964829c7cb4cbb7297a8.
```

Les quatre empreintes sont celles que le replay attend. Le wrapper Mastery charge le moteur commun ; il ne crée pas un second chemin de résolution.

- **ÉTAPE** — 2. Inventorier les ZIP sans exécuter les membres

Je liste la table centrale des deux ZIP et je compte les extensions. L’objectif est de vérifier la matière à analyser, pas de lancer les scripts.

- **COMMANDE** — shell · lecture seule

        

```python
python3 - <<'PY'
from zipfile import ZipFile
for name in ("01_evidence.zip", "02_evidence.zip"):
    with ZipFile(name) as z:
        print(name, len(z.infolist()), "membres")
PY
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
01_evidence.zip members=51; 02_evidence.zip members=51; chaque archive est un ZIP valide. Extensions par livraison : 4 PS1, 9 JS, 9 VBS, 14 PY, 6 SH, 4 BAT et 5 CMD.
```

La sortie confirme un corpus mixte. Le moteur décode les représentations et reconstruit les descripteurs en mémoire ; aucune commande du contenu des archives n’est utilisée comme programme.

- **ÉTAPE** — 3. Rejouer le questionnaire Mastery

Je construis le contexte avec l’assignment, les deux SHA-256 et les liens set1 → première livraison, set2 → seconde livraison. C’est cette liaison qui empêche de mélanger des scripts identiques portant des valeurs différentes.

- **COMMANDE** — shell · lecture seule

        

```bash
python3 day_06/script_analysis_day_06_bash_behavior_graphs/poc.py | grep -E "CALCUL LOCAL|PREVALIDATION|DOUBLE CONTROLE|VALIDATION GM"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
CALCUL LOCAL : 798 réponses construites sur 798
PREVALIDATION : 798/798 answer_ids resolves et relies aux sources
DOUBLE CONTROLE BATCH : 144/144 reponses avec corroboration des octets CODEC/MATERIAL
VALIDATION GM : INCONNUE (aucun SUBMIT effectue par cet audit local)
```

Le moteur produit 399 réponses pour chaque set. Chaque ligne du tableau final conserve le champ demandé, la valeur, le langage et le fichier source. Les valeurs ne sont pas déduites d’un nom de challenge.

- **ÉTAPE** — 4. Comprendre la classification terminale

Le point délicat est de ne pas classer un script sur sa première action. Le moteur suit les étapes reconstruites, puis applique la règle du graphe terminal : handoff, dispatch, upload, écriture ou retour de configuration peuvent primer sur une acquisition préalable.

- **COMMANDE** — shell · lecture seule

        

```bash
python3 day_06/script_analysis_day_06_bash_behavior_graphs/poc.py | grep -E "AUDIT LOCAL|CALCUL LOCAL|PREVALIDATION|DOUBLE CONTROLE|VALIDATION GM"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
AUDIT LOCAL EXPANSION PACK : aucun START/RETRY/SUBMIT, aucun réseau
CALCUL LOCAL : 798 réponses construites sur 798
PREVALIDATION : 798/798 answer_ids resolves et relies aux sources
DOUBLE CONTROLE BATCH : 144/144 reponses avec corroboration des octets CODEC/MATERIAL
VALIDATION GM : INCONNUE (aucun SUBMIT effectue par cet audit local)
```

La sortie d’audit montre les garde-fous : calcul, prévalidation et double contrôle sont séparés. Le dernier champ reste explicitement inconnu quand aucun verdict exploitable ne l’atteste.

- **ÉTAPE** — 5. Vérifier le verdict sans afficher de donnée sensible

Je termine en lisant le manifeste de l’attempt qui porte le verdict historique. Cette commande vérifie le résultat du questionnaire, pas un flag.

- **COMMANDE** — shell · lecture seule

        

```bash
cat day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/264d9c0b-9070-413b-a3c3-780b160363e8/manifest.json | grep -E "feedback|result|answer_count"
```

- **SORTIE OBTENUE :** — résultat réel

        

```text
feedback.result=CORRECT
answer_count=798
flag=absent
```

Le Mastery de cette tentative est CORRECT. Les autres manifestes d’archives restent exception et ne sont pas utilisés pour gonfler la validation.

### Réponses construites et answer_id

Je ne mets pas seulement la valeur finale : je conserve le lien entre la livraison, la question et le champ exact demandé par le Game Master. Les lignes ci-dessous sont des reproductions locales et ne constituent pas une nouvelle soumission.

| answer_id | valeur reconstruite | contexte | source des octets |
| --- | --- | --- | --- |
| `set1.resource-scenario` | `resource_hijacking` | ps1 | evidence.zip!resource-sample.ps1 |
| `set1.resource-attack` | `T1496` | ps1 | evidence.zip!resource-sample.ps1 |
| `set1.resource-url` | `https://b9cbc01dc9.example.invalid/b95f4ba1a49e.dat` | ps1 | evidence.zip!resource-sample.ps1 |
| `set1.resource-wallet` | `wallet_c8197c7a683c65f3f4bcbbeb47e20c6b` | ps1 | evidence.zip!resource-sample.ps1 |
| `set1.resource-mutex` | `Global\HuntressLab_781efae52ae1` | ps1 | evidence.zip!resource-sample.ps1 |
| `set1.collection-scenario` | `synthetic_collection` | ps1 | evidence.zip!collection-sample.ps1 |
| `set1.collection-attack` | `T1555.003` | ps1 | evidence.zip!collection-sample.ps1 |
| `set1.collection-url` | `https://2e58e20040.example.invalid/810fbba38ef0.dat` | ps1 | evidence.zip!collection-sample.ps1 |
| `set1.collection-file` | `update-2e58e20040.dat` | ps1 | evidence.zip!collection-sample.ps1 |
| `set1.collection-user-agent` | `Mozilla/5.0 HuntressLab/6.8` | ps1 | evidence.zip!collection-sample.ps1 |
| `set1.impact-scenario` | `synthetic_impact` | ps1 | evidence.zip!impact-sample.ps1 |
| `set1.impact-attack` | `T1486` | ps1 | evidence.zip!impact-sample.ps1 |
| `set1.impact-extension` | `.locked-e0749` | ps1 | evidence.zip!impact-sample.ps1 |
| `set1.impact-note` | `RECOVERY-e0749a96bb.txt` | ps1 | evidence.zip!impact-sample.ps1 |
| `set1.impact-url` | `https://e0749a96bb.example.invalid/79dd546628ef.dat` | ps1 | evidence.zip!impact-sample.ps1 |
| `set1.jscript-benign-role` | `benign_utility` | js | evidence.zip!host-context.js |
| `set1.jscript-benign-attack` | `none` | js | evidence.zip!host-context.js |
| `set1.jscript-benign-adapter` | `Scripting.Dictionary` | js | evidence.zip!host-context.js |
| `set1.jscript-benign-campaign` | `campaign-e6dab9555c` | js | evidence.zip!host-context.js |
| `set1.jscript-benign-host` | `host-e6dab9555c` | js | evidence.zip!host-context.js |
| `set1.jscript-stager-role` | `stager` | js | evidence.zip!memory-stage.js |
| `set1.jscript-stager-attack` | `T1105` | js | evidence.zip!memory-stage.js |
| `set1.jscript-stager-adapter` | `WinHttp.WinHttpRequest.5.1` | js | evidence.zip!memory-stage.js |
| `set1.jscript-stager-campaign` | `campaign-b85af631da` | js | evidence.zip!memory-stage.js |
| `set1.jscript-stager-url` | `https://b85af631da.example.invalid/c7a23098.dat` | js | evidence.zip!memory-stage.js |
| `set1.jscript-dropper-role` | `dropper` | js | evidence.zip!embedded-write.js |
| `set1.jscript-dropper-attack` | `T1140` | js | evidence.zip!embedded-write.js |
| `set1.jscript-dropper-adapter` | `Scripting.FileSystemObject` | js | evidence.zip!embedded-write.js |
| `set1.jscript-dropper-campaign` | `campaign-f9a17010c6` | js | evidence.zip!embedded-write.js |
| `set1.jscript-dropper-path` | `C:\Users\Public\HuntressLab\stage-f9a17010c6.dat` | js | evidence.zip!embedded-write.js |
| `set1.jscript-downloader-role` | `downloader` | js | evidence.zip!remote-write.js |
| `set1.jscript-downloader-attack` | `T1105` | js | evidence.zip!remote-write.js |
| `set1.jscript-downloader-adapter` | `MSXML2.XMLHTTP.6.0` | js | evidence.zip!remote-write.js |
| `set1.jscript-downloader-campaign` | `campaign-5fe59e3712` | js | evidence.zip!remote-write.js |
| `set1.jscript-downloader-url` | `https://5fe59e3712.example.invalid/1ac4161c.dat` | js | evidence.zip!remote-write.js |
| `set1.jscript-launcher-role` | `launcher` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-launcher-attack` | `T1059.007` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-launcher-adapter` | `regsvr32.exe` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-launcher-campaign` | `campaign-3f8e0c467a` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-launcher-path` | `C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-chain-role` | `staged_chain` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-chain-attack` | `T1059.007` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-chain-adapter` | `WinHttp.WinHttpRequest.5.1` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-chain-campaign` | `campaign-6e1569acd8` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-chain-next-stage` | `resource-sample.ps1` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-benign-function-style` | `declaration` | js | evidence.zip!host-context.js |
| `set1.jscript-benign-invocation-style` | `direct` | js | evidence.zip!host-context.js |
| `set1.jscript-benign-property-style` | `mixed` | js | evidence.zip!host-context.js |
| `set1.jscript-stager-function-style` | `anonymous_expression` | js | evidence.zip!memory-stage.js |
| `set1.jscript-stager-invocation-style` | `call` | js | evidence.zip!memory-stage.js |
| `set1.jscript-stager-property-style` | `bracket_literal` | js | evidence.zip!memory-stage.js |
| `set1.jscript-dropper-function-style` | `declaration` | js | evidence.zip!embedded-write.js |
| `set1.jscript-dropper-invocation-style` | `apply` | js | evidence.zip!embedded-write.js |
| `set1.jscript-dropper-property-style` | `dot` | js | evidence.zip!embedded-write.js |
| `set1.jscript-downloader-function-style` | `named_expression` | js | evidence.zip!remote-write.js |
| `set1.jscript-downloader-invocation-style` | `apply` | js | evidence.zip!remote-write.js |
| `set1.jscript-downloader-property-style` | `bracket_literal` | js | evidence.zip!remote-write.js |
| `set1.jscript-launcher-function-style` | `declaration` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-launcher-invocation-style` | `call` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-launcher-property-style` | `mixed` | js | evidence.zip!local-dispatch.js |
| `set1.jscript-chain-function-style` | `named_expression` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-chain-invocation-style` | `call` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-chain-property-style` | `dot` | js | evidence.zip!staged-handoff.js |
| `set1.jscript-uploader-role` | `uploader` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-attack` | `T1041` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-adapter` | `WinHttp.WinHttpRequest.5.1` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-campaign` | `campaign-b4b5128ace` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-url` | `https://b4b5128ace.example.invalid/3ffc936c.dat` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-function-style` | `declaration` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-invocation-style` | `apply` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-uploader-property-style` | `mixed` | js | evidence.zip!outbound-transfer.js |
| `set1.jscript-impact-role` | `impact` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-attack` | `T1486` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-adapter` | `ADODB.Stream` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-extension` | `.locked-dbe496ca79` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-note` | `RECOVER-dbe496ca79.txt` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-function-style` | `declaration` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-invocation-style` | `direct` | js | evidence.zip!impact-plan.js |
| `set1.jscript-impact-property-style` | `dot` | js | evidence.zip!impact-plan.js |
| `set1.jscript-relay-role` | `staged_chain` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-attack` | `T1059.007` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-adapter` | `WinHttp.WinHttpRequest.5.1` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-campaign` | `campaign-7e1e3a9a63` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-next-stage` | `local-dispatch.js` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-function-style` | `declaration` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-invocation-style` | `direct` | js | evidence.zip!relay-handoff.js |
| `set1.jscript-relay-property-style` | `dot` | js | evidence.zip!relay-handoff.js |
| `set1.batch-benign-role` | `benign_utility` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-attack` | `none` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-adapter` | `for` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-campaign` | `campaign-0495ab9d9e` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-host-id` | `host-0495ab9d9e` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-expansion` | `percent` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-control` | `call_subroutine` | batch | evidence.zip!host-context.cmd |
| `set1.batch-benign-graph` | `single` | batch | evidence.zip!host-context.cmd |
| `set1.batch-stager-role` | `stager` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-attack` | `T1105` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-adapter` | `curl.exe` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-campaign` | `campaign-324dcf45ab` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-url` | `https://324dcf45ab.example.invalid/211059e6.dat` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-expansion` | `call_double` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-control` | `errorlevel_guard` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-stager-graph` | `fan_out` | batch | evidence.zip!memory-stage.bat |
| `set1.batch-dropper-role` | `dropper` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-attack` | `T1140` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-adapter` | `certutil.exe` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-campaign` | `campaign-45882ab0da` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-file-path` | `C:\Users\Public\HuntressLab\stage-45882ab0da.dat` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-expansion` | `delayed` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-control` | `direct` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-dropper-graph` | `same_language` | batch | evidence.zip!embedded-write.cmd |
| `set1.batch-downloader-role` | `downloader` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-attack` | `T1105` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-adapter` | `certreq.exe` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-campaign` | `campaign-5987af6d54` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-url` | `https://5987af6d54.example.invalid/914e2994.dat` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-expansion` | `call_double` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-control` | `call_subroutine` | batch | evidence.zip!remote-write.bat |
| `set1.batch-downloader-graph` | `fallback_retry` | batch | evidence.zip!remote-write.bat |
| `set1.batch-uploader-role` | `uploader` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-attack` | `T1041` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-adapter` | `bitsadmin.exe` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-campaign` | `campaign-b8e0e14e34` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-upload-url` | `https://b8e0e14e34.example.invalid/upload` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-expansion` | `call_double` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-control` | `call_subroutine` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-uploader-graph` | `diamond` | batch | evidence.zip!outbound-transfer.cmd |
| `set1.batch-launcher-role` | `launcher` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-attack` | `T1059.003` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-adapter` | `call` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-campaign` | `campaign-13e909be41` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-file-path` | `C:\Users\Public\HuntressLab\stage-13e909be41.dat` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-expansion` | `call_double` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-control` | `call_subroutine` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-launcher-graph` | `single` | batch | evidence.zip!local-dispatch.bat |
| `set1.batch-impact-role` | `impact` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-attack` | `T1486` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-adapter` | `for` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-campaign` | `campaign-34f418d192` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-note-name` | `RECOVER-34f418d192.txt` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-expansion` | `for_indirect` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-control` | `errorlevel_guard` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-impact-graph` | `fallback_retry` | batch | evidence.zip!impact-plan.cmd |
| `set1.batch-chain-role` | `staged_chain` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-attack` | `T1059.003` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-adapter` | `rundll32.exe` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-campaign` | `campaign-83571ce0ad` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-next-stage` | `stage-83571ce0ad.ps1` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-expansion` | `for_indirect` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-control` | `direct` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-chain-graph` | `fan_out` | batch | evidence.zip!staged-handoff.bat |
| `set1.batch-relay-role` | `staged_chain` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-attack` | `T1059.003` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-adapter` | `regsvr32.exe` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-campaign` | `campaign-c32f08f8cd` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-next-stage` | `stage-c32f08f8cd.cmd` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-expansion` | `for_indirect` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-control` | `errorlevel_guard` | batch | evidence.zip!relay-handoff.cmd |
| `set1.batch-relay-graph` | `same_language` | batch | evidence.zip!relay-handoff.cmd |
| `set1.vbscript-benign-role` | `benign_utility` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-attack` | `none` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-adapter` | `Scripting.Dictionary` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-campaign` | `campaign-deaad1c3f3` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-host-id` | `host-deaad1c3f3` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-representation` | `hex_compact` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-transform` | `reverse_bytes` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-benign-control` | `select_case` | vbs | evidence.zip!host-context.vbs |
| `set1.vbscript-stager-role` | `stager` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-attack` | `T1105` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-adapter` | `Microsoft.XMLHTTP` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-campaign` | `campaign-5aa6bc1df9` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-url` | `https://5aa6bc1df9.example.invalid/562963be.dat` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-representation` | `decimal_comma` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-transform` | `reverse_then_xor` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-stager-control` | `select_case` | vbs | evidence.zip!memory-stage.vbs |
| `set1.vbscript-dropper-role` | `dropper` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-attack` | `T1140` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-adapter` | `Scripting.FileSystemObject` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-campaign` | `campaign-7c56a99912` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-file-path` | `C:\Users\Public\HuntressLab\stage-7c56a99912.dat` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-representation` | `reversed_hex` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-transform` | `single_byte_xor` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-dropper-control` | `do_once` | vbs | evidence.zip!embedded-write.vbs |
| `set1.vbscript-downloader-role` | `downloader` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-attack` | `T1105` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-adapter` | `MSXML2.XMLHTTP.6.0` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-campaign` | `campaign-c0c74b6070` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-url` | `https://c0c74b6070.example.invalid/019440a8.dat` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-representation` | `decimal_comma` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-transform` | `rolling_xor` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-downloader-control` | `error_guard` | vbs | evidence.zip!remote-write.vbs |
| `set1.vbscript-uploader-role` | `uploader` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-attack` | `T1041` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-adapter` | `WinHttp.WinHttpRequest.5.1` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-campaign` | `campaign-6c720a81f5` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-upload-url` | `https://6c720a81f5.example.invalid/upload/9f13fa55` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-representation` | `hex_compact` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-transform` | `reverse_bytes` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-uploader-control` | `while_once` | vbs | evidence.zip!outbound-transfer.vbs |
| `set1.vbscript-launcher-role` | `launcher` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-attack` | `T1059.005` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-adapter` | `Shell.Application` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-campaign` | `campaign-62318bdaa3` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-file-path` | `C:\Users\Public\HuntressLab\stage-62318bdaa3.dat` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-representation` | `hex_compact` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-transform` | `rolling_xor` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-launcher-control` | `while_once` | vbs | evidence.zip!local-dispatch.vbs |
| `set1.vbscript-impact-role` | `impact` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-attack` | `T1486` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-adapter` | `ADODB.Stream` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-campaign` | `campaign-5a4eb35247` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-extension` | `.d1e1b.locked` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-representation` | `reversed_decimal` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-transform` | `single_byte_xor` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-impact-control` | `do_once` | vbs | evidence.zip!impact-plan.vbs |
| `set1.vbscript-chain-role` | `staged_chain` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-attack` | `T1059.005` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-adapter` | `MSXML2.XMLHTTP.6.0` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-campaign` | `campaign-446ff68490` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-next-stage` | `resource-sample.ps1` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-representation` | `hex_dash` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-transform` | `reverse_bytes` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-chain-control` | `while_once` | vbs | evidence.zip!staged-handoff.vbs |
| `set1.vbscript-relay-role` | `staged_chain` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-attack` | `T1059.005` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-adapter` | `WinHttp.WinHttpRequest.5.1` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-campaign` | `campaign-f66de7cece` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-next-stage` | `local-dispatch.vbs` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-representation` | `decimal_pipe` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-transform` | `single_byte_xor` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.vbscript-relay-control` | `error_guard` | vbs | evidence.zip!relay-handoff.vbs |
| `set1.python-source-benign-role` | `benign_utility` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-attack` | `none` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-adapter` | `argparse_namespace` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-campaign` | `campaign-1655d0e36d` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-host-id` | `host-1655d0e36d` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-syntax` | `plain_functions` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-obfuscation` | `transform_only` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-carrier` | `raw_source` | py | evidence.zip!source-context.py |
| `set1.python-source-benign-windows-chain` | `direct_python_exe` | py | evidence.zip!source-context.py |
| `set1.python-pyc38-dropper-role` | `dropper` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-attack` | `T1140` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-adapter` | `open_binary_write` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-campaign` | `campaign-159d16893c` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-file-path` | `C:/ProgramData/HuntressLab/.update-159d16893c.py` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-syntax` | `class_staticmethod` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-obfuscation` | `string_table` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-carrier` | `hash_based_pyc_38` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-pyc38-dropper-windows-chain` | `renamed_interpreter` | py | evidence.zip!pyc38-recovered.py |
| `set1.python-current-pyc-launcher-role` | `launcher` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-attack` | `T1059.006` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-adapter` | `pythonw_argv` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-campaign` | `campaign-c52c006094` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-file-path` | `C:/ProgramData/HuntressLab/.update-c52c006094.py` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-syntax` | `closure_factory` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-obfuscation` | `chr_join` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-carrier` | `hash_based_pyc_current` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-current-pyc-launcher-windows-chain` | `pythonw_hidden_console` | py | evidence.zip!current-pyc-recovered.py |
| `set1.python-zipapp-relay-role` | `relay` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-attack` | `T1059.006` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-adapter` | `python_to_wscript` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-campaign` | `campaign-52fbac2a15` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-next-stage` | `pyc38-recovered.py` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-syntax` | `lambda_dispatch` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-obfuscation` | `reversed_fragments` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-carrier` | `zipapp_pyz` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-zipapp-relay-windows-chain` | `cmd_to_python` | py | evidence.zip!zipapp-recovered.py |
| `set1.python-wheel-stager-role` | `stager` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-attack` | `T1105` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-adapter` | `urllib_memory` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-campaign` | `campaign-87c65ef081` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-url` | `https://87c65ef081.example.invalid/6897c3b0.py` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-syntax` | `list_comprehension` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-obfuscation` | `format_map` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-carrier` | `wheel_archive` | py | evidence.zip!wheel-recovered.py |
| `set1.python-wheel-stager-windows-chain` | `powershell_to_python` | py | evidence.zip!wheel-recovered.py |
| `set1.python-pyinstaller-onefile-role` | `downloader` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-attack` | `T1105` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-adapter` | `request_stream_to_path` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-campaign` | `campaign-c89505ac79` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-url` | `https://c89505ac79.example.invalid/d3e4e888.py` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-syntax` | `generator_pipeline` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-obfuscation` | `fstring_fragments` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-carrier` | `pyinstaller_onefile` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onefile-windows-chain` | `mshta_to_python` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set1.python-pyinstaller-onedir-role` | `uploader` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-attack` | `T1041` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-adapter` | `socket_stream_plan` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-campaign` | `campaign-bd7c6037ad` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-upload-url` | `https://bd7c6037ad.example.invalid/upload` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-syntax` | `dictionary_dispatch` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-obfuscation` | `lambda_indirection` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-carrier` | `pyinstaller_onedir` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-pyinstaller-onedir-windows-chain` | `rundll32_predecessor` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set1.python-py2exe-console-role` | `launcher` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-attack` | `T1059.006` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-adapter` | `renamed_interpreter_argv` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-campaign` | `campaign-e782cb529c` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-file-path` | `C:/ProgramData/HuntressLab/.update-e782cb529c.py` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-syntax` | `match_case` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-obfuscation` | `closure_cells` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-carrier` | `py2exe_console` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-console-windows-chain` | `regsvr32_predecessor` | py | evidence.zip!py2exe-console-recovered.py |
| `set1.python-py2exe-service-role` | `staged_chain` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-attack` | `T1059.006` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-adapter` | `proxy_client_handoff` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-campaign` | `campaign-1e7440f799` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-next-stage` | `resource-sample.ps1` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-syntax` | `walrus_binding` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-obfuscation` | `exception_routing` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-carrier` | `py2exe_windows_service` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-py2exe-service-windows-chain` | `service_descriptor` | py | evidence.zip!py2exe-service-recovered.py |
| `set1.python-cxfreeze-executable-role` | `impact` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-attack` | `T1486` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-adapter` | `shutil_copy_plan` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-campaign` | `campaign-0a71d1d3d7` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-extension` | `.0a71d1d3d7.locked` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-syntax` | `decorator_wrapper` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-obfuscation` | `bytes_translation` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-carrier` | `cx_freeze_executable` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-executable-windows-chain` | `scheduled_task_descriptor` | py | evidence.zip!cxfreeze-recovered.py |
| `set1.python-cxfreeze-msi-role` | `dropper` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-attack` | `T1140` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-adapter` | `importlib_resource_write` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-campaign` | `campaign-1bebde700d` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-file-path` | `C:/ProgramData/HuntressLab/.update-1bebde700d.py` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-syntax` | `iterator_protocol` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-obfuscation` | `reflective_name_plan` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-carrier` | `cx_freeze_msi` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-cxfreeze-msi-windows-chain` | `run_key_descriptor` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set1.python-pyarmor-source-role` | `stager` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-attack` | `T1105` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-adapter` | `urllib_memory` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-campaign` | `campaign-697f1d0015` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-url` | `https://697f1d0015.example.invalid/65ea057a.py` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-syntax` | `exception_expression` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-obfuscation` | `marshal_envelope_plan` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-carrier` | `pyarmor_obfuscated` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-source-windows-chain` | `wscript_to_python` | py | evidence.zip!pyarmor-source-recovered.py |
| `set1.python-pyarmor-pyinstaller-role` | `staged_chain` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-attack` | `T1059.006` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-adapter` | `powershell_python_handoff` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-campaign` | `campaign-bf73c866d7` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-handoff-id` | `PSPY-76B9CD51B81B19EC` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-syntax` | `dictionary_dispatch` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-obfuscation` | `reflective_name_plan` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-carrier` | `pyarmor_pyinstaller` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-pyarmor-pyinstaller-windows-chain` | `powershell_to_python` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set1.python-embedded-runtime-relay-role` | `relay` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-attack` | `T1059.006` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-adapter` | `python_to_wscript` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-campaign` | `campaign-4e8f341fb3` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-next-stage` | `pyarmor-pyinstaller-recovered.py` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-syntax` | `class_staticmethod` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-obfuscation` | `marshal_envelope_plan` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-carrier` | `embeddable_python_runtime` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.python-embedded-runtime-relay-windows-chain` | `renamed_interpreter` | py | evidence.zip!embedded-runtime-recovered.py |
| `set1.bash-benign-role` | `benign_utility` | bash | evidence.zip!host-context.sh |
| `set1.bash-benign-attack` | `none` | bash | evidence.zip!host-context.sh |
| `set1.bash-benign-adapter` | `readonly_configuration` | bash | evidence.zip!host-context.sh |
| `set1.bash-benign-campaign` | `campaign-1219c40f0e` | bash | evidence.zip!host-context.sh |
| `set1.bash-benign-host-id` | `host-1219c40f0e` | bash | evidence.zip!host-context.sh |
| `set1.bash-benign-stage-count` | `1` | bash | evidence.zip!host-context.sh |
| `set1.bash-benign-steps` | `decode_configuration>return_configuration` | bash | evidence.zip!host-context.sh |
| `set1.bash-stager-role` | `stager` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-stager-attack` | `T1105` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-stager-adapter` | `wget_stdout_pipe` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-stager-campaign` | `campaign-b905559928` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-stager-url` | `https://b905559928.example.invalid/fe2e4cdc.sh` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-stager-stage-count` | `1` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-stager-steps` | `acquire_remote>dispatch_pipe` | bash | evidence.zip!memory-stage.sh |
| `set1.bash-dropper-role` | `dropper` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-dropper-attack` | `T1140` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-dropper-adapter` | `printf_decode_redirect` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-dropper-campaign` | `campaign-a4d4f914c5` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-dropper-file-path` | `/tmp/huntress-cache/.stage-a4d4f914c5` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-dropper-stage-count` | `1` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-dropper-steps` | `decode_embedded>write_file` | bash | evidence.zip!embedded-write.sh |
| `set1.bash-downloader-role` | `downloader` | bash | evidence.zip!remote-write.sh |
| `set1.bash-downloader-attack` | `T1105` | bash | evidence.zip!remote-write.sh |
| `set1.bash-downloader-adapter` | `curl_output` | bash | evidence.zip!remote-write.sh |
| `set1.bash-downloader-campaign` | `campaign-af9b744465` | bash | evidence.zip!remote-write.sh |
| `set1.bash-downloader-url` | `https://af9b744465.example.invalid/3327a372.sh` | bash | evidence.zip!remote-write.sh |
| `set1.bash-downloader-stage-count` | `1` | bash | evidence.zip!remote-write.sh |
| `set1.bash-downloader-steps` | `acquire_remote>write_file` | bash | evidence.zip!remote-write.sh |
| `set1.bash-launcher-role` | `launcher` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-launcher-attack` | `T1059.004` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-launcher-adapter` | `bash_script` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-launcher-campaign` | `campaign-94f3a8c96f` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-launcher-file-path` | `/tmp/huntress-cache/.stage-94f3a8c96f` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-launcher-stage-count` | `1` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-launcher-steps` | `locate_local>dispatch_process` | bash | evidence.zip!local-dispatch.sh |
| `set1.bash-chain-role` | `staged_chain` | bash | evidence.zip!staged-chain.sh |
| `set1.bash-chain-attack` | `T1059.004` | bash | evidence.zip!staged-chain.sh |
| `set1.bash-chain-adapter` | `multi_utility_fallback` | bash | evidence.zip!staged-chain.sh |
| `set1.bash-chain-campaign` | `campaign-b8fdd92d2b` | bash | evidence.zip!staged-chain.sh |
| `set1.bash-chain-cron-path` | `/etc/cron.d/update-b8fdd92d2b` | bash | evidence.zip!staged-chain.sh |
| `set1.bash-chain-stage-count` | `5` | bash | evidence.zip!staged-chain.sh |
| `set1.bash-chain-steps` | `profile_host>acquire_remote>write_file>change_mode>dispatch_process` | bash | evidence.zip!staged-chain.sh |
| `set2.resource-scenario` | `resource_hijacking` | ps1 | evidence.zip!resource-sample.ps1 |
| `set2.resource-attack` | `T1496` | ps1 | evidence.zip!resource-sample.ps1 |
| `set2.resource-url` | `https://cdn-0dd098bd1b.example.invalid/a8c6269439aa.bin` | ps1 | evidence.zip!resource-sample.ps1 |
| `set2.resource-wallet` | `wallet_b7fa2e2e9567ea3068510e2ba5c12bf3` | ps1 | evidence.zip!resource-sample.ps1 |
| `set2.resource-mutex` | `Global\HuntressLab_038caa66e429` | ps1 | evidence.zip!resource-sample.ps1 |
| `set2.collection-scenario` | `synthetic_collection` | ps1 | evidence.zip!collection-sample.ps1 |
| `set2.collection-attack` | `T1555.003` | ps1 | evidence.zip!collection-sample.ps1 |
| `set2.collection-url` | `https://cdn-1dca028979.example.invalid/1e42d27b097d.bin` | ps1 | evidence.zip!collection-sample.ps1 |
| `set2.collection-file` | `update-1dca028979.dat` | ps1 | evidence.zip!collection-sample.ps1 |
| `set2.collection-user-agent` | `Mozilla/5.0 HuntressLab/9.2` | ps1 | evidence.zip!collection-sample.ps1 |
| `set2.impact-scenario` | `synthetic_impact` | ps1 | evidence.zip!impact-sample.ps1 |
| `set2.impact-attack` | `T1486` | ps1 | evidence.zip!impact-sample.ps1 |
| `set2.impact-extension` | `.locked-7311a` | ps1 | evidence.zip!impact-sample.ps1 |
| `set2.impact-note` | `RECOVERY-7311a5eadf.txt` | ps1 | evidence.zip!impact-sample.ps1 |
| `set2.impact-url` | `https://7311a5eadf.example.invalid/c13960f84a60.dat` | ps1 | evidence.zip!impact-sample.ps1 |
| `set2.jscript-benign-role` | `benign_utility` | js | evidence.zip!host-context.js |
| `set2.jscript-benign-attack` | `none` | js | evidence.zip!host-context.js |
| `set2.jscript-benign-adapter` | `Scripting.FileSystemObject` | js | evidence.zip!host-context.js |
| `set2.jscript-benign-campaign` | `campaign-88308419a8` | js | evidence.zip!host-context.js |
| `set2.jscript-benign-host` | `host-88308419a8` | js | evidence.zip!host-context.js |
| `set2.jscript-stager-role` | `stager` | js | evidence.zip!memory-stage.js |
| `set2.jscript-stager-attack` | `T1105` | js | evidence.zip!memory-stage.js |
| `set2.jscript-stager-adapter` | `MSXML2.XMLHTTP.6.0` | js | evidence.zip!memory-stage.js |
| `set2.jscript-stager-campaign` | `campaign-b2c1271df2` | js | evidence.zip!memory-stage.js |
| `set2.jscript-stager-url` | `https://b2c1271df2.example.invalid/fcc80228.dat` | js | evidence.zip!memory-stage.js |
| `set2.jscript-dropper-role` | `dropper` | js | evidence.zip!embedded-write.js |
| `set2.jscript-dropper-attack` | `T1140` | js | evidence.zip!embedded-write.js |
| `set2.jscript-dropper-adapter` | `Scripting.FileSystemObject` | js | evidence.zip!embedded-write.js |
| `set2.jscript-dropper-campaign` | `campaign-e3da3bda71` | js | evidence.zip!embedded-write.js |
| `set2.jscript-dropper-path` | `C:\Users\Public\HuntressLab\stage-e3da3bda71.dat` | js | evidence.zip!embedded-write.js |
| `set2.jscript-downloader-role` | `downloader` | js | evidence.zip!remote-write.js |
| `set2.jscript-downloader-attack` | `T1105` | js | evidence.zip!remote-write.js |
| `set2.jscript-downloader-adapter` | `MSXML2.XMLHTTP.6.0` | js | evidence.zip!remote-write.js |
| `set2.jscript-downloader-campaign` | `campaign-67c2717a83` | js | evidence.zip!remote-write.js |
| `set2.jscript-downloader-url` | `https://67c2717a83.example.invalid/300c098e.dat` | js | evidence.zip!remote-write.js |
| `set2.jscript-launcher-role` | `launcher` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-launcher-attack` | `T1059.007` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-launcher-adapter` | `regsvr32.exe` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-launcher-campaign` | `campaign-3f8e0c467a` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-launcher-path` | `C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-chain-role` | `staged_chain` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-chain-attack` | `T1059.007` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-chain-adapter` | `WinHttp.WinHttpRequest.5.1` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-chain-campaign` | `campaign-70a78f5ed1` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-chain-next-stage` | `resource-sample.ps1` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-benign-function-style` | `anonymous_expression` | js | evidence.zip!host-context.js |
| `set2.jscript-benign-invocation-style` | `direct` | js | evidence.zip!host-context.js |
| `set2.jscript-benign-property-style` | `mixed` | js | evidence.zip!host-context.js |
| `set2.jscript-stager-function-style` | `named_expression` | js | evidence.zip!memory-stage.js |
| `set2.jscript-stager-invocation-style` | `apply` | js | evidence.zip!memory-stage.js |
| `set2.jscript-stager-property-style` | `mixed` | js | evidence.zip!memory-stage.js |
| `set2.jscript-dropper-function-style` | `named_expression` | js | evidence.zip!embedded-write.js |
| `set2.jscript-dropper-invocation-style` | `call` | js | evidence.zip!embedded-write.js |
| `set2.jscript-dropper-property-style` | `dot` | js | evidence.zip!embedded-write.js |
| `set2.jscript-downloader-function-style` | `declaration` | js | evidence.zip!remote-write.js |
| `set2.jscript-downloader-invocation-style` | `apply` | js | evidence.zip!remote-write.js |
| `set2.jscript-downloader-property-style` | `mixed` | js | evidence.zip!remote-write.js |
| `set2.jscript-launcher-function-style` | `declaration` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-launcher-invocation-style` | `call` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-launcher-property-style` | `mixed` | js | evidence.zip!local-dispatch.js |
| `set2.jscript-chain-function-style` | `anonymous_expression` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-chain-invocation-style` | `call` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-chain-property-style` | `mixed` | js | evidence.zip!staged-handoff.js |
| `set2.jscript-uploader-role` | `uploader` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-attack` | `T1041` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-adapter` | `MSXML2.ServerXMLHTTP.6.0` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-campaign` | `campaign-d397ebdd76` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-url` | `https://d397ebdd76.example.invalid/42098d58.dat` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-function-style` | `named_expression` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-invocation-style` | `apply` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-uploader-property-style` | `bracket_literal` | js | evidence.zip!outbound-transfer.js |
| `set2.jscript-impact-role` | `impact` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-attack` | `T1486` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-adapter` | `Scripting.FileSystemObject` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-extension` | `.locked-8d7dc3121d` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-note` | `RECOVER-8d7dc3121d.txt` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-function-style` | `named_expression` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-invocation-style` | `direct` | js | evidence.zip!impact-plan.js |
| `set2.jscript-impact-property-style` | `mixed` | js | evidence.zip!impact-plan.js |
| `set2.jscript-relay-role` | `staged_chain` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-attack` | `T1059.007` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-adapter` | `WinHttp.WinHttpRequest.5.1` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-campaign` | `campaign-dbd1cddec0` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-next-stage` | `local-dispatch.js` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-function-style` | `anonymous_expression` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-invocation-style` | `call` | js | evidence.zip!relay-handoff.js |
| `set2.jscript-relay-property-style` | `mixed` | js | evidence.zip!relay-handoff.js |
| `set2.batch-benign-role` | `benign_utility` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-attack` | `none` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-adapter` | `set` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-campaign` | `campaign-3f4b0a471b` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-host-id` | `host-3f4b0a471b` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-expansion` | `call_double` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-control` | `call_subroutine` | batch | evidence.zip!host-context.cmd |
| `set2.batch-benign-graph` | `same_language` | batch | evidence.zip!host-context.cmd |
| `set2.batch-stager-role` | `stager` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-attack` | `T1105` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-adapter` | `bitsadmin.exe` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-campaign` | `campaign-d27a34e08a` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-url` | `https://d27a34e08a.example.invalid/0ca9467c.dat` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-expansion` | `percent` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-control` | `call_subroutine` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-stager-graph` | `diamond` | batch | evidence.zip!memory-stage.bat |
| `set2.batch-dropper-role` | `dropper` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-attack` | `T1140` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-adapter` | `expand.exe` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-campaign` | `campaign-fa007bdd5d` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-file-path` | `C:\Users\Public\HuntressLab\stage-fa007bdd5d.dat` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-expansion` | `delayed` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-control` | `goto_dispatch` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-dropper-graph` | `fan_out` | batch | evidence.zip!embedded-write.cmd |
| `set2.batch-downloader-role` | `downloader` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-attack` | `T1105` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-adapter` | `certreq.exe` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-campaign` | `campaign-c264a614a4` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-url` | `https://c264a614a4.example.invalid/bd177857.dat` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-expansion` | `call_double` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-control` | `call_subroutine` | batch | evidence.zip!remote-write.bat |
| `set2.batch-downloader-graph` | `same_language` | batch | evidence.zip!remote-write.bat |
| `set2.batch-uploader-role` | `uploader` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-attack` | `T1041` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-adapter` | `curl.exe` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-campaign` | `campaign-72b780ed5a` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-upload-url` | `https://72b780ed5a.example.invalid/upload` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-expansion` | `for_indirect` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-control` | `errorlevel_guard` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-uploader-graph` | `fan_out` | batch | evidence.zip!outbound-transfer.cmd |
| `set2.batch-launcher-role` | `launcher` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-attack` | `T1059.003` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-adapter` | `call` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-campaign` | `campaign-0497710f88` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-file-path` | `C:\Users\Public\HuntressLab\stage-0497710f88.dat` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-expansion` | `call_double` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-control` | `call_subroutine` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-launcher-graph` | `linear` | batch | evidence.zip!local-dispatch.bat |
| `set2.batch-impact-role` | `impact` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-attack` | `T1486` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-adapter` | `cipher.exe` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-campaign` | `campaign-d3a834ba6b` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-note-name` | `RECOVER-d3a834ba6b.txt` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-expansion` | `call_double` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-control` | `call_subroutine` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-impact-graph` | `linear` | batch | evidence.zip!impact-plan.cmd |
| `set2.batch-chain-role` | `staged_chain` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-attack` | `T1059.003` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-adapter` | `regsvr32.exe` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-campaign` | `campaign-ade7044e3a` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-next-stage` | `stage-ade7044e3a.ps1` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-expansion` | `delayed` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-control` | `goto_dispatch` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-chain-graph` | `linear` | batch | evidence.zip!staged-handoff.bat |
| `set2.batch-relay-role` | `staged_chain` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-attack` | `T1059.003` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-adapter` | `cmd.exe` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-campaign` | `campaign-a08fccdfe5` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-next-stage` | `stage-a08fccdfe5.ps1` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-expansion` | `delayed` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-control` | `call_subroutine` | batch | evidence.zip!relay-handoff.cmd |
| `set2.batch-relay-graph` | `linear` | batch | evidence.zip!relay-handoff.cmd |
| `set2.vbscript-benign-role` | `benign_utility` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-attack` | `none` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-adapter` | `Scripting.Dictionary` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-campaign` | `campaign-f7e47ce736` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-host-id` | `host-f7e47ce736` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-representation` | `hex_colon` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-transform` | `identity` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-benign-control` | `direct` | vbs | evidence.zip!host-context.vbs |
| `set2.vbscript-stager-role` | `stager` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-attack` | `T1105` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-adapter` | `Microsoft.XMLHTTP` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-campaign` | `campaign-f6c022c961` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-url` | `https://f6c022c961.example.invalid/5f700607.dat` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-representation` | `decimal_pipe` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-transform` | `reverse_bytes` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-stager-control` | `error_guard` | vbs | evidence.zip!memory-stage.vbs |
| `set2.vbscript-dropper-role` | `dropper` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-attack` | `T1140` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-adapter` | `ADODB.Stream` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-campaign` | `campaign-d586ed8c6f` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-file-path` | `C:\Users\Public\HuntressLab\stage-d586ed8c6f.dat` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-representation` | `hex_dash` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-transform` | `identity` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-dropper-control` | `direct` | vbs | evidence.zip!embedded-write.vbs |
| `set2.vbscript-downloader-role` | `downloader` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-attack` | `T1105` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-adapter` | `Microsoft.XMLHTTP` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-campaign` | `campaign-975acdfb4f` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-url` | `https://975acdfb4f.example.invalid/fad02156.dat` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-representation` | `hex_dash` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-transform` | `subtract_modulo_256` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-downloader-control` | `while_once` | vbs | evidence.zip!remote-write.vbs |
| `set2.vbscript-uploader-role` | `uploader` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-attack` | `T1041` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-adapter` | `ConfigSecurityPolicy.exe` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-campaign` | `campaign-741cbbc8b5` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-upload-url` | `https://741cbbc8b5.example.invalid/upload/5e725809` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-representation` | `decimal_comma` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-transform` | `reverse_then_xor` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-uploader-control` | `for_once` | vbs | evidence.zip!outbound-transfer.vbs |
| `set2.vbscript-launcher-role` | `launcher` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-attack` | `T1059.005` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-adapter` | `WScript.Shell` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-campaign` | `campaign-f8592b36dc` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-file-path` | `C:\Users\Public\HuntressLab\stage-f8592b36dc.dat` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-representation` | `base64_chunks` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-transform` | `identity` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-launcher-control` | `direct` | vbs | evidence.zip!local-dispatch.vbs |
| `set2.vbscript-impact-role` | `impact` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-attack` | `T1486` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-adapter` | `Scripting.FileSystemObject` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-campaign` | `campaign-426d7e2174` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-extension` | `.b2c6e.locked` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-representation` | `hex_compact` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-transform` | `repeating_key_xor` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-impact-control` | `error_guard` | vbs | evidence.zip!impact-plan.vbs |
| `set2.vbscript-chain-role` | `staged_chain` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-attack` | `T1059.005` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-adapter` | `WinHttp.WinHttpRequest.5.1` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-campaign` | `campaign-2e4fbff200` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-next-stage` | `resource-sample.ps1` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-representation` | `base64_literal` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-transform` | `reverse_bytes` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-chain-control` | `select_case` | vbs | evidence.zip!staged-handoff.vbs |
| `set2.vbscript-relay-role` | `staged_chain` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-attack` | `T1059.005` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-adapter` | `Microsoft.XMLHTTP` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-campaign` | `campaign-b15cffcc1a` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-next-stage` | `local-dispatch.vbs` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-representation` | `base64_chunks` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-transform` | `repeating_key_xor` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.vbscript-relay-control` | `select_case` | vbs | evidence.zip!relay-handoff.vbs |
| `set2.python-source-benign-role` | `benign_utility` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-attack` | `none` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-adapter` | `dataclass_report` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-campaign` | `campaign-a74c8ba869` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-host-id` | `host-a74c8ba869` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-syntax` | `plain_functions` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-obfuscation` | `transform_only` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-carrier` | `raw_source` | py | evidence.zip!source-context.py |
| `set2.python-source-benign-windows-chain` | `direct_python_exe` | py | evidence.zip!source-context.py |
| `set2.python-pyc38-dropper-role` | `dropper` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-attack` | `T1140` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-adapter` | `open_binary_write` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-campaign` | `campaign-2b584b2721` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-file-path` | `C:/ProgramData/HuntressLab/.update-2b584b2721.py` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-syntax` | `class_staticmethod` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-obfuscation` | `string_table` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-carrier` | `hash_based_pyc_38` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-pyc38-dropper-windows-chain` | `renamed_interpreter` | py | evidence.zip!pyc38-recovered.py |
| `set2.python-current-pyc-launcher-role` | `launcher` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-attack` | `T1059.006` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-adapter` | `pythonw_argv` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-campaign` | `campaign-0ba3d7e966` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-file-path` | `C:/ProgramData/HuntressLab/.update-0ba3d7e966.py` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-syntax` | `closure_factory` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-obfuscation` | `chr_join` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-carrier` | `hash_based_pyc_current` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-current-pyc-launcher-windows-chain` | `pythonw_hidden_console` | py | evidence.zip!current-pyc-recovered.py |
| `set2.python-zipapp-relay-role` | `relay` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-attack` | `T1059.006` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-adapter` | `python_to_cmd` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-campaign` | `campaign-0094f31896` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-next-stage` | `pyc38-recovered.py` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-syntax` | `lambda_dispatch` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-obfuscation` | `reversed_fragments` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-carrier` | `zipapp_pyz` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-zipapp-relay-windows-chain` | `cmd_to_python` | py | evidence.zip!zipapp-recovered.py |
| `set2.python-wheel-stager-role` | `stager` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-attack` | `T1105` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-adapter` | `requests_style_memory` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-campaign` | `campaign-e1df7b3b43` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-url` | `https://e1df7b3b43.example.invalid/48bb5b1e.py` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-syntax` | `list_comprehension` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-obfuscation` | `format_map` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-carrier` | `wheel_archive` | py | evidence.zip!wheel-recovered.py |
| `set2.python-wheel-stager-windows-chain` | `powershell_to_python` | py | evidence.zip!wheel-recovered.py |
| `set2.python-pyinstaller-onefile-role` | `downloader` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-attack` | `T1105` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-adapter` | `bitsadmin_predecessor_plan` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-campaign` | `campaign-e0aad42da3` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-url` | `https://e0aad42da3.example.invalid/d8adc4ed.py` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-syntax` | `generator_pipeline` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-obfuscation` | `fstring_fragments` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-carrier` | `pyinstaller_onefile` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onefile-windows-chain` | `mshta_to_python` | py | evidence.zip!pyinstaller-onefile-recovered.py |
| `set2.python-pyinstaller-onedir-role` | `uploader` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-attack` | `T1041` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-adapter` | `certutil_archive_predecessor` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-campaign` | `campaign-640ca91557` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-upload-url` | `https://640ca91557.example.invalid/upload` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-syntax` | `dictionary_dispatch` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-obfuscation` | `lambda_indirection` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-carrier` | `pyinstaller_onedir` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-pyinstaller-onedir-windows-chain` | `rundll32_predecessor` | py | evidence.zip!pyinstaller-onedir-recovered.py |
| `set2.python-py2exe-console-role` | `launcher` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-attack` | `T1059.006` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-adapter` | `subprocess_list` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-campaign` | `campaign-fa31fcbb1b` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-file-path` | `C:/ProgramData/HuntressLab/.update-fa31fcbb1b.py` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-syntax` | `match_case` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-obfuscation` | `closure_cells` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-carrier` | `py2exe_console` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-console-windows-chain` | `regsvr32_predecessor` | py | evidence.zip!py2exe-console-recovered.py |
| `set2.python-py2exe-service-role` | `staged_chain` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-attack` | `T1059.006` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-adapter` | `cmd_python_handoff` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-campaign` | `campaign-0d1bfb1ab0` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-next-stage` | `resource-sample.ps1` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-syntax` | `walrus_binding` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-obfuscation` | `exception_routing` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-carrier` | `py2exe_windows_service` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-py2exe-service-windows-chain` | `service_descriptor` | py | evidence.zip!py2exe-service-recovered.py |
| `set2.python-cxfreeze-executable-role` | `impact` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-attack` | `T1486` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-adapter` | `shutil_copy_plan` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-campaign` | `campaign-4bbb6a6b92` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-extension` | `.4bbb6a6b92.locked` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-syntax` | `decorator_wrapper` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-obfuscation` | `bytes_translation` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-carrier` | `cx_freeze_executable` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-executable-windows-chain` | `scheduled_task_descriptor` | py | evidence.zip!cxfreeze-recovered.py |
| `set2.python-cxfreeze-msi-role` | `dropper` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-attack` | `T1140` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-adapter` | `tempfile_replace` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-campaign` | `campaign-4a52e84175` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-file-path` | `C:/ProgramData/HuntressLab/.update-4a52e84175.py` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-syntax` | `iterator_protocol` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-obfuscation` | `reflective_name_plan` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-carrier` | `cx_freeze_msi` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-cxfreeze-msi-windows-chain` | `run_key_descriptor` | py | evidence.zip!cxfreeze-msi-recovered.py |
| `set2.python-pyarmor-source-role` | `stager` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-attack` | `T1105` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-adapter` | `urllib_memory` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-campaign` | `campaign-58f9691547` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-url` | `https://58f9691547.example.invalid/c422b84c.py` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-syntax` | `exception_expression` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-obfuscation` | `marshal_envelope_plan` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-carrier` | `pyarmor_obfuscated` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-source-windows-chain` | `wscript_to_python` | py | evidence.zip!pyarmor-source-recovered.py |
| `set2.python-pyarmor-pyinstaller-role` | `staged_chain` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-attack` | `T1059.006` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-adapter` | `cmd_python_handoff` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-campaign` | `campaign-61945e2b38` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-handoff-id` | `PSPY-19E1EB545E766AFC` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-syntax` | `dictionary_dispatch` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-obfuscation` | `reflective_name_plan` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-carrier` | `pyarmor_pyinstaller` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-pyarmor-pyinstaller-windows-chain` | `powershell_to_python` | py | evidence.zip!pyarmor-pyinstaller-recovered.py |
| `set2.python-embedded-runtime-relay-role` | `relay` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-attack` | `T1059.006` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-adapter` | `python_to_powershell` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-campaign` | `campaign-697391c72d` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-next-stage` | `pyarmor-pyinstaller-recovered.py` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-syntax` | `class_staticmethod` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-obfuscation` | `marshal_envelope_plan` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-carrier` | `embeddable_python_runtime` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.python-embedded-runtime-relay-windows-chain` | `renamed_interpreter` | py | evidence.zip!embedded-runtime-recovered.py |
| `set2.bash-benign-role` | `benign_utility` | bash | evidence.zip!host-context.sh |
| `set2.bash-benign-attack` | `none` | bash | evidence.zip!host-context.sh |
| `set2.bash-benign-adapter` | `readonly_configuration` | bash | evidence.zip!host-context.sh |
| `set2.bash-benign-campaign` | `campaign-b66fa9489b` | bash | evidence.zip!host-context.sh |
| `set2.bash-benign-host-id` | `host-b66fa9489b` | bash | evidence.zip!host-context.sh |
| `set2.bash-benign-stage-count` | `1` | bash | evidence.zip!host-context.sh |
| `set2.bash-benign-steps` | `decode_configuration>return_configuration` | bash | evidence.zip!host-context.sh |
| `set2.bash-stager-role` | `stager` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-stager-attack` | `T1105` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-stager-adapter` | `curl_stdout_pipe` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-stager-campaign` | `campaign-cfdb15433e` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-stager-url` | `https://cfdb15433e.example.invalid/553b3a5b.sh` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-stager-stage-count` | `1` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-stager-steps` | `acquire_remote>dispatch_pipe` | bash | evidence.zip!memory-stage.sh |
| `set2.bash-dropper-role` | `dropper` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-dropper-attack` | `T1140` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-dropper-adapter` | `printf_decode_redirect` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-dropper-campaign` | `campaign-b82901dea6` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-dropper-file-path` | `/tmp/huntress-cache/.stage-b82901dea6` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-dropper-stage-count` | `1` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-dropper-steps` | `decode_embedded>write_file` | bash | evidence.zip!embedded-write.sh |
| `set2.bash-downloader-role` | `downloader` | bash | evidence.zip!remote-write.sh |
| `set2.bash-downloader-attack` | `T1105` | bash | evidence.zip!remote-write.sh |
| `set2.bash-downloader-adapter` | `busybox_wget_output` | bash | evidence.zip!remote-write.sh |
| `set2.bash-downloader-campaign` | `campaign-c2e1e21305` | bash | evidence.zip!remote-write.sh |
| `set2.bash-downloader-url` | `https://c2e1e21305.example.invalid/de1fc225.sh` | bash | evidence.zip!remote-write.sh |
| `set2.bash-downloader-stage-count` | `1` | bash | evidence.zip!remote-write.sh |
| `set2.bash-downloader-steps` | `acquire_remote>write_file` | bash | evidence.zip!remote-write.sh |
| `set2.bash-launcher-role` | `launcher` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-launcher-attack` | `T1059.004` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-launcher-adapter` | `sh_script` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-launcher-campaign` | `campaign-885e143dc1` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-launcher-file-path` | `/tmp/huntress-cache/.stage-885e143dc1` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-launcher-stage-count` | `1` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-launcher-steps` | `locate_local>dispatch_process` | bash | evidence.zip!local-dispatch.sh |
| `set2.bash-chain-role` | `staged_chain` | bash | evidence.zip!staged-chain.sh |
| `set2.bash-chain-attack` | `T1059.004` | bash | evidence.zip!staged-chain.sh |
| `set2.bash-chain-adapter` | `curl_arch_fallback` | bash | evidence.zip!staged-chain.sh |
| `set2.bash-chain-campaign` | `campaign-47dde457c5` | bash | evidence.zip!staged-chain.sh |
| `set2.bash-chain-cron-path` | `/etc/cron.d/update-47dde457c5` | bash | evidence.zip!staged-chain.sh |
| `set2.bash-chain-stage-count` | `5` | bash | evidence.zip!staged-chain.sh |
| `set2.bash-chain-steps` | `profile_host>acquire_remote>write_file>change_mode>dispatch_process` | bash | evidence.zip!staged-chain.sh |

### Validation finale disponible

| mode | attempt | résultat | validation disponible |
| --- | --- | --- | --- |
| single_solve | — | **not_archived** | Aucun assignment Single détaillé ni ZIP Single dans day_06/script_analysis_day_06_bash_behavior_graphs. |
| time_trial | — | **not_archived** | Aucun assignment Time Trial détaillé ni ZIP Time Trial dans day_06/script_analysis_day_06_bash_behavior_graphs. |
| mastery | 264d9c0b-9070-413b-a3c3-780b160363e8 | **CORRECT** | 798/798 |
| mastery | 22909bec-e4d1-4914-be54-561c28f2bf2f | **exception** | day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/22909bec-e4d1-4914-be54-561c28f2bf2f/manifest.json |
| mastery | 53bc1daf-984c-4029-b4ca-3d78b5c62dec | **exception** | day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/53bc1daf-984c-4029-b4ca-3d78b5c62dec/manifest.json |
| mastery | 70e50613-cd5a-4d87-bdc5-a28a8002385d | **exception** | day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/70e50613-cd5a-4d87-bdc5-a28a8002385d/manifest.json |
| mastery | e55846a7-597e-4c85-9ef3-2fcf72782ee8 | **exception** | day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/e55846a7-597e-4c85-9ef3-2fcf72782ee8/manifest.json |
| mastery | fb89b770-e861-421a-80c4-5a84cc36f6f8 | **exception** | day_06/script_analysis_day_06_bash_behavior_graphs/artifacts/mastery/attempts/fb89b770-e861-421a-80c4-5a84cc36f6f8/manifest.json |

**[+] CONCLUSION**

Le Mastery CORRECT est rejouable 798/798, soit 399 réponses par set. Les pages affichent la table complète answer_id/valeur, tandis que Single et Time restent signalés comme non archivés.

**[!] CE QUE JE NE TRANSFORME PAS EN CERTITUDE**

- Assignment player-facing et ZIP Single Solve non retrouvés localement.

- Assignment player-facing et ZIP Time Trial non retrouvés localement.

- Le source narrative 2026 correspondant au titre Bash est non probant ; il n'est pas une preuve.

- Aucun flag publiable n'est présent dans les manifestes consultés.

#### Les cinq questions fondamentales

| Question | Réponse issue des preuves |
| --- | --- |
| **Quoi ?** | Des scripts Bash inertes dont les graphes de comportement et les descripteurs sont reconstruits ; le Mastery canonique expose 798 réponses, 399 par set. |
| **Qui ?** | Les rôles shell, leurs stages, adapters, campagnes et techniques ATT&CK ; la classification dépend du nœud terminal. |
| **Où ?** | Dans les ZIP Mastery et les membres Bash, puis dans les graphes reconstruits depuis les étapes décodées. |
| **Quand ?** | Pendant l’analyse statique des expansions, acquisitions, écritures et handoffs, sans lancer les scripts ni contacter les URLs .invalid. |
| **Pourquoi ?** | Ne pas confondre une étape préparatoire avec le rôle terminal demandé par le contrat. |
| **Comment ?** | Parcourir récursivement les ZIP, décoder en mémoire, reconstruire les descripteurs et graphes, puis router les 798 valeurs par set et answer_id. |

Le Mastery 264d9c0b-9070-413b-a3c3-780b160363e8 est CORRECT 798/798 ; Single et Time n’ont pas d’assignment/ZIP local exploitable.
