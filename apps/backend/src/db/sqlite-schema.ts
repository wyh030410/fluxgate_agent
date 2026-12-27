// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SCHEDULE_RULES_SCHEMA } from "../workbench/scheduler/rules";
function initWorkbenchSchema(sqlite2) {
  for (let statement of WORKBENCH_TABLES) sqlite2.exec(statement);
  ensureColumns(sqlite2, "workbench_sessions", WORKBENCH_SESSION_COLUMNS);
}
function ensureColumns(sqlite2, table, columns) {
  let existing = new Set(sqlite2.prepare(`PRAGMA table_info(${table})`).all().map((c10) => c10.name));
  for (let [name40, type] of Object.entries(columns))
    existing.has(name40) || sqlite2.exec(`ALTER TABLE ${table} ADD COLUMN ${name40} ${type}`);
}
function initSqliteSchema(sqlite2) {
  for (let statement of sqliteSchemaStatements)
    sqlite2.exec(statement);
  for (let statement of ASSET_LIBRARY_TABLES)
    sqlite2.exec(statement);
  initWorkbenchSchema(sqlite2);
  let taskColumns = new Set(sqlite2.prepare("PRAGMA table_info(sys_task)").all().map((c10) => c10.name));
  for (let [name40, type] of Object.entries({ config_id: "INTEGER", config_base_url: "TEXT", stage: "TEXT", error_code: "TEXT" }))
    taskColumns.has(name40) || sqlite2.exec(`ALTER TABLE sys_task ADD COLUMN ${name40} ${type}`);
  let characterColumns = new Set(sqlite2.prepare("PRAGMA table_info(characters)").all().map((c10) => c10.name));
  for (let name40 of ["voice_audio_url", "voice_audio_name"])
    characterColumns.has(name40) || sqlite2.exec(`ALTER TABLE characters ADD COLUMN ${name40} TEXT`);
  ensureColumns(sqlite2, "my_assets", {
    sha256: "TEXT",
    category: "TEXT",
    tags: "TEXT",
    meta: "TEXT",
    pack_id: "TEXT",
    views: "TEXT"
  }), ensureColumns(sqlite2, "dramas", FLUXGATE_DRAMA_COLUMNS), ensureColumns(sqlite2, "episodes", FLUXGATE_EPISODE_COLUMNS), ensureColumns(sqlite2, "episode_props", FLUXGATE_EPISODE_PROP_COLUMNS), ensureColumns(sqlite2, "style_presets", FLUXGATE_STYLE_PRESET_COLUMNS), ensureColumns(sqlite2, "director_shots", DIRECTOR_SHOT_COLUMNS), ensureColumns(sqlite2, "director_exports", DIRECTOR_EXPORT_COLUMNS), ensureColumns(sqlite2, "director_takes", DIRECTOR_TAKE_COLUMNS), ensureColumns(sqlite2, "quick_sessions", QUICK_SESSION_COLUMNS), ensureColumns(sqlite2, "quick_messages", QUICK_MESSAGE_COLUMNS), ensureColumns(sqlite2, "assistant_threads", { total_cost_usd: "REAL NOT NULL DEFAULT 0" });
  let insertSeed = sqlite2.prepare(SEED_SQL), upgradeSeed = sqlite2.prepare(UPGRADE_SQL), removeSeed = sqlite2.prepare(REMOVE_SQL);
  for (let s of stylePresetSeeds) {
    let ts2 = (/* @__PURE__ */ new Date()).toISOString();
    insertSeed.run(s.name, s.value, s.prompt, s.description, s.sortOrder, ts2, ts2, s.value);
    let legacyPrompt = LEGACY_SEED_PROMPTS[s.value];
    legacyPrompt && upgradeSeed.run(s.name, s.prompt, s.description, s.sortOrder, ts2, s.value, legacyPrompt).changes > 0 && console.log(`\u{1F3A8} \u98CE\u683C\u9884\u8BBE\u300C${s.name}\u300D\u5DF2\u5347\u7EA7\u4E3A\u7ED3\u6784\u5316\u63D0\u793A\u8BCD`);
  }
  for (let [value, prompt] of Object.entries(REMOVED_SEED_PROMPTS))
    removeSeed.run(value, prompt).changes > 0 && console.log(`\u{1F5D1}\uFE0F \u98CE\u683C\u9884\u8BBE\u300C${value}\u300D\u5DF2\u4E0B\u67B6`);
}
let sqliteSchemaStatements, stylePresetSeeds, LEGACY_SEED_PROMPTS, REMOVED_SEED_PROMPTS, SEED_SQL, UPGRADE_SQL, REMOVE_SQL, FLUXGATE_DRAMA_COLUMNS, FLUXGATE_EPISODE_COLUMNS, FLUXGATE_EPISODE_PROP_COLUMNS, DIRECTOR_EXPORT_COLUMNS, DIRECTOR_SHOT_COLUMNS, DIRECTOR_TAKE_COLUMNS, FLUXGATE_STYLE_PRESET_COLUMNS, QUICK_SESSION_COLUMNS, QUICK_MESSAGE_COLUMNS, ASSET_LIBRARY_TABLES, WORKBENCH_TABLES, WORKBENCH_SESSION_COLUMNS;

    sqliteSchemaStatements = [
      `CREATE TABLE IF NOT EXISTS dramas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    genre TEXT,
    style TEXT DEFAULT '3d',
    aspect_ratio TEXT DEFAULT '16:9',
    total_episodes INTEGER DEFAULT 1,
    total_duration INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft',
    thumbnail TEXT,
    tags TEXT,
    metadata TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS episodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    episode_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    script_content TEXT,
    description TEXT,
    duration INTEGER DEFAULT 0,
    status TEXT DEFAULT 'draft',
    video_url TEXT,
    thumbnail TEXT,
    image_config_id INTEGER,
    video_config_id INTEGER,
    resolution TEXT DEFAULT '720p',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS characters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    role TEXT,
    description TEXT,
    appearance TEXT,
    styling TEXT,
    final_prompt TEXT,
    personality TEXT,
    image_url TEXT,
    voice_audio_url TEXT,
    voice_audio_name TEXT,
    reference_images TEXT,
    seed_value TEXT,
    sort_order INTEGER,
    local_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS scenes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    episode_id INTEGER,
    location TEXT NOT NULL,
    time TEXT NOT NULL,
    prompt TEXT NOT NULL,
    lighting TEXT,
    final_prompt TEXT,
    storyboard_count INTEGER DEFAULT 1,
    image_url TEXT,
    status TEXT DEFAULT 'pending',
    local_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS storyboards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER NOT NULL,
    scene_id INTEGER,
    storyboard_number INTEGER NOT NULL,
    title TEXT,
    location TEXT,
    time TEXT,
    shot_type TEXT,
    angle TEXT,
    movement TEXT,
    result TEXT,
    atmosphere TEXT,
    image_prompt TEXT,
    video_prompt TEXT,
    bgm_prompt TEXT,
    sound_effect TEXT,
    description TEXT,
    duration INTEGER DEFAULT 0,
    composed_image TEXT,
    first_frame_image TEXT,
    last_frame_image TEXT,
    reference_images TEXT,
    video_url TEXT,
    subtitle_url TEXT,
    composed_video_url TEXT,
    status TEXT DEFAULT 'pending',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS episode_characters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER NOT NULL,
    character_id INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_episode_characters_episode_id ON episode_characters (episode_id)",
      "CREATE INDEX IF NOT EXISTS idx_episode_characters_character_id ON episode_characters (character_id)",
      `CREATE TABLE IF NOT EXISTS episode_scenes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER NOT NULL,
    scene_id INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_episode_scenes_episode_id ON episode_scenes (episode_id)",
      "CREATE INDEX IF NOT EXISTS idx_episode_scenes_scene_id ON episode_scenes (scene_id)",
      `CREATE TABLE IF NOT EXISTS episode_props (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER NOT NULL,
    prop_id INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_episode_props_episode_id ON episode_props (episode_id)",
      "CREATE INDEX IF NOT EXISTS idx_episode_props_prop_id ON episode_props (prop_id)",
      `CREATE TABLE IF NOT EXISTS storyboard_characters (
    storyboard_id INTEGER NOT NULL,
    character_id INTEGER NOT NULL,
    PRIMARY KEY (storyboard_id, character_id)
  )`,
      "CREATE INDEX IF NOT EXISTS idx_storyboard_characters_character_id ON storyboard_characters (character_id)",
      `CREATE TABLE IF NOT EXISTS storyboard_props (
    storyboard_id INTEGER NOT NULL,
    prop_id INTEGER NOT NULL,
    PRIMARY KEY (storyboard_id, prop_id)
  )`,
      "CREATE INDEX IF NOT EXISTS idx_storyboard_props_prop_id ON storyboard_props (prop_id)",
      `CREATE TABLE IF NOT EXISTS ai_service_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_type TEXT NOT NULL,
    provider TEXT,
    name TEXT NOT NULL,
    base_url TEXT NOT NULL,
    api_key TEXT NOT NULL,
    model TEXT,
    endpoint TEXT,
    query_endpoint TEXT,
    priority INTEGER DEFAULT 0,
    is_default INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    settings TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      `CREATE TABLE IF NOT EXISTS ai_service_providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    display_name TEXT,
    service_type TEXT NOT NULL,
    provider TEXT NOT NULL,
    default_url TEXT,
    preset_models TEXT,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      `CREATE TABLE IF NOT EXISTS style_presets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    value TEXT NOT NULL,
    prompt TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (value)
  )`,
      // ── Fluxgate Agent 新增表（见 docs/fluxgate/DESIGN.md §3）──
      // 剧情结构：每部剧 5 个固定阶段（setup/rising/turn/climax/resolution），记录 AI 规划占比与用户目标占比
      `CREATE TABLE IF NOT EXISTS story_phases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    phase_key TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT,
    sort_order INTEGER DEFAULT 0,
    share_pct REAL DEFAULT 0,
    target_share_pct REAL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (drama_id, phase_key)
  )`,
      "CREATE INDEX IF NOT EXISTS idx_story_phases_drama_id ON story_phases (drama_id)",
      // 风格匹配度：分集规划时 AI 给出的风格推荐（每次规划整体替换；不读取项目当前风格）
      `CREATE TABLE IF NOT EXISTS drama_style_recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    style_value TEXT NOT NULL,
    score INTEGER NOT NULL,
    reason TEXT,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_drama_style_recs_drama_id ON drama_style_recommendations (drama_id)",
      // 视频模型建议：分集规划时与风格匹配度一起给出，只作参考展示（每次规划整体替换）
      `CREATE TABLE IF NOT EXISTS drama_model_recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    kind TEXT NOT NULL DEFAULT 'video',
    config_id INTEGER,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    configured INTEGER NOT NULL DEFAULT 0,
    score INTEGER NOT NULL,
    reason TEXT,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_drama_model_recs_drama_id ON drama_model_recommendations (drama_id)",
      // 分镜 AI 建议方案：每集最多一条有效记录（kind 固定 'ai'；规则方案由代码实时计算不入库）
      `CREATE TABLE IF NOT EXISTS storyboard_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER NOT NULL,
    kind TEXT NOT NULL DEFAULT 'ai',
    segment_count INTEGER NOT NULL DEFAULT 0,
    total_duration INTEGER NOT NULL DEFAULT 0,
    segments TEXT NOT NULL,
    rationale TEXT,
    model TEXT,
    status TEXT NOT NULL DEFAULT 'ready',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_storyboard_plans_episode_id ON storyboard_plans (episode_id)",
      // 剧本体检（story_reviewer，可选增强步骤）：每集只保留最新一条；script_hash 与当前剧本不同即过期
      `CREATE TABLE IF NOT EXISTS episode_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER NOT NULL,
    drama_id INTEGER NOT NULL,
    script_hash TEXT NOT NULL,
    result TEXT NOT NULL,
    model_label TEXT,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_episode_reviews_episode_id ON episode_reviews (episode_id)",
      "CREATE INDEX IF NOT EXISTS idx_episode_reviews_drama_id ON episode_reviews (drama_id)",
      // 文本批处理任务（DESIGN §17.4）：剧本改写/提取/分镜/分镜建议等按集排队执行，可取消，重启后可续跑
      `CREATE TABLE IF NOT EXISTS text_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued',
    params TEXT,
    total INTEGER NOT NULL DEFAULT 0,
    done INTEGER NOT NULL DEFAULT 0,
    failed INTEGER NOT NULL DEFAULT 0,
    error TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    finished_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_text_jobs_drama_id ON text_jobs (drama_id)",
      `CREATE TABLE IF NOT EXISTS text_job_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL,
    episode_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued',
    attempts INTEGER NOT NULL DEFAULT 0,
    error TEXT,
    started_at TEXT,
    finished_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_text_job_items_job_id ON text_job_items (job_id)",
      `CREATE TABLE IF NOT EXISTS sys_task (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    storyboard_id INTEGER,
    drama_id INTEGER,
    scene_id INTEGER,
    character_id INTEGER,
    prop_id INTEGER,
    provider TEXT,
    prompt TEXT,
    model TEXT,
    params TEXT,
    task_id TEXT,
    result_url TEXT,
    local_path TEXT,
    status TEXT DEFAULT 'processing',
    error_msg TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    completed_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_sys_task_type ON sys_task (type)",
      "CREATE INDEX IF NOT EXISTS idx_sys_task_drama_id ON sys_task (drama_id)",
      "CREATE INDEX IF NOT EXISTS idx_sys_task_storyboard_id ON sys_task (storyboard_id)",
      `CREATE TABLE IF NOT EXISTS video_merges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id INTEGER,
    drama_id INTEGER,
    title TEXT,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    scenes TEXT,
    merged_url TEXT,
    duration INTEGER,
    task_id TEXT,
    error_msg TEXT,
    created_at TEXT NOT NULL,
    completed_at TEXT,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS props (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    type TEXT,
    description TEXT,
    prompt TEXT,
    final_prompt TEXT,
    image_url TEXT,
    reference_images TEXT,
    local_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER,
    episode_id INTEGER,
    storyboard_id INTEGER,
    storyboard_num INTEGER,
    name TEXT,
    description TEXT,
    type TEXT,
    category TEXT,
    url TEXT,
    thumbnail_url TEXT,
    local_path TEXT,
    file_size INTEGER,
    mime_type TEXT,
    width INTEGER,
    height INTEGER,
    duration INTEGER,
    format TEXT,
    image_gen_id INTEGER,
    video_gen_id INTEGER,
    is_favorite INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      // 应用级全局设置（key-value，如 AI 内容语言 content_language）
      `CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      // ── 导演台（视频创作）新增表（DESIGN §18.7）──
      `CREATE TABLE IF NOT EXISTS director_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    aspect_ratio TEXT DEFAULT '16:9',
    settings TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS director_scenes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_director_scenes_project_id ON director_scenes (project_id)",
      `CREATE TABLE IF NOT EXISTS director_shots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    scene_id INTEGER NOT NULL,
    code TEXT,
    sort_order INTEGER DEFAULT 0,
    mode TEXT DEFAULT 't2v',
    parent_shot_id INTEGER,
    use_parent_last_frame INTEGER DEFAULT 0,
    prompt TEXT,
    params TEXT,
    duration INTEGER DEFAULT 5,
    ratio TEXT DEFAULT '16:9',
    resolution TEXT DEFAULT '720p',
    generate_audio INTEGER DEFAULT 0,
    reference_images TEXT,
    pos_x REAL DEFAULT 100,
    pos_y REAL DEFAULT 100,
    selected_take_id INTEGER,
    config_id INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_director_shots_project_id ON director_shots (project_id)",
      "CREATE INDEX IF NOT EXISTS idx_director_shots_scene_id ON director_shots (scene_id)",
      `CREATE TABLE IF NOT EXISTS director_takes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shot_id INTEGER NOT NULL,
    task_id INTEGER,
    status TEXT DEFAULT 'pending',
    video_url TEXT,
    poster_url TEXT,
    last_frame_url TEXT,
    error TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_director_takes_shot_id ON director_takes (shot_id)",
      "CREATE INDEX IF NOT EXISTS idx_director_takes_task_id ON director_takes (task_id)",
      `CREATE TABLE IF NOT EXISTS director_exports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    status TEXT DEFAULT 'processing',
    video_url TEXT,
    error TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_director_exports_project_id ON director_exports (project_id)",
      // ROUND8 canvas-flow：画布上的输入节点（文本 / 图片素材）与显式连线
      `CREATE TABLE IF NOT EXISTS director_nodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    scene_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    title TEXT,
    text TEXT,
    image_url TEXT,
    image_meta TEXT,
    pos_x REAL DEFAULT 100,
    pos_y REAL DEFAULT 100,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_director_nodes_project_id ON director_nodes (project_id)",
      `CREATE TABLE IF NOT EXISTS director_edges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    from_kind TEXT NOT NULL,
    from_id INTEGER NOT NULL,
    to_shot_id INTEGER NOT NULL,
    role TEXT NOT NULL DEFAULT 'input',
    sort INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_director_edges_project_id ON director_edges (project_id)",
      "CREATE INDEX IF NOT EXISTS idx_director_edges_to_shot_id ON director_edges (to_shot_id)",
      // ── 第五轮（DESIGN §19，v0.4）新增表 ──
      `CREATE TABLE IF NOT EXISTS image_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    settings TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS image_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0,
    prompt TEXT,
    polished_prompt TEXT,
    use_polished INTEGER DEFAULT 0,
    ratio TEXT,
    count INTEGER DEFAULT 1,
    config_id INTEGER,
    model TEXT,
    reference_images TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_image_items_project_id ON image_items (project_id)",
      `CREATE TABLE IF NOT EXISTS image_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    project_id INTEGER NOT NULL,
    task_id INTEGER,
    status TEXT DEFAULT 'pending',
    image_url TEXT,
    error TEXT,
    favorite INTEGER DEFAULT 0,
    prompt_used TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_image_results_project_id ON image_results (project_id)",
      "CREATE INDEX IF NOT EXISTS idx_image_results_item_id ON image_results (item_id)",
      "CREATE INDEX IF NOT EXISTS idx_image_results_task_id ON image_results (task_id)",
      `CREATE TABLE IF NOT EXISTS episode_covers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drama_id INTEGER NOT NULL,
    episode_id INTEGER NOT NULL,
    template_id TEXT,
    layout TEXT DEFAULT 'title_episode',
    ratio TEXT,
    art_prompt TEXT,
    task_id INTEGER,
    status TEXT DEFAULT 'pending',
    art_url TEXT,
    image_url TEXT,
    text_config TEXT,
    selected INTEGER DEFAULT 0,
    error TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_episode_covers_episode_id ON episode_covers (episode_id)",
      "CREATE INDEX IF NOT EXISTS idx_episode_covers_task_id ON episode_covers (task_id)",
      `CREATE TABLE IF NOT EXISTS quick_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'chat',
    last_message TEXT,
    draft TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS quick_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'text',
    content TEXT,
    status TEXT DEFAULT 'done',
    task_id INTEGER,
    media_url TEXT,
    poster_url TEXT,
    model TEXT,
    config_id INTEGER,
    params TEXT,
    error TEXT,
    favorite INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_quick_messages_session_id ON quick_messages (session_id)",
      "CREATE INDEX IF NOT EXISTS idx_quick_messages_task_id ON quick_messages (task_id)",
      // 阶段对话助手（第七轮 COPILOT-PLAN §2）：项目备忘、会话、消息、改动提议、内容版本
      `CREATE TABLE IF NOT EXISTS project_memos (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  project_type text NOT NULL,
  project_id integer NOT NULL,
  items_json text NOT NULL DEFAULT '[]',
  version integer NOT NULL DEFAULT 1,
  created_at text NOT NULL DEFAULT (datetime('now')),
  updated_at text NOT NULL DEFAULT (datetime('now'))
)`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_project_memos_target ON project_memos (project_type, project_id)",
      `CREATE TABLE IF NOT EXISTS assistant_threads (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  project_type text NOT NULL,
  project_id integer NOT NULL,
  episode_id integer,
  stage_key text NOT NULL,
  scope_key text NOT NULL,
  is_archived integer NOT NULL DEFAULT 0,
  title text NOT NULL DEFAULT '',
  title_customized integer NOT NULL DEFAULT 0,
  model text,
  config_id integer,
  reasoning_effort text,
  auto_apply integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'idle',
  unread integer NOT NULL DEFAULT 0,
  pending_proposal_count integer NOT NULL DEFAULT 0,
  message_count integer NOT NULL DEFAULT 0,
  provider_session_seed text NOT NULL,
  snapshot_json text,
  snapshot_version integer NOT NULL DEFAULT 0,
  synced_project_memo_version integer NOT NULL DEFAULT 0,
  synced_content_hashes_json text NOT NULL DEFAULT '{}',
  thread_memo_json text NOT NULL DEFAULT '[]',
  synced_thread_memo_hash text NOT NULL DEFAULT '',
  compressed_summary text,
  compressed_upto_msg_id integer,
  total_input_tokens integer NOT NULL DEFAULT 0,
  total_cache_read_tokens integer NOT NULL DEFAULT 0,
  total_cache_write_tokens integer NOT NULL DEFAULT 0,
  total_output_tokens integer NOT NULL DEFAULT 0,
  total_cost_usd real NOT NULL DEFAULT 0,
  created_at text NOT NULL DEFAULT (datetime('now')),
  updated_at text NOT NULL DEFAULT (datetime('now'))
)`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_assistant_threads_active_scope
  ON assistant_threads (scope_key) WHERE is_archived = 0`,
      `CREATE INDEX IF NOT EXISTS idx_assistant_threads_project_tree
  ON assistant_threads (project_type, project_id, is_archived, message_count, updated_at)`,
      `CREATE TABLE IF NOT EXISTS assistant_messages (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  thread_id integer NOT NULL REFERENCES assistant_threads(id) ON DELETE CASCADE,
  role text NOT NULL,
  kind text NOT NULL DEFAULT 'chat',
  content text NOT NULL DEFAULT '',
  quote_json text,
  context_events_json text,
  blocks_json text,
  status text NOT NULL DEFAULT 'done',
  model text,
  usage_json text,
  error text,
  created_at text NOT NULL DEFAULT (datetime('now'))
)`,
      "CREATE INDEX IF NOT EXISTS idx_assistant_messages_thread_id ON assistant_messages (thread_id, id)",
      `CREATE TABLE IF NOT EXISTS assistant_proposals (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  thread_id integer NOT NULL REFERENCES assistant_threads(id) ON DELETE CASCADE,
  message_id integer NOT NULL REFERENCES assistant_messages(id) ON DELETE CASCADE,
  tool_call_id text NOT NULL,
  proposal_type text NOT NULL,
  target_type text NOT NULL,
  target_id integer NOT NULL,
  field_name text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  payload_json text NOT NULL,
  base_hash text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  before_version_id integer,
  applied_version_id integer,
  synced_to_model integer NOT NULL DEFAULT 0,
  decided_at text,
  created_at text NOT NULL DEFAULT (datetime('now'))
)`,
      "CREATE INDEX IF NOT EXISTS idx_assistant_proposals_thread_status ON assistant_proposals (thread_id, status)",
      "CREATE INDEX IF NOT EXISTS idx_assistant_proposals_target_pending ON assistant_proposals (target_type, target_id, status)",
      `CREATE TABLE IF NOT EXISTS content_versions (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  project_type text NOT NULL,
  project_id integer NOT NULL,
  episode_id integer,
  target_type text NOT NULL,
  target_id integer NOT NULL,
  field_name text NOT NULL DEFAULT '',
  version_no integer NOT NULL,
  source text NOT NULL,
  content_snapshot text NOT NULL,
  content_hash text NOT NULL,
  summary text NOT NULL DEFAULT '',
  thread_id integer,
  proposal_id integer,
  created_at text NOT NULL DEFAULT (datetime('now'))
)`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_content_versions_seq
  ON content_versions (target_type, target_id, field_name, version_no)`,
      `CREATE INDEX IF NOT EXISTS idx_content_versions_project
  ON content_versions (project_type, project_id, created_at)`,
      // 没有开启外键约束：会话的消息与提议、项目 / 集删除后的清理都由触发器完成（软删除与物理删除都覆盖）
      `CREATE TRIGGER IF NOT EXISTS copilot_threads_delete AFTER DELETE ON assistant_threads BEGIN
  DELETE FROM assistant_proposals WHERE thread_id = OLD.id;
  DELETE FROM assistant_messages WHERE thread_id = OLD.id;
END`,
      `CREATE TRIGGER IF NOT EXISTS copilot_dramas_soft_delete AFTER UPDATE OF deleted_at ON dramas WHEN NEW.deleted_at IS NOT NULL BEGIN
  DELETE FROM project_memos WHERE project_type = 'drama' AND project_id = OLD.id;
  DELETE FROM assistant_threads WHERE project_type = 'drama' AND project_id = OLD.id;
  DELETE FROM content_versions WHERE project_type = 'drama' AND project_id = OLD.id;
END`,
      `CREATE TRIGGER IF NOT EXISTS copilot_dramas_delete AFTER DELETE ON dramas BEGIN
  DELETE FROM project_memos WHERE project_type = 'drama' AND project_id = OLD.id;
  DELETE FROM assistant_threads WHERE project_type = 'drama' AND project_id = OLD.id;
  DELETE FROM content_versions WHERE project_type = 'drama' AND project_id = OLD.id;
END`,
      `CREATE TRIGGER IF NOT EXISTS copilot_episodes_soft_delete AFTER UPDATE OF deleted_at ON episodes WHEN NEW.deleted_at IS NOT NULL BEGIN
  DELETE FROM assistant_threads WHERE episode_id = OLD.id;
  DELETE FROM content_versions WHERE episode_id = OLD.id;
END`,
      `CREATE TRIGGER IF NOT EXISTS copilot_episodes_delete AFTER DELETE ON episodes BEGIN
  DELETE FROM assistant_threads WHERE episode_id = OLD.id;
  DELETE FROM content_versions WHERE episode_id = OLD.id;
END`
    ], stylePresetSeeds = [
      {
        name: "3D \u6F2B\u5267",
        value: "3d",
        sortOrder: 1,
        prompt: "high-quality 3D CG animation still, modern game-engine cinematic render, Unreal Engine and Pixar grade quality, semi-realistic stylized characters with refined facial features, clean sculpted anatomy, detailed skin shader with subtle subsurface scattering, PBR materials with crisp detailed textures, volumetric cinematic lighting with soft rim light, rich depth of field, polished film color grading, detailed environment art, sharp focus, consistent character design across shots, avoid flat lighting, avoid plastic waxy skin, avoid low-poly blurry look, avoid 2D flat cel shading, avoid anime line art",
        description: "\u6E38\u620F\u5F15\u64CE\u7EA7 3D \u6E32\u67D3\uFF0C\u534A\u5199\u5B9E\u89D2\u8272\uFF0C\u5F53\u524D\u77ED\u5267\u4E3B\u6D41\u7684 3D \u6F2B\u5267\u8D28\u611F"
      },
      {
        name: "\u65E5\u6F2B\u8D5B\u7490\u7490",
        value: "anime",
        sortOrder: 2,
        prompt: "Japanese TV anime style, clean cel shading with hard-edged shadow shapes, crisp uniform black line art, vivid saturated color palette, expressive large-eyed character design with on-model proportions, detailed hand-painted anime backgrounds, dramatic anime key lighting with screentone highlights, key-visual poster quality, consistent character design across shots, avoid 3D CGI look, avoid painterly soft blending, avoid watercolor texture, avoid photorealism, avoid thick western comic outlines",
        description: "\u65E5\u5F0F\u8D5B\u7490\u7490\u52A8\u753B\u98CE\u683C"
      },
      {
        name: "\u5409\u535C\u529B\u624B\u7ED8",
        value: "ghibli",
        sortOrder: 3,
        prompt: "Studio Ghibli hand-drawn animation style, soft painterly brushwork with organic hand-crafted line quality, lush warm watercolor painted backgrounds, gentle natural daylight with nostalgic warm glow, muted earthy natural color palette, whimsical cozy storybook atmosphere, subtle film-grain softness, theatrical background art quality, consistent character design across shots, avoid hard cel shading, avoid 3D render look, avoid neon over-saturated colors, avoid sharp digital edges, avoid photorealism",
        description: "\u5409\u535C\u529B\u624B\u7ED8\u6CBB\u6108\u98CE"
      },
      {
        name: "\u6C34\u5F69\u7ED8\u672C",
        value: "watercolor",
        sortOrder: 4,
        prompt: "delicate watercolor storybook illustration, soft translucent color washes, visible cold-press paper texture, fluid hand-painted brushstrokes with gentle pigment bleeds, light airy atmosphere, harmonious pastel palette, whimsical children book charm, loose expressive edges, consistent character design across shots, avoid bold black outlines, avoid digital airbrush look, avoid harsh contrast, avoid 3D rendering, avoid photorealism",
        description: "\u6C34\u5F69\u63D2\u753B\u8D28\u611F"
      },
      {
        name: "\u7F8E\u5F0F\u6F2B\u753B",
        value: "comic",
        sortOrder: 5,
        prompt: "Western graphic-novel comic book style, bold confident black ink outlines, halftone dot shading and screentone gradients, dynamic saturated colors with dramatic contrast, dramatic spotlight lighting, flat graphic print look, sharp inking details, dynamic cinematic composition, consistent character design across shots, avoid painterly soft blending, avoid watercolor washes, avoid photorealistic rendering, avoid 3D CGI look, avoid anime cel shading",
        description: "\u7F8E\u5F0F\u6F2B\u753B\u7C97\u7EBF\u6761\u98CE\u683C"
      },
      {
        name: "\u56FD\u98CE 2.5D",
        value: "guofeng",
        sortOrder: 7,
        prompt: "Chinese guofeng 2.5D illustration style, semi-realistic donghua-quality character art, elegant flowing line work, rich traditional Chinese aesthetic elements, layered ink-wash inspired atmospheric backgrounds, refined silk and fabric textures, soft luminous lighting with gentle haze, sophisticated muted jewel-tone palette, xianxia drama poster quality, consistent character design across shots, avoid flat cel shading, avoid western comic ink style, avoid photorealism, avoid plastic 3D look, avoid modern clothing and props unless specified",
        description: "\u56FD\u98CE\u52A8\u753B/\u4ED9\u4FA0\u5267\u8D28\u611F\uFF0C2.5D \u534A\u5199\u5B9E"
      },
      {
        name: "\u97E9\u7CFB\u7F51\u6F2B",
        value: "webtoon",
        sortOrder: 8,
        prompt: "Korean webtoon manhwa style, clean digital painting with soft gradient shading, slim elegant character proportions, large expressive eyes with detailed highlights, soft glowing skin rendering, romantic dreamy lighting, modern pastel-to-vivid color palette, detailed fashion and fabric rendering, webtoon key visual quality, consistent character design across shots, avoid heavy black ink outlines, avoid halftone dots, avoid 3D render look, avoid watercolor paper texture, avoid chibi proportions",
        description: "\u97E9\u56FD\u6761\u6F2B/\u7F51\u6F2B\u7CBE\u81F4\u4E0A\u8272\u98CE"
      },
      {
        name: "\u9ED1\u767D\u6F2B\u753B",
        value: "noir",
        sortOrder: 9,
        prompt: "black and white manga illustration, high-contrast monochrome ink work, dynamic hatching and cross-hatching shading, bold solid blacks with dramatic negative space, screentone gray gradation, expressive confident ink linework, cinematic noir lighting, professional manga page quality, consistent character design across shots, strictly no color, avoid grayscale blur smudging, avoid painterly soft edges, avoid photorealism, avoid 3D render look",
        description: "\u9ED1\u767D\u6F2B/ Noir \u9AD8\u5BF9\u6BD4\u58A8\u6C34\u98CE"
      }
    ], LEGACY_SEED_PROMPTS = {
      "3d": "3D CG animation style, game-engine quality render, semi-realistic stylized characters, refined facial features, detailed materials and textures, cinematic lighting, high detail",
      anime: "Japanese anime style, cel shading, clean crisp line art, vivid saturated colors, expressive character designs, detailed painted backgrounds",
      ghibli: "Studio Ghibli style, hand-drawn animation, soft watercolor painted backgrounds, warm nostalgic lighting, gentle natural palette, whimsical cozy atmosphere",
      watercolor: "watercolor illustration style, soft translucent washes, visible paper texture, delicate fluid brushwork, light airy atmosphere, hand-painted storybook feel",
      comic: "Western comic book style, bold black ink outlines, halftone dot shading, dynamic saturated colors, dramatic contrast lighting, flat graphic novel look"
    }, REMOVED_SEED_PROMPTS = {
      live: "ultra-realistic cinematic live-action look, professional film photography, natural skin tones with detailed pores and realistic texture, true human anatomy and proportions, shallow depth of field with creamy bokeh, cinematic three-point lighting, subtle film grain, 35mm lens cinematic framing, true-to-life color grading, detailed real-world environments, consistent actor appearance across shots, avoid cartoon or anime features, avoid 3D render look, avoid illustration style, avoid plastic waxy skin, avoid over-smoothing beauty filter"
    }, SEED_SQL = 'INSERT INTO style_presets ("name", "value", "prompt", "description", "sort_order", "is_active", "created_at", "updated_at") SELECT ?, ?, ?, ?, ?, 1, ?, ? WHERE NOT EXISTS (SELECT 1 FROM style_presets WHERE value = ?)', UPGRADE_SQL = 'UPDATE style_presets SET "name" = ?, "prompt" = ?, "description" = ?, "sort_order" = ?, "updated_at" = ? WHERE "value" = ? AND "prompt" = ?', REMOVE_SQL = 'DELETE FROM style_presets WHERE "value" = ? AND "prompt" = ?', FLUXGATE_DRAMA_COLUMNS = {
      source_text: "TEXT",
      // 导入的完整原文（小说/剧本），分集规划的输入
      plan_mode: "TEXT",
      // 'auto' | 'duration' | 'count'
      plan_params: "TEXT",
      // JSON：{min_minutes,max_minutes} 或 {episode_count}
      planned_at: "TEXT",
      // 最近一次分集规划完成时间
      story_bible: "TEXT",
      // 全剧设定（JSON，DESIGN §17.2），分集规划时生成，可手动更新
      story_bible_updated_at: "TEXT",
      default_video_config_id: "INTEGER",
      // 本剧默认视频服务（「本剧使用此模型」写这里；新建集与未单独设置的集沿用）
      pipeline_options: "TEXT"
      // JSON：可选增强步骤开关（可拍性 / 镜头语言 / 视频提示词风格）
    }, FLUXGATE_EPISODE_COLUMNS = {
      phase_key: "TEXT",
      // 所属剧情阶段 setup/rising/turn/climax/resolution
      summary: "TEXT",
      // 本集梗概（分集规划产出）
      target_duration_sec: "INTEGER",
      // 本集目标时长（秒）
      source_from: "INTEGER",
      // 对应原文段落序号起（含），见 DESIGN §4.1
      source_to: "INTEGER",
      // 对应原文段落序号止（含）
      completed_at: "TEXT",
      // 非空 = 已标记成片完成 = 锁定（文字阶段不可再改）
      storyboard_plan_kind: "TEXT",
      // 当前分镜依据：'rule' | 'ai'
      script_source: "TEXT",
      // 剧本来源：'ai' | 'user'（用户上传/手改后为 user，批量重跑默认跳过）
      storyboard_source: "TEXT",
      // 分镜来源：'ai' | 'user' | 'import'
      script_basis_hash: "TEXT"
      // 生成剧本时所依据的本集原文哈希；原文变了即提示剧本过期
    }, FLUXGATE_EPISODE_PROP_COLUMNS = {
      importance: "INTEGER",
      // 1–5，5 = 核心道具
      importance_reason: "TEXT"
    }, DIRECTOR_EXPORT_COLUMNS = {
      export_type: "TEXT NOT NULL DEFAULT 'full'",
      // 'full' | 'selection'
      shot_ids: "TEXT"
      // JSON number[] — shot ids in compose order (selection exports only)
    }, DIRECTOR_SHOT_COLUMNS = {
      model: "TEXT",
      // §19.5.1 分支：变体组与成片路径
      variant_of: "INTEGER",
      variant_index: "INTEGER DEFAULT 0",
      is_active: "INTEGER DEFAULT 1",
      // ROUND8：3D 摆位台的舞台 JSON（角色 / 道具 / 机位 / 场景）
      stage3d: "TEXT",
      // ROUND8 canvas-flow：镜头产出的是视频还是图片；图片镜头的分辨率 / 画质档位（模型声明了才有）
      media: "TEXT DEFAULT 'video'",
      image_resolution: "TEXT",
      image_quality: "TEXT"
    }, DIRECTOR_TAKE_COLUMNS = {
      image_url: "TEXT",
      width: "INTEGER",
      height: "INTEGER",
      // 成片的真实时长（秒，完成时用 ffprobe 量；量不出来为空）
      duration: "REAL"
    }, FLUXGATE_STYLE_PRESET_COLUMNS = {
      is_system: "INTEGER DEFAULT 0",
      // 1 = 系统内置（不可删除，由风格目录更新）
      heat_score: "INTEGER",
      // 0–100 平台热度指数
      heat_level: "TEXT",
      // 'hot' | 'rising' | 'steady' | 'niche'
      heat_note: "TEXT",
      // 一句话热度说明
      heat_source: "TEXT",
      // 'editorial'（编辑预估）| 'douyin' 等真实数据来源
      heat_updated_at: "TEXT",
      tags: "TEXT",
      // JSON 字符串数组
      catalog_version: "TEXT"
      // 最近一次写入该行的风格目录版本
    }, QUICK_SESSION_COLUMNS = {
      kind: "TEXT NOT NULL DEFAULT 'chat'",
      // 'chat' | 'image' | 'video' | 'ecom' | 'outfit'，取创建时的选择
      draft: "TEXT"
      // 流程会话（商品套图等）的表单草稿 JSON
    }, QUICK_MESSAGE_COLUMNS = {
      favorite: "INTEGER DEFAULT 0"
      // 图片 / 视频结果收藏
    }, ASSET_LIBRARY_TABLES = [
      `CREATE TABLE IF NOT EXISTS asset_libraries (
    key TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 0,
    index_version INTEGER NOT NULL DEFAULT 0,
    etag TEXT,
    base_urls TEXT NOT NULL DEFAULT '[]',
    last_sync_at TEXT,
    last_error TEXT
  )`,
      `CREATE TABLE IF NOT EXISTS asset_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    library TEXT NOT NULL,
    name TEXT NOT NULL,
    origin_url TEXT NOT NULL DEFAULT '',
    license TEXT NOT NULL DEFAULT '',
    attribution TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    withdrawn_reason TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_asset_sources_library ON asset_sources (library)",
      `CREATE TABLE IF NOT EXISTS asset_items (
    id INTEGER PRIMARY KEY,
    library TEXT NOT NULL,
    source_id INTEGER NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    title_norm TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '',
    tags TEXT NOT NULL DEFAULT '[]',
    sort INTEGER NOT NULL DEFAULT 0,
    files TEXT NOT NULL DEFAULT '[]',
    meta TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'live'
  )`,
      "CREATE INDEX IF NOT EXISTS idx_asset_items_library_cat ON asset_items (library, category)",
      "CREATE INDEX IF NOT EXISTS idx_asset_items_library_src ON asset_items (library, source_id)",
      "CREATE INDEX IF NOT EXISTS idx_asset_items_library_norm ON asset_items (library, title_norm)",
      `CREATE TABLE IF NOT EXISTS asset_item_tombstones (
    id INTEGER PRIMARY KEY,
    library TEXT NOT NULL,
    removed_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_asset_tombstones_library ON asset_item_tombstones (library)",
      `CREATE TABLE IF NOT EXISTS my_assets (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    mime TEXT NOT NULL,
    file_ext TEXT NOT NULL,
    thumb_ext TEXT NOT NULL DEFAULT 'webp',
    width INTEGER,
    height INTEGER,
    sha256 TEXT,
    category TEXT,
    tags TEXT,
    meta TEXT,
    pack_id TEXT,
    views TEXT,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_my_assets_kind ON my_assets (kind)",
      "CREATE INDEX IF NOT EXISTS idx_my_assets_pack ON my_assets (pack_id)",
      "CREATE INDEX IF NOT EXISTS idx_my_assets_category ON my_assets (kind, category)",
      `CREATE TABLE IF NOT EXISTS my_asset_packs (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'running',
    total INTEGER NOT NULL DEFAULT 0,
    processed INTEGER NOT NULL DEFAULT 0,
    created INTEGER NOT NULL DEFAULT 0,
    duplicates INTEGER NOT NULL DEFAULT 0,
    rejected INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      `CREATE TABLE IF NOT EXISTS my_asset_import_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pack_id TEXT NOT NULL,
    file TEXT NOT NULL,
    outcome TEXT NOT NULL,
    reason TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_my_asset_import_results_pack ON my_asset_import_results (pack_id)",
      `CREATE TABLE IF NOT EXISTS asset_cache_lru (
    sha256 TEXT NOT NULL,
    library TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL DEFAULT 0,
    last_access_at TEXT NOT NULL,
    PRIMARY KEY (sha256, library)
  )`,
      "CREATE INDEX IF NOT EXISTS idx_asset_cache_lru_access ON asset_cache_lru (last_access_at)"
    ], WORKBENCH_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_projects (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    title TEXT NOT NULL,
    root_path TEXT NOT NULL,
    workspace_kind TEXT NOT NULL DEFAULT 'local',
    settings_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    archived_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_projects_account ON workbench_projects (account_id, updated_at)",
      `CREATE TABLE IF NOT EXISTS workbench_sessions (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    title_source TEXT NOT NULL DEFAULT 'auto',
    runner_kind TEXT NOT NULL,
    engine_session_id TEXT,
    engine_version TEXT,
    cwd TEXT NOT NULL,
    model TEXT,
    effort TEXT,
    permission_mode TEXT NOT NULL DEFAULT 'default',
    auth_mode TEXT NOT NULL,
    prompt_additions_enabled INTEGER NOT NULL DEFAULT 1,
    prompt_additions_version INTEGER,
    prompt_append TEXT,
    worktree_path TEXT,
    branch TEXT,
    base_ref TEXT,
    parent_session_id TEXT,
    fork_from_message_id TEXT,
    state TEXT NOT NULL DEFAULT 'idle',
    last_seq INTEGER NOT NULL DEFAULT 0,
    last_error_code TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_opened_at TEXT,
    archived_at TEXT
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_sessions_account ON workbench_sessions (account_id, archived_at, updated_at)",
      "CREATE INDEX IF NOT EXISTS idx_workbench_sessions_project ON workbench_sessions (project_id)",
      // One writer per engine session: resume / fork never share an engine_session_id.
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_sessions_engine ON workbench_sessions (engine_session_id) WHERE engine_session_id IS NOT NULL",
      `CREATE TABLE IF NOT EXISTS workbench_events (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    seq INTEGER NOT NULL,
    turn_id TEXT,
    kind TEXT NOT NULL,
    v INTEGER NOT NULL DEFAULT 1,
    ts TEXT NOT NULL,
    payload_json TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_events_seq ON workbench_events (session_id, seq)",
      // Deleted sessions whose engine files are still there (workbench/session-leftovers.ts). No account_id: files do not move with an account.
      `CREATE TABLE IF NOT EXISTS workbench_deleted_sessions (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    parent_ids_json TEXT NOT NULL,
    runner_kind TEXT NOT NULL,
    ssh_environment_id TEXT,
    engine_ids_json TEXT NOT NULL
  )`,
      `CREATE TABLE IF NOT EXISTS workbench_approvals (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    project_id TEXT,
    rule TEXT NOT NULL,
    tool_name TEXT NOT NULL,
    created_by_session_id TEXT,
    created_at TEXT NOT NULL,
    revoked_at TEXT
  )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_approvals_rule
    ON workbench_approvals (account_id, COALESCE(project_id, ''), rule) WHERE revoked_at IS NULL`,
      // Ask / deny rules only (approvals/user-rules.ts): an older version would read them as "allow" in the table above.
      `CREATE TABLE IF NOT EXISTS workbench_permission_rules (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    project_id TEXT,
    rule TEXT NOT NULL,
    behavior TEXT NOT NULL CHECK (behavior IN ('ask', 'deny')),
    tool_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    revoked_at TEXT
  )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_permission_rules_rule
    ON workbench_permission_rules (account_id, COALESCE(project_id, ''), rule, behavior) WHERE revoked_at IS NULL`,
      // "Always allow" answers of a scheduled task's sessions (scheduler/rules.ts).
      ...SCHEDULE_RULES_SCHEMA,
      // scope = 'machine' | 'account'; owner = 'machine' for machine settings, else the account id (ARCH-CLOUD-07).
      `CREATE TABLE IF NOT EXISTS workbench_settings (
    scope TEXT NOT NULL,
    owner TEXT NOT NULL,
    key TEXT NOT NULL,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (scope, owner, key)
  )`,
      // Command idempotency across restarts: one commandId executes once (ARCH-CLOUD-03).
      `CREATE TABLE IF NOT EXISTS workbench_commands (
    command_id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    type TEXT NOT NULL,
    result_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
      "CREATE INDEX IF NOT EXISTS idx_workbench_commands_created ON workbench_commands (created_at)"
    ], WORKBENCH_SESSION_COLUMNS = {
      schedule_id: "TEXT",
      schedule_run_id: "TEXT",
      ssh_environment_id: "TEXT",
      started_by_session_id: "TEXT",
      // C1: session.create additionalDirectories, JSON array of absolute paths (without cwd).
      additional_directories_json: "TEXT NOT NULL DEFAULT '[]'",
      // C4 (W4-MODELS-USAGE): the session's thinking choice (ThinkingSelection JSON; NULL = engine default).
      thinking_json: "TEXT",
      // Ultracode on for this session (1), see SessionService.setUltracode.
      ultracode: "INTEGER NOT NULL DEFAULT 0",
      // C4 (W4-ENVIRONMENTS): saved environment the session was created from (NULL = local only).
      environment_id: "TEXT",
      // 0.6.0 (B3): per-session collaboration mode configuration snapshot (SessionCollabConfig JSON; NULL = none).
      collab_config_json: "TEXT",
      // The subagent that runs the whole session (NULL = Claude itself).
      agent: "TEXT"
    };

export { ASSET_LIBRARY_TABLES, DIRECTOR_EXPORT_COLUMNS, DIRECTOR_SHOT_COLUMNS, DIRECTOR_TAKE_COLUMNS, FLUXGATE_DRAMA_COLUMNS, FLUXGATE_EPISODE_COLUMNS, FLUXGATE_EPISODE_PROP_COLUMNS, FLUXGATE_STYLE_PRESET_COLUMNS, LEGACY_SEED_PROMPTS, QUICK_MESSAGE_COLUMNS, QUICK_SESSION_COLUMNS, REMOVED_SEED_PROMPTS, REMOVE_SQL, SEED_SQL, UPGRADE_SQL, WORKBENCH_SESSION_COLUMNS, WORKBENCH_TABLES, ensureColumns, initSqliteSchema, initWorkbenchSchema, sqliteSchemaStatements, stylePresetSeeds };
