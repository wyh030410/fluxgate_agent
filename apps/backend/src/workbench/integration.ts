// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WORKSPACE_CHANGES_MAX } from "./contracts/events";
import { DEFAULT_CATALOG_REFRESH_SECONDS, DEFAULT_COLLAB_RUNTIME_CONFIG, FALLBACK_COLLAB_DEFAULTS, clampMaxParallelWorkers, fitDefaultEffort, modelProviderOf, normalizeModelProvider } from "./contracts/models";
import { EFFORT_LEVELS } from "./contracts/permissions";
import { rawProjectPathsAllowed } from "./dev-switches";
import { createFolderHandleResolver } from "./diagnostics";

function projectFolderOptions(env2, packaged, warn = console.warn) {
  let resolveHandle = null, pem = env2.FLUXGATE_WORKBENCH_FOLDER_PUBLIC_KEY?.trim();
  if (pem)
    try {
      resolveHandle = createFolderHandleResolver(pem);
    } catch (err) {
      warn(`[workbench] folder authorization key rejected; project folders cannot be added: ${err.message}`);
    }
  return { resolveHandle, allowRawPaths: rawProjectPathsAllowed(env2, { packaged, warn }) };
}
function parseCatalogChannels(raw2) {
  if (!Array.isArray(raw2)) return [];
  let items = [];
  for (let idx = 0; idx < raw2.length; idx++) {
    let ch2 = raw2[idx];
    if (!ch2 || typeof ch2 != "object") continue;
    let id = trimStr(ch2.id) ?? (typeof ch2.id == "number" && Number.isFinite(ch2.id) ? String(ch2.id) : null);
    if (!id) continue;
    let groupIdRaw = ch2.group_id ?? ch2.groupId, groupId = typeof groupIdRaw == "number" && Number.isSafeInteger(groupIdRaw) ? groupIdRaw : null, name40 = trimStr(ch2.name) ?? id, rawProvider = trimStr(ch2.provider), provider2 = normalizeModelProvider(rawProvider, id), priceRaw = ch2.price_label ?? ch2.priceLabel, priceLabel = trimStr(priceRaw) ?? (typeof priceRaw == "number" && Number.isFinite(priceRaw) ? String(priceRaw) : null), sort = typeof ch2.sort == "number" && Number.isFinite(ch2.sort) ? ch2.sort : idx, isDefault2 = !!(ch2.is_default ?? ch2.isDefault);
    items.push({
      idx,
      item: {
        id,
        ...groupId !== null ? { groupId } : {},
        name: name40,
        provider: provider2,
        ...rawProvider !== null ? { rawProvider } : {},
        priceLabel,
        sort,
        isDefault: isDefault2
      }
    });
  }
  return items.sort((a, b) => a.item.sort - b.item.sort || a.idx - b.idx), items.map((x2) => x2.item);
}
function parseCatalogCollabDefaults(raw2) {
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2)) return null;
  let r = raw2, cleanList = (arr) => {
    if (!Array.isArray(arr)) return null;
    let out2 = arr.map(trimStr).filter((s) => s !== null);
    return out2.length > 0 ? out2 : [];
  }, collaborator = cleanList(r.collaborator), worker = cleanList(r.worker);
  return collaborator === null && worker === null ? null : {
    collaborator: collaborator && collaborator.length > 0 ? collaborator : [...FALLBACK_COLLAB_DEFAULTS.collaborator],
    worker: worker && worker.length > 0 ? worker : [...FALLBACK_COLLAB_DEFAULTS.worker]
  };
}
function parseCatalogWorkbenchConfig(raw2) {
  let posInt2 = (v10, fallback, min3 = 1, max3 = 86400) => typeof v10 == "number" && Number.isSafeInteger(v10) && v10 >= min3 && v10 <= max3 ? v10 : fallback;
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2))
    return {
      catalogRefreshSeconds: DEFAULT_CATALOG_REFRESH_SECONDS,
      collab: { ...DEFAULT_COLLAB_RUNTIME_CONFIG, retryBackoffSeconds: [...DEFAULT_COLLAB_RUNTIME_CONFIG.retryBackoffSeconds] }
    };
  let r = raw2, c10 = r.collab && typeof r.collab == "object" && !Array.isArray(r.collab) ? r.collab : {}, backoffRaw = c10.retry_backoff_seconds ?? c10.retryBackoffSeconds, retryBackoffSeconds = Array.isArray(backoffRaw) ? backoffRaw.filter((n) => typeof n == "number" && Number.isFinite(n) && n >= 0 && n <= 3600).slice(0, 10) : [...DEFAULT_COLLAB_RUNTIME_CONFIG.retryBackoffSeconds], collab = {
    discussionRounds: posInt2(c10.discussion_rounds ?? c10.discussionRounds, DEFAULT_COLLAB_RUNTIME_CONFIG.discussionRounds, 1, 10),
    consultTimeoutSeconds: posInt2(c10.consult_timeout_seconds ?? c10.consultTimeoutSeconds, DEFAULT_COLLAB_RUNTIME_CONFIG.consultTimeoutSeconds, 10, 86400),
    dispatchTimeoutSeconds: posInt2(c10.dispatch_timeout_seconds ?? c10.dispatchTimeoutSeconds, DEFAULT_COLLAB_RUNTIME_CONFIG.dispatchTimeoutSeconds, 10, 86400),
    // 0.6.2 (C1): missing -> 8, above 32 -> 32 (0.6.1 dropped values above 16 to the fallback 2).
    maxParallelWorkers: clampMaxParallelWorkers(c10.max_parallel_workers ?? c10.maxParallelWorkers),
    maxCallsPerTurn: posInt2(c10.max_calls_per_turn ?? c10.maxCallsPerTurn, DEFAULT_COLLAB_RUNTIME_CONFIG.maxCallsPerTurn, 1, 50),
    maxCollaborators: posInt2(c10.max_collaborators ?? c10.maxCollaborators, DEFAULT_COLLAB_RUNTIME_CONFIG.maxCollaborators, 1, 100),
    maxWorkers: posInt2(c10.max_workers ?? c10.maxWorkers, DEFAULT_COLLAB_RUNTIME_CONFIG.maxWorkers, 1, 100),
    retryBackoffSeconds: retryBackoffSeconds.length > 0 ? retryBackoffSeconds : [...DEFAULT_COLLAB_RUNTIME_CONFIG.retryBackoffSeconds]
  }, sRaw = r.strings && typeof r.strings == "object" && !Array.isArray(r.strings) ? r.strings : null, copy = (snake, camel) => {
    let value = trimStr(sRaw?.[snake] ?? sRaw?.[camel]);
    return value && value.length <= 1e3 ? value : null;
  }, billingCard = copy("billing_card", "billingCard"), collabFooter = copy("collab_footer", "collabFooter"), rateLimitQueued = copy("rate_limit_queued", "rateLimitQueued"), defaultTimezone = trimStr(r.default_timezone ?? r.defaultTimezone), defaultEffortRaw = r.default_effort ?? r.defaultEffort, defaultEffort = isValidEffort(defaultEffortRaw) ? defaultEffortRaw : null, billingFooter = sRaw ? trimStr(sRaw.billing_footer ?? sRaw.billingFooter) : null, effortGuide = sRaw ? trimStr(sRaw.effort_guide ?? sRaw.effortGuide) : null, collabScenarioTip = sRaw ? trimStr(sRaw.collab_scenario_tip ?? sRaw.collabScenarioTip) : null;
  return {
    catalogRefreshSeconds: posInt2(r.catalog_refresh_seconds ?? r.catalogRefreshSeconds, DEFAULT_CATALOG_REFRESH_SECONDS, 10, 86400),
    collab,
    ...defaultTimezone && defaultTimezone.length <= 100 ? { defaultTimezone } : {},
    ...defaultEffort ? { defaultEffort } : {},
    ...billingFooter || effortGuide || billingCard || collabFooter || rateLimitQueued || collabScenarioTip ? { strings: {
      billingFooter,
      effortGuide,
      ...billingCard ? { billingCard } : {},
      ...collabFooter ? { collabFooter } : {},
      ...rateLimitQueued ? { rateLimitQueued } : {},
      ...collabScenarioTip ? { collabScenarioTip } : {}
    } } : {}
  };
}
function parseCatalogMetadata(grant) {
  if (!grant || typeof grant != "object")
    return {
      channels: [],
      collabDefaults: null,
      workbenchConfig: parseCatalogWorkbenchConfig(null),
      hasExplicitCollabDefaults: !1,
      hasExplicitWorkbenchConfig: !1
    };
  let channels = parseCatalogChannels(grant.channels), rawDefaults = grant.collab_defaults ?? grant.collabDefaults, collabDefaults = parseCatalogCollabDefaults(rawDefaults), rawConfig = grant.workbench_config ?? grant.workbenchConfig, workbenchConfig = parseCatalogWorkbenchConfig(rawConfig);
  return {
    channels,
    collabDefaults,
    workbenchConfig,
    hasExplicitCollabDefaults: collabDefaults !== null,
    hasExplicitWorkbenchConfig: !!(rawConfig && typeof rawConfig == "object" && !Array.isArray(rawConfig))
  };
}
function createModelCatalog(src) {
  let ttl = src.engineTtlMs ?? 6e5, fluxgateCooldown = src.fluxgateErrorCooldownMs ?? 5e3, now5 = src.now ?? Date.now, cache2 = /* @__PURE__ */ new Map(), engineInFlight = /* @__PURE__ */ new Map(), fluxgateInFlight = null, fluxgateErrorAt = null, refreshTrans = async (force) => {
    if (src.refreshFluxgateCatalog && !(!force && fluxgateErrorAt !== null && now5() - fluxgateErrorAt < fluxgateCooldown)) {
      if (fluxgateInFlight) {
        await fluxgateInFlight;
        return;
      }
      fluxgateInFlight = (async () => {
        try {
          await src.refreshFluxgateCatalog({ force }), fluxgateErrorAt = null;
        } catch (err) {
          fluxgateErrorAt = now5(), console.warn("[workbench] fluxgate catalog refresh failed; keeping cached models", err?.message ?? String(err));
        } finally {
          fluxgateInFlight = null;
        }
      })(), await fluxgateInFlight;
    }
  }, getModelsList = (grant) => grant ? Array.isArray(grant.models) ? grant.models : Array.isArray(grant.data) ? grant.data : [] : [], fn = async ({ accountId, authMode, refresh }) => {
    if (authMode === "fluxgate") {
      let grant = src.fluxgateCatalog(), rawList = getModelsList(grant);
      if ((refresh || !grant || rawList.length === 0) && (await refreshTrans(!!refresh), grant = src.fluxgateCatalog(), rawList = getModelsList(grant)), !grant || rawList.length === 0) return null;
      let smallModelForNonClaude = null, configDefaultEffort = parseCatalogWorkbenchConfig(grant.workbench_config ?? grant.workbenchConfig).defaultEffort ?? null, hasSort = rawList.some((m) => typeof m?.sort == "number" && Number.isFinite(m.sort)), indexed = rawList.map((m, idx) => ({ m, idx }));
      return hasSort && indexed.sort((a, b) => {
        let sa2 = typeof a.m.sort == "number" && Number.isFinite(a.m.sort) ? a.m.sort : Number.POSITIVE_INFINITY, sb2 = typeof b.m.sort == "number" && Number.isFinite(b.m.sort) ? b.m.sort : Number.POSITIVE_INFINITY;
        return sa2 - sb2 || a.idx - b.idx;
      }), indexed.map(({ m }, index) => {
        let provider2 = m.provider ? normalizeModelProvider(m.provider, m.id) : modelProviderOf(m.id), parsedEfforts = Array.isArray(m.efforts) ? m.efforts.filter(isValidEffort) : null, efforts2 = parsedEfforts && parsedEfforts.length > 0 ? parsedEfforts : [...EFFORT_LEVELS], baseModel = trimStr(m.base_model ?? m.baseModel), rawChannelId = m.channel_id ?? m.channelId, channelId = trimStr(rawChannelId) ?? (typeof rawChannelId == "number" && Number.isFinite(rawChannelId) ? String(rawChannelId) : null), icon = trimStr(m.icon), sort = typeof m.sort == "number" && Number.isFinite(m.sort) ? m.sort : null, entryDefaultEffort = m.default_effort ?? m.defaultEffort, defaultEffort = fitDefaultEffort(isValidEffort(entryDefaultEffort) ? entryDefaultEffort : configDefaultEffort, efforts2);
        return {
          id: m.id,
          label: m.label ?? m.id,
          provider: provider2,
          efforts: efforts2,
          ...defaultEffort !== null ? { defaultEffort } : {},
          isDefault: index === 0,
          smallModel: provider2 === "claude" ? null : smallModelForNonClaude,
          ...baseModel !== null ? { baseModel } : {},
          ...channelId !== null ? { channelId } : {},
          ...icon !== null ? { icon } : {},
          ...sort !== null ? { sort } : {}
        };
      });
    }
    let key = `${accountId}\0${authMode}`, cached3 = cache2.get(key);
    if (!refresh && cached3 && now5() - cached3.at < ttl) return cached3.models;
    let pending = engineInFlight.get(key);
    if (pending) return pending;
    let task = (async () => {
      let live = await src.engineModels(accountId, authMode);
      if (!live) return cached3?.models ?? null;
      let models = live.map((m) => ({ id: m.id, label: m.label, efforts: m.efforts, isDefault: m.isDefault }));
      return cache2.set(key, { at: now5(), models }), models;
    })().finally(() => {
      engineInFlight.delete(key);
    });
    return engineInFlight.set(key, task), task;
  };
  return fn.metadata = (req2) => req2?.authMode && req2.authMode !== "fluxgate" ? parseCatalogMetadata(null) : parseCatalogMetadata(src.fluxgateCatalog()), fn;
}
function contractDiffStatus(status2, isBinary) {
  return isBinary ? "binary" : status2 === "modified" || status2 === "deleted" || status2 === "renamed" ? status2 : "added";
}
function toDiffStatsPayload(snap) {
  let additions = 0, deletions = 0;
  for (let f of snap.files)
    f.isBinary || (additions += f.additions, deletions += f.deletions);
  let files = snap.files.slice(0, WORKSPACE_CHANGES_MAX).map((f) => ({
    path: f.path,
    oldPath: f.oldPath && f.oldPath !== "/dev/null" && f.oldPath !== f.path ? f.oldPath : null,
    status: contractDiffStatus(f.status, f.isBinary),
    additions: f.isBinary ? null : f.additions,
    deletions: f.isBinary ? null : f.deletions,
    version: f.diffVersion
  }));
  return {
    baseRef: snap.baseRef,
    branch: snap.branch ?? null,
    files,
    totals: { files: snap.files.length, additions, deletions },
    truncated: snap.files.length > WORKSPACE_CHANGES_MAX,
    version: snap.diffVersion
  };
}
function workspaceChangesBetween(prev, next) {
  let before2 = new Map((prev ?? []).map((f) => [f.path, f])), changes = [];
  for (let f of next) {
    let old = before2.get(f.path);
    if (before2.delete(f.path), old && old.version === f.version && old.status === f.status) continue;
    let change = f.status === "binary" ? "modified" : f.status;
    changes.push({ path: f.path, change, oldPath: change === "renamed" ? f.oldPath : null });
  }
  for (let f of before2.values()) changes.push({ path: f.path, change: "modified", oldPath: null });
  return changes.length > 0 ? changes : null;
}
function createDiffStatsRefresher(opts) {
  let debounceMs = opts.debounceMs ?? 400, log2 = opts.log ?? (() => {
  }), timers = /* @__PURE__ */ new Map(), running = /* @__PURE__ */ new Map(), last2 = /* @__PURE__ */ new Map(), unsubscribe = null;
  async function refresh(accountId, sessionId2) {
    let next = (running.get(sessionId2) ?? Promise.resolve()).then(async () => {
      try {
        if (!await opts.diff().autoStatsAvailable(accountId, sessionId2)) return;
        let payload = toDiffStatsPayload(await opts.diff().getSessionDiff(accountId, sessionId2, { contextLines: 0 })), seen = last2.get(sessionId2);
        if (seen && seen.version === payload.version && seen.branch === payload.branch) return;
        let changes = workspaceChangesBetween(seen?.files ?? null, payload.files);
        if (last2.set(sessionId2, { version: payload.version ?? null, branch: payload.branch, files: payload.files }), changes && seen) {
          let truncated = changes.length > WORKSPACE_CHANGES_MAX;
          opts.service().emitHostEvent(accountId, sessionId2, "workspace.changed", { changes: changes.slice(0, WORKSPACE_CHANGES_MAX), truncated, source: "tool" });
        }
        opts.service().emitHostEvent(accountId, sessionId2, "diff.stats", payload);
      } catch (err) {
        log2(`diff refresh failed for ${sessionId2}: ${err?.message ?? String(err)}`);
      }
    });
    running.set(sessionId2, next), await next, running.get(sessionId2) === next && running.delete(sessionId2);
  }
  function schedule(accountId, sessionId2) {
    let pending = timers.get(sessionId2);
    pending && clearTimeout(pending);
    let timer = setTimeout(() => {
      timers.delete(sessionId2), refresh(accountId, sessionId2);
    }, debounceMs);
    timer.unref?.(), timers.set(sessionId2, timer);
  }
  return {
    start() {
      unsubscribe || (unsubscribe = opts.service().subscribeAll((event) => {
        if (event.kind === "tool.result" || event.kind === "turn.completed" || event.kind === "conversation.reset" || event.kind === "notification" && event.payload.key === "files_rewound") schedule(event.accountId, event.sessionId);
        else if (event.kind === "session.state" && event.payload.state === "archived") {
          last2.delete(event.sessionId);
          let timer = timers.get(event.sessionId);
          timer && clearTimeout(timer), timers.delete(event.sessionId), opts.diff().dropBaseline?.(event.sessionId);
        }
      }));
    },
    stop() {
      unsubscribe?.(), unsubscribe = null;
      for (let t2 of timers.values()) clearTimeout(t2);
      timers.clear();
    },
    refresh,
    async idle() {
      for (; timers.size > 0 || running.size > 0; )
        await Promise.all([...running.values()]), timers.size > 0 && await new Promise((r) => setTimeout(r, debounceMs + 20));
    }
  };
}
function composeBeforeArchive(worktreeCheck, closeTerminals) {
  return async (record4, ctx) => {
    await worktreeCheck(record4, ctx), await closeTerminals(record4.id);
  };
}
let isValidEffort, trimStr;





    isValidEffort = (v10) => typeof v10 == "string" && EFFORT_LEVELS.includes(v10), trimStr = (v10) => typeof v10 == "string" && v10.trim() ? v10.trim() : null;

export { composeBeforeArchive, contractDiffStatus, createDiffStatsRefresher, createModelCatalog, isValidEffort, parseCatalogChannels, parseCatalogCollabDefaults, parseCatalogMetadata, parseCatalogWorkbenchConfig, projectFolderOptions, toDiffStatsPayload, trimStr, workspaceChangesBetween };
