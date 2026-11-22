# Suivi central des write-ups Huntress

Généré le 2026-11-22T14:11:14.219Z.

- Challenges inventoriés : **190**
- Fiches publiées : **18**
- Fiches absentes : **172**
- in_progress : **0**
- missing : **172**
- reference : **2**
- to_verify : **16**

## État par challenge

| Challenge | État | Modes publiés | Preuves locales | Motif |
| --- | --- | --- | ---: | --- |
| `day_01/binary_reverse_engineering_day_01_c_elf_orientation` | to_verify | notes, expert | 37 | Deux modes présents, validation technique et éditoriale encore requise. |
| `day_01/metadata_forensics_day_01_hash_to_ride` | to_verify | notes, expert | 31 | Deux modes présents, validation technique et éditoriale encore requise. |
| `day_01/mobile_android_day_01_exported_trust` | to_verify | notes, expert | 37 | Deux modes présents, validation technique et éditoriale encore requise. |
| `day_01/read_the_rules` | to_verify | notes, expert | 19 | Deux modes présents, validation technique et éditoriale encore requise. |
| `day_01/script_analysis_day_01_native_signals` | to_verify | notes, expert | 37 | Deux modes présents, validation technique et éditoriale encore requise. |
| `day_01/warmups_day_01` | reference | notes, expert | 28 | Fiche de référence existante, à préserver et contrôler. |
| `day_01/welcome_robots` | reference | notes, expert | 12 | Fiche de référence existante, à préserver et contrôler. |
| `day_02/binary_reverse_engineering_day_02_cpp_and_pe_orientation` | to_verify | notes, expert | 32 | Markdown rédigé ; Mastery CORRECT V14 confirmé, Single documenté localement, Time Trial non démontré ; rendu à vérifier. |
| `day_02/metadata_forensics_day_02_looks_can_be_deceiving` | to_verify | notes, expert | 22 | Markdown rédigé ; calculs locaux conservés, Time Trial et Mastery arrêtés avant SUBMIT ; aucun verdict GM. |
| `day_02/mobile_android_day_02_deep_link_drift` | to_verify | notes, expert | 28 | Markdown rédigé ; Single calculé localement sans SUBMIT ; Time Trial et Mastery non démontrés. |
| `day_02/script_analysis_day_02_encoded_intent` | to_verify | notes, expert | 34 | Markdown rédigé ; 87/87 calculés localement par set, Time Trial en exception ; aucun SUBMIT/CORRECT GM. |
| `day_02/warmups_day_02` | to_verify | notes, expert | 32 | Markdown rédigé ; Single et Time Trial CORRECT ; Mastery sets 1–3 ACCEPTED puis timeout, sans CORRECT final. |
| `day_03/binary_reverse_engineering_day_03_managed_configuration` | to_verify | notes, expert | 50 | Markdown complet ; Single Solve CORRECT 24/24 avec tentative et hash conservés ; Time Trial et Mastery non confirmés. Revue éditoriale/rendu encore requise. |
| `day_03/metadata_forensics_day_03_bom_voyage` | to_verify | notes, expert | 99 | Markdown complet ; calculs locaux conservés ; Single sans preuve SUBMIT/CORRECT, Time Trial arrêté avant soumission et Mastery sans CORRECT final. |
| `day_03/mobile_android_day_03_intent_injection` | to_verify | notes, expert | 137 | Markdown reconstruit ; la source rapporte CORRECT pour Single, Time Trial et Mastery, mais le statut canonique reste blocked et les attempt_id ne figurent pas dans la fiche. Vérification de provenance requise. |
| `day_03/script_analysis_day_03_batch_expansion` | to_verify | notes, expert | 147 | Markdown complet ; la source rapporte CORRECT pour Single 159/159, Time Trial 159/159 et Mastery 318/318. Revue technique et rendu encore requis. |
| `day_03/warmups_day_03` | to_verify | notes, expert | 239 | Markdown complet ; la source rapporte CORRECT pour les trois modes et conserve les 13 réponses Mastery. Revue technique et rendu encore requise. |
| `day_04/binary_reverse_engineering_day_04_go_runtime_fingerprints` | to_verify | notes, expert | 32 | Markdown complet ; Single 32 champs reproduits localement sans submit archivé ; Time 32/32 CORRECT et Mastery 64/64 CORRECT dans les manifests. Revue du rendu encore requise. |
| `day_04/metadata_forensics_day_04_picture_this` | to_verify | notes, expert | 67 | Markdown complet ; Single 1/1 CORRECT, quatre Time CORRECT, trois Mastery complets ACCEPTED puis CORRECT, variante compacte CORRECT ; une tentative exception explicitement exclue. |
| `day_04/mobile_android_day_04_pending_intent_relay` | to_verify | notes, expert | 64 | Markdown complet mais statut blocked conservé : assignment Single et answer_id absents localement. Time et Mastery ont des manifests CORRECT ; les valeurs e860 de reproduction locale sont séparées de l'attempt aa2c validé. |
| `day_04/script_analysis_day_04_shell_contrast` | to_verify | notes, expert | 65 | Markdown complet ; replays locaux 231/231 Single, 231/231 Time et 462/462 Mastery ; VALID.txt/manifests archivés CORRECT. Assignment Single détaillé absent, flags volontairement exclus. |
| `day_04/warmups_day_04` | to_verify | notes, expert | 155 | Markdown complet ; Single reproduit localement sans submit détaillé ; trois Time manifests CORRECT et Mastery 18/18 CORRECT dans le manifest canonique. |
| `day_05/binary_reverse_engineering_day_05_rust_runtime_shapes` | to_verify | notes, expert | 21 | Markdown complet ; Single 40 champs reproduits localement mais SHA différent de l’archive CherryTree ; Time Trial sans assignment ; Mastery 80 champs et manifest exception, sans CORRECT/ACCEPTED. |
| `day_05/metadata_forensics_day_05_chunk_norris` | to_verify | notes, expert | 26 | Markdown complet ; Single et Time CORRECT, Mastery courant 2/2 CORRECT ; tentative historique 18 questions archivée en exception et exclue des succès. |
| `day_05/mobile_android_day_05_backup_spill` | blocked | notes, expert | 22 | Fiche documentée mais bloquée : Single APK absent du workspace et Time Trial sans assignment/answer_id/artefact ; seul le Mastery 3/3 est vérifiable. |
| `day_05/script_analysis_day_05_python_carrier_lab` | blocked | notes, expert | 46 | Fiche blocked : les deux JSON source sont vides (0 octet) et aucun prompt, assignment, artefact, PoC Python, answer_id ou manifest n’a été retrouvé. |
| `day_05/warmups_day_05` | to_verify | notes, expert | 46 | Markdown complet ; Single CORRECT, Time Trial CORRECT et Mastery 23/23 CORRECT dans les journaux/manifests ; valeur Time non conservée dans le résumé source. |
| `day_06/binary_reverse_engineering_day_06_java_bytecode_loader` | blocked | notes, expert | 22 | Markdown complet ; Mastery 96/96 reproduit localement sur deux ZIP, mais manifest exception ; aucun assignment Single ou Time retenu et aucun CORRECT/ACCEPTED démontré. |
| `day_06/metadata_forensics_day_06_portable_deception` | to_verify | notes, expert | 56 | Markdown complet ; Single CORRECT et une tentative Time CORRECT ; quatre autres Time et quatre Mastery archivés en exception ; aucune anomalie/impostor distinct ne doit être inventé. |
| `day_06/mobile_android_day_06_provider_paths` | to_verify | notes, expert | 22 | Markdown complet ; Time et Mastery CORRECT avec APK/assignments ; Single ANS reproduit localement mais answer_id/case_id/package manquants, donc identité Single non vérifiable. |
| `day_06/script_analysis_day_06_bash_behavior_graphs` | to_verify | notes, expert | 40 | Markdown complet ; Mastery 798/798 CORRECT sur l’attempt 264d9c0b ; quatre autres Mastery en exception ; assignments/ZIP Single et Time absents. |
| `day_06/warmups_day_06` | to_verify | notes, expert | 47 | Markdown complet ; Mastery 28/28 reproduit et manifest CORRECT ; blob Single référencé mais absent des copies locales ; aucun assignment/résultat Time Trial retrouvé. |
| `day_07/binary_reverse_engineering_day_07_kotlin_staging_logic` | to_verify | notes, expert | 21 | Markdown complet ; Single et Time 56/56 CORRECT ; Mastery 112/112 reproduit localement mais sans verdict Game Master archivé ; coroutine state machine non reconstruite. |
| `day_07/metadata_forensics_day_07_seven_zip_no_relation` | to_verify | notes, expert | 38 | Markdown complet ; Single CORRECT ; Time Windows CORRECT mais copie WSL en exception ; cinq manifests Mastery en exception malgré les reconstructions locales. |
| `day_07/mobile_android_day_07_webview_bridge` | to_verify | notes, expert | 23 | Markdown complet ; Single, Time Trial et Mastery CORRECT dans les journaux ; preuve statique APK/JSON seulement, aucun WebView dynamique ni réseau observé. |
| `day_07/script_analysis_day_07_node_operation_graphs` | blocked | notes, expert | 31 | Fiche blocked : content/7-script-analysis-node-operation-graphs.json et writeup/content.json sont vides ; aucun prompt, script, artefact, PoC, answer_id ou manifest accessible. |
| `day_07/warmups_day_07` | to_verify | notes, expert | 20 | Markdown complet ; Single et Time Trial CORRECT avec reçus Mavi ; scoreboard Mastery CORRECT sans answer_id personnels ; les 33 réponses détaillées viennent d’une archive complémentaire distincte. |
| `day_08/binary_reverse_engineering_day_08_swift_network_configuration` | missing | — | 40 | Preuves locales présentes, mais fiche non publiée. |
| `day_08/metadata_forensics_day_08_whats_in_the_box` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_08/mobile_android_day_08_cleartext_session` | missing | — | 25 | Preuves locales présentes, mais fiche non publiée. |
| `day_08/script_analysis_day_08_cross_language_iocs` | missing | — | 25 | Preuves locales présentes, mais fiche non publiée. |
| `day_08/warmups_day_08` | missing | — | 21 | Preuves locales présentes, mais fiche non publiée. |
| `day_09/binary_reverse_engineering_day_09_nim_generated_runtime` | missing | — | 31 | Preuves locales présentes, mais fiche non publiée. |
| `day_09/metadata_forensics_day_09_built_different` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_09/mobile_android_day_09_trust_everyone` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_09/script_analysis_day_09_stager_relationships` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_09/warmups_day_09` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_10/binary_reverse_engineering_day_10_zig_cross_platform_services` | missing | — | 43 | Preuves locales présentes, mais fiche non publiée. |
| `day_10/metadata_forensics_day_10_where_do_we_begin` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_10/mobile_android_day_10_network_config_split` | missing | — | 25 | Preuves locales présentes, mais fiche non publiée. |
| `day_10/script_analysis_day_10_wmi_persistence_reconstruction` | missing | — | 32 | Preuves locales présentes, mais fiche non publiée. |
| `day_10/warmups_day_10` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_11/binary_reverse_engineering_day_11_d_collection_planner` | missing | — | 18 | Preuves locales présentes, mais fiche non publiée. |
| `day_11/metadata_forensics_day_11_whats_my_name_again` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_11/mobile_android_day_11_local_secrets` | missing | — | 25 | Preuves locales présentes, mais fiche non publiée. |
| `day_11/script_analysis_day_11_native_api_semantics` | missing | — | 32 | Preuves locales présentes, mais fiche non publiée. |
| `day_11/warmups_day_11` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_12/binary_reverse_engineering_day_12_pascal_archive_stager` | missing | — | 25 | Preuves locales présentes, mais fiche non publiée. |
| `day_12/metadata_forensics_day_12_managed_expectations` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_12/mobile_android_day_12_sqlite_assumptions` | missing | — | 25 | Preuves locales présentes, mais fiche non publiée. |
| `day_12/script_analysis_day_12_autoit_workflow_pair` | missing | — | 20 | Preuves locales présentes, mais fiche non publiée. |
| `day_12/warmups_day_12` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_13/binary_reverse_engineering_day_13_crystal_dns_configuration` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_13/metadata_forensics_day_13_product_placement` | missing | — | 21 | Preuves locales présentes, mais fiche non publiée. |
| `day_13/mobile_android_day_13_keystore_misuse` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_13/script_analysis_day_13_archive_delivery_chain` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_13/warmups_day_13` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_14/binary_reverse_engineering_day_14_objective_c_persistence_descriptor` | missing | — | 95 | Preuves locales présentes, mais fiche non publiée. |
| `day_14/metadata_forensics_day_14_shortcut_home` | missing | — | 77 | Preuves locales présentes, mais fiche non publiée. |
| `day_14/mobile_android_day_14_predictable_crypto` | missing | — | 95 | Preuves locales présentes, mais fiche non publiée. |
| `day_14/script_analysis_day_14_msbuild_trusted_project_abuse` | missing | — | 92 | Preuves locales présentes, mais fiche non publiée. |
| `day_14/warmups_day_14` | missing | — | 89 | Preuves locales présentes, mais fiche non publiée. |
| `day_15/binary_reverse_engineering_day_15_assembly_and_symbol_loss` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_15/metadata_forensics_day_15_word_to_the_wise` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_15/mobile_android_day_15_native_library_secrets` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_15/script_analysis_day_15_credential_store_clues` | missing | — | 31 | Preuves locales présentes, mais fiche non publiée. |
| `day_15/warmups_day_15` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_16/binary_reverse_engineering_day_16_webassembly_optimization_equivalence` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_16/metadata_forensics_day_16_return_to_sender` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_16/mobile_android_day_16_jni_boundary` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_16/script_analysis_day_16_obfuscation_equivalence` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_16/warmups_day_16` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_17/binary_reverse_engineering_day_17_encoded_configuration_recovery` | missing | — | 110 | Preuves locales présentes, mais fiche non publiée. |
| `day_17/metadata_forensics_day_17_hear_me_out` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_17/mobile_android_day_17_name_collapse` | missing | — | 104 | Preuves locales présentes, mais fiche non publiée. |
| `day_17/script_analysis_day_17_download_graph` | missing | — | 98 | Preuves locales présentes, mais fiche non publiée. |
| `day_17/warmups_day_17` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_18/binary_reverse_engineering_day_18_control_flow_reconstruction` | missing | — | 26 | Preuves locales présentes, mais fiche non publiée. |
| `day_18/metadata_forensics_day_18_frame_of_reference` | missing | — | 24 | Preuves locales présentes, mais fiche non publiée. |
| `day_18/mobile_android_day_18_encrypted_strings` | missing | — | 28 | Preuves locales présentes, mais fiche non publiée. |
| `day_18/script_analysis_day_18_process_story` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_18/warmups_day_18` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/binary_reverse_engineering_day_19_static_unpacking` | missing | — | 31 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/metadata_forensics_day_19_little_endian_on_the_prairie` | missing | — | 72 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/mobile_android_day_19_reflection_maze` | missing | — | 105 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/script_analysis_day_19_managed_assembly_bridge` | missing | — | 23 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/warmups_day_19` | missing | — | 49 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/web_exploitation_day_01_backup_exposure` | missing | — | 45 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/web_exploitation_day_02_idor` | missing | — | 45 | Preuves locales présentes, mais fiche non publiée. |
| `day_19/web_exploitation_day_03_sqli` | missing | — | 57 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/binary_reverse_engineering_day_20_resources_and_overlays` | missing | — | 101 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/metadata_forensics_day_20_universal_appeal` | missing | — | 91 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/mobile_android_day_20_loaded_later` | missing | — | 101 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/script_analysis_day_20_jenkins_pipeline_intrusion` | missing | — | 98 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/warmups_day_20` | missing | — | 91 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/web_exploitation_day_04_lfi` | missing | — | 43 | Preuves locales présentes, mais fiche non publiée. |
| `day_20/web_exploitation_day_05_administratively_speaking` | missing | — | 41 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/binary_reverse_engineering_day_21_shared_library_boundaries` | missing | — | 107 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/metadata_forensics_day_21_package_deal` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/mobile_android_day_21_debug_me_if_you_can` | missing | — | 101 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/script_analysis_day_21_github_actions_persistence` | missing | — | 97 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/warmups_day_21` | missing | — | 100 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/web_exploitation_day_06_reflect_upon_this` | missing | — | 41 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/web_exploitation_day_07_stored_xss` | missing | — | 41 | Preuves locales présentes, mais fiche non publiée. |
| `day_21/web_exploitation_day_08_session_impression` | missing | — | 36 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/binary_reverse_engineering_day_22_managed_native_bridge` | missing | — | 117 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/metadata_forensics_day_22_main_character_energy` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/mobile_android_day_22_root_of_trust` | missing | — | 117 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/script_analysis_day_22_installer_script_chain` | missing | — | 79 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/warmups_day_22` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/web_exploitation_day_09_forged_with_care` | missing | — | 35 | Preuves locales présentes, mais fiche non publiée. |
| `day_22/web_exploitation_day_10_uploading_expectations` | missing | — | 35 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/binary_reverse_engineering_day_23_anti_analysis_recognition` | missing | — | 115 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/metadata_forensics_day_23_page_me_maybe` | missing | — | 184 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/mobile_android_day_23_hook_line_and_signal` | missing | — | 289 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/script_analysis_day_23_game_resource_loader` | missing | — | 205 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/warmups_day_23` | missing | — | 109 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/web_exploitation_day_11_template_temper` | missing | — | 59 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/web_exploitation_day_12_ask_again_later` | missing | — | 47 | Preuves locales présentes, mais fiche non publiée. |
| `day_23/web_exploitation_day_13_posted_too_much` | missing | — | 38 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/binary_reverse_engineering_day_24_patch_diffing` | missing | — | 140 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/metadata_forensics_day_24_event_horizon` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/mobile_android_day_24_emulator_alibi` | missing | — | 182 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/script_analysis_day_24_jsp_webshell_source` | missing | — | 119 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/warmups_day_24` | missing | — | 109 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/web_exploitation_day_14_the_api_has_opinions` | missing | — | 34 | Preuves locales présentes, mais fiche non publiée. |
| `day_24/web_exploitation_day_15_fetch_quest` | missing | — | 53 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/binary_reverse_engineering_day_25_synthetic_vulnerability_root_cause` | missing | — | 120 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/metadata_forensics_day_25_hive_mind` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/mobile_android_day_25_integrity_signals` | missing | — | 140 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/script_analysis_day_25_phoenix_stage_chain` | missing | — | 120 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/warmups_day_25` | missing | — | 94 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/web_exploitation_day_16_shell_company` | missing | — | 41 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/web_exploitation_day_17_reset_expectations` | missing | — | 38 | Preuves locales présentes, mais fiche non publiée. |
| `day_25/web_exploitation_day_18_resolver_revolt` | missing | — | 41 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/binary_reverse_engineering_day_26_crash_triage` | missing | — | 145 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/metadata_forensics_day_26_before_you_go` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/mobile_android_day_26_split_decision` | missing | — | 283 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/script_analysis_day_26_beam_message_flow` | missing | — | 91 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/warmups_day_26` | missing | — | 82 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/web_exploitation_day_19_trust_the_webhook` | missing | — | 38 | Preuves locales présentes, mais fiche non publiée. |
| `day_26/web_exploitation_day_20_serialized_offender` | missing | — | 35 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/binary_reverse_engineering_day_27_compiler_attribution` | missing | — | 143 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/metadata_forensics_day_27_packet_loss_prevention` | missing | — | 82 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/mobile_android_day_27_dependency_surface` | missing | — | 191 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/script_analysis_day_27_docker_build_attribution` | missing | — | 140 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/warmups_day_27` | missing | — | 82 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/web_exploitation_day_21_double_spent` | missing | — | 32 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/web_exploitation_day_22_socket_to_me` | missing | — | 48 | Preuves locales présentes, mais fiche non publiée. |
| `day_27/web_exploitation_day_23_forwarded_misgivings` | missing | — | 36 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/binary_reverse_engineering_day_28_family_clustering` | missing | — | 186 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/metadata_forensics_day_28_where_it_all_began` | missing | — | 183 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/mobile_android_day_28_protocol_reconstruction` | missing | — | 155 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/script_analysis_day_28_terraform_cloud_timeline` | missing | — | 96 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/warmups_day_28` | missing | — | 82 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/web_exploitation_day_24_fail_open_friday` | missing | — | 33 | Preuves locales présentes, mais fiche non publiée. |
| `day_28/web_exploitation_day_25_if_a_breach_falls_in_a_log` | missing | — | 42 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/binary_reverse_engineering_day_29_variant_diffing` | missing | — | 156 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/metadata_forensics_day_29_trust_issues` | missing | — | 130 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/mobile_android_day_29_white_box_key_recovery` | missing | — | 333 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/script_analysis_day_29_makefile_variant_diff` | missing | — | 233 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/warmups_day_29` | missing | — | 73 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/web_exploitation_day_26_trust_the_build` | missing | — | 45 | Preuves locales présentes, mais fiche non publiée. |
| `day_29/web_exploitation_day_27_internal_affairs` | missing | — | 38 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/binary_reverse_engineering_day_30_multi_binary_campaign` | missing | — | 107 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/binary_reverse_engineering_day_30_sha1_hulud` | to_verify | expert, notes, medias, cyber | 280 | Deux modes présents, validation technique et éditoriale encore requise. |
| `day_30/metadata_forensics_day_30_seeing_double` | missing | — | 54 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/mobile_android_day_30_layered_protections` | missing | — | 93 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/script_analysis_day_30_beanshell_jsp_graph` | missing | — | 31 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/warmups_day_30` | missing | — | 21 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/warmups_day_30_percent_percent` | missing | — | 4 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/web_exploitation_day_28_pass_the_identity` | missing | — | 6 | Preuves locales présentes, mais fiche non publiée. |
| `day_30/web_exploitation_day_29_queue_the_confusion` | missing | — | 10 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/binary_reverse_engineering_day_31_reversing_gauntlet` | missing | — | 198 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/metadata_forensics_day_31_no_artifact_left_behind` | missing | — | 82 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/mobile_android_day_31_mobile_arena_gauntlet` | missing | — | 106 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/script_analysis_day_31_xslt_final_gauntlet` | missing | — | 56 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/warmups_day_31` | missing | — | 54 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/web_exploitation_day_30_framework_roulette` | missing | — | 66 | Preuves locales présentes, mais fiche non publiée. |
| `day_31/web_exploitation_day_31_full_stack_incident` | missing | — | 89 | Preuves locales présentes, mais fiche non publiée. |

## Règles du suivi

- `reference` : fiche servant de référence éditoriale ou technique.
- `in_progress` : un seul agent traite le challenge complet dans le lot actif.
- `to_verify` : contenu publié, mais preuves, authenticité ou cohérence encore à contrôler.
- `missing` : preuves disponibles, fiche à écrire.
- `blocked` : aucune preuve locale trouvée ; aucune solution ne doit être inventée.

Les fichiers générés ne contiennent aucun flag, token, cookie ou secret.
