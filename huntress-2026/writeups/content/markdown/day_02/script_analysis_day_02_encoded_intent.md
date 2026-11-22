---
schema: "mavi-writeup/v1"
id: "script_analysis_day_02_encoded_intent"
title: "📜 Host With the Most"
day: 2
lane: "script-analysis"
status: "reconstructed"
---

## MES NOTES

### À retenir

Le code présent dans l'artefact n'est pas du code à exécuter. Je décode les descripteurs, je parse les données et j'extrais les champs statiques. Je n'utilise pas eval, je ne lance pas WSH/PowerShell et je ne contacte aucune URL. Le rôle vient du graphe réel, pas du nom du fichier.

### CHEATSHEET

Garder la triplette de syntaxe séparée : fonction, invocation, propriété. Pour le Mastery, garder le préfixe setN. avec chaque réponse et ne jamais associer les fichiers par ordre.

```python
raw = Path(sample).read_bytes()
decoded = decode_descriptor(raw, codec)
descriptor = json.loads(decoded.decode('utf-8'))
assert descriptor['role'] in ALLOWED_ROLES
# pas de eval(), pas de subprocess, pas de réseau
```

## EXPERT

### FR · Write-up expert

#### Objectif et périmètre

Le challenge mélange trois scripts PowerShell et neuf scripts JavaScript encodés. L'objectif n'est pas d'exécuter une charge : c'est de récupérer les descripteurs statiques, leur rôle, leur mapping ATT&CK, l'adaptateur utilisé, les indicateurs de campagne, puis de reconnaître une chaîne de scripts sans lui faire confiance.

Le Mastery a 174 champs, soit 87 réponses par set et deux sets. Les noms de réponse sont explicitement préfixés par set1. et set2.. Je garde chaque fichier et chaque set séparés du début à la fin.

#### La réflexion qui évite le faux positif

- Le code ressemble à du malware : ce n'est pas une autorisation d'exécution. Je fais une analyse statique et je traite les URLs .invalid comme des indicateurs, pas comme des destinations à contacter.

- Ne pas utiliser eval : les fichiers contiennent des expressions JavaScript et des tableaux encodés. Je reconstruis les données avec un parseur contrôlé puis json.loads; je n'ouvre jamais WSH, PowerShell ou un réseau pour « vérifier ».

- Le texte visible peut mentir : un adapter ou un rôle se détermine depuis le descripteur décodé et le graphe déclaré, pas depuis le nom de fichier.

- Piège de syntaxe : les questions function/invocation/property style portent sur la fonction inspect_* et sa déclaration/appel. Je ne remplace pas ces réponses par le style d'une affectation plus tardive.

- Chaîne : relay-handoff.js finit par handoff_script; c'est donc un staged_chain, pas un rôle « relay » inventé.

#### Transformations observées

| Fichier | Décodage statique | Graphe observé |
| --- | --- | --- |
| host-context.js | tableaux XOR cyclique puis JSON | decode_configuration → return_configuration |
| memory-stage.js | Base64 → reverse → XOR 99 | acquire_remote → dispatch_memory |
| embedded-write.js | tableaux XOR 158 | decode_embedded → write_file |
| remote-write.js | octets décimaux séparés par tirets, puis reverse | acquire_remote → write_file |
| local-dispatch.js | tableau de caractères décimaux direct | locate_local → dispatch_process |
| staged-handoff.js | Base64 + XOR cyclique | acquire_remote → write_file → dispatch_process → handoff_script |
| outbound-transfer.js | octets hex séparés par `:` + XOR 43 | locate_local → prepare_transfer → upload_remote |
| impact-plan.js | octets `%HH` type URL encoding | enumerate_targets → transform_content → write_recovery_note |
| relay-handoff.js | fragments Base64 concaténés, puis décodés ensemble | acquire_remote → write_file → dispatch_process → handoff_script |

```python
# idée du PoC : décoder, parser, extraire — jamais exécuter
decoded = decode_descriptor(raw_bytes, declared_codec)
descriptor = json.loads(decoded.decode('utf-8'))
assert descriptor['role'] in ALLOWED_ROLES
answer = descriptor[field]
# les valeurs sont ensuite attachées au set et au fichier officiels
```

#### PowerShell · valeurs calculées localement

| Sample / champ | set1 | set2 |
| --- | --- | --- |
| resource-sample.ps1 · scenario | resource_hijacking | resource_hijacking |
| resource · attack | T1496 | T1496 |
| resource · url | https://cdn-dd9b6971b8.example.invalid/780ca0eb9a76.bin | https://cdn-600e7c7e92.example.invalid/4e186e34a3b2.bin |
| resource · wallet | wallet_bb2d0f95d5ce4f48bdc54f4d2437f913 | wallet_696323fe3e236e69172b3465167adb89 |
| resource · mutex | Global\HuntressLab_54393180de9c | Global\HuntressLab_d21a0202d949 |
| collection-sample.ps1 · scenario/attack | synthetic_collection / T1555.003 | synthetic_collection / T1555.003 |
| collection · url | https://a8c833fdef.example.invalid/f38fe4df9985.dat | https://24af2065d8.example.invalid/a8f6bc2dc354.dat |
| collection · file | update-a8c833fdef.dat | update-24af2065d8.dat |
| collection · User-Agent | Mozilla/5.0 HuntressLab/8.0 | Mozilla/5.0 HuntressLab/6.5 |
| impact-sample.ps1 · scenario/attack | synthetic_impact / T1486 | synthetic_impact / T1486 |
| impact · extension | .locked-d4d72 | .locked-5b73e |
| impact · note | RECOVERY-d4d72333bf.txt | RECOVERY-5b73e1c36e.txt |
| impact · url | https://cdn-d4d72333bf.example.invalid/55add2d5a3db.bin | https://5b73e1c36e.example.invalid/77016fa2fc2b.dat |

#### JavaScript · descripteurs, indicateurs et syntaxe

Les trois colonnes « syntaxe » sont respectivement function-style / invocation-style / property-style. Les valeurs ci-dessous couvrent les champs demandés par les 174 answer_ids.

| Fichier / rôle | set1 | set2 |
| --- | --- | --- |
| host-context.js · benign_utility / none | `campaign-5812bddc77` · host `host-5812bddc77` · declaration/apply/mixed | `campaign-11ff84b33b` · host `host-11ff84b33b` · named_expression/call/bracket_literal |
| memory-stage.js · stager / T1105 | `campaign-c0de4e44ea` · `https://c0de4e44ea.example.invalid/47159d61.dat` · named_expression/apply/dot | `campaign-31435fc09f` · `https://31435fc09f.example.invalid/1fd11686.dat` · anonymous_expression/direct/dot |
| embedded-write.js · dropper / T1140 | `campaign-877a76c5f5` · `C:\Users\Public\HuntressLab\stage-877a76c5f5.dat` · anonymous_expression/apply/bracket_literal | `campaign-5967afaf1d` · `C:\Users\Public\HuntressLab\stage-5967afaf1d.dat` · declaration/apply/dot |
| remote-write.js · downloader / T1105 | `campaign-d96e423270` · URL `https://d96e423270.example.invalid/4afc1a3a.dat` · declaration/direct/bracket_literal | `campaign-a105efdf73` · URL `https://a105efdf73.example.invalid/606628f0.dat` · declaration/apply/bracket_literal |
| local-dispatch.js · launcher / T1059.007 | `campaign-3f8e0c467a` · `C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat` · declaration/call/mixed | `campaign-3f8e0c467a` · `C:\Users\Public\HuntressLab\stage-3f8e0c467a.dat` · declaration/call/mixed |
| staged-handoff.js · staged_chain / T1059.007 | `campaign-069e63c887` · URL `https://069e63c887.example.invalid/82dab4dc.dat` · next `resource-sample.ps1` · declaration/direct/dot | `campaign-c7558454f8` · URL `https://c7558454f8.example.invalid/48eb268c.dat` · next `resource-sample.ps1` · declaration/call/dot |
| outbound-transfer.js · uploader / T1041 | `campaign-52cc7441b9` · URL `https://52cc7441b9.example.invalid/25358bc7.dat` · anonymous_expression/call/mixed | `campaign-31316788de` · URL `https://31316788de.example.invalid/c32a7e89.dat` · anonymous_expression/apply/dot |
| impact-plan.js · impact / T1486 | `campaign-e7e1950eb8` · `.locked-e7e1950eb8` · `RECOVER-e7e1950eb8.txt` · anonymous_expression/direct/dot | `campaign-42db022a5d` · `.locked-42db022a5d` · `RECOVER-42db022a5d.txt` · anonymous_expression/direct/bracket_literal |
| relay-handoff.js · staged_chain / T1059.007 | `campaign-5e0d3ae0dd` · URL `https://5e0d3ae0dd.example.invalid/1907ae03.dat` · next `local-dispatch.js` · declaration/apply/mixed | `campaign-7085e50eae` · URL `https://7085e50eae.example.invalid/dc48e505.dat` · next `local-dispatch.js` · named_expression/call/dot |

Les adaptateurs restent directement lisibles dans les descripteurs : Scripting.Dictionary, MSXML2.XMLHTTP.6.0, ADODB.Stream, regsvr32.exe, Microsoft.XMLHTTP, CertReq.exe et WinHttp.WinHttpRequest.5.1. Pour le Single, les valeurs de contrôle sont : resource_hijacking/T1496, synthetic_collection/T1555.003, synthetic_impact/T1486; les neuf fichiers JavaScript exposent respectivement les rôles benign_utility, stager, dropper, downloader, launcher, staged_chain, uploader, impact et staged_chain.

Conclusion : les descripteurs ont été décodés et les 174 champs ont été calculés localement. Aucun START RANKED, RETRY ou SUBMIT réel n'est conservé pour ce challenge ; les valeurs ne sont donc pas présentées comme acceptées par le Game Master.

#### Les cinq questions + la méthode

| Question | Réponse fondée sur les artefacts |
| --- | --- |
| **Quoi ?** | Trois scripts PowerShell et neuf scripts JavaScript contenant des descripteurs encodés. |
| **Qui ?** | Des rôles d'activité (`resource`, `collection`, `impact`) et leurs techniques ATT&CK associées : T1496, T1555.003 et T1486. |
| **Où ?** | Dans les octets des fichiers `.ps1`/`.js`, les appels Base64, les tableaux XOR et les champs JSON décodés. |
| **Quand ?** | L'analyse est statique ; aucun timestamp ne justifie d'exécuter les scripts. |
| **Pourquoi ?** | Identifier les comportements et indicateurs sans déclencher les charges, WSH, PowerShell ou le réseau. |
| **Comment ?** | Décoder selon le codec observé, parser le JSON, déterminer le rôle depuis le graphe, puis lier chaque champ au set et à l'answer_id explicites. |

#### État réel des modes

| Mode | État | Preuve conservée |
| --- | --- | --- |
| Single Solve | Aucun `SUBMIT` réel ni verdict officiel retrouvé | Les valeurs du writeup sont des calculs locaux ; pas de `CORRECT` démontré |
| Time Trial | Exception archivée, pas de succès serveur | Tentative `d54011b0-f128-4cd0-ba31-023d3ade8eeb`, artefact SHA-256 `835dd1a4f3283b7380c39b9e1b484e649886024c93ff6cd7143e20e63bd64d7b`. Le PoC V5 a calculé 87/87 localement, sans verdict GM |
| Mastery | Calcul local complet, non soumis au GM | V6 a calculé 87 champs par set sur trois archives réelles (174 champs). Aucun START RANKED, RETRY ou SUBMIT réel n'est enregistré ; la mention historique `CORRECT` est donc retirée |

Les tables précédentes sont conservées comme résultats de l'analyse locale. Elles ne constituent pas des identifiants acceptés ni une preuve de victoire côté serveur.
