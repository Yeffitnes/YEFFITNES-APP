-- REVISAR MIGRACIONES (SOLO LECTURA: no cambia nada). Pegar completo en el SQL Editor de Supabase y tocar Run.
-- Archivo generado por supabase/generar_revision.py: no editar a mano. Cubre de la 0001 a la 0076 (1221 piezas).
with esperado as (
  select split_part(l, '|', 1) as mig, split_part(l, '|', 2) as tipo, split_part(l, '|', 3) as clave, split_part(l, '|', 4) as huella
  from regexp_split_to_table($pz$0001|columna|clients.created_at|6c8356c8
0001|columna|clients.id|162a0e46
0001|columna|clients.image_consent_at|039799d9
0001|columna|clients.plan_id|b4eaf637
0001|columna|clients.profile_id|28b0ec78
0001|columna|clients.status|c52ef6ae
0001|columna|clients.workspace_id|28b0ec78
0001|columna|plans.active|b248f510
0001|columna|plans.created_at|6c8356c8
0001|columna|plans.features|22c7d91b
0001|columna|plans.id|162a0e46
0001|columna|plans.name|a01f6d88
0001|columna|plans.workspace_id|28b0ec78
0001|columna|profiles.created_at|6c8356c8
0001|columna|profiles.full_name|ac92880d
0001|columna|profiles.id|28b0ec78
0001|columna|profiles.role|36b79e2d
0001|columna|profiles.workspace_id|28b0ec78
0001|columna|workspaces.created_at|6c8356c8
0001|columna|workspaces.id|162a0e46
0001|columna|workspaces.logo_url|6e3c4457
0001|columna|workspaces.name|a01f6d88
0001|columna|workspaces.primary_color|02818fba
0001|columna|workspaces.slug|a01f6d88
0001|columna|workspaces.whatsapp|6e3c4457
0001|disparador|users.on_auth_user_created|ec44645a
0001|función|handle_new_user()|9f597e7f
0001|función|my_role()|46362bdd
0001|función|my_workspace()|95872a29
0001|política|clients.cli_coach_all|17080828
0001|política|clients.cli_read_own|a86b2eb3
0001|política|plans.plans_coach_write|17080828
0001|política|plans.plans_read|3c7ae43e
0001|política|profiles.prof_read_coach|a3cbd7dc
0001|política|profiles.prof_read_own|47e20da2
0001|política|workspaces.ws_coach_update|69af495f
0001|política|workspaces.ws_read|dac13c94
0001|regla|clients.clients_pkey|5a8251e6
0001|regla|clients.clients_plan_id_fkey|055043e1
0001|regla|clients.clients_profile_id_fkey|b228f583
0001|regla|clients.clients_profile_id_key|10658644
0001|regla|clients.clients_status_check|2ee5c308
0001|regla|clients.clients_workspace_id_fkey|514d425a
0001|regla|plans.plans_pkey|5a8251e6
0001|regla|plans.plans_workspace_id_fkey|514d425a
0001|regla|profiles.profiles_id_fkey|b4b193ff
0001|regla|profiles.profiles_pkey|5a8251e6
0001|regla|profiles.profiles_role_check|a0a14150
0001|regla|profiles.profiles_workspace_id_fkey|514d425a
0001|regla|workspaces.workspaces_pkey|5a8251e6
0001|regla|workspaces.workspaces_slug_key|78ec58e3
0001|tabla|clients|60894d9a
0001|tabla|plans|60894d9a
0001|tabla|profiles|60894d9a
0001|tabla|workspaces|60894d9a
0001|índice|clients_workspace_id_status_idx|939bfe00
0003|columna|exercises.active|b248f510
0003|columna|exercises.category|caab1ff4
0003|columna|exercises.created_at|6c8356c8
0003|columna|exercises.difficulty|64ce60e0
0003|columna|exercises.equipment|6e3c4457
0003|columna|exercises.id|162a0e46
0003|columna|exercises.instructions|6e3c4457
0003|columna|exercises.muscle_group|6e3c4457
0003|columna|exercises.name|a01f6d88
0003|columna|exercises.video_provider|6e3c4457
0003|columna|exercises.video_ref|6e3c4457
0003|columna|exercises.workspace_id|28b0ec78
0003|columna|routine_templates.active|b248f510
0003|columna|routine_templates.category|6e3c4457
0003|columna|routine_templates.created_at|6c8356c8
0003|columna|routine_templates.est_minutes|a1fe8cc6
0003|columna|routine_templates.id|162a0e46
0003|columna|routine_templates.name|a01f6d88
0003|columna|routine_templates.workspace_id|28b0ec78
0003|columna|template_items.exercise_id|28b0ec78
0003|columna|template_items.id|162a0e46
0003|columna|template_items.notes|6e3c4457
0003|columna|template_items.position|5e0a4147
0003|columna|template_items.reps|a01f6d88
0003|columna|template_items.rest_seconds|a1fe8cc6
0003|columna|template_items.sets|5e0a4147
0003|columna|template_items.template_id|28b0ec78
0003|columna|template_items.workspace_id|28b0ec78
0003|disparador|profiles.profile_became_coach|f6d131ef
0003|función|drop_client_on_coach()|b0d5af5f
0003|política|exercises.ex_coach|17080828
0003|política|routine_templates.rt_coach|17080828
0003|política|template_items.ti_coach|17080828
0003|regla|exercises.exercises_category_check|ec4bf14d
0003|regla|exercises.exercises_difficulty_check|421824c4
0003|regla|exercises.exercises_pkey|5a8251e6
0003|regla|exercises.exercises_video_provider_check|0d848155
0003|regla|exercises.exercises_workspace_id_fkey|514d425a
0003|regla|routine_templates.routine_templates_est_minutes_check|fd3e23df
0003|regla|routine_templates.routine_templates_pkey|5a8251e6
0003|regla|routine_templates.routine_templates_workspace_id_fkey|514d425a
0003|regla|template_items.template_items_exercise_id_fkey|cd050cf7
0003|regla|template_items.template_items_pkey|5a8251e6
0003|regla|template_items.template_items_rest_seconds_check|b1ccafdb
0003|regla|template_items.template_items_sets_check|97a74623
0003|regla|template_items.template_items_template_id_fkey|7f63daaa
0003|regla|template_items.template_items_workspace_id_fkey|514d425a
0003|tabla|exercises|60894d9a
0003|tabla|routine_templates|60894d9a
0003|tabla|template_items|60894d9a
0003|índice|exercises_workspace_id_active_idx|9e890a92
0003|índice|template_items_template_id_position_idx|d7918dca
0005|columna|plan_days.client_id|28b0ec78
0005|columna|plan_days.id|162a0e46
0005|columna|plan_days.name|a01f6d88
0005|columna|plan_days.plan_id|28b0ec78
0005|columna|plan_days.source_template_id|b4eaf637
0005|columna|plan_days.weekday|977716fa
0005|columna|plan_days.workspace_id|28b0ec78
0005|columna|plan_items.client_id|28b0ec78
0005|columna|plan_items.exercise_id|28b0ec78
0005|columna|plan_items.id|162a0e46
0005|columna|plan_items.notes|6e3c4457
0005|columna|plan_items.plan_day_id|28b0ec78
0005|columna|plan_items.position|5e0a4147
0005|columna|plan_items.reps|a01f6d88
0005|columna|plan_items.rest_seconds|a1fe8cc6
0005|columna|plan_items.sets|5e0a4147
0005|columna|plan_items.target_weight|9dae4756
0005|columna|plan_items.workspace_id|28b0ec78
0005|columna|training_plans.client_id|28b0ec78
0005|columna|training_plans.created_at|6c8356c8
0005|columna|training_plans.ends_on|a46ea2a9
0005|columna|training_plans.id|162a0e46
0005|columna|training_plans.name|a01f6d88
0005|columna|training_plans.starts_on|5c41d06e
0005|columna|training_plans.status|576db1dd
0005|columna|training_plans.workspace_id|28b0ec78
0005|función|create_training_plan(uuid,text)|766aef67
0005|función|my_client_id()|6a593765
0005|política|plan_days.pd_coach|17080828
0005|política|plan_items.pi_coach|17080828
0005|política|training_plans.tp_coach|17080828
0005|regla|plan_days.plan_days_client_id_fkey|9aa4afdd
0005|regla|plan_days.plan_days_pkey|5a8251e6
0005|regla|plan_days.plan_days_plan_id_fkey|74397057
0005|regla|plan_days.plan_days_source_template_id_fkey|701e1a12
0005|regla|plan_days.plan_days_weekday_check|87de7922
0005|regla|plan_days.plan_days_workspace_id_fkey|514d425a
0005|regla|plan_items.plan_items_client_id_fkey|9aa4afdd
0005|regla|plan_items.plan_items_exercise_id_fkey|cd050cf7
0005|regla|plan_items.plan_items_pkey|5a8251e6
0005|regla|plan_items.plan_items_plan_day_id_fkey|535fad63
0005|regla|plan_items.plan_items_rest_seconds_check|b1ccafdb
0005|regla|plan_items.plan_items_sets_check|97a74623
0005|regla|plan_items.plan_items_target_weight_check|60d7ea50
0005|regla|plan_items.plan_items_workspace_id_fkey|514d425a
0005|regla|training_plans.training_plans_client_id_fkey|9aa4afdd
0005|regla|training_plans.training_plans_pkey|5a8251e6
0005|regla|training_plans.training_plans_status_check|be760832
0005|regla|training_plans.training_plans_workspace_id_fkey|514d425a
0005|tabla|plan_days|60894d9a
0005|tabla|plan_items|60894d9a
0005|tabla|training_plans|60894d9a
0005|índice|one_active_plan_per_client|52b4ad8b
0005|índice|plan_days_plan_id_idx|1f4d0aac
0005|índice|plan_items_plan_day_id_position_idx|553d2e53
0005|índice|training_plans_client_id_status_idx|ecf8a1e5
0006|columna|set_logs.client_id|28b0ec78
0006|columna|set_logs.created_at|6c8356c8
0006|columna|set_logs.exercise_name|a01f6d88
0006|columna|set_logs.id|162a0e46
0006|columna|set_logs.kind|b45d4e45
0006|columna|set_logs.plan_item_id|b4eaf637
0006|columna|set_logs.reps|a1fe8cc6
0006|columna|set_logs.set_number|977716fa
0006|columna|set_logs.weight|9dae4756
0006|columna|set_logs.workout_log_id|28b0ec78
0006|columna|set_logs.workspace_id|28b0ec78
0006|columna|workout_logs.client_id|28b0ec78
0006|columna|workout_logs.completed_at|039799d9
0006|columna|workout_logs.created_at|6c8356c8
0006|columna|workout_logs.effort|5699d110
0006|columna|workout_logs.id|162a0e46
0006|columna|workout_logs.log_date|10c81426
0006|columna|workout_logs.note|6e3c4457
0006|columna|workout_logs.plan_day_id|b4eaf637
0006|columna|workout_logs.workspace_id|28b0ec78
0006|función|client_has_feature(text)|c74be0c7
0006|política|exercises.ex_client_read|02db97f1
0006|política|set_logs.sl_client_read|c8c4cfd5
0006|política|set_logs.sl_coach_read|a3cbd7dc
0006|política|workout_logs.wl_client_read|c8c4cfd5
0006|política|workout_logs.wl_coach_read|a3cbd7dc
0006|regla|set_logs.set_logs_client_id_fkey|9aa4afdd
0006|regla|set_logs.set_logs_kind_check|5c0dc6c4
0006|regla|set_logs.set_logs_pkey|5a8251e6
0006|regla|set_logs.set_logs_plan_item_id_fkey|995b6637
0006|regla|set_logs.set_logs_reps_check|33d2c815
0006|regla|set_logs.set_logs_set_number_check|87742f91
0006|regla|set_logs.set_logs_weight_check|e57c6c54
0006|regla|set_logs.set_logs_workout_log_id_fkey|b45e1d7a
0006|regla|set_logs.set_logs_workout_log_id_plan_item_id_set_number_kind_key|ec1368f9
0006|regla|set_logs.set_logs_workspace_id_fkey|514d425a
0006|regla|workout_logs.workout_logs_client_id_fkey|9aa4afdd
0006|regla|workout_logs.workout_logs_client_id_log_date_key|78e5e50d
0006|regla|workout_logs.workout_logs_effort_check|ddbcc9c2
0006|regla|workout_logs.workout_logs_pkey|5a8251e6
0006|regla|workout_logs.workout_logs_plan_day_id_fkey|4fadaa91
0006|regla|workout_logs.workout_logs_workspace_id_fkey|514d425a
0006|tabla|set_logs|60894d9a
0006|tabla|workout_logs|60894d9a
0006|índice|set_logs_workout_log_id_idx|62bfa98e
0006|índice|workout_logs_client_id_log_date_idx|07c023d8
0007|columna|workout_logs.coach_comment|6e3c4457
0007|columna|workout_logs.coach_seen_at|039799d9
0007|disparador|workout_logs.wl_protect|1ca4228b
0007|política|workout_logs.wl_coach_upd|bba64dde
0008|bucket|progress-photos|c2387582
0008|columna|measurements.arm_cm|9008155f
0008|columna|measurements.chest_cm|9008155f
0008|columna|measurements.client_id|28b0ec78
0008|columna|measurements.created_at|6c8356c8
0008|columna|measurements.hip_cm|9008155f
0008|columna|measurements.id|162a0e46
0008|columna|measurements.measured_on|5c41d06e
0008|columna|measurements.recorded_by|36b79e2d
0008|columna|measurements.thigh_cm|9008155f
0008|columna|measurements.waist_cm|9008155f
0008|columna|measurements.weight_kg|9008155f
0008|columna|measurements.workspace_id|28b0ec78
0008|columna|progress_photos.client_id|28b0ec78
0008|columna|progress_photos.created_at|6c8356c8
0008|columna|progress_photos.id|162a0e46
0008|columna|progress_photos.storage_path|a01f6d88
0008|columna|progress_photos.taken_on|5c41d06e
0008|columna|progress_photos.workspace_id|28b0ec78
0008|función|client_has_consent()|e5206de1
0008|función|give_image_consent()|a11b288e
0008|política|measurements.me_client_read|c8c4cfd5
0008|política|measurements.me_coach|17080828
0008|política|objects.fotos: el cliente borra las suyas|ccd00f0b
0008|política|objects.fotos: el cliente sube a su carpeta|ee9f1665
0008|política|objects.fotos: el cliente ve y borra las suyas|8e91f0fc
0008|política|objects.fotos: el coach ve las de su espacio|6ddc1ffb
0008|política|progress_photos.ph_client_del|9414aeae
0008|política|progress_photos.ph_client_read|c8c4cfd5
0008|política|progress_photos.ph_coach_read|a3cbd7dc
0008|regla|measurements.measurements_arm_cm_check|95d86e4e
0008|regla|measurements.measurements_check|cd7a0ec1
0008|regla|measurements.measurements_chest_cm_check|15ce3b4e
0008|regla|measurements.measurements_client_id_fkey|9aa4afdd
0008|regla|measurements.measurements_client_id_measured_on_key|93f77c9c
0008|regla|measurements.measurements_hip_cm_check|0356e00a
0008|regla|measurements.measurements_pkey|5a8251e6
0008|regla|measurements.measurements_recorded_by_check|cb2e38c4
0008|regla|measurements.measurements_thigh_cm_check|fb123c52
0008|regla|measurements.measurements_waist_cm_check|94fd1345
0008|regla|measurements.measurements_weight_kg_check|9d80d9c0
0008|regla|measurements.measurements_workspace_id_fkey|514d425a
0008|regla|progress_photos.progress_photos_client_id_fkey|9aa4afdd
0008|regla|progress_photos.progress_photos_pkey|5a8251e6
0008|regla|progress_photos.progress_photos_storage_path_key|eebca84b
0008|regla|progress_photos.progress_photos_workspace_id_fkey|514d425a
0008|tabla|measurements|60894d9a
0008|tabla|progress_photos|60894d9a
0008|índice|measurements_client_id_measured_on_idx|f2a8b868
0008|índice|progress_photos_client_id_taken_on_idx|5c01b2b5
0009|política|plan_days.pd_client|c0709f56
0009|política|plan_items.pi_client|c0709f56
0009|política|set_logs.sl_client_ins|e2e9d167
0009|política|set_logs.sl_client_upd|51bbf2a0
0009|política|training_plans.tp_client|c0709f56
0009|política|workout_logs.wl_client_ins|84fb1c00
0009|política|workout_logs.wl_client_upd|405167c4
0010|columna|plan_days.category|6e3c4457
0010|columna|plan_days.est_minutes|a1fe8cc6
0010|regla|plan_days.plan_days_est_minutes_check|fd3e23df
0011|política|measurements.me_client_ins|fa132385
0011|política|measurements.me_client_upd|d05b0514
0011|política|progress_photos.ph_client_ins|2df07152
0012|columna|availability_slots.created_at|6c8356c8
0012|columna|availability_slots.duration_min|7ee10db1
0012|columna|availability_slots.id|162a0e46
0012|columna|availability_slots.kind|d751229d
0012|columna|availability_slots.starts_at|58c0d820
0012|columna|availability_slots.status|72ff8921
0012|columna|availability_slots.workspace_id|28b0ec78
0012|columna|bookings.booked_by|a01f6d88
0012|columna|bookings.cancelled_at|039799d9
0012|columna|bookings.cancelled_by|6e3c4457
0012|columna|bookings.client_id|28b0ec78
0012|columna|bookings.created_at|6c8356c8
0012|columna|bookings.id|162a0e46
0012|columna|bookings.slot_id|28b0ec78
0012|columna|bookings.status|4f7c0bd6
0012|columna|bookings.workspace_id|28b0ec78
0012|disparador|availability_slots.slot_cancel_guard|795f1036
0012|función|slot_cancel_guard()|b5ef1b0b
0012|política|availability_slots.slots_coach|17080828
0012|política|bookings.bk_client_read|f46e9169
0012|política|bookings.bk_coach|17080828
0012|regla|availability_slots.availability_slots_duration_min_check|ee43fb34
0012|regla|availability_slots.availability_slots_kind_check|2f7faa0a
0012|regla|availability_slots.availability_slots_pkey|5a8251e6
0012|regla|availability_slots.availability_slots_status_check|88a2f751
0012|regla|availability_slots.availability_slots_workspace_id_fkey|514d425a
0012|regla|availability_slots.availability_slots_workspace_id_starts_at_key|e70eb098
0012|regla|bookings.bookings_booked_by_check|cdd23fe8
0012|regla|bookings.bookings_cancelled_by_check|b04fc8a2
0012|regla|bookings.bookings_client_id_fkey|9aa4afdd
0012|regla|bookings.bookings_pkey|5a8251e6
0012|regla|bookings.bookings_slot_id_fkey|fb47b8c6
0012|regla|bookings.bookings_status_check|2494e211
0012|regla|bookings.bookings_workspace_id_fkey|514d425a
0012|tabla|availability_slots|60894d9a
0012|tabla|bookings|60894d9a
0012|índice|availability_slots_workspace_id_starts_at_idx|f36c48a7
0012|índice|bookings_client_id_status_idx|804ad6c1
0013|columna|material_views.client_id|28b0ec78
0013|columna|material_views.material_id|28b0ec78
0013|columna|material_views.viewed_at|6c8356c8
0013|columna|material_views.workspace_id|28b0ec78
0013|columna|materials.body|6e3c4457
0013|columna|materials.category|d66de6a8
0013|columna|materials.created_at|6c8356c8
0013|columna|materials.id|162a0e46
0013|columna|materials.is_featured|f1af63c6
0013|columna|materials.kind|a01f6d88
0013|columna|materials.published|b248f510
0013|columna|materials.published_on|5c41d06e
0013|columna|materials.tier|05197b3f
0013|columna|materials.title|a01f6d88
0013|columna|materials.video_ref|6e3c4457
0013|columna|materials.workspace_id|28b0ec78
0013|función|material_unlocked(text)|4a426920
0013|política|material_views.mv_coach|a3cbd7dc
0013|política|materials.mat_coach|17080828
0013|regla|material_views.material_views_client_id_fkey|9aa4afdd
0013|regla|material_views.material_views_material_id_fkey|4f1b4b3e
0013|regla|material_views.material_views_pkey|0c886043
0013|regla|material_views.material_views_workspace_id_fkey|514d425a
0013|regla|materials.materials_kind_check|3942796e
0013|regla|materials.materials_pkey|5a8251e6
0013|regla|materials.materials_tier_check|b2561e8e
0013|regla|materials.materials_title_check|7f80b980
0013|regla|materials.materials_workspace_id_fkey|514d425a
0013|tabla|material_views|60894d9a
0013|tabla|materials|60894d9a
0013|índice|materials_workspace_id_published_on_idx|d8684185
0014|columna|announcements.body|a01f6d88
0014|columna|announcements.created_at|6c8356c8
0014|columna|announcements.expires_on|a46ea2a9
0014|columna|announcements.id|162a0e46
0014|columna|announcements.pinned|f1af63c6
0014|columna|announcements.title|6e3c4457
0014|columna|announcements.workspace_id|28b0ec78
0014|columna|client_notes.body|a01f6d88
0014|columna|client_notes.client_id|28b0ec78
0014|columna|client_notes.created_at|6c8356c8
0014|columna|client_notes.id|162a0e46
0014|columna|client_notes.workspace_id|28b0ec78
0014|función|list_announcements()|212b6367
0014|política|announcements.ann_coach|17080828
0014|política|client_notes.notes_coach|fd61b6a8
0014|regla|announcements.announcements_body_check|698d69a0
0014|regla|announcements.announcements_pkey|5a8251e6
0014|regla|announcements.announcements_title_check|010cebcf
0014|regla|announcements.announcements_workspace_id_fkey|514d425a
0014|regla|client_notes.client_notes_body_check|7be113b5
0014|regla|client_notes.client_notes_client_id_fkey|9aa4afdd
0014|regla|client_notes.client_notes_pkey|5a8251e6
0014|regla|client_notes.client_notes_workspace_id_fkey|514d425a
0014|tabla|announcements|60894d9a
0014|tabla|client_notes|60894d9a
0014|índice|announcements_workspace_id_created_at_idx|bad331b4
0014|índice|client_notes_client_id_created_at_idx|66b376ac
0015|columna|daily_reports.client_id|28b0ec78
0015|columna|daily_reports.coach_seen_at|039799d9
0015|columna|daily_reports.comment|6e3c4457
0015|columna|daily_reports.created_at|6c8356c8
0015|columna|daily_reports.delete_after|039799d9
0015|columna|daily_reports.id|162a0e46
0015|columna|daily_reports.report_date|10c81426
0015|columna|daily_reports.video_id|6e3c4457
0015|columna|daily_reports.video_state|26a0c530
0015|columna|daily_reports.workspace_id|28b0ec78
0015|columna|video_uploads.created_at|6c8356c8
0015|columna|video_uploads.video_id|a01f6d88
0015|columna|video_uploads.workspace_id|28b0ec78
0015|función|can_report()|dbe77fbf
0015|función|due_report_videos()|d1ee673e
0015|función|mark_video_deleted(uuid)|0d9ac0cb
0015|función|register_video_upload(text)|c15c8cf6
0015|política|daily_reports.dr_client_read|c8c4cfd5
0015|política|daily_reports.dr_coach|17080828
0015|regla|daily_reports.daily_reports_check|89386760
0015|regla|daily_reports.daily_reports_client_id_fkey|9aa4afdd
0015|regla|daily_reports.daily_reports_client_id_report_date_key|64d2ceea
0015|regla|daily_reports.daily_reports_comment_check|1eb44949
0015|regla|daily_reports.daily_reports_pkey|5a8251e6
0015|regla|daily_reports.daily_reports_video_id_fkey|cb3a7e7f
0015|regla|daily_reports.daily_reports_video_id_key|6b903aba
0015|regla|daily_reports.daily_reports_video_state_check|7ef55708
0015|regla|daily_reports.daily_reports_workspace_id_fkey|514d425a
0015|regla|video_uploads.video_uploads_client_id_fkey|9aa4afdd
0015|regla|video_uploads.video_uploads_pkey|78627691
0015|regla|video_uploads.video_uploads_video_id_check|fecf769e
0015|regla|video_uploads.video_uploads_workspace_id_fkey|514d425a
0015|tabla|daily_reports|60894d9a
0015|tabla|video_uploads|60894d9a
0015|índice|daily_reports_workspace_id_coach_seen_at_report_date_idx|3e271769
0015|índice|video_uploads_client_id_created_at_idx|74b84123
0016|columna|nutrition_meals.content|ac92880d
0016|columna|nutrition_meals.id|162a0e46
0016|columna|nutrition_meals.name|a01f6d88
0016|columna|nutrition_meals.plan_id|28b0ec78
0016|columna|nutrition_meals.position|5e0a4147
0016|columna|nutrition_meals.workspace_id|28b0ec78
0016|columna|nutrition_plans.active|b248f510
0016|columna|nutrition_plans.carbs_g|a1fe8cc6
0016|columna|nutrition_plans.client_id|b4eaf637
0016|columna|nutrition_plans.created_at|6c8356c8
0016|columna|nutrition_plans.fat_g|a1fe8cc6
0016|columna|nutrition_plans.id|162a0e46
0016|columna|nutrition_plans.kcal|a1fe8cc6
0016|columna|nutrition_plans.name|a01f6d88
0016|columna|nutrition_plans.notes|6e3c4457
0016|columna|nutrition_plans.protein_g|a1fe8cc6
0016|columna|nutrition_plans.workspace_id|28b0ec78
0016|política|nutrition_meals.nm_client|e5fbdee5
0016|política|nutrition_meals.nm_coach|39e5cccc
0016|política|nutrition_plans.np_client|4cfec3b4
0016|política|nutrition_plans.np_coach|86f407ae
0016|regla|nutrition_meals.nutrition_meals_content_check|a44234ac
0016|regla|nutrition_meals.nutrition_meals_name_check|0f10f733
0016|regla|nutrition_meals.nutrition_meals_pkey|5a8251e6
0016|regla|nutrition_meals.nutrition_meals_plan_id_fkey|8b88d06b
0016|regla|nutrition_meals.nutrition_meals_workspace_id_fkey|514d425a
0016|regla|nutrition_plans.nutrition_plans_carbs_g_check|d57a8670
0016|regla|nutrition_plans.nutrition_plans_client_id_fkey|9aa4afdd
0016|regla|nutrition_plans.nutrition_plans_fat_g_check|beb0d7bb
0016|regla|nutrition_plans.nutrition_plans_kcal_check|6c540423
0016|regla|nutrition_plans.nutrition_plans_name_check|3dfba3dc
0016|regla|nutrition_plans.nutrition_plans_notes_check|e20c4d34
0016|regla|nutrition_plans.nutrition_plans_pkey|5a8251e6
0016|regla|nutrition_plans.nutrition_plans_protein_g_check|b56f7fcf
0016|regla|nutrition_plans.nutrition_plans_workspace_id_fkey|514d425a
0016|tabla|nutrition_meals|60894d9a
0016|tabla|nutrition_plans|60894d9a
0016|índice|nutrition_meals_plan_id_position_idx|29125e4a
0016|índice|nutrition_plans_workspace_id_client_id_idx|e1968b41
0016|índice|one_active_nutrition_per_client|54fc8ad9
0017|columna|clients.onboarded_at|039799d9
0017|función|complete_onboarding()|45e5bcd8
0018|columna|nutrition_meals.weekday|5699d110
0018|función|assign_nutrition(uuid,uuid)|2f2002bb
0018|función|save_nutrition(uuid,uuid,text,integer,integer,integer,integer,text,jsonb)|1f7ba81b
0018|regla|nutrition_meals.nutrition_meals_weekday_check|1e3c2104
0019|columna|clients.objective|6e3c4457
0019|columna|clients.objective_at|039799d9
0019|regla|clients.clients_objective_check|c79112ed
0020|bucket|message-images|307667e1
0020|columna|messages.body|6e3c4457
0020|columna|messages.client_id|28b0ec78
0020|columna|messages.created_at|6c8356c8
0020|columna|messages.id|162a0e46
0020|columna|messages.image_path|6e3c4457
0020|columna|messages.notified_at|039799d9
0020|columna|messages.read_at|039799d9
0020|columna|messages.sender|a01f6d88
0020|columna|messages.video_id|6e3c4457
0020|columna|messages.workspace_id|28b0ec78
0020|columna|messages.youtube_id|6e3c4457
0020|función|mark_thread_read(uuid)|5d876979
0020|función|register_message_video(text,uuid)|5db84c70
0020|función|unread_messages()|aec6b289
0020|política|messages.msg_client_read|c8c4cfd5
0020|política|messages.msg_coach_read|a3cbd7dc
0020|política|objects.msgimg: el cliente activo sube a su carpeta|5d6ebc95
0020|política|objects.msgimg: el cliente ve las de su hilo|55b5f661
0020|política|objects.msgimg: el coach sube y ve las de su espacio|df797fd0
0020|política|objects.msgimg: el coach ve las de su espacio|43e4664f
0020|regla|messages.messages_body_check|8dbf7292
0020|regla|messages.messages_client_id_fkey|9aa4afdd
0020|regla|messages.messages_image_path_check|85b8d9ee
0020|regla|messages.messages_pkey|5a8251e6
0020|regla|messages.messages_sender_check|146279d7
0020|regla|messages.messages_video_id_fkey|cb3a7e7f
0020|regla|messages.messages_video_id_key|6b903aba
0020|regla|messages.messages_workspace_id_fkey|514d425a
0020|regla|messages.messages_youtube_id_check|5e5b862f
0020|tabla|messages|60894d9a
0020|tiempo real|messages|d41d8cd9
0020|índice|messages_client_id_created_at_idx|435caf27
0020|índice|messages_workspace_id_sender_created_at_idx|e6671b57
0021|columna|push_subscriptions.auth|a01f6d88
0021|columna|push_subscriptions.created_at|6c8356c8
0021|columna|push_subscriptions.endpoint|a01f6d88
0021|columna|push_subscriptions.p256dh|a01f6d88
0021|columna|push_subscriptions.profile_id|28b0ec78
0021|columna|push_subscriptions.workspace_id|28b0ec78
0021|función|prune_push(text[])|c2a8d4c5
0021|función|push_targets(uuid)|98154841
0021|función|save_push_subscription(text,text,text)|58038ad8
0021|política|push_subscriptions.push_own_delete|f86f095a
0021|política|push_subscriptions.push_own_read|a86b2eb3
0021|regla|push_subscriptions.push_subscriptions_auth_check|51eed21e
0021|regla|push_subscriptions.push_subscriptions_endpoint_check|1d155cdb
0021|regla|push_subscriptions.push_subscriptions_p256dh_check|8a1ec325
0021|regla|push_subscriptions.push_subscriptions_pkey|768e411a
0021|regla|push_subscriptions.push_subscriptions_profile_id_fkey|b228f583
0021|regla|push_subscriptions.push_subscriptions_workspace_id_fkey|514d425a
0021|tabla|push_subscriptions|60894d9a
0021|índice|push_subscriptions_profile_id_idx|9cf53d78
0022|columna|plan_days.video_id|6e3c4457
0022|columna|plan_days.video_ref|6e3c4457
0022|columna|routine_templates.video_ref|6e3c4457
0022|regla|plan_days.plan_days_video_id_fkey|168978c2
0022|regla|plan_days.plan_days_video_ref_check|f7c33447
0022|regla|routine_templates.routine_templates_video_ref_check|f7c33447
0023|columna|app_secrets.name|a01f6d88
0023|columna|app_secrets.value|a01f6d88
0023|columna|reminder_log.created_at|6c8356c8
0023|columna|reminder_log.kind|a01f6d88
0023|columna|reminder_log.ref|a01f6d88
0023|regla|app_secrets.app_secrets_pkey|493f5b37
0023|regla|reminder_log.reminder_log_pkey|0f7104f8
0023|tabla|app_secrets|60894d9a
0023|tabla|reminder_log|60894d9a
0024|columna|availability_slots.capacity|4e3c291d
0024|función|book_slot(uuid)|f82666ca
0024|función|coach_book_slot(uuid,uuid)|97e27a1e
0024|función|list_open_slots(timestampwithtimezone,timestampwithtimezone)|46ee5176
0024|regla|availability_slots.availability_slots_capacity_check|e61a2e6d
0024|índice|one_confirmed_booking_per_client_slot|8901f022
0025|columna|activity_events.client_id|28b0ec78
0025|columna|activity_events.created_at|6c8356c8
0025|columna|activity_events.event_date|10c81426
0025|columna|activity_events.id|162a0e46
0025|columna|activity_events.kind|a01f6d88
0025|columna|activity_events.notified_at|039799d9
0025|columna|activity_events.seen_at|039799d9
0025|columna|activity_events.workspace_id|28b0ec78
0025|columna|meal_logs.client_id|28b0ec78
0025|columna|meal_logs.done_at|6c8356c8
0025|columna|meal_logs.log_date|10c81426
0025|columna|meal_logs.meal_id|28b0ec78
0025|columna|meal_logs.workspace_id|28b0ec78
0025|columna|training_plans.coach_note|6e3c4457
0025|columna|training_plans.level|6e3c4457
0025|columna|training_plans.level_reason|6e3c4457
0025|columna|training_plans.review_on|a46ea2a9
0025|disparador|workout_logs.workout_done_event|48a88291
0025|función|_close_day(uuid,date)|7957ce16
0025|función|_on_workout_done()|d68006ce
0025|función|mark_activity_seen()|d2f37b80
0025|función|push_event_targets(date)|1ffee71b
0025|función|set_plan_info(uuid,text,text,date,text)|255d6553
0025|función|unseen_activity()|b230fa29
0025|permiso|anon sin acceso a _close_day(uuid,date)|d41d8cd9
0025|permiso|authenticated sin acceso a _close_day(uuid,date)|d41d8cd9
0025|política|activity_events.ae_coach_read|a3cbd7dc
0025|política|meal_logs.ml_client_read|c8c4cfd5
0025|política|meal_logs.ml_coach_read|a3cbd7dc
0025|regla|activity_events.activity_events_client_id_fkey|9aa4afdd
0025|regla|activity_events.activity_events_client_id_kind_event_date_key|e66b9a9c
0025|regla|activity_events.activity_events_kind_check|e62c014d
0025|regla|activity_events.activity_events_pkey|5a8251e6
0025|regla|activity_events.activity_events_workspace_id_fkey|514d425a
0025|regla|meal_logs.meal_logs_client_id_fkey|9aa4afdd
0025|regla|meal_logs.meal_logs_meal_id_fkey|d7d5b3fc
0025|regla|meal_logs.meal_logs_pkey|87c0157b
0025|regla|meal_logs.meal_logs_workspace_id_fkey|514d425a
0025|regla|training_plans.training_plans_coach_note_check|089930d1
0025|regla|training_plans.training_plans_level_check|8ed3febb
0025|regla|training_plans.training_plans_level_reason_check|e46a5de7
0025|tabla|activity_events|60894d9a
0025|tabla|meal_logs|60894d9a
0025|índice|activity_events_workspace_id_created_at_idx|5371f799
0025|índice|meal_logs_workspace_id_log_date_idx|d99466a5
0026|función|unlog_set(date,uuid,integer)|cdfb2528
0026|permiso|anon sin acceso a unlog_set(date,uuid,integer)|d41d8cd9
0026|política|availability_slots.slots_client_read|fd6b9120
0028|columna|message_trash.created_at|6c8356c8
0028|columna|message_trash.id|162a0e46
0028|columna|message_trash.kind|a01f6d88
0028|columna|message_trash.ref|a01f6d88
0028|columna|message_trash.workspace_id|28b0ec78
0028|función|clear_message_trash(uuid[])|c094e2b9
0028|función|due_message_trash()|78abf6b6
0028|permiso|anon sin acceso a _purge_client_messages(uuid)|d41d8cd9
0028|permiso|authenticated sin acceso a _purge_client_messages(uuid)|d41d8cd9
0028|política|objects.msgimg: el coach borra las de su espacio|1a662f96
0028|regla|message_trash.message_trash_pkey|5a8251e6
0028|regla|message_trash.message_trash_workspace_id_fkey|514d425a
0028|tabla|message_trash|60894d9a
0028|índice|message_trash_workspace_id_created_at_idx|f754898a
0029|bucket|message-audio|ea53aac8
0029|columna|messages.audio_path|6e3c4457
0029|función|_purge_client_messages(uuid)|2edc549a
0029|función|list_threads()|1bbce3cd
0029|función|send_audio_message(uuid,text,text)|8b060962
0029|política|objects.msgaudio: el cliente oye los de su hilo|9602e1b2
0029|política|objects.msgaudio: el coach borra las de su espacio|a5831e50
0029|política|objects.msgaudio: el coach sube a su espacio|6837b411
0029|política|objects.msgaudio: el coach ve y borra las de su espacio|7c2d0bab
0029|regla|message_trash.message_trash_kind_check|cf05fba5
0029|regla|messages.messages_audio_path_check|5402b016
0029|regla|messages.messages_has_content|149fb83f
0030|función|discard_video_upload(text)|ef78b02f
0030|permiso|anon sin acceso a _video_in_use(text)|d41d8cd9
0030|permiso|authenticated sin acceso a _video_in_use(text)|d41d8cd9
0031|columna|workout_logs.coach_comment_audio|6e3c4457
0031|regla|workout_logs.workout_logs_coach_comment_audio_check|b8049683
0032|función|send_message(uuid,text,text,text,text)|c41e7259
0033|función|_cron_ok(text)|1ae66228
0033|función|discard_orphan_cron(text,text)|5888c359
0033|función|due_report_videos_cron(text)|6d073a1b
0033|función|mark_video_deleted_cron(text,uuid)|7c920986
0033|función|review_report(uuid)|0469dae0
0033|permiso|anon sin acceso a _cron_ok(text)|d41d8cd9
0033|permiso|authenticated sin acceso a _cron_ok(text)|d41d8cd9
0034|columna|clients.access_requested_at|039799d9
0034|columna|clients.activated_at|039799d9
0034|columna|clients.activation_notified_at|039799d9
0034|disparador|clients.clients_activation|c4cf8e65
0034|función|_on_client_activation()|c4494864
0034|función|activation_targets(uuid)|e9738032
0034|función|request_access()|fc0bf4b8
0035|columna|materials.featured_period|734d7cd5
0035|columna|materials.featured_until|a46ea2a9
0035|columna|materials.video_id|6e3c4457
0035|columna|video_uploads.client_id|b4eaf637
0035|función|_featured_now(materials)|81a8b358
0035|función|attach_material_video(uuid,text,boolean)|9880e829
0035|función|due_orphan_videos()|7d046315
0035|función|due_orphan_videos_cron(text)|4f8cc286
0035|función|material_video(uuid)|625344fa
0035|función|open_material(uuid)|248d0bde
0035|función|register_material_video(text)|1d264703
0035|regla|materials.materials_featured_period_check|2f63633d
0035|regla|materials.materials_has_content|fa0b29b2
0035|regla|materials.materials_video_id_fkey|168978c2
0035|regla|materials.materials_video_id_key|6b903aba
0036|columna|clients.objective_video_id|6e3c4457
0036|columna|nudges.client_id|28b0ec78
0036|columna|nudges.created_at|6c8356c8
0036|columna|nudges.day|10c81426
0036|columna|nudges.id|162a0e46
0036|columna|nudges.kind|a01f6d88
0036|columna|nudges.workspace_id|28b0ec78
0036|disparador|clients.clients_objective_video|c2a926b9
0036|función|_check_objective_video()|6faf7f15
0036|función|activity_feed(integer)|b92014e1
0036|función|nudge_targets(uuid,text)|1929df30
0036|política|nudges.nudges_coach_read|a3cbd7dc
0036|regla|clients.clients_objective_video_id_fkey|ea7e3435
0036|regla|nudges.nudges_client_id_fkey|9aa4afdd
0036|regla|nudges.nudges_client_id_kind_day_key|6746b583
0036|regla|nudges.nudges_pkey|5a8251e6
0036|regla|nudges.nudges_workspace_id_fkey|514d425a
0036|tabla|nudges|60894d9a
0037|columna|nudges.notified_at|039799d9
0037|función|nudge_push_targets(uuid)|9eafbaa3
0037|política|nudges.nudges_client_read|c8c4cfd5
0038|columna|bookings.cancel_notified_at|039799d9
0038|columna|clients.height_cm|0a1cc7d7
0038|columna|clients.plan_expiry_notified_on|a46ea2a9
0038|columna|clients.plan_since|a46ea2a9
0038|columna|clients.start_point_at|039799d9
0038|columna|clients.start_weight_kg|9008155f
0038|columna|workout_logs.feedback_notified_at|039799d9
0038|columna|workout_logs.feedback_seen_at|039799d9
0038|disparador|clients.clients_plan_since|b8bd54f7
0038|función|_on_plan_change()|0a1407fb
0038|función|due_plan_expiry_cron(text)|d56b9f98
0038|función|mark_feedback_seen(uuid)|1808049a
0038|función|renew_plan(uuid)|7cd74198
0038|función|save_start_point(numeric,numeric)|f8a2296a
0038|regla|clients.clients_height_cm_check|af5b1596
0038|regla|clients.clients_start_weight_kg_check|d4aa7ff2
0039|bucket|exercise-images|031f4047
0039|columna|exercises.image|6e3c4457
0039|política|objects.eximg: el coach borra las de su carpeta|99dbf6e4
0039|política|objects.eximg: el coach cambia las de su carpeta|ee69bb0c
0039|política|objects.eximg: el coach sube a su carpeta|6422a477
0039|regla|exercises.exercises_image_check|fc1f4591
0039|regla|exercises.exercises_sugg_reps_check|f2f5521b
0039|regla|exercises.exercises_sugg_sets_check|5fd222b9
0041|columna|bookings.cancel_reason|6e3c4457
0041|columna|materials.poster|6e3c4457
0041|columna|plan_days.video_poster|6e3c4457
0041|columna|workout_logs.coach_comment_image|6e3c4457
0041|columna|workout_logs.coach_comment_video|6e3c4457
0041|función|_purge_feedback_media(uuid)|631e8cbb
0041|función|booking_cancel_targets(uuid)|22ca34cf
0041|función|cancel_booking(uuid,text)|6e35e767
0041|función|coach_attention()|e4d325d5
0041|función|feedback_targets(uuid)|c958f26b
0041|función|list_materials()|a3ce5b56
0041|función|purge_messages()|22a52684
0041|función|review_workout(uuid,text,text,text,text,boolean)|7cf853b5
0041|función|set_featured_material(uuid,boolean,text)|3b235f77
0041|permiso|anon sin acceso a _purge_feedback_media(uuid)|d41d8cd9
0041|permiso|authenticated sin acceso a _purge_feedback_media(uuid)|d41d8cd9
0041|regla|bookings.bookings_cancel_reason_check|80a9a131
0041|regla|materials.materials_poster_check|7e3323db
0041|regla|plan_days.plan_days_video_poster_check|9df6fd9f
0041|regla|workout_logs.workout_logs_coach_comment_image_check|58f7a513
0041|regla|workout_logs.workout_logs_coach_comment_video_fkey|72e570c0
0041|tiempo real|activity_events|d41d8cd9
0041|tiempo real|bookings|d41d8cd9
0041|tiempo real|daily_reports|d41d8cd9
0041|tiempo real|nudges|d41d8cd9
0041|tiempo real|workout_logs|d41d8cd9
0041|índice|one_featured_material_per_period|21898bc7
0042|columna|daily_reports.edits|d3d3a575
0042|columna|meal_day_locks.client_id|28b0ec78
0042|columna|meal_day_locks.log_date|10c81426
0042|columna|meal_day_locks.reopens|d3d3a575
0042|columna|meal_day_locks.workspace_id|28b0ec78
0042|columna|workout_logs.edited_at|039799d9
0042|columna|workout_logs.edits|d3d3a575
0042|disparador|set_logs.set_logs_lock|daca3d83
0042|función|_set_logs_lock()|d31e2cb8
0042|función|_workout_editable(uuid,date)|b63d2dd8
0042|función|finish_workout(date,integer,text)|cc867cd0
0042|función|log_meal(uuid,date,boolean)|19bcb9f2
0042|función|protect_coach_columns()|e4723dd6
0042|función|submit_report(date,text,text)|08e99684
0042|permiso|anon sin acceso a _workout_editable(uuid,date)|d41d8cd9
0042|permiso|authenticated sin acceso a _workout_editable(uuid,date)|d41d8cd9
0042|política|meal_day_locks.mdl_client_read|c8c4cfd5
0042|política|meal_day_locks.mdl_coach_read|a3cbd7dc
0042|regla|meal_day_locks.meal_day_locks_client_id_fkey|9aa4afdd
0042|regla|meal_day_locks.meal_day_locks_pkey|cf5bc1bf
0042|regla|meal_day_locks.meal_day_locks_workspace_id_fkey|514d425a
0042|tabla|meal_day_locks|60894d9a
0043|columna|coach_snippets.body|a01f6d88
0043|columna|coach_snippets.created_at|6c8356c8
0043|columna|coach_snippets.id|162a0e46
0043|columna|coach_snippets.workspace_id|28b0ec78
0043|columna|habit_logs.client_id|28b0ec78
0043|columna|habit_logs.day|10c81426
0043|columna|habit_logs.sleep|6eeb4ddd
0043|columna|habit_logs.steps|a1fe8cc6
0043|columna|habit_logs.updated_at|6c8356c8
0043|columna|habit_logs.water|5699d110
0043|columna|habit_logs.workspace_id|28b0ec78
0043|columna|program_days.program_id|28b0ec78
0043|columna|program_days.template_id|28b0ec78
0043|columna|program_days.weekday|977716fa
0043|columna|program_days.workspace_id|28b0ec78
0043|columna|program_templates.active|b248f510
0043|columna|program_templates.created_at|6c8356c8
0043|columna|program_templates.id|162a0e46
0043|columna|program_templates.name|a01f6d88
0043|columna|program_templates.notes|6e3c4457
0043|columna|program_templates.weeks|cd189462
0043|columna|program_templates.workspace_id|28b0ec78
0043|función|exercise_records(uuid)|8c719f5f
0043|función|log_habit(date,integer,integer,numeric)|6cd2f290
0043|permiso|anon sin acceso a log_habit(date,integer,integer,numeric)|d41d8cd9
0043|política|coach_snippets.snip_coach|17080828
0043|política|habit_logs.hab_client_read|c8c4cfd5
0043|política|habit_logs.hab_coach_read|a3cbd7dc
0043|política|program_days.prgd_coach|01e03ce3
0043|política|program_templates.prg_coach|17080828
0043|regla|coach_snippets.coach_snippets_body_check|38ec4988
0043|regla|coach_snippets.coach_snippets_pkey|5a8251e6
0043|regla|coach_snippets.coach_snippets_workspace_id_fkey|514d425a
0043|regla|habit_logs.habit_logs_client_id_fkey|9aa4afdd
0043|regla|habit_logs.habit_logs_pkey|11ea88d0
0043|regla|habit_logs.habit_logs_sleep_check|aaae45ba
0043|regla|habit_logs.habit_logs_steps_check|2ece9c77
0043|regla|habit_logs.habit_logs_water_check|78e0149a
0043|regla|habit_logs.habit_logs_workspace_id_fkey|514d425a
0043|regla|program_days.program_days_program_id_fkey|0b5fff50
0043|regla|program_days.program_days_template_id_fkey|7f63daaa
0043|regla|program_days.program_days_weekday_check|87de7922
0043|regla|program_days.program_days_workspace_id_fkey|514d425a
0043|regla|program_templates.program_templates_name_check|911c8e5b
0043|regla|program_templates.program_templates_notes_check|ad326596
0043|regla|program_templates.program_templates_pkey|5a8251e6
0043|regla|program_templates.program_templates_weeks_check|1c53335e
0043|regla|program_templates.program_templates_workspace_id_fkey|514d425a
0043|tabla|coach_snippets|60894d9a
0043|tabla|habit_logs|60894d9a
0043|tabla|program_days|60894d9a
0043|tabla|program_templates|60894d9a
0043|índice|coach_snippets_workspace_id_created_at_idx|920a0bc2
0043|índice|habit_logs_workspace_id_day_idx|3c29cd40
0043|índice|program_templates_workspace_id_idx|18bbae69
0044|columna|exercise_alternatives.alt_exercise_id|28b0ec78
0044|columna|exercise_alternatives.created_at|6c8356c8
0044|columna|exercise_alternatives.exercise_id|28b0ec78
0044|columna|exercise_alternatives.position|64ce60e0
0044|columna|exercise_alternatives.workspace_id|28b0ec78
0044|columna|exercise_swaps.client_id|28b0ec78
0044|columna|exercise_swaps.created_at|6c8356c8
0044|columna|exercise_swaps.from_exercise_id|b4eaf637
0044|columna|exercise_swaps.from_name|a01f6d88
0044|columna|exercise_swaps.id|162a0e46
0044|columna|exercise_swaps.plan_item_id|28b0ec78
0044|columna|exercise_swaps.to_exercise_id|b4eaf637
0044|columna|exercise_swaps.to_name|a01f6d88
0044|columna|exercise_swaps.workout_log_id|28b0ec78
0044|columna|exercise_swaps.workspace_id|28b0ec78
0044|función|my_swap_options(date)|6b7b9023
0044|función|set_alternatives(uuid,uuid[])|a39d60b8
0044|función|swap_exercise(date,uuid,uuid)|cd19e8bd
0044|permiso|anon sin acceso a my_swap_options(date)|d41d8cd9
0044|permiso|anon sin acceso a set_alternatives(uuid,uuid[])|d41d8cd9
0044|permiso|anon sin acceso a swap_exercise(date,uuid,uuid)|d41d8cd9
0044|política|exercise_alternatives.exalt_coach_read|09371a3e
0044|política|exercise_swaps.swap_client_read|f46e9169
0044|política|exercise_swaps.swap_coach_read|09371a3e
0044|regla|exercise_alternatives.exercise_alternatives_alt_exercise_id_fkey|b2faf69a
0044|regla|exercise_alternatives.exercise_alternatives_check|c8511d59
0044|regla|exercise_alternatives.exercise_alternatives_exercise_id_fkey|ec267866
0044|regla|exercise_alternatives.exercise_alternatives_pkey|fc3227b0
0044|regla|exercise_alternatives.exercise_alternatives_position_check|ca01a659
0044|regla|exercise_alternatives.exercise_alternatives_workspace_id_fkey|514d425a
0044|regla|exercise_swaps.exercise_swaps_client_id_fkey|9aa4afdd
0044|regla|exercise_swaps.exercise_swaps_from_exercise_id_fkey|3f260f6c
0044|regla|exercise_swaps.exercise_swaps_pkey|5a8251e6
0044|regla|exercise_swaps.exercise_swaps_plan_item_id_fkey|8e054bb7
0044|regla|exercise_swaps.exercise_swaps_to_exercise_id_fkey|80dda452
0044|regla|exercise_swaps.exercise_swaps_workout_log_id_fkey|b45e1d7a
0044|regla|exercise_swaps.exercise_swaps_workout_log_id_plan_item_id_key|2e0a8023
0044|regla|exercise_swaps.exercise_swaps_workspace_id_fkey|514d425a
0044|tabla|exercise_alternatives|60894d9a
0044|tabla|exercise_swaps|60894d9a
0044|índice|exercise_alternatives_workspace_id_idx|12b22c49
0044|índice|exercise_swaps_client_id_created_at_idx|717d3261
0047|columna|plan_notices.client_id|28b0ec78
0047|columna|plan_notices.kind|a01f6d88
0047|columna|plan_notices.sent_at|6c8356c8
0047|función|my_push_devices()|4c77b0c1
0047|función|plan_change_targets(uuid,text)|f9518247
0047|permiso|anon sin acceso a my_push_devices()|d41d8cd9
0047|permiso|anon sin acceso a plan_change_targets(uuid,text)|d41d8cd9
0047|regla|plan_notices.plan_notices_client_id_fkey|9aa4afdd
0047|regla|plan_notices.plan_notices_kind_check|7ba6a985
0047|regla|plan_notices.plan_notices_pkey|764a387b
0047|tabla|plan_notices|60894d9a
0048|columna|plan_expiry_log.client_id|28b0ec78
0048|columna|plan_expiry_log.ends_on|10c81426
0048|columna|plan_expiry_log.sent_at|6c8356c8
0048|columna|plan_expiry_log.stage|a01f6d88
0048|permiso|anon no puede borrar en plan_expiry_log|d41d8cd9
0048|permiso|anon no puede cambiar en plan_expiry_log|d41d8cd9
0048|permiso|anon no puede crear en plan_expiry_log|d41d8cd9
0048|permiso|anon no puede leer en plan_expiry_log|d41d8cd9
0048|permiso|authenticated no puede borrar en plan_expiry_log|d41d8cd9
0048|permiso|authenticated no puede cambiar en plan_expiry_log|d41d8cd9
0048|permiso|authenticated no puede crear en plan_expiry_log|d41d8cd9
0048|permiso|authenticated no puede leer en plan_expiry_log|d41d8cd9
0048|regla|plan_expiry_log.plan_expiry_log_client_id_fkey|9aa4afdd
0048|regla|plan_expiry_log.plan_expiry_log_pkey|ef9cdde9
0048|tabla|plan_expiry_log|60894d9a
0049|columna|weight_advice_decisions.decided_at|6c8356c8
0049|columna|weight_advice_decisions.log_id|28b0ec78
0049|columna|weight_advice_decisions.plan_item_id|28b0ec78
0049|columna|weight_advice_decisions.weight|9dae4756
0049|columna|weight_advice_decisions.workspace_id|28b0ec78
0049|permiso|anon no puede borrar en weight_advice_decisions|d41d8cd9
0049|permiso|anon no puede cambiar en weight_advice_decisions|d41d8cd9
0049|permiso|anon no puede crear en weight_advice_decisions|d41d8cd9
0049|permiso|authenticated no puede borrar en weight_advice_decisions|d41d8cd9
0049|permiso|authenticated no puede cambiar en weight_advice_decisions|d41d8cd9
0049|permiso|authenticated no puede crear en weight_advice_decisions|d41d8cd9
0049|política|weight_advice_decisions.wad_coach_read|a3cbd7dc
0049|regla|weight_advice_decisions.weight_advice_decisions_log_id_fkey|725d374e
0049|regla|weight_advice_decisions.weight_advice_decisions_pkey|8e771a59
0049|regla|weight_advice_decisions.weight_advice_decisions_plan_item_id_fkey|8e054bb7
0049|regla|weight_advice_decisions.weight_advice_decisions_workspace_id_fkey|514d425a
0049|tabla|weight_advice_decisions|60894d9a
0050|columna|weight_advice_decisions.reps|6e3c4457
0050|función|decide_reps_advice(uuid,uuid,text)|0b2e576f
0050|función|decide_weight_advice(uuid,uuid,numeric)|0732ebb7
0051|función|due_plan_notices_cron(text)|58f422ad
0051|regla|plan_expiry_log.plan_expiry_log_stage_check|717acd87
0052|columna|client_habit_goals.client_id|28b0ec78
0052|columna|client_habit_goals.goal|7d78207f
0052|columna|client_habit_goals.habit_id|28b0ec78
0052|columna|client_habit_goals.off|f1af63c6
0052|columna|client_habit_goals.updated_at|6c8356c8
0052|columna|client_habit_goals.workspace_id|28b0ec78
0052|columna|habit_defs.active|b248f510
0052|columna|habit_defs.created_at|6c8356c8
0052|columna|habit_defs.goal|7d78207f
0052|columna|habit_defs.id|162a0e46
0052|columna|habit_defs.key|6e3c4457
0052|columna|habit_defs.kind|a8b6111b
0052|columna|habit_defs.name|a01f6d88
0052|columna|habit_defs.position|0d901a33
0052|columna|habit_defs.unit|6e3c4457
0052|columna|habit_defs.workspace_id|28b0ec78
0052|columna|habit_logs.extra|93590f0e
0052|disparador|workspaces.workspace_habits|60ba1243
0052|función|log_habit_extra(date,uuid,numeric)|cc350779
0052|función|save_habit_def(uuid,text,text,text,numeric,boolean)|273a6e25
0052|función|seed_workspace_habits()|2feee9d2
0052|función|set_client_habit_goal(uuid,uuid,numeric,boolean)|be37caa5
0052|permiso|anon no puede borrar en client_habit_goals|d41d8cd9
0052|permiso|anon no puede borrar en habit_defs|d41d8cd9
0052|permiso|anon no puede cambiar en client_habit_goals|d41d8cd9
0052|permiso|anon no puede cambiar en habit_defs|d41d8cd9
0052|permiso|anon no puede crear en client_habit_goals|d41d8cd9
0052|permiso|anon no puede crear en habit_defs|d41d8cd9
0052|permiso|anon sin acceso a log_habit_extra(date,uuid,numeric)|d41d8cd9
0052|permiso|authenticated no puede borrar en client_habit_goals|d41d8cd9
0052|permiso|authenticated no puede borrar en habit_defs|d41d8cd9
0052|permiso|authenticated no puede cambiar en client_habit_goals|d41d8cd9
0052|permiso|authenticated no puede cambiar en habit_defs|d41d8cd9
0052|permiso|authenticated no puede crear en client_habit_goals|d41d8cd9
0052|permiso|authenticated no puede crear en habit_defs|d41d8cd9
0052|política|client_habit_goals.chg_client_read|c8c4cfd5
0052|política|client_habit_goals.chg_coach_read|a3cbd7dc
0052|política|habit_defs.hdef_read|3c7ae43e
0052|regla|client_habit_goals.client_habit_goals_client_id_fkey|9aa4afdd
0052|regla|client_habit_goals.client_habit_goals_goal_check|84c18a17
0052|regla|client_habit_goals.client_habit_goals_habit_id_fkey|21f5f678
0052|regla|client_habit_goals.client_habit_goals_pkey|e0219fee
0052|regla|client_habit_goals.client_habit_goals_workspace_id_fkey|514d425a
0052|regla|habit_defs.habit_defs_goal_check|84c18a17
0052|regla|habit_defs.habit_defs_key_check|dc7e41f8
0052|regla|habit_defs.habit_defs_kind_check|3eb9180a
0052|regla|habit_defs.habit_defs_name_check|3cc39cef
0052|regla|habit_defs.habit_defs_pkey|5a8251e6
0052|regla|habit_defs.habit_defs_unit_check|e7a4bfe3
0052|regla|habit_defs.habit_defs_workspace_id_fkey|014646ad
0052|regla|habit_defs.habit_defs_workspace_id_key_key|1e2a2bb3
0052|tabla|client_habit_goals|60894d9a
0052|tabla|habit_defs|60894d9a
0053|columna|week_summaries.client_id|28b0ec78
0053|columna|week_summaries.from_day|10c81426
0053|columna|week_summaries.id|162a0e46
0053|columna|week_summaries.message_id|b4eaf637
0053|columna|week_summaries.note|6e3c4457
0053|columna|week_summaries.seen_at|039799d9
0053|columna|week_summaries.sent_at|6c8356c8
0053|columna|week_summaries.to_day|10c81426
0053|columna|week_summaries.week_n|5e0a4147
0053|columna|week_summaries.workspace_id|28b0ec78
0053|función|see_week_summary(uuid)|6bb2c9d2
0053|función|send_week_summary(uuid,integer,date,text)|40a8a932
0053|permiso|anon no puede borrar en week_summaries|d41d8cd9
0053|permiso|anon no puede cambiar en week_summaries|d41d8cd9
0053|permiso|anon no puede crear en week_summaries|d41d8cd9
0053|permiso|authenticated no puede borrar en week_summaries|d41d8cd9
0053|permiso|authenticated no puede cambiar en week_summaries|d41d8cd9
0053|permiso|authenticated no puede crear en week_summaries|d41d8cd9
0053|política|week_summaries.ws_client_read|c8c4cfd5
0053|política|week_summaries.ws_coach_read|a3cbd7dc
0053|regla|week_summaries.week_summaries_check|202b02de
0053|regla|week_summaries.week_summaries_client_id_fkey|9aa4afdd
0053|regla|week_summaries.week_summaries_client_id_from_day_key|c82c8b9b
0053|regla|week_summaries.week_summaries_message_id_fkey|5e5e09c7
0053|regla|week_summaries.week_summaries_note_check|ca062750
0053|regla|week_summaries.week_summaries_pkey|5a8251e6
0053|regla|week_summaries.week_summaries_week_n_check|c15842a3
0053|regla|week_summaries.week_summaries_workspace_id_fkey|514d425a
0053|tabla|week_summaries|60894d9a
0054|función|_habit_status(date)|8f30942e
0054|función|due_habit_digest_cron(text)|837571cb
0054|función|due_habit_reminders_cron(text)|eeb781bc
0054|función|send_nudge(uuid,text)|652af597
0054|permiso|anon sin acceso a _habit_status(date)|d41d8cd9
0054|permiso|authenticated sin acceso a _habit_status(date)|d41d8cd9
0054|regla|nudges.nudges_kind_check|23c1a3b3
0056|columna|plan_days.week|64ce60e0
0056|columna|program_days.week|64ce60e0
0056|columna|training_plans.cycle_weeks|64ce60e0
0056|función|apply_program(uuid,uuid)|0c68df1c
0056|función|plan_week(date,smallint,date)|03a30df0
0056|función|save_program(uuid,text,integer,text,jsonb)|cd732f6f
0056|función|set_plan_weeks(uuid,integer)|b0068184
0056|regla|plan_days.plan_days_plan_week_weekday_key|ccdb3e54
0056|regla|plan_days.plan_days_week_check|4390df80
0056|regla|program_days.program_days_pkey|1fc7319c
0056|regla|program_days.program_days_week_check|4390df80
0056|regla|training_plans.training_plans_cycle_weeks_check|c4144508
0057|columna|routine_templates.video_id|6e3c4457
0057|columna|routine_templates.video_poster|6e3c4457
0057|disparador|exercises.ex_video|fff6b6fc
0057|disparador|routine_templates.rt_video|929077cf
0057|función|_ex_video()|7c4a9997
0057|función|_rt_video()|5fac9dcf
0057|función|_video_in_use(text)|85d48445
0057|función|set_day_video(uuid,text)|cb10491e
0057|permiso|anon sin acceso a _ex_video()|d41d8cd9
0057|permiso|anon sin acceso a _rt_video()|d41d8cd9
0057|permiso|authenticated sin acceso a _ex_video()|d41d8cd9
0057|permiso|authenticated sin acceso a _rt_video()|d41d8cd9
0057|regla|routine_templates.routine_templates_video_id_fkey|168978c2
0057|regla|routine_templates.routine_templates_video_poster_check|9df6fd9f
0058|columna|feature_requests.client_id|28b0ec78
0058|columna|feature_requests.created_at|6c8356c8
0058|columna|feature_requests.feature|a01f6d88
0058|columna|feature_requests.handled_at|039799d9
0058|columna|feature_requests.id|162a0e46
0058|columna|feature_requests.workspace_id|28b0ec78
0058|disparador|clients.clients_feature_requests|09914442
0058|función|_close_feature_requests()|99366543
0058|función|request_feature(text)|7af7302f
0058|función|resolve_feature_request(uuid)|4618b28c
0058|permiso|anon sin acceso a _close_feature_requests()|d41d8cd9
0058|permiso|anon sin acceso a request_feature(text)|d41d8cd9
0058|permiso|anon sin acceso a resolve_feature_request(uuid)|d41d8cd9
0058|permiso|authenticated sin acceso a _close_feature_requests()|d41d8cd9
0058|política|feature_requests.fr_client_read|c8c4cfd5
0058|política|feature_requests.fr_coach_read|a3cbd7dc
0058|regla|feature_requests.feature_requests_client_id_fkey|9aa4afdd
0058|regla|feature_requests.feature_requests_feature_check|8f85ddba
0058|regla|feature_requests.feature_requests_pkey|5a8251e6
0058|regla|feature_requests.feature_requests_workspace_id_fkey|014646ad
0058|tabla|feature_requests|60894d9a
0058|tiempo real|clients|d41d8cd9
0058|tiempo real|feature_requests|d41d8cd9
0058|índice|feature_requests_open|b81ea308
0058|índice|feature_requests_ws|0bfed8cc
0059|función|delete_client(uuid)|29b05173
0059|función|publish_slots(timestampwithtimezone[],integer,text,integer)|75e8cb5c
0059|permiso|anon sin acceso a delete_client(uuid)|d41d8cd9
0059|permiso|anon sin acceso a publish_slots(timestampwithtimezone[],integer,text,integer)|d41d8cd9
0059|política|objects.fotos: el coach borra las de su espacio|004b0af0
0060|columna|bookings.coach_book_notified_at|039799d9
0060|columna|bookings.coach_cancel_notified_at|039799d9
0060|función|booking_coach_targets(uuid,text)|33682eb3
0060|permiso|anon sin acceso a booking_coach_targets(uuid,text)|d41d8cd9
0061|columna|exercises.sugg_reps|b943a51d
0061|columna|exercises.sugg_sets|9c4db70a
0062|función|due_week_summary_cron(text)|70518f2a
0063|columna|bookings.client_book_notified_at|039799d9
0063|columna|bookings.coach_reminded_at|039799d9
0063|función|_hora_co(timestampwithtimezone)|6ea3c69f
0063|función|booking_client_targets(uuid)|66db9434
0063|función|session_remind_targets(uuid)|17d2486b
0063|permiso|anon sin acceso a booking_client_targets(uuid)|d41d8cd9
0063|permiso|anon sin acceso a session_remind_targets(uuid)|d41d8cd9
0064|columna|estandar_0064_backup.id|28b0ec78
0064|columna|estandar_0064_backup.reps|a01f6d88
0064|columna|estandar_0064_backup.rest_seconds|a1fe8cc6
0064|columna|estandar_0064_backup.saved_at|6c8356c8
0064|columna|estandar_0064_backup.sets|5e0a4147
0064|columna|estandar_0064_backup.tbl|a01f6d88
0064|regla|estandar_0064_backup.estandar_0064_backup_pkey|ccbf6863
0064|tabla|estandar_0064_backup|60894d9a
0065|función|exercise_usage(uuid)|7474995b
0065|permiso|anon sin acceso a delete_exercise(uuid)|d41d8cd9
0065|permiso|anon sin acceso a exercise_usage(uuid)|d41d8cd9
0066|función|set_client_plan(uuid,uuid)|b2776f23
0066|permiso|anon sin acceso a set_client_plan(uuid,uuid)|d41d8cd9
0067|columna|plan_items.superset_next|f1af63c6
0067|columna|template_items.superset_next|f1af63c6
0068|columna|plan_items.work_seconds|a1fe8cc6
0068|columna|set_logs.seconds|a1fe8cc6
0068|columna|template_items.work_seconds|a1fe8cc6
0068|función|assign_day(uuid,integer,uuid,integer)|bd90ffbb
0068|función|copy_plan_week(uuid,integer,integer)|6a7a5423
0068|función|log_set(date,uuid,integer,integer,numeric,text,integer)|20608bd4
0068|función|portal_boot()|c58e9e1f
0068|función|save_routine(uuid,text,text,integer,jsonb,text)|b2c2eaac
0069|columna|exercises.sugg_seconds|a1fe8cc6
0070|regla|exercises.exercises_sugg_seconds_check|2f065244
0070|regla|plan_items.plan_items_work_seconds_check|d80cb810
0070|regla|set_logs.set_logs_seconds_check|6c44402d
0070|regla|template_items.template_items_work_seconds_check|d80cb810
0071|función|delete_exercise(uuid)|b06ffb52
0072|columna|bookings.client_replied_at|039799d9
0072|columna|bookings.client_reply|6e3c4457
0072|columna|bookings.client_reply_note|6e3c4457
0072|columna|bookings.client_reply_pushed|6e3c4457
0072|columna|bookings.client_reply_pushed_at|039799d9
0072|función|answer_booking(uuid,text,text)|ff0948a7
0072|función|booking_answer_targets(uuid)|377887c4
0072|función|due_reminders(text,text,timestampwithtimezone)|a199e11b
0072|función|due_session_notices_cron(text,text)|31ef5242
0072|permiso|anon sin acceso a answer_booking(uuid,text,text)|d41d8cd9
0072|permiso|anon sin acceso a booking_answer_targets(uuid)|d41d8cd9
0072|regla|bookings.bookings_client_reply_check|eae3980c
0072|regla|bookings.bookings_client_reply_note_check|c86e2f45
0073|columna|coach_settings.call_url|6e3c4457
0073|columna|coach_settings.updated_at|6c8356c8
0073|columna|coach_settings.workspace_id|28b0ec78
0073|función|my_call_url()|a8ac4844
0073|función|set_call_url(text)|917eb96e
0073|permiso|anon no puede borrar en coach_settings|d41d8cd9
0073|permiso|anon no puede cambiar en coach_settings|d41d8cd9
0073|permiso|anon no puede crear en coach_settings|d41d8cd9
0073|permiso|anon no puede leer en coach_settings|d41d8cd9
0073|permiso|anon sin acceso a my_call_url()|d41d8cd9
0073|permiso|anon sin acceso a set_call_url(text)|d41d8cd9
0073|permiso|authenticated no puede borrar en coach_settings|d41d8cd9
0073|permiso|authenticated no puede cambiar en coach_settings|d41d8cd9
0073|permiso|authenticated no puede crear en coach_settings|d41d8cd9
0073|política|coach_settings.cs_coach_read|a3cbd7dc
0073|regla|coach_settings.coach_settings_call_url_check|f1522276
0073|regla|coach_settings.coach_settings_pkey|59c34dbb
0073|regla|coach_settings.coach_settings_workspace_id_fkey|014646ad
0073|tabla|coach_settings|60894d9a
0074|columna|pain_reports.area|a01f6d88
0074|columna|pain_reports.changed_count|e51cd4c9
0074|columna|pain_reports.changed_to|6e3c4457
0074|columna|pain_reports.client_id|28b0ec78
0074|columna|pain_reports.client_notified_at|039799d9
0074|columna|pain_reports.client_seen_at|039799d9
0074|columna|pain_reports.coach_note|6e3c4457
0074|columna|pain_reports.coach_notified_at|039799d9
0074|columna|pain_reports.created_at|6c8356c8
0074|columna|pain_reports.exercise_id|b4eaf637
0074|columna|pain_reports.exercise_name|a01f6d88
0074|columna|pain_reports.id|162a0e46
0074|columna|pain_reports.level|977716fa
0074|columna|pain_reports.note|6e3c4457
0074|columna|pain_reports.plan_item_id|b4eaf637
0074|columna|pain_reports.resolved_at|039799d9
0074|columna|pain_reports.status|72ff8921
0074|columna|pain_reports.updated_at|6c8356c8
0074|columna|pain_reports.workspace_id|28b0ec78
0074|función|_limpio(text,integer)|98e0408a
0074|función|cancel_pain(uuid)|6403903b
0074|función|pain_client_targets(uuid)|88d4bd72
0074|función|pain_coach_targets(uuid)|7fce91f5
0074|función|report_pain(uuid,text,integer,text)|80e118c3
0074|función|see_pain(uuid)|960933bf
0074|permiso|anon no puede borrar en pain_reports|d41d8cd9
0074|permiso|anon no puede cambiar en pain_reports|d41d8cd9
0074|permiso|anon no puede crear en pain_reports|d41d8cd9
0074|permiso|anon no puede leer en pain_reports|d41d8cd9
0074|permiso|anon sin acceso a cancel_pain(uuid)|d41d8cd9
0074|permiso|anon sin acceso a pain_client_targets(uuid)|d41d8cd9
0074|permiso|anon sin acceso a pain_coach_targets(uuid)|d41d8cd9
0074|permiso|anon sin acceso a report_pain(uuid,text,integer,text)|d41d8cd9
0074|permiso|anon sin acceso a resolve_pain(uuid,uuid,text)|d41d8cd9
0074|permiso|anon sin acceso a see_pain(uuid)|d41d8cd9
0074|permiso|authenticated no puede borrar en pain_reports|d41d8cd9
0074|permiso|authenticated no puede cambiar en pain_reports|d41d8cd9
0074|permiso|authenticated no puede crear en pain_reports|d41d8cd9
0074|política|pain_reports.pain_client_read|f46e9169
0074|política|pain_reports.pain_coach_read|09371a3e
0074|regla|pain_reports.pain_reports_area_check|fd89c40f
0074|regla|pain_reports.pain_reports_client_id_fkey|9aa4afdd
0074|regla|pain_reports.pain_reports_coach_note_check|337486ee
0074|regla|pain_reports.pain_reports_exercise_id_fkey|d847efdb
0074|regla|pain_reports.pain_reports_level_check|ec3a981f
0074|regla|pain_reports.pain_reports_note_check|7213b935
0074|regla|pain_reports.pain_reports_pkey|5a8251e6
0074|regla|pain_reports.pain_reports_plan_item_id_fkey|995b6637
0074|regla|pain_reports.pain_reports_status_check|ae24d332
0074|regla|pain_reports.pain_reports_workspace_id_fkey|514d425a
0074|tabla|pain_reports|60894d9a
0074|tiempo real|pain_reports|d41d8cd9
0074|índice|one_open_pain_per_item|6b271249
0074|índice|pain_client|d8a068fd
0074|índice|pain_ws_open|cf811197
0075|columna|client_billing.client_id|28b0ec78
0075|columna|client_billing.price|a1fe8cc6
0075|columna|client_billing.reminded_at|039799d9
0075|columna|client_billing.updated_at|6c8356c8
0075|columna|client_billing.workspace_id|28b0ec78
0075|columna|coach_settings.pay_info|6e3c4457
0075|columna|payments.amount|5e0a4147
0075|columna|payments.client_id|28b0ec78
0075|columna|payments.created_at|6c8356c8
0075|columna|payments.id|28b0ec78
0075|columna|payments.method|a01f6d88
0075|columna|payments.months|4e3c291d
0075|columna|payments.note|6e3c4457
0075|columna|payments.paid_on|10c81426
0075|columna|payments.plan_name|6e3c4457
0075|columna|payments.since_after|a46ea2a9
0075|columna|payments.since_before|a46ea2a9
0075|columna|payments.voided_at|039799d9
0075|columna|payments.workspace_id|28b0ec78
0075|función|_coach_client(uuid)|e12363ae
0075|función|mark_pay_reminded(uuid)|af4d33f1
0075|función|register_payment(uuid,uuid,integer,text,date,integer,text)|f0fb5e4b
0075|función|set_client_price(uuid,integer)|ceb3979c
0075|función|set_pay_info(text)|8ad496e4
0075|función|void_payment(uuid)|5916866f
0075|permiso|anon no puede borrar en client_billing|d41d8cd9
0075|permiso|anon no puede borrar en payments|d41d8cd9
0075|permiso|anon no puede cambiar en client_billing|d41d8cd9
0075|permiso|anon no puede cambiar en payments|d41d8cd9
0075|permiso|anon no puede crear en client_billing|d41d8cd9
0075|permiso|anon no puede crear en payments|d41d8cd9
0075|permiso|anon no puede leer en client_billing|d41d8cd9
0075|permiso|anon no puede leer en payments|d41d8cd9
0075|permiso|anon sin acceso a _coach_client(uuid)|d41d8cd9
0075|permiso|anon sin acceso a mark_pay_reminded(uuid)|d41d8cd9
0075|permiso|anon sin acceso a register_payment(uuid,uuid,integer,text,date,integer,text)|d41d8cd9
0075|permiso|anon sin acceso a set_client_price(uuid,integer)|d41d8cd9
0075|permiso|anon sin acceso a set_pay_info(text)|d41d8cd9
0075|permiso|anon sin acceso a void_payment(uuid)|d41d8cd9
0075|permiso|authenticated no puede borrar en client_billing|d41d8cd9
0075|permiso|authenticated no puede borrar en payments|d41d8cd9
0075|permiso|authenticated no puede cambiar en client_billing|d41d8cd9
0075|permiso|authenticated no puede cambiar en payments|d41d8cd9
0075|permiso|authenticated no puede crear en client_billing|d41d8cd9
0075|permiso|authenticated no puede crear en payments|d41d8cd9
0075|permiso|authenticated sin acceso a _coach_client(uuid)|d41d8cd9
0075|política|client_billing.bill_coach_read|09371a3e
0075|política|payments.pay_coach_read|09371a3e
0075|regla|client_billing.client_billing_client_id_fkey|9aa4afdd
0075|regla|client_billing.client_billing_pkey|f1d66fe6
0075|regla|client_billing.client_billing_price_check|6c7b4ec7
0075|regla|client_billing.client_billing_workspace_id_fkey|514d425a
0075|regla|coach_settings.coach_settings_pay_info_check|cf6c462e
0075|regla|payments.payments_amount_check|f10b7d98
0075|regla|payments.payments_client_id_fkey|9aa4afdd
0075|regla|payments.payments_method_check|730a351f
0075|regla|payments.payments_months_check|414e3b1c
0075|regla|payments.payments_note_check|b0519fb7
0075|regla|payments.payments_pkey|5a8251e6
0075|regla|payments.payments_workspace_id_fkey|514d425a
0075|tabla|client_billing|60894d9a
0075|tabla|payments|60894d9a
0075|índice|client_billing_ws|c162b7f2
0075|índice|payments_client|7dca7a7b
0075|índice|payments_ws_day|46ac9627
0076|función|resolve_pain(uuid,uuid,text)|c57f53cb$pz$, '\s*\n') l
), vivo as (
select tipo, clave, substr(md5(regexp_replace(def, '\s+', '', 'g')), 1, 8) as huella from (
    select 'tabla' as tipo, c.relname::text as clave, 'rls=' || c.relrowsecurity as def from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    union all select 'columna', c.relname || '.' || a.attname, concat_ws(' ', format_type(a.atttypid, a.atttypmod), a.attnotnull, pg_get_expr(d.adbin, d.adrelid))
      from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    union all select 'función', p.proname || '(' || replace(oidvectortypes(p.proargtypes), ' ', '') || ')', concat_ws(' ', pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile, p.proconfig::text, p.prosrc)
      from pg_proc p where p.pronamespace = 'public'::regnamespace and not exists (select 1 from pg_depend x where x.objid = p.oid and x.deptype = 'e')
    union all select 'regla', c.relname || '.' || k.conname, pg_get_constraintdef(k.oid) from pg_constraint k join pg_class c on c.oid = k.conrelid
      where c.relnamespace = 'public'::regnamespace and k.contype in ('c', 'f', 'p', 'u', 'x')
    union all select 'índice', i.relname::text, pg_get_indexdef(i.oid) from pg_index x join pg_class i on i.oid = x.indexrelid
      where i.relnamespace = 'public'::regnamespace and not exists (select 1 from pg_constraint k where k.conindid = i.oid and k.contype in ('p', 'u', 'x'))
    union all select 'disparador', c.relname || '.' || t.tgname, pg_get_triggerdef(t.oid) || t.tgenabled::text from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
      where not t.tgisinternal and p.pronamespace = 'public'::regnamespace
    union all select 'política', tablename || '.' || policyname, concat_ws(' ', cmd, permissive, roles::text, 'using', qual, 'check', with_check) from pg_policies where schemaname in ('public', 'storage')
    union all select 'bucket', id, concat_ws(' ', public, file_size_limit, allowed_mime_types::text) from storage.buckets
    union all select 'tiempo real', tablename::text, '' from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
    union all select 'permiso', r.rolname || ' sin acceso a ' || p.proname || '(' || replace(oidvectortypes(p.proargtypes), ' ', '') || ')', '' from pg_proc p join pg_roles r on r.rolname in ('anon', 'authenticated')
      where p.pronamespace = 'public'::regnamespace and not has_function_privilege(r.oid, p.oid, 'execute')
    union all select 'permiso', r.rolname || ' no puede ' || v.t || ' en ' || c.relname, '' from pg_class c join pg_roles r on r.rolname in ('anon', 'authenticated') cross join (values ('select', 'leer'), ('insert', 'crear'), ('update', 'cambiar'), ('delete', 'borrar')) v(v, t)
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not has_table_privilege(r.oid, c.oid, v.v)
  ) piezas
), cmp as (
  select e.*, v.clave is null as falta, v.clave is not null and v.huella <> e.huella as distinta
  from esperado e left join vivo v on v.tipo = e.tipo and v.clave = e.clave
), por as (
  select mig, count(*) as total, count(*) filter (where falta or distinta) as mal,
    string_agg(tipo || ' ' || clave || case when falta then ' (falta)' else ' (distinta)' end, '; ' order by tipo, clave) filter (where falta or distinta) as cuales
  from cmp group by mig
), datos(mig, n, texto) as (values
  ('0002', (select count(*) from public.plans), 'planes'),
  ('0040', (select count(*) from public.exercises where image ~ '^preset:[0-9]+-' and split_part(substr(image, 8), '-', 1)::int < 55), 'ejercicios con imagen del primer grupo (eran 54; Cristian los borró a propósito el 10-dic)'),
  ('0045', (select count(*) from public.exercises where image ~ '^preset:[0-9]+-' and split_part(substr(image, 8), '-', 1)::int >= 55), 'ejercicios con imagen del segundo grupo (eran 89; Cristian los borró a propósito el 10-dic)'),
  ('0046', (select count(*) from public.exercises where image ~ '^preset:[0-9]+-' and split_part(substr(image, 8), '-', 1)::int >= 55), 'ejercicios con imagen del segundo grupo (eran 89; Cristian los borró a propósito el 10-dic)'),
  ('0055', (select count(*) from public.routine_templates where name in ('Pecho y tríceps', 'Espalda y bíceps', 'Pierna completa', 'Funcional')), 'de las 4 rutinas base (Yeff pudo borrarlas o cambiarles el nombre)')
), res as (
  select left(m, 4) as num, substr(m, 6) as nombre,
    case when p.mig is null and d.mig is null then 'CUBIERTA' when p.mal = p.total then 'NO' when p.mal > 0 then 'INCOMPLETA' when d.n = 0 then 'SIN DATOS' else 'SI' end as estado,
    concat_ws('. ', case when p.mig is null and d.mig is null then 'Una posterior reemplazó todo lo suyo' when p.mal > 0 then p.mal || ' de ' || p.total || ' piezas mal: ' || left(p.cuales, 900)
      when p.total > 0 then p.total || ' piezas bien' end, d.n || ' ' || d.texto) as detalle
  from unnest(string_to_array('0001_foundation,0002_default_plans,0003_catalog,0004_save_routine_rpc,0005_training_plans,0006_workout_logs,0007_review_loop,0008_progress,0009_harden_client_writes,0010_plan_day_meta,0011_harden_progress,0012_agenda,0013_material,0014_announcements_notes,0015_daily_reports,0016_nutrition,0017_onboarding,0018_nutrition_days,0019_objective,0020_messages,0021_push,0022_routine_video,0023_reminders,0024_group_slots,0025_nutrition_checks_activity,0026_fix_client_slot_read,0027_reminders_fixed_times,0028_messages_board,0029_audio_messages,0030_discard_videos,0031_workout_comment_audio,0032_client_message_quota,0033_report_video_expiry,0034_access_request,0035_material_private_video,0036_nudges_activity_objective_video,0037_nudges_in_app,0038_start_point_feedback_plan_month,0039_exercise_images,0040_preset_exercises,0041_live_feedback_media_agenda_attention,0042_edit_once,0043_programs_snippets_habits_records,0044_exercise_alternatives,0045_more_preset_exercises,0046_fix_preset_images,0047_plan_change_push,0048_plan_expiry_notices,0049_weight_advice_decisions,0050_reps_advice,0051_plan_notice_day_before,0052_habit_settings,0053_week_summaries,0054_habit_nudges,0055_rutinas_base,0056_semanas,0057_video_catalogo,0058_solicitudes,0059_agenda_y_borrar_cliente,0060_avisos_reservas_coach,0061_estandar_ejercicios,0062_resumenes_por_enviar,0063_recordatorios_sesiones,0064_estandar_en_rutinas,0065_eliminar_ejercicio,0066_cambiar_plan_cliente,0067_biseries,0068_ejercicios_por_tiempo,0069_ejercicio_por_tiempo_sugerido,0070_tiempo_hasta_4_horas,0071_eliminar_ejercicio_biserie,0072_confirmar_sesion,0073_enlace_llamada,0074_me_duele,0075_pagos,0076_responder_molestia', ',')) m left join por p on p.mig = left(m, 4) left join datos d on d.mig = left(m, 4)
), extra as (
  -- De una tabla ajena se nombra solo la tabla (no sus columnas), y se avisa si cualquiera podría leerla desde fuera.
  select count(*) as n, count(*) filter (where abierta) as abiertas, left(string_agg(tipo || ' ' || clave || case when abierta then ' (SIN PROTEGER)' else '' end, '; ' order by abierta desc, tipo, clave), 900) as cuales
  from (select v.tipo, v.clave, coalesce(v.tipo = 'tabla' and not c.relrowsecurity and (has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select')), false) as abierta
    from vivo v left join pg_class c on v.tipo = 'tabla' and c.relnamespace = 'public'::regnamespace and c.relname = v.clave
    where v.tipo <> 'permiso' and not exists (select 1 from esperado e where e.tipo = v.tipo and e.clave = v.clave)
      and not (v.tipo in ('columna', 'regla') and not exists (select 1 from esperado e where e.tipo = 'tabla' and e.clave = split_part(v.clave, '.', 1)))) z
)
select migracion, estado, detalle from (
  select 0 as o, 'RESUMEN' as migracion, case when count(*) filter (where estado in ('NO', 'INCOMPLETA')) = 0 then 'TODO BIEN' else 'REVISAR' end as estado,
    count(*) filter (where estado not in ('NO', 'INCOMPLETA')) || ' de ' || count(*) || ' bien' || coalesce('. Por mirar: ' || string_agg(num || ' ' || estado, ', ' order by num) filter (where estado in ('NO', 'INCOMPLETA')), '') as detalle from res
  union all select 1, 'Cosas en la base que no vienen de las migraciones', case when n = 0 then 'NINGUNA' when abiertas > 0 then 'PROTEGER' else n::text end, coalesce(cuales, '') from extra
  union all select case when estado in ('SI', 'CUBIERTA') then 3 else 2 end, num || ' ' || nombre, estado, detalle from res
) t order by o, migracion;
