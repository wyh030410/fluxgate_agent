// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}
var schema_exports = {};
__export(schema_exports, {
  aiServiceConfigs: () => aiServiceConfigs,
  aiServiceProviders: () => aiServiceProviders,
  appSettings: () => appSettings,
  assetCacheLru: () => assetCacheLru,
  assetItemTombstones: () => assetItemTombstones,
  assetItems: () => assetItems,
  assetLibraries: () => assetLibraries,
  assetSources: () => assetSources,
  assets: () => assets,
  assistantMessages: () => assistantMessages,
  assistantProposals: () => assistantProposals,
  copilotCompactions: () => copilotCompactions,
  assistantThreads: () => assistantThreads,
  characters: () => characters,
  contentVersions: () => contentVersions,
  directorEdges: () => directorEdges,
  directorExports: () => directorExports,
  directorNodes: () => directorNodes,
  directorProjects: () => directorProjects,
  directorScenes: () => directorScenes,
  directorShots: () => directorShots,
  directorTakes: () => directorTakes,
  dramaModelRecommendations: () => dramaModelRecommendations,
  dramaStyleRecommendations: () => dramaStyleRecommendations,
  dramas: () => dramas,
  episodeCharacters: () => episodeCharacters,
  episodeCovers: () => episodeCovers,
  episodeProps: () => episodeProps,
  episodeReviews: () => episodeReviews,
  episodeScenes: () => episodeScenes,
  episodes: () => episodes,
  imageItems: () => imageItems,
  imageProjects: () => imageProjects,
  imageResults: () => imageResults,
  myAssetImportResults: () => myAssetImportResults,
  myAssetPacks: () => myAssetPacks,
  myAssets: () => myAssets,
  projectMemos: () => projectMemos,
  props: () => props,
  quickMessages: () => quickMessages,
  quickSessions: () => quickSessions,
  scenes: () => scenes,
  storyPhases: () => storyPhases,
  storyboardCharacters: () => storyboardCharacters,
  storyboardPlans: () => storyboardPlans,
  storyboardProps: () => storyboardProps,
  storyboards: () => storyboards,
  stylePresets: () => stylePresets,
  sysTask: () => sysTask,
  textJobItems: () => textJobItems,
  textJobs: () => textJobs,
  videoMerges: () => videoMerges
});
let dramas, episodes, characters, episodeCharacters, episodeScenes, episodeProps, scenes, storyboards, storyboardCharacters, storyboardProps, aiServiceConfigs, aiServiceProviders, stylePresets, sysTask, videoMerges, props, assets, appSettings, storyPhases, dramaStyleRecommendations, dramaModelRecommendations, storyboardPlans, episodeReviews, textJobs, textJobItems, directorProjects, directorScenes, directorShots, directorTakes, directorNodes, directorEdges, directorExports, imageProjects, imageItems, imageResults, episodeCovers, quickSessions, quickMessages, projectMemos, assistantThreads, assistantMessages, assistantProposals, copilotCompactions, contentVersions, assetLibraries, assetSources, assetItems, assetItemTombstones, myAssets, myAssetPacks, myAssetImportResults, assetCacheLru;

    dramas = sqliteTable("dramas", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      title: text("title").notNull(),
      description: text("description"),
      genre: text("genre"),
      style: text("style").default("3d"),
      aspectRatio: text("aspect_ratio").default("16:9"),
      totalEpisodes: integer("total_episodes").default(1),
      totalDuration: integer("total_duration").default(0),
      status: text("status").notNull().default("draft"),
      thumbnail: text("thumbnail"),
      tags: text("tags"),
      metadata: text("metadata"),
      // Fluxgate Agent（DESIGN §3）
      sourceText: text("source_text"),
      planMode: text("plan_mode"),
      planParams: text("plan_params"),
      plannedAt: text("planned_at"),
      storyBible: text("story_bible"),
      storyBibleUpdatedAt: text("story_bible_updated_at"),
      defaultVideoConfigId: integer("default_video_config_id"),
      pipelineOptions: text("pipeline_options"),
      // JSON：可选增强步骤开关（services/pipeline-options.ts）
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), episodes = sqliteTable("episodes", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      episodeNumber: integer("episode_number").notNull(),
      title: text("title").notNull(),
      content: text("content"),
      scriptContent: text("script_content"),
      description: text("description"),
      duration: integer("duration").default(0),
      status: text("status").default("draft"),
      videoUrl: text("video_url"),
      thumbnail: text("thumbnail"),
      imageConfigId: integer("image_config_id"),
      videoConfigId: integer("video_config_id"),
      resolution: text("resolution").default("720p"),
      // Fluxgate Agent（DESIGN §3）
      phaseKey: text("phase_key"),
      summary: text("summary"),
      targetDurationSec: integer("target_duration_sec"),
      sourceFrom: integer("source_from"),
      sourceTo: integer("source_to"),
      completedAt: text("completed_at"),
      storyboardPlanKind: text("storyboard_plan_kind"),
      scriptSource: text("script_source"),
      storyboardSource: text("storyboard_source"),
      scriptBasisHash: text("script_basis_hash"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), characters = sqliteTable("characters", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      name: text("name").notNull(),
      role: text("role"),
      description: text("description"),
      appearance: text("appearance"),
      styling: text("styling"),
      finalPrompt: text("final_prompt"),
      personality: text("personality"),
      imageUrl: text("image_url"),
      voiceAudioUrl: text("voice_audio_url"),
      voiceAudioName: text("voice_audio_name"),
      referenceImages: text("reference_images"),
      seedValue: text("seed_value"),
      sortOrder: integer("sort_order"),
      localPath: text("local_path"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), episodeCharacters = sqliteTable("episode_characters", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id").notNull(),
      characterId: integer("character_id").notNull(),
      createdAt: text("created_at").notNull()
    }), episodeScenes = sqliteTable("episode_scenes", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id").notNull(),
      sceneId: integer("scene_id").notNull(),
      createdAt: text("created_at").notNull()
    }), episodeProps = sqliteTable("episode_props", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id").notNull(),
      propId: integer("prop_id").notNull(),
      importance: integer("importance"),
      // 1–5（Fluxgate Agent）
      importanceReason: text("importance_reason"),
      createdAt: text("created_at").notNull()
    }), scenes = sqliteTable("scenes", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      episodeId: integer("episode_id"),
      location: text("location").notNull(),
      time: text("time").notNull(),
      prompt: text("prompt").notNull(),
      lighting: text("lighting"),
      finalPrompt: text("final_prompt"),
      storyboardCount: integer("storyboard_count").default(1),
      imageUrl: text("image_url"),
      status: text("status").default("pending"),
      localPath: text("local_path"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), storyboards = sqliteTable("storyboards", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id").notNull(),
      sceneId: integer("scene_id"),
      storyboardNumber: integer("storyboard_number").notNull(),
      title: text("title"),
      location: text("location"),
      time: text("time"),
      shotType: text("shot_type"),
      angle: text("angle"),
      movement: text("movement"),
      result: text("result"),
      atmosphere: text("atmosphere"),
      imagePrompt: text("image_prompt"),
      videoPrompt: text("video_prompt"),
      bgmPrompt: text("bgm_prompt"),
      soundEffect: text("sound_effect"),
      description: text("description"),
      duration: integer("duration").default(0),
      composedImage: text("composed_image"),
      firstFrameImage: text("first_frame_image"),
      lastFrameImage: text("last_frame_image"),
      referenceImages: text("reference_images"),
      videoUrl: text("video_url"),
      subtitleUrl: text("subtitle_url"),
      composedVideoUrl: text("composed_video_url"),
      status: text("status").default("pending"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), storyboardCharacters = sqliteTable("storyboard_characters", {
      storyboardId: integer("storyboard_id").notNull(),
      characterId: integer("character_id").notNull()
    }, (table) => [
      primaryKey({ columns: [table.storyboardId, table.characterId] })
    ]), storyboardProps = sqliteTable("storyboard_props", {
      storyboardId: integer("storyboard_id").notNull(),
      propId: integer("prop_id").notNull()
    }, (table) => [
      primaryKey({ columns: [table.storyboardId, table.propId] })
    ]), aiServiceConfigs = sqliteTable("ai_service_configs", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      serviceType: text("service_type").notNull(),
      provider: text("provider"),
      name: text("name").notNull(),
      baseUrl: text("base_url").notNull(),
      apiKey: text("api_key").notNull(),
      model: text("model"),
      endpoint: text("endpoint"),
      queryEndpoint: text("query_endpoint"),
      priority: integer("priority").default(0),
      isDefault: integer("is_default", { mode: "boolean" }).default(!1),
      isActive: integer("is_active", { mode: "boolean" }).default(!0),
      settings: text("settings"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
      // 注意: 此表无 deleted_at
    }), aiServiceProviders = sqliteTable("ai_service_providers", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      name: text("name").notNull(),
      displayName: text("display_name"),
      serviceType: text("service_type").notNull(),
      provider: text("provider").notNull(),
      defaultUrl: text("default_url"),
      presetModels: text("preset_models"),
      description: text("description"),
      isActive: integer("is_active", { mode: "boolean" }).default(!0),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), stylePresets = sqliteTable("style_presets", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      name: text("name").notNull(),
      value: text("value").notNull(),
      prompt: text("prompt").notNull(),
      description: text("description"),
      sortOrder: integer("sort_order").default(0),
      isActive: integer("is_active", { mode: "boolean" }).default(!0),
      // Fluxgate Agent（DESIGN §5）
      isSystem: integer("is_system", { mode: "boolean" }).default(!1),
      heatScore: integer("heat_score"),
      heatLevel: text("heat_level"),
      heatNote: text("heat_note"),
      heatSource: text("heat_source"),
      heatUpdatedAt: text("heat_updated_at"),
      tags: text("tags"),
      catalogVersion: text("catalog_version"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
      // 注意: 此表无 deleted_at（硬删除），value 列有唯一索引（见 sqlite-schema.ts DDL）
    }), sysTask = sqliteTable("sys_task", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      configId: integer("config_id"),
      configBaseUrl: text("config_base_url"),
      stage: text("stage"),
      errorCode: text("error_code"),
      type: text("type").notNull(),
      // image | video
      storyboardId: integer("storyboard_id"),
      dramaId: integer("drama_id"),
      sceneId: integer("scene_id"),
      characterId: integer("character_id"),
      propId: integer("prop_id"),
      provider: text("provider"),
      prompt: text("prompt"),
      model: text("model"),
      // image: {size, frameType, referenceImages[]}
      // video: {referenceMode, firstFrameUrl, lastFrameUrl, referenceImageUrls[], referenceVideoUrls[], referenceAudioUrls[], referenceFileUrl, referenceLinkUrl, generateAudio, duration, aspectRatio, resolution, seed, promptExtend, watermark}
      params: text("params"),
      taskId: text("task_id"),
      resultUrl: text("result_url"),
      localPath: text("local_path"),
      status: text("status").default("processing"),
      errorMsg: text("error_msg"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      completedAt: text("completed_at")
    }), videoMerges = sqliteTable("video_merges", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id"),
      dramaId: integer("drama_id"),
      title: text("title"),
      provider: text("provider"),
      model: text("model"),
      status: text("status").default("pending"),
      scenes: text("scenes"),
      // JSON
      mergedUrl: text("merged_url"),
      duration: integer("duration"),
      taskId: text("task_id"),
      errorMsg: text("error_msg"),
      createdAt: text("created_at").notNull(),
      completedAt: text("completed_at"),
      deletedAt: text("deleted_at")
    }), props = sqliteTable("props", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      name: text("name").notNull(),
      type: text("type"),
      description: text("description"),
      prompt: text("prompt"),
      finalPrompt: text("final_prompt"),
      imageUrl: text("image_url"),
      referenceImages: text("reference_images"),
      localPath: text("local_path"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), assets = sqliteTable("assets", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id"),
      episodeId: integer("episode_id"),
      storyboardId: integer("storyboard_id"),
      storyboardNum: integer("storyboard_num"),
      name: text("name"),
      description: text("description"),
      type: text("type"),
      category: text("category"),
      url: text("url"),
      thumbnailUrl: text("thumbnail_url"),
      localPath: text("local_path"),
      fileSize: integer("file_size"),
      mimeType: text("mime_type"),
      width: integer("width"),
      height: integer("height"),
      duration: integer("duration"),
      format: text("format"),
      imageGenId: integer("image_gen_id"),
      videoGenId: integer("video_gen_id"),
      isFavorite: integer("is_favorite", { mode: "boolean" }).default(!1),
      viewCount: integer("view_count").default(0),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), appSettings = sqliteTable("app_settings", {
      key: text("key").primaryKey(),
      value: text("value").notNull(),
      updatedAt: text("updated_at").notNull()
    }), storyPhases = sqliteTable("story_phases", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      phaseKey: text("phase_key").notNull(),
      // setup | rising | turn | climax | resolution
      title: text("title").notNull(),
      summary: text("summary"),
      sortOrder: integer("sort_order").default(0),
      sharePct: real("share_pct").default(0),
      targetSharePct: real("target_share_pct"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), dramaStyleRecommendations = sqliteTable("drama_style_recommendations", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      styleValue: text("style_value").notNull(),
      score: integer("score").notNull(),
      // 0–100 匹配度
      reason: text("reason"),
      createdAt: text("created_at").notNull()
    }), dramaModelRecommendations = sqliteTable("drama_model_recommendations", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      kind: text("kind").notNull().default("video"),
      configId: integer("config_id"),
      // 用户已配置的视频服务 ID；推荐未配置的模型时为空
      provider: text("provider").notNull(),
      model: text("model").notNull(),
      configured: integer("configured", { mode: "boolean" }).notNull().default(!1),
      score: integer("score").notNull(),
      // 0–100 匹配度，同一剧合计 100
      reason: text("reason"),
      createdAt: text("created_at").notNull()
    }), storyboardPlans = sqliteTable("storyboard_plans", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id").notNull(),
      kind: text("kind").notNull().default("ai"),
      segmentCount: integer("segment_count").notNull().default(0),
      totalDuration: integer("total_duration").notNull().default(0),
      // JSON：[{index,title,beat,summary,duration,reason}]
      segments: text("segments").notNull(),
      rationale: text("rationale"),
      model: text("model"),
      status: text("status").notNull().default("ready"),
      // ready | applied | stale
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), episodeReviews = sqliteTable("episode_reviews", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      episodeId: integer("episode_id").notNull(),
      dramaId: integer("drama_id").notNull(),
      // 审核时本集格式化剧本（script_content）的 sha256；与当前剧本不同 = 过期
      scriptHash: text("script_hash").notNull(),
      // JSON：{one_line, hook:{opening,strong,note}, issues:[{scene,kind,severity,certain,problem,suggestion}], verdict}
      result: text("result").notNull(),
      modelLabel: text("model_label"),
      createdAt: text("created_at").notNull()
    }), textJobs = sqliteTable("text_jobs", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      type: text("type").notNull(),
      // rewrite | extract | storyboard | advisor
      status: text("status").notNull().default("queued"),
      // queued | running | completed | failed | cancelled | interrupted
      params: text("params"),
      // JSON：{episode_ids, instruction, include_user_authored, concurrency}
      total: integer("total").notNull().default(0),
      done: integer("done").notNull().default(0),
      failed: integer("failed").notNull().default(0),
      error: text("error"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      finishedAt: text("finished_at")
    }), textJobItems = sqliteTable("text_job_items", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      jobId: integer("job_id").notNull(),
      episodeId: integer("episode_id").notNull(),
      status: text("status").notNull().default("queued"),
      // queued | running | done | failed | skipped | cancelled
      attempts: integer("attempts").notNull().default(0),
      error: text("error"),
      startedAt: text("started_at"),
      finishedAt: text("finished_at")
    }), directorProjects = sqliteTable("director_projects", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      title: text("title").notNull(),
      aspectRatio: text("aspect_ratio").default("16:9"),
      settings: text("settings"),
      // JSON：默认 config_id、默认时长等
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), directorScenes = sqliteTable("director_scenes", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      projectId: integer("project_id").notNull(),
      title: text("title").notNull(),
      sortOrder: integer("sort_order").default(0),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), directorShots = sqliteTable("director_shots", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      projectId: integer("project_id").notNull(),
      sceneId: integer("scene_id").notNull(),
      code: text("code"),
      // SC01·SH03，代码生成
      sortOrder: integer("sort_order").default(0),
      // 时间线顺序
      mode: text("mode").default("t2v"),
      // 't2v' | 'i2v'
      parentShotId: integer("parent_shot_id"),
      // 接续自哪个镜头（可空）
      useParentLastFrame: integer("use_parent_last_frame").default(0),
      // 0/1
      prompt: text("prompt"),
      params: text("params"),
      // JSON：景别/镜头运动/光线氛围/画面风格/构图
      duration: integer("duration").default(5),
      ratio: text("ratio").default("16:9"),
      resolution: text("resolution").default("720p"),
      generateAudio: integer("generate_audio").default(0),
      referenceImages: text("reference_images"),
      // JSON 数组 [{url, source:'upload'|'last_frame'|'take'|'stage3d'}]
      stage3d: text("stage3d"),
      // JSON：3D 摆位台的舞台（角色 / 道具 / 机位 / 场景），可空
      posX: real("pos_x").default(100),
      posY: real("pos_y").default(100),
      selectedTakeId: integer("selected_take_id"),
      configId: integer("config_id"),
      model: text("model"),
      // 该配置下指定的模型（空 = 配置的第一个模型）
      variantOf: integer("variant_of"),
      // 变体组的根镜头 id（根镜头自己为空）§19.5.1
      variantIndex: integer("variant_index").default(0),
      // 组内序号，根 = 0
      isActive: integer("is_active").default(1),
      // 0/1：是否在成片路径上（同组最多一个）
      // ROUND8 canvas-flow（ensureColumns DIRECTOR_SHOT_COLUMNS）
      media: text("media").default("video"),
      // 'video' | 'image'：图片镜头的结果是图片
      imageResolution: text("image_resolution"),
      // 图片镜头的分辨率档位（模型声明了才用）
      imageQuality: text("image_quality"),
      // 图片镜头的画质档位（模型声明了才用）
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), directorTakes = sqliteTable("director_takes", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      shotId: integer("shot_id").notNull(),
      taskId: integer("task_id"),
      // sys_task.id
      status: text("status").default("pending"),
      // 'pending'|'processing'|'completed'|'failed'
      videoUrl: text("video_url"),
      posterUrl: text("poster_url"),
      lastFrameUrl: text("last_frame_url"),
      error: text("error"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      // ROUND8 canvas-flow：图片镜头的结果（ensureColumns DIRECTOR_TAKE_COLUMNS）
      imageUrl: text("image_url"),
      width: integer("width"),
      height: integer("height"),
      duration: real("duration")
      // 成片的真实时长（秒）；量不出来为空，界面回退到镜头上配置的时长
    }), directorNodes = sqliteTable("director_nodes", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      projectId: integer("project_id").notNull(),
      sceneId: integer("scene_id").notNull(),
      kind: text("kind").notNull(),
      // 'text' | 'image'
      title: text("title"),
      text: text("text"),
      imageUrl: text("image_url"),
      imageMeta: text("image_meta"),
      // JSON：{ width, height, origin: upload|library|mine|stage3d|paste|take, asset?: 素材引用 }
      posX: real("pos_x").default(100),
      posY: real("pos_y").default(100),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), directorEdges = sqliteTable("director_edges", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      projectId: integer("project_id").notNull(),
      fromKind: text("from_kind").notNull(),
      // 'node' | 'shot'
      fromId: integer("from_id").notNull(),
      toShotId: integer("to_shot_id").notNull(),
      role: text("role").notNull().default("input"),
      // 'input' | 'reference' | 'first' | 'last'
      sort: integer("sort").default(0),
      createdAt: text("created_at").notNull()
    }), directorExports = sqliteTable("director_exports", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      projectId: integer("project_id").notNull(),
      status: text("status").default("processing"),
      // 'processing'|'completed'|'failed'
      videoUrl: text("video_url"),
      error: text("error"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      // ROUND8 canvas compose (ensureColumns DIRECTOR_EXPORT_COLUMNS)
      exportType: text("export_type").default("full"),
      // 'full' | 'selection'
      shotIds: text("shot_ids")
      // JSON number[] — compose order (selection exports only)
    }), imageProjects = sqliteTable("image_projects", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      title: text("title").notNull(),
      settings: text("settings"),
      // JSON：{ratio, size, config_id, model, style_id}
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), imageItems = sqliteTable("image_items", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      projectId: integer("project_id").notNull(),
      sortOrder: integer("sort_order").default(0),
      prompt: text("prompt"),
      polishedPrompt: text("polished_prompt"),
      usePolished: integer("use_polished").default(0),
      // 0/1
      ratio: text("ratio"),
      count: integer("count").default(1),
      // 1–4
      configId: integer("config_id"),
      model: text("model"),
      referenceImages: text("reference_images"),
      // JSON 数组 [url]
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), imageResults = sqliteTable("image_results", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      itemId: integer("item_id").notNull(),
      projectId: integer("project_id").notNull(),
      taskId: integer("task_id"),
      // sys_task.id
      status: text("status").default("pending"),
      // 'pending'|'processing'|'completed'|'failed'
      imageUrl: text("image_url"),
      error: text("error"),
      favorite: integer("favorite").default(0),
      promptUsed: text("prompt_used"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), episodeCovers = sqliteTable("episode_covers", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      dramaId: integer("drama_id").notNull(),
      episodeId: integer("episode_id").notNull(),
      templateId: text("template_id"),
      layout: text("layout").default("title_episode"),
      // 'title_episode'|'title_only'|'clean'
      ratio: text("ratio"),
      artPrompt: text("art_prompt"),
      taskId: integer("task_id"),
      // sys_task.id
      status: text("status").default("pending"),
      // 'pending'|'processing'|'completed'|'failed'
      artUrl: text("art_url"),
      // 不带字的主视觉
      imageUrl: text("image_url"),
      // 叠字后的成品
      textConfig: text("text_config"),
      // JSON：{title, episode_label, subtitle, font, color, stroke, position, scale}
      selected: integer("selected").default(0),
      error: text("error"),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), quickSessions = sqliteTable("quick_sessions", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      title: text("title").notNull(),
      kind: text("kind").notNull().default("chat"),
      // 'chat'|'image'|'video'|'ecom'|'outfit'（创建时的选择）
      lastMessage: text("last_message"),
      draft: text("draft"),
      // 流程会话（商品套图等）的表单草稿 JSON
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull(),
      deletedAt: text("deleted_at")
    }), quickMessages = sqliteTable("quick_messages", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      sessionId: integer("session_id").notNull(),
      role: text("role").notNull(),
      // 'user'|'assistant'
      kind: text("kind").notNull().default("text"),
      // 'text'|'image'|'video'
      content: text("content"),
      status: text("status").default("done"),
      // 'done'|'streaming'|'processing'|'failed'
      taskId: integer("task_id"),
      // sys_task.id
      mediaUrl: text("media_url"),
      posterUrl: text("poster_url"),
      model: text("model"),
      configId: integer("config_id"),
      params: text("params"),
      // JSON
      error: text("error"),
      favorite: integer("favorite").default(0),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), projectMemos = sqliteTable("project_memos", {
      id: integer("id").primaryKey({ autoIncrement: !0 }).notNull(),
      projectType: text("project_type").notNull(),
      projectId: integer("project_id").notNull(),
      itemsJson: text("items_json").notNull().default("[]"),
      version: integer("version").notNull().default(1),
      createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString()),
      updatedAt: text("updated_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString())
    }), assistantThreads = sqliteTable("assistant_threads", {
      id: integer("id").primaryKey({ autoIncrement: !0 }).notNull(),
      projectType: text("project_type").notNull(),
      projectId: integer("project_id").notNull(),
      episodeId: integer("episode_id"),
      stageKey: text("stage_key").notNull(),
      scopeKey: text("scope_key").notNull(),
      isArchived: integer("is_archived").notNull().default(0),
      title: text("title").notNull().default(""),
      titleCustomized: integer("title_customized").notNull().default(0),
      model: text("model"),
      configId: integer("config_id"),
      reasoningEffort: text("reasoning_effort"),
      autoApply: integer("auto_apply").notNull().default(0),
      status: text("status").notNull().default("idle"),
      unread: integer("unread").notNull().default(0),
      pendingProposalCount: integer("pending_proposal_count").notNull().default(0),
      messageCount: integer("message_count").notNull().default(0),
      providerSessionSeed: text("provider_session_seed").notNull(),
      snapshotJson: text("snapshot_json"),
      snapshotVersion: integer("snapshot_version").notNull().default(0),
      syncedProjectMemoVersion: integer("synced_project_memo_version").notNull().default(0),
      syncedContentHashesJson: text("synced_content_hashes_json").notNull().default("{}"),
      threadMemoJson: text("thread_memo_json").notNull().default("[]"),
      syncedThreadMemoHash: text("synced_thread_memo_hash").notNull().default(""),
      compressedSummary: text("compressed_summary"),
      compressedUptoMsgId: integer("compressed_upto_msg_id"),
      totalInputTokens: integer("total_input_tokens").notNull().default(0),
      totalCacheReadTokens: integer("total_cache_read_tokens").notNull().default(0),
      totalCacheWriteTokens: integer("total_cache_write_tokens").notNull().default(0),
      totalOutputTokens: integer("total_output_tokens").notNull().default(0),
      totalCostCny: real("total_cost_cny").notNull().default(0),
      createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString()),
      updatedAt: text("updated_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString())
    }), assistantMessages = sqliteTable("assistant_messages", {
      id: integer("id").primaryKey({ autoIncrement: !0 }).notNull(),
      threadId: integer("thread_id").notNull(),
      role: text("role").notNull(),
      kind: text("kind").notNull().default("chat"),
      content: text("content").notNull().default(""),
      quoteJson: text("quote_json"),
      contextEventsJson: text("context_events_json"),
      blocksJson: text("blocks_json"),
      status: text("status").notNull().default("done"),
      model: text("model"),
      usageJson: text("usage_json"),
      error: text("error"),
      createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString())
    }), assistantProposals = sqliteTable("assistant_proposals", {
      id: integer("id").primaryKey({ autoIncrement: !0 }).notNull(),
      threadId: integer("thread_id").notNull(),
      messageId: integer("message_id").notNull(),
      toolCallId: text("tool_call_id").notNull(),
      proposalType: text("proposal_type").notNull(),
      targetType: text("target_type").notNull(),
      targetId: integer("target_id").notNull(),
      fieldName: text("field_name").notNull().default(""),
      summary: text("summary").notNull().default(""),
      payloadJson: text("payload_json").notNull(),
      baseHash: text("base_hash").notNull().default(""),
      status: text("status").notNull().default("pending"),
      beforeVersionId: integer("before_version_id"),
      appliedVersionId: integer("applied_version_id"),
      syncedToModel: integer("synced_to_model").notNull().default(0),
      decidedAt: text("decided_at"),
      createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString())
    }), copilotCompactions = sqliteTable("copilot_compactions", {
      id: integer("id").primaryKey({ autoIncrement: !0 }).notNull(),
      threadId: integer("thread_id").notNull(),
      fromMsgId: integer("from_msg_id").notNull(),
      toMsgId: integer("to_msg_id").notNull(),
      shadowedMsgIdsJson: text("shadowed_msg_ids_json").notNull().default("[]"),
      tokenEstimate: integer("token_estimate").notNull().default(0),
      summary: text("summary"),
      model: text("model"),
      usageJson: text("usage_json"),
      trigger: text("trigger").notNull(),
      error: text("error"),
      createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString()),
      finishedAt: text("finished_at")
    }), contentVersions = sqliteTable("content_versions", {
      id: integer("id").primaryKey({ autoIncrement: !0 }).notNull(),
      projectType: text("project_type").notNull(),
      projectId: integer("project_id").notNull(),
      episodeId: integer("episode_id"),
      targetType: text("target_type").notNull(),
      targetId: integer("target_id").notNull(),
      fieldName: text("field_name").notNull().default(""),
      versionNo: integer("version_no").notNull(),
      source: text("source").notNull(),
      contentSnapshot: text("content_snapshot").notNull(),
      contentHash: text("content_hash").notNull(),
      summary: text("summary").notNull().default(""),
      threadId: integer("thread_id"),
      proposalId: integer("proposal_id"),
      createdAt: text("created_at").notNull().$defaultFn(() => (/* @__PURE__ */ new Date()).toISOString())
    }), assetLibraries = sqliteTable("asset_libraries", {
      key: text("key").primaryKey(),
      name: text("name").notNull().default(""),
      enabled: integer("enabled").notNull().default(0),
      indexVersion: integer("index_version").notNull().default(0),
      etag: text("etag"),
      baseUrls: text("base_urls").notNull().default("[]"),
      lastSyncAt: text("last_sync_at"),
      lastError: text("last_error")
    }), assetSources = sqliteTable("asset_sources", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      library: text("library").notNull(),
      name: text("name").notNull(),
      originUrl: text("origin_url").notNull().default(""),
      license: text("license").notNull().default(""),
      attribution: text("attribution").notNull().default(""),
      status: text("status").notNull().default("active"),
      withdrawnReason: text("withdrawn_reason")
    }), assetItems = sqliteTable("asset_items", {
      id: integer("id").primaryKey(),
      // server-assigned stable id, not autoincrement
      library: text("library").notNull(),
      sourceId: integer("source_id").notNull(),
      title: text("title").notNull().default(""),
      titleNorm: text("title_norm").notNull().default(""),
      category: text("category").notNull().default(""),
      tags: text("tags").notNull().default("[]"),
      sort: integer("sort").notNull().default(0),
      files: text("files").notNull().default("[]"),
      meta: text("meta").notNull().default("{}"),
      status: text("status").notNull().default("live")
    }), assetItemTombstones = sqliteTable("asset_item_tombstones", {
      id: integer("id").primaryKey(),
      library: text("library").notNull(),
      removedAt: text("removed_at").notNull()
    }), myAssets = sqliteTable("my_assets", {
      id: text("id").primaryKey(),
      kind: text("kind").notNull(),
      title: text("title").notNull().default(""),
      mime: text("mime").notNull(),
      fileExt: text("file_ext").notNull(),
      thumbExt: text("thumb_ext").notNull().default("webp"),
      width: integer("width"),
      height: integer("height"),
      sha256: text("sha256"),
      category: text("category"),
      tags: text("tags"),
      // JSON array of strings
      meta: text("meta"),
      // JSON object
      packId: text("pack_id"),
      // FK to my_asset_packs.id
      views: text("views"),
      // JSON array of relative paths (static/...)
      createdAt: text("created_at").notNull()
    }), myAssetPacks = sqliteTable("my_asset_packs", {
      id: text("id").primaryKey(),
      kind: text("kind").notNull(),
      name: text("name").notNull().default(""),
      status: text("status").notNull().default("running"),
      total: integer("total").notNull().default(0),
      processed: integer("processed").notNull().default(0),
      created: integer("created").notNull().default(0),
      duplicates: integer("duplicates").notNull().default(0),
      rejected: integer("rejected").notNull().default(0),
      createdAt: text("created_at").notNull(),
      updatedAt: text("updated_at").notNull()
    }), myAssetImportResults = sqliteTable("my_asset_import_results", {
      id: integer("id").primaryKey({ autoIncrement: !0 }),
      packId: text("pack_id").notNull(),
      file: text("file").notNull(),
      outcome: text("outcome").notNull(),
      // 'created' | 'duplicate' | 'rejected'
      reason: text("reason")
    }), assetCacheLru = sqliteTable("asset_cache_lru", {
      sha256: text("sha256").notNull(),
      library: text("library").notNull(),
      filePath: text("file_path").notNull(),
      fileSize: integer("file_size").notNull().default(0),
      lastAccessAt: text("last_access_at").notNull()
    }, (t2) => ({
      pk: primaryKey({ columns: [t2.sha256, t2.library] })
    }));

export { aiServiceConfigs, aiServiceProviders, appSettings, assetCacheLru, assetItemTombstones, assetItems, assetLibraries, assetSources, assets, assistantMessages, assistantProposals, assistantThreads, characters, copilotCompactions, contentVersions, directorEdges, directorExports, directorNodes, directorProjects, directorScenes, directorShots, directorTakes, dramaModelRecommendations, dramaStyleRecommendations, dramas, episodeCharacters, episodeCovers, episodeProps, episodeReviews, episodeScenes, episodes, imageItems, imageProjects, imageResults, myAssetImportResults, myAssetPacks, myAssets, projectMemos, props, quickMessages, quickSessions, scenes, schema_exports, storyPhases, storyboardCharacters, storyboardPlans, storyboardProps, storyboards, stylePresets, sysTask, textJobItems, textJobs, videoMerges };
