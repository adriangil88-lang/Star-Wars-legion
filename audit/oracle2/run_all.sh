#!/bin/sh
# Oráculo 2 completo. Requiere /tmp/or/*.txt (PyMuPDF sobre los PDF oficiales). Ejecutar desde audit/oracle2.
python3 bf_parse.py /tmp/or/DOC61_BattleForces.txt /tmp/bf.json >/dev/null && python3 bf_audit.py | tail -3
python3 pts_audit.py 2>/dev/null | tail -2
python3 kw_oracle.py
python3 flier_audit.py
node army_oracle.js 6000 5 | grep -A1 DISCREP
node attack_oracle.js 3000 3 | tail -3
node attack_oracle2.js 4000 4 | tail -3
node attack_oracle2.js 4000 7 | tail -3
node card_oracle.js | tail -3
node card_weapons_oracle.js | tail -3
node card_cmd_spec_oracle.js | tail -3
node card_coverage.js | tail -2
python3 flier_audit.py | tail -3
node card_play_oracle.js | tail -4
node card_upgrade_play_oracle.js | tail -3
node card_effects_oracle.js | tail -3
node upgrade_effects_oracle.js | tail -3
cd ../oracle3 && node flow_oracle.js | tail -3
cd ../oracle4 && node geo_oracle.js | tail -3
cd ../oracle5 && node los_oracle.js | tail -3
cd ../oracle6 && node attack_flow_oracle.js | tail -3
cd ../oracle7 && node mission_oracle.js | tail -3
cd ../oracle8 && node standby_oracle.js | tail -3
cd ../oracle9 && node keywords_oracle.js | tail -3
cd ../oracle10 && node weapon_keywords_oracle.js | tail -3
cd ../oracle11 && node unit_keywords_oracle.js | tail -3
cd ../oracle12 && node masteries_oracle.js | tail -3
cd ../oracle13 && node defense_keywords_oracle.js | tail -3
cd ../oracle14 && node attack_patterns_oracle.js | tail -3
cd ../oracle15 && node cover_dice_oracle.js | tail -3
cd ../oracle16 && node unit_actions_oracle.js | tail -3
cd ../oracle17 && node force_upgrades_oracle.js | tail -3
cd ../oracle18 && node gear_training_oracle.js | tail -3
cd ../oracle19 && node upgrade_weapons_oracle.js | tail -3
cd ../oracle20 && node battleforces_oracle.js | tail -3
cd ../oracle21 && node tours_oracle.js | tail -3
cd ../oracle22 && node advantage_oracle.js | tail -3
cd ../oracle23 && node secondary_oracle.js | tail -3
cd ../oracle24 && node calamity_oracle.js | tail -3
cd ../oracle25 && node specops_oracle.js | tail -3
cd ../oracle26 && node event_oracle.js | tail -3
cd ../oracle27 && node errata_oracle.js | tail -3
cd ../oracle28 && node unit_types_oracle.js | tail -3
cd ../oracle29 && node timing_oracle.js | tail -3
cd ../oracle30 && node movement_oracle.js | tail -3
cd ../oracle31 && node melee_oracle.js | tail -3
cd ../oracle32 && node supp_oracle.js | tail -3
cd ../oracle33 && node data_oracle.js | tail -3
cd ../oracle34 && NG=4 timeout 200 node robust_oracle.js | tail -3
cd ../oracle35 && node gloss_oracle.js | tail -3
cd ../oracle36 && node rules_oracle.js | tail -3
cd ../oracle37 && node cmd_oracle.js | tail -3
cd ../oracle38 && NG=3 node persist_oracle.js | tail -3
cd ../oracle39 && node upg_oracle.js | tail -3
cd ../oracle40 && node brain_oracle.js | tail -3
cd ../oracle41 && node battle_oracle.js | tail -3
cd ../oracle42 && node tours_oracle.js | tail -3
cd ../oracle43 && node tod_oracle.js | tail -3
cd ../oracle44 && node recon_oracle.js | tail -3
cd ../oracle45 && node dev_oracle.js | tail -3
cd ../oracle46 && node dev2_oracle.js | tail -3
cd ../oracle47 && node unit_oracle.js | tail -3
cd ../oracle48 && node errata_cards_oracle.js | tail -3
cd ../oracle49 && node pdf_units_oracle.js | tail -3
cd ../oracle50 && node cover_oracle.js | tail -3
cd ../oracle51 && node cmd_img_oracle.js | tail -3
cd ../oracle52 && node unit_cover_oracle.js | tail -3
cd ../oracle53 && node upgrade_oracle.js | tail -3
cd ../oracle54 && node weapon_oracle.js | tail -3
cd ../oracle55 && node img_oracle.js | tail -3
cd ../oracle56 && node es_oracle.js | tail -3
cd ../oracle57 && node unit_img_oracle.js | tail -3
cd ../oracle58 && node name_oracle.js | tail -3
cd ../oracle59 && node txt_oracle.js | tail -3
cd ../oracle60 && node cmd_oracle.js | tail -3
cd ../oracle61 && node unit_oracle.js | tail -3
cd ../oracle62 && node stat_oracle.js | tail -3
cd ../oracle63 && node mini_oracle.js | tail -3
cd ../oracle64 && node def_oracle.js | tail -3
cd ../oracle65 && node pack_oracle.js | tail -3
cd ../oracle66 && node models_oracle.js | tail -3
cd ../oracle67 && node xref_oracle.js | tail -3
cd ../oracle68 && node personal_oracle.js | tail -3
cd ../oracle69 && node behav_oracle.js | tail -3
cd ../oracle70 && node cards2_oracle.js | tail -3
cd ../oracle71 && node cards3_oracle.js | tail -3
cd ../oracle72 && SEEDS=1 node cardsmoke_oracle.js | tail -3
cd ../oracle73 && PART=unit node upunit_oracle.js | tail -3
cd ../oracle74 && GAMES=8 node robust_oracle.js | tail -3
cd ../oracle75 && node data_integrity_oracle.js | tail -3
cd ../oracle76 && node offline_oracle.js | tail -3
cd ../oracle77 && node l10n_oracle.js | tail -3
cd ../oracle78 && GAMES=3 node --expose-gc perf_oracle.js | tail -6
cd ../oracle79 && GAMES=4 node brain_oracle.js | tail -3
cd ../oracle80 && MODES=del GAMES=1 node save_oracle.js | tail -3
cd ../oracle81 && GAMES=2 node net_oracle.js | tail -3
cd ../oracle82 && GAMES=1 node human_oracle.js | tail -3
cd ../oracle83 && GAMES=1 node messages_oracle.js | tail -3
cd ../oracle84 && GAMES=2 node symmetry_oracle.js | tail -4
cd ../oracle85 && node geometry_oracle.js | tail -3
cd ../oracle86 && N=300 node los_meta_oracle.js | tail -3
cd ../oracle87 && node arcs_move_oracle.js | tail -3
cd ../oracle88 && GAMES=2 node frame_oracle.js | tail -3
cd ../oracle89 && NSAMP=1500 STRIDE=6 node stat_oracle.js | tail -3
cd ../oracle90 && NCFG=120 NSAMP=1500 node keyword_stat_oracle.js | tail -3
cd ../oracle91 && NCFG=100 NSAMP=1500 node aim_stat_oracle.js | tail -3
cd ../oracle92 && NCFG=60 NSAMP=1500 node multi_stat_oracle.js | tail -3
cd ../oracle93 && NCFG=50 NSAMP=1500 node deflect_pierce_oracle.js | tail -3
cd ../oracle94 && NSAMP=400 node rally_stat_oracle.js | tail -3
cd ../oracle95 && STEP=0.01 node boundary_oracle.js | tail -4
cd ../oracle96 && STEP=0.01 node boundary2_oracle.js | tail -4
cd ../oracle97 && NCFG=40 NSAMP=1500 node guardian_deflect_oracle.js | tail -3
cd ../oracle98 && node spray_los_oracle.js | tail -3
cd ../oracle99 && node spray_multi_oracle.js | tail -3
cd ../oracle100 && NCFG=40 NSAMP=1500 node guardian_protector_oracle.js | tail -3
cd ../oracle101 && NCFG=40 NSAMP=1500 node two_guardians_oracle.js | tail -3
cd ../oracle102 && NSAMP=1500 node divine_influence_oracle.js | tail -3
cd ../oracle103 && NCFG=40 NSAMP=1500 node two_protector_oracle.js | tail -3
cd ../oracle104 && NSAMP=300 node rally_mod_oracle.js | tail -3
cd ../oracle105 && NCFG=40 NSAMP=1500 node mixed_protector_oracle.js | tail -3
cd ../oracle106 && NCFG=40 NSAMP=1500 node guardian_colors_oracle.js | tail -3
cd ../oracle107 && NCFG=60 NSAMP=1500 node observation_oracle.js | tail -3
cd ../oracle108 && NCFG=60 NSAMP=1500 node marksman_oracle.js | tail -3
cd ../oracle109 && NSAMP=200 node strict_orders_oracle.js | tail -3
cd ../oracle110 && NSAMP=400 node ion_oracle.js | tail -3
cd ../oracle111 && node squadron_oracle.js | tail -3
cd ../oracle112 && node squadron_die_oracle.js | tail -3
cd ../oracle113 && NSAMP=60 node shaken_oracle.js | tail -3
cd ../oracle114 && NCFG=60 NSAMP=1500 node clone_aim_oracle.js | tail -3
cd ../oracle115 && node aim_share_oracle.js | tail -3
cd ../oracle116 && node aim_share2_oracle.js | tail -3
cd ../oracle117 && node green_tokens_oracle.js | tail -3
cd ../oracle118 && node exemplar_oracle.js | tail -3
cd ../oracle119 && node tactical_download_oracle.js | tail -3
cd ../oracle120 && node vcp_oracle.js | tail -3
cd ../oracle121 && NSAMP=300 node rally_mission_oracle.js | tail -3
cd ../oracle122 && NSAMP=300 node bb_threshold_oracle.js | tail -3
cd ../oracle123 && node vcp_upgrade_oracle.js | tail -3
cd ../oracle124 && node hammer_oracle.js | tail -3
cd ../oracle125 && node scoring_oracle.js | tail -3
cd ../oracle126 && node bb_blue_oracle.js | tail -3
cd ../oracle127 && node scoring2_oracle.js | tail -3
cd ../oracle128 && node scoring3_oracle.js | tail -3
cd ../oracle129 && node scoring4_oracle.js | tail -3
cd ../oracle130 && node scoring5_oracle.js | tail -3
cd ../oracle131 && node secondary_oracle.js | tail -3
cd ../oracle132 && node wto_sec_oracle.js | tail -3
cd ../oracle133 && node pirate_oracle.js | tail -3
cd ../oracle134 && node actions_oracle.js | tail -3
cd ../oracle135 && node drops_oracle.js | tail -3
cd ../oracle136 && node rescue_oracle.js | tail -3
cd ../oracle137 && node holo_oracle.js | tail -3
cd ../oracle138 && node weekend_oracle.js | tail -3
cd ../oracle139 && node destiny_oracle.js | tail -3
cd ../oracle141 && node dropkinds_oracle.js | tail -3
cd ../oracle144 && node issued_oracle.js | tail -3
cd ../oracle145 && node foreach_oracle.js | tail -3
cd ../oracle146 && node reveal_oracle.js | tail -3
cd ../oracle147 && node vocab_oracle.js | tail -3
cd ../oracle148 && node es_oracle.js | tail -3
cd ../oracle149 && node upkw_oracle.js | tail -3
cd ../oracle150 && node side_oracle.js | tail -3
cd ../oracle151 && node upact_oracle.js | tail -3
cd ../oracle152 && node dieact_oracle.js | tail -3
cd ../oracle153 && node handpip_oracle.js | tail -3
cd ../oracle154 && node speed_oracle.js | tail -3
cd ../oracle155 && node clause_oracle.js | tail -3
cd ../oracle156 && node unauto_oracle.js | tail -3
cd ../oracle156 && node yoda_oracle.js | tail -3
cd ../oracle156 && node rwr_oracle.js | tail -3
cd ../oracle156 && node exec_oracle.js | tail -3
cd ../oracle156 && node scout_oracle.js | tail -3
cd ../oracle156 && node ots_oracle.js | tail -3
cd ../oracle156 && node wcl_oracle.js | tail -3
cd ../oracle156 && node exp_oracle.js | tail -3
cd ../oracle156 && node wren_oracle.js | tail -3
cd ../oracle156 && node vs_oracle.js | tail -3
cd ../oracle156 && node ots2_oracle.js | tail -3
cd ../oracle168 && node upgact_oracle.js | tail -3
cd ../oracle169 && node unitkw_oracle.js | tail -3
cd ../oracle170 && node weap_oracle.js | tail -3
cd ../oracle171 && node minis_oracle.js | tail -3
cd ../oracle172 && node army_oracle.js | tail -3
cd ../oracle173 && node uniq_oracle.js | tail -3
cd ../oracle174 && node bf_oracle.js | tail -3
cd ../oracle175 && node bfrank_oracle.js | tail -3
cd ../oracle176 && node bfmin_oracle.js | tail -3
cd ../oracle177 && node bfspecial_oracle.js | tail -3
cd ../oracle178 && node kwbuild_oracle.js | tail -3
cd ../oracle179 && node entourage_oracle.js | tail -3
cd ../oracle180 && node traits_oracle.js | tail -3
cd ../oracle181 && node restr_oracle.js | tail -3
cd ../oracle182 && node title_oracle.js | tail -3
cd ../oracle183 && node only_oracle.js | tail -3
cd ../oracle184 && node grammar_oracle.js | tail -3
cd ../oracle185 && node merc_oracle.js | tail -3
cd ../oracle186 && node clan_oracle.js | tail -3
cd ../oracle187 && node cmd_oracle.js | tail -3
cd ../oracle188 && node battle_oracle.js | tail -3
cd ../oracle189 && node maps_oracle.js | tail -3
cd ../oracle190 && node tours_oracle.js | tail -3
cd ../oracle191 && G=2 node aivar_oracle.js | tail -3
cd ../oracle192 && G=2 node undo_replay_oracle.js | tail -3
cd ../oracle193 && G=2 node offline_save_oracle.js | tail -3
cd ../oracle194 && G=2 node redact_docs_oracle.js | tail -3
cd ../oracle195 && G=2 node migrate_oracle.js | tail -3
cd ../oracle196 && G=1 node perf_oracle.js | tail -3
cd ../oracle197 && G=6 node symmetry_oracle.js | tail -3
cd ../oracle198 && G=3 node conserve_oracle.js | tail -3
cd ../oracle199 && G=3 node turn_oracle.js | tail -3
cd ../oracle200 && node ui_static_oracle.js | tail -3
cd ../oracle201 && node data_oracle.js | tail -3
cd ../oracle202 && G=300 node army_cost_oracle.js | tail -3
cd ../oracle203 && G=4 node fuzz_oracle.js | tail -3
cd ../oracle204 && G=3 node impersonate_oracle.js | tail -3
cd ../oracle205 && node phase_matrix_oracle.js | tail -3
cd ../oracle206 && node maps_oracle.js | tail -3
cd ../oracle207 && node battleforce_oracle.js | tail -3
cd ../oracle208 && node cmdcards_oracle.js | tail -3
cd ../oracle209 && node keywords_oracle.js | tail -3
cd ../oracle210 && node upgrades_oracle.js | tail -3
cd ../oracle211 && node restr_oracle.js | tail -3
cd ../oracle212 && node stability_oracle.js | tail -3
cd ../oracle213 && node faq_oracle.js | tail -3
cd ../oracle214 && node pips_oracle.js | tail -3
cd ../oracle215 && node points_oracle.js | tail -3
cd ../oracle216 && node i18n_oracle.js | tail -3
cd ../oracle217 && node units_oracle.js | tail -3
cd ../oracle218 && node dupcards_oracle.js | tail -3
cd ../oracle219 && node dice_oracle.js | tail -3
cd ../oracle220 && node geometry_oracle.js | tail -3
cd ../oracle221 && node bases_oracle.js | tail -3
cd ../oracle222 && node los_oracle.js | tail -3
cd ../oracle223 && node zones_oracle.js | tail -3
cd ../oracle224 && node zonemap_oracle.js | tail -3
cd ../oracle225 && node docs_oracle.js | tail -3
cd ../oracle226 && node offline_oracle.js | tail -3
cd ../oracle227 && node replay_oracle.js | tail -3
cd ../oracle228 && node ui_text_oracle.js | tail -3
cd ../oracle229 && node perf_oracle.js | tail -3
cd ../oracle230 && node aiprofile_oracle.js | tail -3
cd ../oracle231 && node pack_oracle.js | tail -3
cd ../oracle232 && node models_oracle.js | tail -3
cd ../oracle233 && node orphans_oracle.js | tail -3
cd ../oracle234 && node loadorder_oracle.js | tail -3
cd ../oracle235 && node html_oracle.js | tail -3
cd ../oracle236 && node kwcover_oracle.js | tail -3
cd ../oracle237 && node faqcards_oracle.js | tail -3
cd ../oracle238 && node touch_oracle.js | tail -3
cd ../oracle239 && node contrast_oracle.js | tail -3
cd ../oracle240 && node litcontrast_oracle.js | tail -3
cd ../oracle241 && node missioncov_oracle.js | tail -3
cd ../oracle242 && node bfcov_oracle.js | tail -3
cd ../oracle243 && node bfarmy_oracle.js | tail -3
cd ../oracle244 && node oldstate_oracle.js | tail -3
cd ../oracle245 && node upgrades_oracle.js | tail -3
cd ../oracle246 && node imgguard_oracle.js | tail -3
cd ../oracle247 && node restr_oracle.js | tail -3
cd ../oracle248 && node slots_oracle.js | tail -3
cd ../oracle249 && G=2 node determinism_oracle.js | tail -3
cd ../oracle250 && G=1 PER=20 node fuzz_oracle.js | tail -3
cd ../oracle251 && node saveload_oracle.js | tail -3
cd ../oracle252 && node netauth_oracle.js | tail -3
cd ../oracle253 && node flags_oracle.js | tail -3
cd ../oracle254 && node crossplayer_oracle.js | tail -3
cd ../oracle255 && node refs_oracle.js | tail -3
cd ../oracle256 && node tourreg_oracle.js | tail -3
cd ../oracle257 && node event_oracle.js | tail -3
cd ../oracle258 && node savedarmy_oracle.js | tail -3
cd ../oracle259 && node lsread_oracle.js | tail -3
cd ../oracle260 && node brain_oracle.js | tail -3
cd ../oracle261 && K=4 node tourdice_oracle.js | tail -3
cd ../oracle262 && G=2 node dice_oracle.js | tail -3
cd ../oracle263 && node txtes_oracle.js | tail -3
cd ../oracle264 && node maps_oracle.js | tail -3
cd ../oracle265 && G=2 node perf_oracle.js | tail -3
cd ../oracle266 && node persist_oracle.js | tail -3
cd ../oracle267 && node sw_oracle.js | tail -3
cd ../oracle268 && node docs_oracle.js | tail -3
cd ../oracle269 && node offline_oracle.js | tail -3
cd ../oracle270 && node net_oracle.js 2>/dev/null | tail -3
cd ../oracle271 && node hostspec_oracle.js | tail -3
cd ../oracle272 && G=2 node trace_oracle.js | tail -3
cd ../oracle273 && G=2 node evtext_oracle.js | tail -3
cd ../oracle274 && G=2 node undo_oracle.js | tail -3
cd ../oracle275 && G=1 node aitime_oracle.js | tail -3
cd ../oracle276 && node kwgloss_oracle.js | tail -3
cd ../oracle277 && node faqcards_oracle.js | tail -3
cd ../oracle278 && node vendor_specops_oracle.js | tail -3
cd ../oracle279 && node errata_text_oracle.js | tail -3
cd ../oracle280 && node errata_engine_oracle.js | tail -3
cd ../oracle281 && node errata_en_oracle.js | tail -3
cd ../oracle282 && node pts_oracle.js | tail -3
cd ../oracle283 && node rulesidx_oracle.js | tail -3
cd ../oracle284 && node calamity_oracle.js | tail -3
cd ../oracle285 && node ui_oracle.js | tail -3
cd ../oracle286 && node terrain_oracle.js | tail -3
cd ../oracle287 && node conquest_oracle.js | tail -3
cd ../oracle288 && node toursui_oracle.js | tail -3
cd ../oracle289 && node eventui_oracle.js | tail -3
cd ../oracle290 && node specops_ocr_oracle.js | tail -3
cd ../oracle291 && node trainworker_oracle.js | tail -3
cd ../oracle292 && node cards_board_oracle.js | tail -3
cd ../oracle293 && node alltests_oracle.js | tail -3   # ~9 min; ONLY=regex para filtrar
cd ../oracle295 && node toursdata_oracle.js | tail -3
cd ../oracle296 && node maps_oracle.js | tail -3
cd ../oracle297 && node models3d_oracle.js | tail -3
cd ../oracle298 && node pack_oracle.js | tail -3
cd ../oracle299 && node shell_oracle.js 2>/dev/null | tail -3
cd ../oracle300 && node sw_offline_oracle.js | tail -3
cd ../oracle301 && node specops_data_oracle.js | tail -3
cd ../oracle302 && node aidata_oracle.js | tail -3
cd ../oracle303 && node specops_rules_oracle.js | tail -3
cd ../oracle304 && node specops_games_oracle.js | tail -3
cd ../oracle305 && node uitext_oracle.js | tail -3
cd ../oracle306 && node persist_hq_ux_oracle.js | tail -3
cd ../oracle307 && node terrain_geom_oracle.js | tail -3
cd ../oracle308 && node geometry_oracle.js | tail -3
cd ../oracle309 && node tourscov_oracle.js | tail -3
cd ../oracle310 && node kwcmd_cov_oracle.js | tail -3
cd ../oracle311 && node crossdata_oracle.js | tail -3
cd ../oracle312 && node los_oracle.js | tail -3
cd ../oracle313 && node rulesfaq_oracle.js | tail -3
cd ../oracle314 && node precache_oracle.js | tail -3
cd ../oracle315 && node sohtml_oracle.js | tail -3
cd ../oracle316 && node sohtml_ux_oracle.js | tail -3
cd ../oracle317 && node a11y_oracle.js | tail -3
cd ../oracle318 && node snapshot_oracle.js | tail -3
cd ../oracle319 && node spanish_cov_oracle.js | tail -3
cd ../oracle320 && node budget_oracle.js | tail -3
cd ../oracle321 && node los2_oracle.js | tail -3
cd ../oracle322 && node manifest_oracle.js | tail -3
cd ../oracle323 && node overlap_oracle.js | tail -3
cd ../oracle324 && node los_poly_oracle.js | tail -3
cd ../oracle325 && node cover_oracle.js | tail -3
cd ../oracle326 && node terrain_elev_oracle.js | tail -3
cd ../oracle327 && node analyze_oracle.js | tail -3
cd ../oracle328 && node analyze_cj_oracle.js | tail -3
cd ../oracle329 && node analyze_sh_oracle.js | tail -3
cd ../oracle330 && node analyze_veh_oracle.js | tail -3
cd ../oracle331 && node cohesion_oracle.js | tail -3
cd ../oracle332 && node place_oracle.js | head -3
cd ../oracle333 && node geom_oracle.js | tail -3
cd ../oracle334 && node sil_notch_oracle.js | tail -3
cd ../oracle335 && node bespin_oracle.js | tail -3
cd ../oracle336 && node cat_oracle.js | head -3
cd ../oracle337 && node models_oracle.js | head -3
cd ../oracle338 && node pack_oracle.js | head -3
cd ../oracle339 && node learn_oracle.js | tail -3
cd ../oracle340 && node net_oracle.js 2>/dev/null | tail -3
cd ../oracle341 && node feats_oracle.js | tail -3
cd ../oracle342 && node featmis_oracle.js | tail -3
cd ../oracle343 && python3 docs_oracle.py | tail -3
cd ../oracle344 && node import_oracle.js | tail -3
cd ../oracle345 && node persist_oracle.js | tail -3
cd ../oracle346 && node swbehav_oracle.js | tail -3
cd ../oracle347 && node proj_oracle.js | tail -3
cd ../oracle348 && node decide_oracle.js | tail -3
cd ../oracle349 && node learn_w_oracle.js | tail -3
cd ../oracle350 && node opp_oracle.js | tail -3
cd ../oracle351 && node hand_oracle.js | tail -3
cd ../oracle352 && node selfplay_oracle.js | tail -3 # ~2 min
cd ../oracle353 && node contest_oracle.js | tail -3
cd ../oracle354 && node panic_oracle.js | tail -3
cd ../oracle355 && node panic2_oracle.js | tail -3
cd ../oracle356 && node refine_oracle.js | tail -3
cd ../oracle357 && node panic3_oracle.js | tail -3
cd ../oracle358 && node tfxgap_oracle.js | tail -3
cd ../oracle359 && node hq_oracle.js | tail -3
cd ../oracle360 && node ux_oracle.js | tail -3
cd ../oracle361 && node gen_oracle.js | tail -3
cd ../oracle362 && node ctrait_oracle.js | tail -3
cd ../oracle363 && node creedless_oracle.js | tail -3
cd ../oracle364 && node toursval_oracle.js | tail -3
cd ../oracle369 && node mandoaff_oracle.js | tail -3
cd ../oracle370 && node mandodyn_oracle.js | tail -3
cd ../oracle371 && node bfgame_oracle.js | tail -3
cd ../oracle372 && node a224_oracle.js | tail -3
cd ../oracle373 && node remnant_oracle.js | tail -3
cd ../oracle374 && node expdroids_oracle.js | tail -3
cd ../oracle375 && node rrf_oracle.js | tail -3
cd ../oracle376 && node custclone_oracle.js | tail -3
cd ../oracle377 && node cctraits_oracle.js | tail -3
cd ../oracle378 && node ccarmy_oracle.js | tail -3
cd ../oracle379 && node echofc_oracle.js | tail -3
cd ../oracle380 && node probe_oracle.js | tail -3
cd ../oracle381 && node irreg_oracle.js | tail -3
cd ../oracle382 && node bfranks_oracle.js | tail -3
cd ../oracle383 && node allowed_oracle.js | tail -3
cd ../oracle384 && node only_oracle.js | tail -3
cd ../oracle385 && node bfcmd_oracle.js | tail -3
cd ../oracle386 && node reqcmd_oracle.js | tail -3
cd ../oracle387 && node hand_rules_oracle.js | tail -3
cd ../oracle388 && node guestbf_oracle.js | tail -3
cd ../oracle389 && node cfg_oracle.js | tail -3
cd ../oracle390 && node persist_oracle.js | tail -3
cd ../oracle391 && node unitlim_oracle.js | tail -3
cd ../oracle392 && node aff_orders_oracle.js | tail -3
cd ../oracle393 && node bfgrants_oracle.js | tail -3
cd ../oracle394 && node endsupp_oracle.js | tail -3
cd ../oracle395 && node orderfx_oracle.js | tail -3
cd ../oracle396 && GAMES=4 STEPS=400 node suppinv_oracle.js | tail -3
cd ../oracle397 && GAMES=3 STEPS=300 node geom_inv_oracle.js | tail -3
cd ../oracle398 && node defeat_hooks_oracle.js | tail -3
cd ../oracle399 && GAMES=3 STEPS=400 node vpbook_oracle.js | tail -3
cd ../oracle400 && node recover_routes_oracle.js | tail -3
cd ../oracle401 && node freeact_oracle.js | tail -3
cd ../oracle402 && GAMES=2 STEPS=400 node order_inv_oracle.js | tail -3
cd ../oracle403 && GAMES=2 STEPS=400 node fuzz_decide_oracle.js | tail -3
cd ../oracle404 && GAMES=2 STEPS=400 node fuzz_actions_oracle.js | tail -3
cd ../oracle405 && node wound_paths_oracle.js | tail -3
cd ../oracle406 && node killhooks_oracle.js | tail -3
cd ../oracle407 && node atkpost_oracle.js | tail -3
cd ../oracle408 && node atkpost2_oracle.js | tail -3
cd ../oracle409 && node arity_oracle.js | tail -3
cd ../oracle410 && node issuer_oracle.js | tail -3
cd ../oracle411 && node afterattack_oracle.js | tail -3
cd ../oracle412 && node meleecold_oracle.js | tail -3
cd ../oracle413 && node scatter_oracle.js | tail -3
cd ../oracle414 && node targetrestr_oracle.js | tail -3
cd ../oracle415 && node determinism_oracle.js | tail -3
cd ../oracle416 && node state_invariants_oracle.js | tail -3
cd ../oracle417 && node fichas_limites_oracle.js | tail -3
cd ../oracle418 && node undo_oracle.js | tail -3
cd ../oracle419 && node redact_oracle.js | tail -3
cd ../oracle420 && node pend_oracle.js | tail -3
cd ../oracle421 && node noninterf_oracle.js | tail -3
cd ../oracle422 && node kwcov_oracle.js | tail -3
cd ../oracle423 && node gapkw_oracle.js | tail -3
cd ../oracle424 && node upgkw_oracle.js | tail -3
cd ../oracle425 && node upgfx_oracle.js | tail -3
cd ../oracle426 && for s in 0 40 80 120 160 200; do START=$s END=$((s+40)) node cmdcards_oracle.js | head -2; done
cd ../oracle427 && node weapkw_oracle.js | tail -3
cd ../oracle428 && node lokdurd_oracle.js | tail -3
cd ../oracle429 && node suppress_oracle.js | tail -3
cd ../oracle430 && node overwhelm_oracle.js | tail -3
cd ../oracle431 && node aimspend_oracle.js | tail -3
cd ../oracle432 && node duelist_oracle.js | tail -3
cd ../oracle433 && node duelistdef_oracle.js | tail -3
cd ../oracle434 && node pierce_oracle.js | tail -3
cd ../oracle435 && node jarkai_makashi_oracle.js | tail -3
cd ../oracle436 && node armor_oracle.js | tail -3
cd ../oracle437 && node dodge_oracle.js | tail -3
cd ../oracle438 && node cardact_oracle.js | tail -3
cd ../oracle439 && node endact_oracle.js | tail -3
cd ../oracle440 && node observe_oracle.js | tail -3
cd ../oracle441 && node observation_oracle.js | tail -3
cd ../oracle442 && node rallyskip_oracle.js | tail -3
cd ../oracle443 && node shielded_oracle.js | tail -3
cd ../oracle444 && node dangersense_oracle.js | tail -3
cd ../oracle445 && node vicious_oracle.js | tail -3
cd ../oracle446 && node critical_oracle.js | tail -3
cd ../oracle447 && node precise_oracle.js | tail -3
cd ../oracle448 && node assault_oracle.js | tail -3
cd ../oracle449 && node spray_oracle.js | tail -3
cd ../oracle450 && node longshot_oracle.js | tail -3
cd ../oracle451 && node ready_oracle.js | tail -3
cd ../oracle452 && node recover_oracle.js | tail -3
cd ../oracle453 && node panic_oracle.js | tail -3
cd ../oracle454 && node wounds_oracle.js | tail -3
cd ../oracle455 && node free_oracle.js | tail -3
cd ../oracle456 && node standby_oracle.js | tail -3
cd ../oracle457 && node impact_oracle.js | tail -3
cd ../oracle458 && node ram_oracle.js | tail -3
cd ../oracle459 && node weakprimitive_oracle.js | tail -3
cd ../oracle460 && node arsenal_oracle.js | tail -3
cd ../oracle461 && node pools_oracle.js | tail -3
cd ../oracle462 && node cover_oracle.js | tail -3
cd ../oracle463 && node cardaction_oracle.js | tail -3
cd ../oracle464 && node storyteller_oracle.js | tail -3
cd ../oracle465 && node favored_oracle.js | tail -3
cd ../oracle466 && node fieldcmd_oracle.js | tail -3
cd ../oracle467 && node cmdvehicle_oracle.js | tail -3
cd ../oracle468 && node panic_oracle.js | tail -3
cd ../oracle469 && node wheel_oracle.js | tail -3
cd ../oracle470 && node vaapad_oracle.js | tail -3
cd ../oracle471 && node vod_oracle.js | tail -3
cd ../oracle472 && node wfof_oracle.js | tail -3
cd ../oracle473 && node tokenact_oracle.js | tail -3
cd ../oracle474 && node repaircard_oracle.js | tail -3
cd ../oracle475 && node shield_oracle.js | tail -3
cd ../oracle476 && node ion_oracle.js | tail -3
cd ../oracle477 && node poison_immob_oracle.js | tail -3
cd ../oracle478 && node cover_oracle.js | tail -3
cd ../oracle479 && node detent_oracle.js | tail -3
cd ../oracle480 && node selfdestruct_oracle.js | tail -3
cd ../oracle481 && node spray_oracle.js | tail -3
cd ../oracle482 && node guardpierce_oracle.js | tail -3
cd ../oracle483 && node guardqual_oracle.js | tail -3
cd ../oracle484 && node retinue_oracle.js | tail -3
cd ../oracle485 && node coordinate_oracle.js | tail -3
cd ../oracle486 && node direct_oracle.js | tail -3
cd ../oracle487 && node compel_oracle.js | tail -3
cd ../oracle488 && node latent_oracle.js | tail -3
cd ../oracle489 && node grant_oracle.js | tail -3
cd ../oracle490 && node consumer_oracle.js | tail -3
cd ../oracle491 && node cardname_oracle.js | tail -3
cd ../oracle492 && node slots_oracle.js | tail -3
cd ../oracle493 && node numeric_oracle.js | tail -4
cd ../oracle494 && node cmdkw_oracle.js | tail -3
cd ../oracle495 && node cmdtok_oracle.js | tail -3
cd ../oracle496 && node handpip_oracle.js | tail -3
cd ../oracle497 && node evenif_oracle.js | tail -3
cd ../oracle498 && node miniup_oracle.js | tail -3
cd ../oracle499 && node squadcoh_oracle.js | tail -3
cd ../oracle500 && node transport_oracle.js | tail -3
cd ../oracle501 && node tough_oracle.js | tail -3
cd ../oracle502 && node squadtoo_oracle.js | tail -3
cd ../oracle503 && node mech_oracle.js | tail -3
cd ../oracle504 && node counterpart_oracle.js | tail -3
cd ../oracle505 && node orderfilter_oracle.js | tail -3
cd ../oracle506 && node req_oracle.js | tail -3
cd ../oracle507 && node names_oracle.js | tail -3
cd ../oracle508 && node numtxt_oracle.js | tail -3
cd ../oracle509 && node kwminis_oracle.js | tail -3
cd ../oracle510 && node roundleak_oracle.js | tail -3
cd ../oracle511 && node invariants_oracle.js | tail -3
cd ../oracle512 && node geom_state_oracle.js | tail -3
cd ../oracle513 && node orderpool_oracle.js | tail -3
cd ../oracle514 && node roundleak2_oracle.js | tail -3
cd ../oracle515 && node variedarmy_oracle.js | tail -3
cd ../oracle516 && node rare_oracle.js | tail -3
cd ../oracle517 && FROM=0 COUNT=4 node mission_oracle.js | tail -3
cd ../oracle518 && G=3 node cohesion_oracle.js | tail -3
cd ../oracle519 && G=2 node determinism_oracle.js | tail -3
cd ../oracle520 && G=2 node decide_contract_oracle.js | tail -3
cd ../oracle521 && G=1 node illegal_oracle.js | tail -3
cd ../oracle522 && G=1 node illegalmove_oracle.js | tail -3
cd ../oracle523 && G=2 node illegalattack_oracle.js | tail -3
cd ../oracle524 && G=1 node actions_oracle.js | tail -3
cd ../oracle525 && G=1 node command_oracle.js | tail -3
cd ../oracle526 && G=8 node armyvalidate_oracle.js | tail -3
cd ../oracle527 && G=24 node hand_oracle.js | tail -3
cd ../oracle528 && G=3 node formats_oracle.js | tail -3
cd ../oracle529 && node detachment_oracle.js | tail -3
cd ../oracle530 && node upgrades_oracle.js | tail -3
cd ../oracle531 && node restr_oracle.js | tail -3
cd ../oracle532 && CAP=40 node restr2_oracle.js | tail -3
cd ../oracle533 && CAP=40 node restr3_oracle.js | tail -3
cd ../oracle534 && node bf_oracle.js | tail -3
cd ../oracle535 && node bfcount_oracle.js | tail -3
cd ../oracle536 && node special_oracle.js | tail -3
cd ../oracle537 && node hwt_entourage_oracle.js | tail -3
cd ../oracle538 && node merc_oracle.js | tail -3
cd ../oracle539 && node mercbf_oracle.js | tail -3
cd ../oracle540 && node mando_aff_oracle.js | tail -3
cd ../oracle541 && node mandopts_oracle.js | tail -3
cd ../oracle542 && node toursarmy_oracle.js | tail -3
cd ../oracle543 && node toursupg_oracle.js | tail -3
cd ../oracle544 && node toursreg_oracle.js | tail -3
cd ../oracle545 && node toursaid_oracle.js | tail -3
cd ../oracle546 && node tourspost_oracle.js | tail -3
cd ../oracle547 && node tourscas_oracle.js | tail -3
cd ../oracle548 && node toursopt_oracle.js | tail -3
cd ../oracle549 && node tourscomm_oracle.js | tail -3
cd ../oracle550 && node tourssecond_oracle.js | tail -3
cd ../oracle551 && node toursstats_oracle.js | tail -3
cd ../oracle552 && node commkw_oracle.js | tail -3
cd ../oracle553 && node tfxgame_oracle.js | tail -3
cd ../oracle554 && node tfxpips_oracle.js | tail -3
cd ../oracle555 && node tfxissue_oracle.js | tail -3
cd ../oracle556 && node tfxdecide_oracle.js | tail -3
cd ../oracle557 && node tfxparagon_oracle.js | tail -3
cd ../oracle558 && node tfxassets_oracle.js | tail -3
cd ../oracle559 && node toursuses_oracle.js | tail -3
cd ../oracle560 && node kwpush_oracle.js | tail -3
cd ../oracle561 && node kweffect_oracle.js | tail -3
cd ../oracle562 && node reluctant_oracle.js | tail -3
cd ../oracle563 && node crosshair_oracle.js | tail -3
cd ../oracle564 && node precise_oracle.js | tail -3
cd ../oracle565 && node observation_oracle.js | tail -3
cd ../oracle566 && node pierce_oracle.js | tail -3
cd ../oracle567 && node armor_oracle.js | tail -3
cd ../oracle568 && node dodgesurge_oracle.js | tail -3
cd ../oracle569 && node impervious_oracle.js | tail -3
cd ../oracle570 && node primitive_oracle.js | tail -3
cd ../oracle571 && node ram_oracle.js | tail -3
cd ../oracle572 && node stack_oracle.js | tail -3
cd ../oracle573 && node fixedfront_oracle.js | tail -3
cd ../oracle574 && node weakpoint_oracle.js | tail -3
cd ../oracle575 && node rangeband_oracle.js | tail -3
cd ../oracle576 && node longshot_oracle.js | tail -3
cd ../oracle577 && node engaged_oracle.js | tail -3
cd ../oracle578 && node blockers_oracle.js | tail -3
cd ../oracle579 && node suppression_oracle.js | tail -3
cd ../oracle580 && node cover_oracle.js | tail -3
cd ../oracle581 && node blast_oracle.js | tail -3
cd ../oracle582 && node dangersense_oracle.js | tail -3
cd ../oracle583 && node deflect_oracle.js | tail -3
cd ../oracle584 && node surge_oracle.js | tail -3
cd ../oracle585 && node uncanny_oracle.js | tail -3
cd ../oracle586 && node guardian_oracle.js | tail -3
cd ../oracle587 && node guardian2_oracle.js | tail -3
cd ../oracle588 && node lethal_oracle.js | tail -3
cd ../oracle589 && node marksman_oracle.js | tail -3
cd ../oracle590 && node lethal_melee_oracle.js | tail -3
cd ../oracle591 && node jedihunter_oracle.js | tail -3
cd ../oracle592 && node immune_pierce_oracle.js | tail -3
cd ../oracle593 && node impervious_oracle.js | tail -3
cd ../oracle594 && node makashi_oracle.js | tail -3
cd ../oracle595 && node panic_oracle.js | tail -3
cd ../oracle596 && node panic2_oracle.js | tail -3
cd ../oracle597 && node cover_red_oracle.js | tail -3
cd ../oracle598 && node rockhound_oracle.js | tail -3
cd ../oracle599 && node suppression_oracle.js | tail -3
cd ../oracle600 && node suppressive_oracle.js | tail -3
cd ../oracle601 && node antipers_oracle.js | tail -3
cd ../oracle602 && node generator_oracle.js | tail -3
cd ../oracle603 && node lowprofile_oracle.js | tail -3
cd ../oracle604 && node dfa_oracle.js | tail -3
cd ../oracle605 && node pincer_oracle.js | tail -3
cd ../oracle606 && node boring_oracle.js | tail -3
cd ../oracle607 && node vaapadred_oracle.js | tail -3
cd ../oracle608 && node idiot_oracle.js | tail -3
cd ../oracle609 && node sneaky_oracle.js | tail -3
cd ../oracle610 && node observation_oracle.js | tail -3
cd ../oracle611 && node frag_oracle.js | tail -3
cd ../oracle612 && node gas_oracle.js | tail -3
cd ../oracle613 && node impact_oracle.js | tail -3
cd ../oracle614 && node weak_oracle.js | tail -3
cd ../oracle615 && node primitive_oracle.js | tail -3
cd ../oracle616 && node pierce_oracle.js | tail -3
cd ../oracle617 && node lethal_oracle.js | tail -3
cd ../oracle618 && node ram_oracle.js | tail -3
cd ../oracle619 && node duelist_oracle.js | tail -3
cd ../oracle620 && node defsurge_oracle.js | tail -3
cd ../oracle621 && node dodge_oracle.js | tail -3
cd ../oracle622 && node deflect_oracle.js | tail -3
cd ../oracle623 && node reroll_oracle.js | tail -3
cd ../oracle624 && node clairA_oracle.js | tail -3
cd ../oracle625 && node immune_oracle.js | tail -3
cd ../oracle626 && node supp_oracle.js | tail -3
cd ../oracle627 && node overwhelm_oracle.js | tail -3
cd ../oracle628 && node upgdice_oracle.js | tail -3
cd ../oracle629 && node yoda_oracle.js | tail -3
cd ../oracle630 && node immuneblast_oracle.js | tail -3
cd ../oracle631 && node lp_oracle.js | tail -3
cd ../oracle632 && node sharp_oracle.js | tail -3
cd ../oracle633 && node lw_oracle.js | tail -3
cd ../oracle634 && node rh_oracle.js | tail -3
cd ../oracle635 && node smoke_oracle.js | tail -3
cd ../oracle636 && node suppcov_oracle.js | tail -3
cd ../oracle637 && node pincer_oracle.js | tail -3
cd ../oracle638 && node noescape_oracle.js | tail -3
cd ../oracle639 && node boring_oracle.js | tail -3
cd ../oracle640 && node engaged_oracle.js | tail -3
cd ../oracle641 && node duel_oracle.js | tail -3
cd ../oracle642 && node phantom_oracle.js | tail -3
cd ../oracle643 && node atkblock_oracle.js | tail -3
cd ../oracle644 && node asajj_oracle.js | tail -3
cd ../oracle645 && node insolence_oracle.js | tail -3
cd ../oracle646 && node drain_oracle.js | tail -3
cd ../oracle647 && node sstate_oracle.js | tail -3
cd ../oracle648 && node panic_oracle.js | tail -3
cd ../oracle649 && node tranq_oracle.js | tail -3
cd ../oracle650 && node surprises_oracle.js | tail -3
cd ../oracle651 && node selfdestruct_oracle.js | tail -3
cd ../oracle652 && node chieftain_oracle.js | tail -3
cd ../oracle653 && node annul_oracle.js | tail -3
cd ../oracle654 && node ysmw_oracle.js | tail -3
cd ../oracle655 && node guardian_oracle.js | tail -3
cd ../oracle656 && node panicend_oracle.js | tail -3
cd ../oracle657 && node shaken_oracle.js | tail -3
cd ../oracle658 && node actions_oracle.js | tail -3
cd ../oracle659 && node dauntless_oracle.js | tail -3
cd ../oracle660 && node nosupp_oracle.js | tail -3
cd ../oracle661 && node terror_oracle.js | tail -3
cd ../oracle662 && node guardsupp_oracle.js | tail -3
cd ../oracle663 && node selfsupp_oracle.js | tail -3
cd ../oracle664 && node annulnosupp_oracle.js | tail -3
cd ../oracle665 && node suppevents_oracle.js | tail -3
cd ../oracle666 && node giveD_oracle.js | tail -3
cd ../oracle667 && node jsf_oracle.js | tail -3
cd ../oracle668 && node insolence_oracle.js | tail -3
cd ../oracle669 && node atkmods_oracle.js | tail -3
cd ../oracle670 && node obscards_oracle.js | tail -3
cd ../oracle671 && node annihil_oracle.js | tail -3
cd ../oracle672 && node upgacts_oracle.js | tail -3
cd ../oracle673 && node upgeffects_oracle.js | tail -3
cd ../oracle674 && node forcedrain_oracle.js | tail -3
cd ../oracle675 && node dieacts_oracle.js | tail -3
cd ../oracle676 && node banepadme_oracle.js | tail -3
cd ../oracle677 && node allyacts_oracle.js | tail -3
cd ../oracle678 && node pirate_oracle.js | tail -3
cd ../oracle679 && node whipcord_oracle.js | tail -3
cd ../oracle680 && node master_oracle.js | tail -3
cd ../oracle681 && node issued_oracle.js | tail -3
cd ../oracle682 && node wld_oracle.js | tail -3
cd ../oracle683 && node wldfx_oracle.js | tail -3
cd ../oracle684 && node transponder_oracle.js | tail -3
cd ../oracle685 && node startact_oracle.js | tail -3
cd ../oracle686 && node captain_oracle.js | tail -3
cd ../oracle687 && node tactician_oracle.js | tail -3
cd ../oracle688 && node ready_oracle.js | tail -3
cd ../oracle689 && node twin_oracle.js | tail -3
cd ../oracle690 && node twinkw_oracle.js | tail -3
cd ../oracle691 && node pierce_oracle.js | tail -3
cd ../oracle692 && node critical_oracle.js | tail -3
cd ../oracle693 && node gunslinger_oracle.js | tail -3
cd ../oracle694 && node shield_oracle.js | tail -3
cd ../oracle695 && node armor_oracle.js | tail -3
cd ../oracle696 && node ramion_oracle.js | tail -3
cd ../oracle697 && node prim_oracle.js | tail -3
cd ../oracle698 && node lethal_oracle.js | tail -3
cd ../oracle699 && node cover_oracle.js | tail -3
cd ../oracle700 && node dodge_oracle.js | tail -3
cd ../oracle701 && node def_oracle.js | tail -3
cd ../oracle702 && node reroll_oracle.js | tail -3
cd ../oracle703 && node cancel_oracle.js | tail -3
cd ../oracle704 && node aim_oracle.js | tail -3
cd ../oracle705 && node obs_oracle.js | tail -3
cd ../oracle706 && node sq_oracle.js | tail -3
cd ../oracle707 && node mk_oracle.js | tail -3
cd ../oracle708 && node surge_oracle.js | tail -3
cd ../oracle709 && node melee_oracle.js | tail -3
cd ../oracle710 && node lock_oracle.js | tail -3
cd ../oracle711 && node lockb_oracle.js | tail -3
cd ../oracle712 && node supp_oracle.js | tail -3
cd ../oracle713 && node after_oracle.js | tail -3
cd ../oracle714 && node wound_oracle.js | tail -3
cd ../oracle715 && node focus_oracle.js | tail -3
cd ../oracle716 && node guard_oracle.js | tail -3
cd ../oracle717 && node gres_oracle.js | tail -3
cd ../oracle718 && node gprot_oracle.js | tail -3
cd ../oracle719 && node cover_oracle.js | tail -3
cd ../oracle720 && node choice_oracle.js | tail -3
cd ../oracle721 && node dodge_oracle.js | tail -3
cd ../oracle722 && node armor_oracle.js | tail -3
cd ../oracle723 && node defense_oracle.js | tail -3
cd ../oracle724 && node def2_oracle.js | tail -3
cd ../oracle725 && node eff_oracle.js | tail -3
cd ../oracle726 && node deflect_oracle.js | tail -3
cd ../oracle727 && node hand_oracle.js | tail -3
cd ../oracle728 && node saber_oracle.js | tail -3
cd ../oracle729 && node pool_oracle.js | tail -3
cd ../oracle730 && node brains_oracle.js | tail -3
cd ../oracle731 && node cmd_oracle.js | tail -3
cd ../oracle732 && node swift_oracle.js | tail -3
cd ../oracle733 && node stl_oracle.js | tail -3
cd ../oracle734 && node deadcode_oracle.js | tail -3
cd ../oracle735 && node build_oracle.js | tail -3
cd ../oracle736 && node only_oracle.js | tail -3
cd ../oracle737 && node gains_oracle.js | tail -3
cd ../oracle738 && node battlemaster_oracle.js | tail -3
cd ../oracle739 && node army_clause_oracle.js | tail -3
cd ../oracle740 && node upgrade_reach_oracle.js | tail -3
cd ../oracle741 && node weakpoint_oracle.js | tail -3
cd ../oracle742 && node kwbeh_oracle.js | tail -3
cd ../oracle743 && node dodge_oracle.js | tail -3
cd ../oracle744 && node cover_oracle.js | tail -3
cd ../oracle745 && node cover2_oracle.js | tail -3
cd ../oracle746 && node suppress_oracle.js | tail -3
cd ../oracle747 && node endphase_oracle.js | tail -3
cd ../oracle748 && node command_oracle.js | tail -3
cd ../oracle749 && node pools_oracle.js | tail -3
cd ../oracle750 && node draw_oracle.js | tail -3
cd ../oracle751 && node rally_oracle.js | tail -3
cd ../oracle752 && node actions_oracle.js | tail -3
cd ../oracle753 && node move_oracle.js | tail -3
cd ../oracle754 && node coh_oracle.js | tail -3
cd ../oracle755 && node engaged_oracle.js | tail -3
cd ../oracle756 && node terrain_oracle.js | tail -3
cd ../oracle757 && node jump_oracle.js | tail -3
cd ../oracle758 && node panic_oracle.js | tail -3
cd ../oracle759 && node comp_oracle.js | tail -3
cd ../oracle760 && node compel_oracle.js | tail -3
cd ../oracle761 && node pancou_oracle.js | tail -3
cd ../oracle762 && node pancou2_oracle.js | tail -3
cd ../oracle763 && node endx_oracle.js | tail -3
cd ../oracle764 && node endy_oracle.js | tail -3
cd ../oracle765 && node deploy_oracle.js | tail -3
cd ../oracle766 && node outflank_oracle.js | tail -3
cd ../oracle767 && node ofscore_oracle.js | tail -3
cd ../oracle768 && node stdscore_oracle.js | tail -3
cd ../oracle769 && node post_oracle.js | tail -3
cd ../oracle770 && node endz_oracle.js | tail -3
cd ../oracle771 && node misc_oracle.js | tail -3
cd ../oracle772 && node vgtr_oracle.js | tail -3
cd ../oracle773 && node cond_oracle.js | tail -3
cd ../oracle774 && node sec_oracle.js | tail -3
cd ../oracle775 && node scr_oracle.js | tail -3
cd ../oracle776 && node strafe_oracle.js | tail -3
cd ../oracle777 && node cmdov_oracle.js | tail -3
cd ../oracle778 && node waxer_oracle.js | tail -3
cd ../oracle779 && node yoda_oracle.js | tail -3
cd ../oracle781 && node endact_oracle.js | tail -3
cd ../oracle782 && node stuckin_oracle.js | tail -3
cd ../oracle783 && node taskm_oracle.js | tail -3
cd ../oracle784 && node endready_oracle.js | tail -3
cd ../oracle785 && node cover_oracle.js | tail -3
cd ../oracle786 && node astro_oracle.js | tail -3
cd ../oracle787 && node tactician_oracle.js | tail -3
cd ../oracle788 && node wbc_oracle.js | tail -3
cd ../oracle789 && node bokatan_oracle.js | tail -3
cd ../oracle790 && node captain_oracle.js | tail -3
cd ../oracle791 && node secret_oracle.js | tail -3
cd ../oracle792 && node limiter_oracle.js | tail -3
cd ../oracle793 && node fow_oracle.js | tail -3
cd ../oracle794 && node kiadi_oracle.js | tail -3
cd ../oracle795 && node medic_oracle.js | tail -3
cd ../oracle796 && node hondo_oracle.js | tail -3
cd ../oracle797 && node unconc_oracle.js | tail -3
cd ../oracle798 && node faqkw_oracle.js | tail -3
cd ../oracle799 && node aid_oracle.js | tail -3
cd ../oracle800 && node spotter_oracle.js | tail -3
cd ../oracle801 && node obs_oracle.js | tail -3
cd ../oracle802 && node guid_oracle.js | tail -3
cd ../oracle803 && node kwact_oracle.js | tail -3
cd ../oracle804 && node kwcov_oracle.js | tail -3
cd ../oracle805 && node slots_oracle.js | grep -v ERR | tail -3
cd ../oracle806 && node upkw_oracle.js | tail -3
cd ../oracle807 && node tmpup_oracle.js | tail -3
cd ../oracle808 && node cap_oracle.js | tail -3
cd ../oracle809 && node captype_oracle.js | tail -3
cd ../oracle810 && node loses_oracle.js | tail -3
cd ../oracle811 && node minis_oracle.js | tail -3
cd ../oracle812 && node stats_oracle.js | tail -3
cd ../oracle813 && node upweap_oracle.js | tail -3
cd ../oracle814 && node datasane_oracle.js | tail -3
cd ../oracle815 && node restr_oracle.js | tail -3
cd ../oracle816 && node spd_oracle.js | tail -3
cd ../oracle817 && node spd2_oracle.js | tail -3
cd ../oracle818 && node spur_oracle.js | tail -3
cd ../oracle819 && node jump_oracle.js | tail -3
cd ../oracle820 && node kwact2_oracle.js | tail -3
cd ../oracle821 && node upact_oracle.js | tail -3
cd ../oracle822 && node upown_oracle.js | head -3
cd ../oracle823 && node upfx_oracle.js | tail -3
cd ../oracle824 && node upfx2_oracle.js | tail -3
cd ../oracle825 && node cmdtok_oracle.js | tail -3
cd ../oracle826 && node cmdkw_oracle.js | tail -3
cd ../oracle827 && node cmdexec_oracle.js | tail -3
cd ../oracle828 && node cmdcond_oracle.js | tail -3
cd ../oracle829 && node cmdrest_oracle.js | tail -3
cd ../oracle830 && node nosupp_oracle.js | tail -3
cd ../oracle831 && node eminence_oracle.js | tail -3
cd ../oracle832 && node cmdround_oracle.js | tail -3
cd ../oracle833 && node noescape_oracle.js | tail -3
cd ../oracle834 && node cpi_oracle.js | tail -3
cd ../oracle835 && node cmdatk_oracle.js | tail -3
cd ../oracle836 && node cmdatk2_oracle.js | tail -3
cd ../oracle837 && node cmdatk3_oracle.js | tail -3
cd ../oracle838 && node perm_oracle.js | tail -3
cd ../oracle839 && node perm2_oracle.js | tail -3
cd ../oracle840 && node tacstrike_oracle.js | tail -3
cd ../oracle841 && node wld_oracle.js | tail -3
cd ../oracle842 && node bid_oracle.js | tail -3
cd ../oracle843 && node lead_oracle.js | tail -3
cd ../oracle844 && node round_oracle.js | tail -3
cd ../oracle845 && node endact_oracle.js | tail -3
cd ../oracle846 && node kwact_oracle.js | tail -3
cd ../oracle847 && node fr_oracle.js | tail -3
cd ../oracle848 && node upact_oracle.js | tail -3
cd ../oracle849 && node upact2_oracle.js | tail -3
cd ../oracle850 && node upact3_oracle.js | tail -3
cd ../oracle851 && node drain_oracle.js | tail -3
cd ../oracle852 && node filters_oracle.js | tail -3
cd ../oracle853 && node ysm_oracle.js | tail -3
cd ../oracle854 && node wcl_oracle.js | tail -3
cd ../oracle855 && node nonf_oracle.js | tail -3
cd ../oracle856 && node incap_oracle.js | tail -3
cd ../oracle857 && node vm_oracle.js | tail -3
cd ../oracle858 && node smoke_oracle.js | tail -3
cd ../oracle859 && node clank_oracle.js | tail -3
cd ../oracle860 && node hb_oracle.js | tail -3
cd ../oracle861 && node mobile_oracle.js | tail -3
cd ../oracle862 && node incog_oracle.js | tail -3
cd ../oracle863 && node nc_oracle.js | tail -3
cd ../oracle864 && node strafe_oracle.js | tail -3
cd ../oracle865 && node entbk_oracle.js | tail -3
cd ../oracle866 && node soreg_oracle.js | tail -3
cd ../oracle867 && node speeder_asset_oracle.js | tail -3
cd ../oracle868 && node gimm_oracle.js | tail -3
cd ../oracle869 && node hoverlos_oracle.js | tail -3
cd ../oracle870 && node cumb_oracle.js | tail -3
cd ../oracle871 && node snip_oracle.js | tail -3
cd ../oracle872 && node snipl_oracle.js | tail -3
cd ../oracle873 && node enrage_oracle.js | tail -3
cd ../oracle874 && node outm_oracle.js | tail -3
cd ../oracle875 && node unc_oracle.js | tail -3
cd ../oracle876 && node blast_oracle.js | tail -3
cd ../oracle877 && node supimm_oracle.js | tail -3
cd ../oracle878 && node imp_oracle.js | tail -3
cd ../oracle879 && node crit_oracle.js | tail -3
cd ../oracle880 && node pierce_oracle.js | tail -3
cd ../oracle881 && node lethal_oracle.js | tail -3
cd ../oracle882 && node ls_oracle.js | tail -3
cd ../oracle883 && node ion_oracle.js | tail -3
cd ../oracle884 && node poison_oracle.js | tail -3
cd ../oracle885 && node regen_oracle.js | tail -3
cd ../oracle886 && node spray_oracle.js | tail -3
cd ../oracle887 && node ovw_oracle.js | tail -3
cd ../oracle888 && node imp_oracle.js | tail -3
cd ../oracle889 && node imm1_oracle.js | tail -3
cd ../oracle890 && node defl_oracle.js | tail -3
cd ../oracle891 && node arcs_oracle.js | tail -3
cd ../oracle892 && node tow_oracle.js | tail -3
cd ../oracle893 && node scver_oracle.js | tail -3
cd ../oracle894 && node aa_oracle.js | tail -3
cd ../oracle895 && node side_oracle.js | tail -3
cd ../oracle896 && node addmini_oracle.js | tail -3
cd ../oracle897 && node stat_oracle.js | tail -3
cd ../oracle898 && node kwcov_oracle.js | tail -3
cd ../oracle899 && node txtes_nums_oracle.js | tail -3
cd ../oracle900 && node restr_oracle.js | tail -3
cd ../oracle901 && node ranks_oracle.js | tail -3
cd ../oracle902 && node pts_oracle.js | tail -3
cd ../oracle903 && node slots_oracle.js | tail -3
cd ../oracle904 && node fac_oracle.js | tail -3
cd ../oracle905 && node ds_oracle.js | tail -3
cd ../oracle906 && node lp_oracle.js | tail -3
cd ../oracle907 && node cov_oracle.js | tail -3
cd ../oracle908 && node sup_oracle.js | tail -3
cd ../oracle909 && node nocour_oracle.js | tail -3
cd ../oracle910 && node armor_oracle.js | tail -3
cd ../oracle911 && node pierce_oracle.js | tail -3
cd ../oracle912 && node lethal_oracle.js | tail -3
cd ../oracle913 && node impact_oracle.js | tail -3
cd ../oracle914 && node wp_oracle.js | tail -3
cd ../oracle915 && node prim_oracle.js | tail -3
cd ../oracle916 && node duel_oracle.js | tail -3
cd ../oracle917 && node ram_oracle.js | tail -3
cd ../oracle918 && node blast_oracle.js | tail -3
cd ../oracle919 && node jink_oracle.js | tail -3
cd ../oracle920 && node conc_oracle.js | tail -3
cd ../oracle921 && node htd_oracle.js | tail -3
cd ../oracle922 && node backup_oracle.js | tail -3
cd ../oracle923 && node kwcov_oracle.js | tail -3
cd ../oracle924 && node wkw_oracle.js | tail -3
cd ../oracle925 && node ukw_oracle.js | tail -3
cd ../oracle926 && node comma_oracle.js | tail -3
cd ../oracle927 && node dupw_oracle.js | tail -3
cd ../oracle928 && node beam_oracle.js | tail -3
cd ../oracle929 && node inconsp_oracle.js | tail -3
cd ../oracle930 && node gun_oracle.js | tail -3
cd ../oracle931 && node distract_oracle.js | tail -3
cd ../oracle932 && node arsenal_oracle.js | tail -3
cd ../oracle934 && node barrage_oracle.js | tail -3
cd ../oracle935 && node ataru_oracle.js | tail -3
cd ../oracle936 && node makashi_oracle.js | tail -3
cd ../oracle937 && node shien_djemso_oracle.js | tail -3
cd ../oracle938 && node jarkai_soresu_oracle.js | tail -3
cd ../oracle939 && node vaapad_oracle.js | tail -3
cd ../oracle940 && node deflect_oracle.js | tail -3
cd ../oracle941 && node guardian_oracle.js | tail -3
cd ../oracle942 && node guardian2_oracle.js | tail -3
cd ../oracle943 && node deflect_defeat_oracle.js | tail -3
cd ../oracle944 && node suppress_oracle.js | tail -3
cd ../oracle945 && node tokens_oracle.js | tail -3
cd ../oracle946 && node immob_ion_oracle.js | tail -3
cd ../oracle947 && node cover_oracle.js | tail -3
cd ../oracle948 && node blast_smoke_oracle.js | tail -3
cd ../oracle949 && node overwhelm_scatter_oracle.js | tail -3
cd ../oracle950 && node shield_dfa_oracle.js | tail -3
cd ../oracle951 && node versatile_oracle.js | tail -3
cd ../oracle952 && node withdraw_oracle.js | tail -3
cd ../oracle953 && node immob_free_oracle.js | tail -3
cd ../oracle954 && node spur_jump_oracle.js | tail -3
cd ../oracle955 && node towcable_oracle.js | tail -3
cd ../oracle956 && node sniper_oracle.js | tail -3
cd ../oracle957 && node wheel_oracle.js | tail -3
cd ../oracle958 && node juyo_oracle.js | tail -3
cd ../oracle959 && node juyo_sup_oracle.js | tail -3
cd ../oracle960 && node juyo_ion_oracle.js | tail -3
cd ../oracle961 && node droid_sup_oracle.js | tail -3
cd ../oracle962 && node vdmg_oracle.js | tail -3
cd ../oracle963 && node vdmg_gain_oracle.js | tail -3
cd ../oracle964 && node tempted_oracle.js | tail -3
cd ../oracle965 && node vdmg_attack_oracle.js | tail -3
cd ../oracle966 && node heavydroid_oracle.js | tail -3
cd ../oracle967 && node poison_oracle.js | tail -3
cd ../oracle968 && node ion_gain_oracle.js | tail -3
cd ../oracle969 && node repair_oracle.js | tail -3
cd ../oracle970 && node treat_oracle.js | tail -3
cd ../oracle971 && node restore_oracle.js | tail -3
cd ../oracle972 && node restore_place_oracle.js | tail -3
cd ../oracle973 && node medic_oracle.js | tail -3
cd ../oracle974 && node clonemedic_oracle.js | tail -3
cd ../oracle975 && node barricade_cover_oracle.js | tail -3
cd ../oracle976 && node cover_oracle.js | tail -3
cd ../oracle977 && node blast_oracle.js | tail -3
cd ../oracle978 && node concussive_oracle.js | tail -3
cd ../oracle979 && node jink_oracle.js | tail -3
cd ../oracle980 && node immblast_oracle.js | tail -3
cd ../oracle981 && node selftarget_oracle.js | tail -3
cd ../oracle982 && node selfheal_oracle.js | tail -3
cd ../oracle983 && node backworld_oracle.js | tail -3
cd ../oracle984 && node recover_oracle.js | tail -3
cd ../oracle985 && node recover_up_oracle.js | tail -3
cd ../oracle986 && node secret_card_oracle.js | tail -3
cd ../oracle987 && node logistical_oracle.js | tail -3
cd ../oracle988 && node dugin_oracle.js | tail -3
cd ../oracle989 && node deploy_base_oracle.js | tail -3
cd ../oracle990 && node scan_oracle.js | tail -3
cd ../oracle991 && node prep_multi_oracle.js | tail -3
cd ../oracle992 && node bane_div_oracle.js | tail -3
cd ../oracle993 && node aside_skip_oracle.js | tail -3
cd ../oracle994 && node teamwork_oracle.js | tail -3
cd ../oracle996 && node tip_spear_oracle.js | tail -3
cd ../oracle997 && node self_cmd_oracle.js | tail -3
cd ../oracle999 && node other_oracle.js | tail -3
cd ../oracle1000 && node anymini_oracle.js | tail -3
cd ../oracle1001 && node demoralize_oracle.js | tail -3
cd ../oracle1002 && node ruthless_oracle.js | tail -3
cd ../oracle1003 && node kw_impl_oracle.js | tail -3
cd ../oracle1004 && node kw_dyn_oracle.js | tail -3
cd ../oracle1005 && node card_ref_oracle.js | tail -3
cd ../oracle1006 && node cmd_batch_oracle.js | tail -3
cd ../oracle1007 && node cmd_batch2_oracle.js | tail -3
cd ../oracle1008 && node cmd_batch3_oracle.js | tail -3
cd ../oracle1009 && node cmd_batch4_oracle.js | tail -3
cd ../oracle1010 && node cmd_batch5_oracle.js | tail -3
cd ../oracle1011 && node upg_oracle.js | tail -3
cd ../oracle1012 && node upg2_oracle.js | tail -3
cd ../oracle1013 && node name_cmp_oracle.js | tail -3
cd ../oracle1014 && node starcorps_oracle.js | tail -3
cd ../oracle1015 && node pcs_oracle.js | tail -3
cd ../oracle1016 && node kallus_oracle.js | tail -3
cd ../oracle1017 && node cmd_batch6_oracle.js | tail -3
cd ../oracle1018 && node comms_oracle.js | tail -3
cd ../oracle1019 && node cmd_batch7_oracle.js | tail -3
cd ../oracle1020 && timeout 100 node gains_oracle.js | tail -3
cd ../oracle1021 && timeout 100 node minis_oracle.js | tail -3
cd ../oracle1022 && timeout 100 node upgw_oracle.js | tail -3
cd ../oracle1023 && timeout 100 node slots_oracle.js | tail -3
cd ../oracle1024 && timeout 100 node cycle_unit_oracle.js | tail -3
cd ../oracle1025 && node flip_oracle.js | tail -3
cd ../oracle1026 && timeout 100 node gains2_oracle.js | tail -3
cd ../oracle1027 && timeout 100 node minfx_oracle.js | tail -3
cd ../oracle1028 && node courage_oracle.js | tail -3
cd ../oracle1029 && node loses_oracle.js | tail -3
cd ../oracle1030 && node speed_oracle.js | tail -3
cd ../oracle1031 && node cardact_oracle.js | tail -3
cd ../oracle1032 && node jump_oracle.js | tail -3
cd ../oracle1033 && node one_oracle.js | tail -3
cd ../oracle1034 && node only_oracle.js | tail -3
cd ../oracle1035 && node bfonly_oracle.js | tail -3
cd ../oracle1036 && node side_oracle.js | tail -3
cd ../oracle1037 && node trooper_oracle.js | tail -3
cd ../oracle1038 && node multi_oracle.js | tail -3
cd ../oracle1039 && node restr_oracle.js | head -3
cd ../oracle1040 && node restr2_oracle.js | head -3
cd ../oracle1041 && node restror_oracle.js | tail -3
cd ../oracle1042 && node faction_oracle.js | tail -3
cd ../oracle1043 && node align_oracle.js | tail -3
cd ../oracle1044 && node aff_oracle.js | tail -3
cd ../oracle1045 && timeout 100 node points_oracle.js | tail -3
cd ../oracle1046 && node discount_oracle.js | tail -3
cd ../oracle1047 && node skies_oracle.js | tail -3
cd ../oracle1048 && node alltests_oracle.js | tail -3
cd ../oracle1049 && node creed_oracle.js | tail -3
cd ../oracle1050 && node panic_oracle.js | tail -3
cd ../oracle1051 && node cmdcour_oracle.js | tail -3
cd ../oracle1052 && node cvx_oracle.js | tail -3
cd ../oracle1053 && node fc_oracle.js | tail -3
cd ../oracle1054 && node rally_oracle.js | tail -3
cd ../oracle1055 && node droid_oracle.js | tail -3
cd ../oracle1056 && node panicend_oracle.js | tail -3
cd ../oracle1057 && node dauntless_oracle.js | tail -3
cd ../oracle1058 && node compel_oracle.js | tail -3
cd ../oracle1059 && node rallykw_oracle.js | tail -3
cd ../oracle1060 && node inconsp_oracle.js | tail -3
cd ../oracle1061 && node tranq_oracle.js | tail -3
cd ../oracle1062 && node range_oracle.js | tail -3
cd ../oracle1063 && node share_oracle.js | tail -3
cd ../oracle1064 && node gang_oracle.js | tail -3
cd ../oracle1065 && node frontline_oracle.js | tail -3
cd ../oracle1066 && node scrambled_oracle.js | tail -3
cd ../oracle1067 && node disill_oracle.js | tail -3
cd ../oracle1068 && node hand_oracle.js | tail -3
cd ../oracle1068 && node hand_oracle.js | tail -3
cd ../oracle1068 && node hand_oracle.js | tail -3
cd ../oracle1070 && node fillcards_oracle.js | tail -4
cd ../oracle1071 && node compel3po_oracle.js | tail -3
cd ../oracle1072 && node spec_oracle.js | tail -3
cd ../oracle1073 && node indep_oracle.js | tail -3
cd ../oracle1074 && node kwact_oracle.js | tail -3
cd ../oracle1075 && node xref_oracle.js | tail -3
cd ../oracle1076 && node gains_oracle.js | tail -3
cd ../oracle1077 && node hosted_oracle.js | tail -3
cd ../oracle1078 && node cache_oracle.js | tail -3
cd ../oracle1079 && node equip_oracle.js | tail -3
cd ../oracle1080 && node loses_oracle.js | tail -3
cd ../oracle1081 && node weap_oracle.js | tail -3
cd ../oracle1082 && node edge_oracle.js | tail -3
cd ../oracle1083 && node zone_oracle.js | tail -3
cd ../oracle1084 && node tokens_oracle.js | tail -3
cd ../oracle1085 && node treat_oracle.js | tail -3
cd ../oracle1086 && node cassian_oracle.js | tail -3
cd ../oracle1087 && node es_oracle.js | tail -3
cd ../oracle1088 && node slots_oracle.js | tail -3
cd ../oracle1089 && node unitstats_oracle.js | tail -3
cd ../oracle1090 && node slotcap_oracle.js | tail -3
cd ../oracle1093 && node kwfaq_oracle.js | tail -3
cd ../oracle1094 && node toursdata_oracle.js | tail -3
cd ../oracle1095 && node bfdata_oracle.js | tail -3
cd ../oracle1096 && node specopsdata_oracle.js | tail -3
cd ../oracle1097 && node imgs_oracle.js | tail -3
cd ../oracle1103 && node onlytext_oracle.js | tail -3
cd ../oracle1104 && node cmdrefs_oracle.js | tail -3
