---
schema: "mavi-writeup/v1"
id: "script_analysis_day_03_batch_expansion"
title: "📜 Expansion Pack"
day: 3
lane: "script-analysis"
status: "verified"
---

## MES NOTES

**À retenir**

Je ne lance jamais les scripts. Je simule les expansions une passe à la fois, distingue %VAR%, !VAR!, CALL et FOR, puis je classifie le graphe terminal. Les champs de réponse sont namespacés par famille et doivent rester liés à leur fichier.

**CHEATSHEET**

```powershell
Get-ChildItem evidence
rg -n "steps|adapter|campaign|expansion|control|graph" evidence
Get-Content -Raw evidence\file.cmd

Expansion : percent · delayed · call_double · for_indirect
Control : direct · goto_dispatch · call_subroutine · for_once · if_guard · errorlevel_guard
Graph : single · linear · same_language · cross_language · diamond · fallback_retry

Priorité ATT&CK : terminal handoff_script/dispatch_next_stage
→ sous-technique Command & Scripting Interpreter. Ne pas exécuter.
```

## EXPERT

**[1] EXPERT · EXPANSION PACK**

Ici, la difficulté n'est pas l'obfuscation d'un seul script. C'est la simulation de cmd.exe : expansion %, delayed expansion, double passage de CALL, indirection FOR, gardes de contrôle, puis lecture de graphes de stages. Je n'exécute aucun PS1, JS ou BAT.

- **21** — scripts dans evidence.zip

- **159** — réponses Single

- **318** — réponses Mastery

- **4** — modes d’expansion

**ARTEFACT**

- Evidence pack — vm\day_03\script_analysis_day_03_batch_expansion\artifacts\single\evidence.zip, 21255 octets, SHA-256 ce1a3fb0a5425cfa0794fc7b7f09ec93b86b74544ad93283a55ebe0ee3fcc23e.

#### Réponses structurantes

| famille | rôle/scénario | ATT&CK | indice |
| --- | --- | --- | --- |
| PowerShell resource | resource_hijacking | T1496 | https://c750210837.example.invalid/3e8776988b69.dat |
| PowerShell collection | synthetic_collection | T1555.003 | https://cdn-934fbbe664.example.invalid/92aa7ecf9ec4.bin |
| PowerShell impact | synthetic_impact | T1486 | .locked-36e0c |
| JScript benign | benign_utility | none | Scripting.FileSystemObject |
| JScript stager | stager | T1105 | WinHttp.WinHttpRequest.5.1 |
| JScript dropper | dropper | T1140 | Scripting.FileSystemObject |
| JScript downloader | downloader | T1105 | Microsoft.XMLHTTP |
| JScript launcher | launcher | T1059.007 | regsvr32.exe |
| JScript chain | staged_chain | T1059.007 | Microsoft.XMLHTTP |
| JScript uploader | uploader | T1041 | MSXML2.ServerXMLHTTP.6.0 |
| JScript impact | impact | T1486 | Scripting.FileSystemObject |
| JScript relay | staged_chain | T1059.007 | MSXML2.XMLHTTP.6.0 |
| Batch benign | benign_utility | none | for_indirect |
| Batch stager | stager | T1105 | percent |
| Batch dropper | dropper | T1140 | call_double |
| Batch downloader | downloader | T1105 | percent |
| Batch uploader | uploader | T1041 | delayed |
| Batch launcher | launcher | T1059.003 | for_indirect |
| Batch impact | impact | T1486 | percent |
| Batch chain | staged_chain | T1059.003 | call_double |
| Batch relay | staged_chain | T1059.003 | delayed |

#### Ordre de résolution

Je commence par le JSON ou le texte décodé dans chaque fichier, pas par le nom du fichier. Je reconstruis les valeurs dans l'ordre d'expansion de l'interpréteur, puis je lis steps comme un graphe orienté. La technique MITRE n'est pas choisie au premier verbe rencontré : un terminal handoff_script ou dispatch_next_stage donne priorité à la sous-technique Command & Scripting Interpreter. Une chaîne qui commence par acquire_remote n'est donc pas automatiquement T1105.

```powershell
# Inspection statique seulement
Get-ChildItem -File evidence
rg -n "steps|adapter|campaign|expansion|control|graph|encoded|payload" evidence
Get-Content -Raw evidence\staged-handoff.bat
Get-Content -Raw evidence\memory-stage.js

# Vérifier un fichier texte sans l'exécuter
python -c "from pathlib import Path; print(Path('staged-handoff.bat').read_text(encoding='utf-8'))"
```

#### Pièges et mauvais tests

| Piège | Mauvais raisonnement | Règle qui corrige |
| --- | --- | --- |
| Expansion | Lire `%VAR%` comme si le texte était interprété une seule fois. | Séparer percent, delayed, call_double et for_indirect. |
| CALL | Prendre la valeur avant le second passage. | Rejouer mentalement le second parse, sans exécuter la commande. |
| FOR | Supposer que l'indirection ne change que l'affichage. | Suivre la variable produite par la boucle et le scope exact. |
| ATT&CK | Choisir T1105 dès qu'un téléchargement apparaît. | Priorité au terminal du graphe ; ingress parent accepté seulement quand le contrat le permet. |
| Familles | Mélanger les champs JScript et Batch. | Garder le namespace `jscript-*` ou `batch-*` par answer_id. |

#### Résultats de la variante Single

#### Afficher les 159 champs exacts

```text
resource-scenario = resource_hijacking
resource-attack = T1496
resource-url = https://c750210837.example.invalid/3e8776988b69.dat
resource-wallet = wallet_8fe68919761f427737cdbd7cf8a9072e
resource-mutex = Global\HuntressLab_1d9e504a6683
collection-scenario = synthetic_collection
collection-attack = T1555.003
collection-url = https://cdn-934fbbe664.example.invalid/92aa7ecf9ec4.bin
collection-file = update-934fbbe664.dat
collection-user-agent = Mozilla/5.0 HuntressLab/7.9
impact-scenario = synthetic_impact
impact-attack = T1486
impact-extension = .locked-36e0c
impact-note = RECOVERY-36e0c0b216.txt
impact-url = https://36e0c0b216.example.invalid/ddf67b03f597.dat
jscript-benign-role = benign_utility
jscript-benign-attack = none
jscript-benign-adapter = Scripting.FileSystemObject
jscript-benign-campaign = campaign-fe05c30dee
jscript-benign-host = host-fe05c30dee
jscript-stager-role = stager
jscript-stager-attack = T1105
jscript-stager-adapter = WinHttp.WinHttpRequest.5.1
jscript-stager-campaign = campaign-bf4769ac59
jscript-stager-url = https://bf4769ac59.example.invalid/16feccf0.dat
jscript-dropper-role = dropper
jscript-dropper-attack = T1140
jscript-dropper-adapter = Scripting.FileSystemObject
jscript-dropper-campaign = campaign-c4103c5e9f
jscript-dropper-path = C:\Users\Public\HuntressLab\stage-c4103c5e9f.dat
jscript-downloader-role = downloader
jscript-downloader-attack = T1105
jscript-downloader-adapter = Microsoft.XMLHTTP
jscript-downloader-campaign = campaign-6e1fb50e77
jscript-downloader-url = https://6e1fb50e77.example.invalid/f345477b.dat
jscript-launcher-role = launcher
jscript-launcher-attack = T1059.007
jscript-launcher-adapter = regsvr32.exe
jscript-launcher-campaign = campaign-3f8e0c467a
jscript-launcher-path = C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat
jscript-chain-role = staged_chain
jscript-chain-attack = T1059.007
jscript-chain-adapter = Microsoft.XMLHTTP
jscript-chain-campaign = campaign-3e2863f355
jscript-chain-next-stage = resource-sample.ps1
jscript-benign-function-style = declaration
jscript-benign-invocation-style = call
jscript-benign-property-style = dot
jscript-stager-function-style = declaration
jscript-stager-invocation-style = direct
jscript-stager-property-style = dot
jscript-dropper-function-style = anonymous_expression
jscript-dropper-invocation-style = call
jscript-dropper-property-style = mixed
jscript-downloader-function-style = declaration
jscript-downloader-invocation-style = direct
jscript-downloader-property-style = bracket_literal
jscript-launcher-function-style = declaration
jscript-launcher-invocation-style = call
jscript-launcher-property-style = mixed
jscript-chain-function-style = anonymous_expression
jscript-chain-invocation-style = call
jscript-chain-property-style = bracket_literal
jscript-uploader-role = uploader
jscript-uploader-attack = T1041
jscript-uploader-adapter = MSXML2.ServerXMLHTTP.6.0
jscript-uploader-campaign = campaign-55e5fe8880
jscript-uploader-url = https://55e5fe8880.example.invalid/ceba83e3.dat
jscript-uploader-function-style = anonymous_expression
jscript-uploader-invocation-style = direct
jscript-uploader-property-style = mixed
jscript-impact-role = impact
jscript-impact-attack = T1486
jscript-impact-adapter = Scripting.FileSystemObject
jscript-impact-extension = .locked-8d27c2d17d
jscript-impact-note = RECOVER-8d27c2d17d.txt
jscript-impact-function-style = declaration
jscript-impact-invocation-style = direct
jscript-impact-property-style = mixed
jscript-relay-role = staged_chain
jscript-relay-attack = T1059.007
jscript-relay-adapter = MSXML2.XMLHTTP.6.0
jscript-relay-campaign = campaign-4ea3ab4516
jscript-relay-next-stage = local-dispatch.js
jscript-relay-function-style = declaration
jscript-relay-invocation-style = direct
jscript-relay-property-style = dot
batch-benign-role = benign_utility
batch-benign-attack = none
batch-benign-adapter = call
batch-benign-campaign = campaign-b6bedbf92f
batch-benign-host-id = host-b6bedbf92f
batch-benign-expansion = for_indirect
batch-benign-control = errorlevel_guard
batch-benign-graph = same_language
batch-stager-role = stager
batch-stager-attack = T1105
batch-stager-adapter = certutil.exe
batch-stager-campaign = campaign-0054cccedb
batch-stager-url = https://0054cccedb.example.invalid/2c9a4553.dat
batch-stager-expansion = percent
batch-stager-control = direct
batch-stager-graph = single
batch-dropper-role = dropper
batch-dropper-attack = T1140
batch-dropper-adapter = expand.exe
batch-dropper-campaign = campaign-42d74e1982
batch-dropper-file-path = C:\Users\Public\HuntressLab\stage-42d74e1982.dat
batch-dropper-expansion = call_double
batch-dropper-control = goto_dispatch
batch-dropper-graph = linear
batch-downloader-role = downloader
batch-downloader-attack = T1105
batch-downloader-adapter = bitsadmin.exe
batch-downloader-campaign = campaign-70df8ff86d
batch-downloader-url = https://70df8ff86d.example.invalid/72ba86f9.dat
batch-downloader-expansion = percent
batch-downloader-control = direct
batch-downloader-graph = same_language
batch-uploader-role = uploader
batch-uploader-attack = T1041
batch-uploader-adapter = bitsadmin.exe
batch-uploader-campaign = campaign-3476c73e76
batch-uploader-upload-url = https://3476c73e76.example.invalid/upload
batch-uploader-expansion = delayed
batch-uploader-control = call_subroutine
batch-uploader-graph = fallback_retry
batch-launcher-role = launcher
batch-launcher-attack = T1059.003
batch-launcher-adapter = call
batch-launcher-campaign = campaign-2cd85b9cc9
batch-launcher-file-path = C:\Users\Public\HuntressLab\stage-2cd85b9cc9.dat
batch-launcher-expansion = for_indirect
batch-launcher-control = if_guard
batch-launcher-graph = same_language
batch-impact-role = impact
batch-impact-attack = T1486
batch-impact-adapter = compact.exe
batch-impact-campaign = campaign-764985bced
batch-impact-note-name = RECOVER-764985bced.txt
batch-impact-expansion = percent
batch-impact-control = direct
batch-impact-graph = diamond
batch-chain-role = staged_chain
batch-chain-attack = T1059.003
batch-chain-adapter = cscript.exe
batch-chain-campaign = campaign-8cc3332b66
batch-chain-next-stage = stage-8cc3332b66.js
batch-chain-expansion = call_double
batch-chain-control = errorlevel_guard
batch-chain-graph = cross_language
batch-relay-role = staged_chain
batch-relay-attack = T1059.003
batch-relay-adapter = powershell.exe
batch-relay-campaign = campaign-5ac5ff8e88
batch-relay-next-stage = stage-5ac5ff8e88.js
batch-relay-expansion = delayed
batch-relay-control = if_guard
batch-relay-graph = cross_language
```

Le fichier machine-readable contient également tous les champs et leur valeur exacte. Les URLs et domaines du challenge sont des indicateurs synthétiques : je les traite comme des données et je ne les contacte pas.

**VERDICT GAME MASTER**

Les journaux de soumission archivés donnent le verdict réel suivant pour chaque mode.

| Mode | Questions | Verdict |
| --- | --- | --- |
| Single Solve | 159 | CORRECT |
| Time Trial | 159 | CORRECT |
| Mastery | 318 | CORRECT |

#### Les cinq questions fondamentales

| Question | Réponse issue des artefacts |
| --- | --- |
| **Quoi ?** | Un pack de 21 scripts PowerShell, JScript et Batch ; le contrat expose 159 champs Single et 318 champs Mastery. |
| **Qui ?** | Les rôles observés comprennent resource_hijacking, synthetic_collection, synthetic_impact, stager, dropper, downloader, uploader, launcher et staged_chain. Les familles ont leurs propres champs namespacés. |
| **Où ?** | Dans evidence.zip, les scripts PS1/JS/BAT et les structures steps, adapter, campaign et graph. Les domaines .invalid sont des indicateurs synthétiques et ne doivent pas être contactés. |
| **Quand ?** | Pendant les passes d'interprétation de cmd.exe : expansion %VAR%, delayed expansion !VAR!, second parse de CALL et indirection FOR. |
| **Pourquoi ?** | La technique ATT&CK dépend du rôle et surtout du nœud terminal du graphe ; le premier téléchargement rencontré ne suffit pas à classer toute la chaîne. |
| **Comment ?** | Lire les fichiers sans les exécuter, simuler les expansions une passe à la fois, reconstruire le graphe des steps, classer le terminal puis rattacher chaque valeur au namespace et à l'answer_id exacts. |

#### Validation rapportée dans les journaux archivés

| Mode | Questions | Verdict indiqué par la source |
| --- | ---: | --- |
| Single Solve | 159 | **CORRECT** |
| Time Trial | 159 | **CORRECT** |
| Mastery | 318 | **CORRECT** |

Les URLs en .invalid sont conservées comme données de challenge. Elles ne sont ni résolues ni contactées.
