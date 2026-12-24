// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "./db/index";
import { resumeAccount } from "./integration/fluxgate";
import { errorHandler2, handleAppError, requestLogger } from "./middleware/logger";
import { installSecurity, securityOptionsFromEnv } from "./middleware/security";
import { activity_default } from "./routes/activity";
import { agent_default } from "./routes/agent";
import { aiConfigs_default, aiProviders } from "./routes/aiConfigs";
import { asset_media_default } from "./routes/asset-media";
import { assets_default, myAssetsApp } from "./routes/assets";
import { assistant_default } from "./routes/assistant";
import { characters_default } from "./routes/characters";
import { covers_default } from "./routes/covers";
import { director_default } from "./routes/director";
import { dramas_default } from "./routes/dramas";
import { episodes_default } from "./routes/episodes";
import { episodeText_default } from "./routes/episodeText";
import { integration_default } from "./routes/integration";
import { merge_default } from "./routes/merge";
import { pipeline_default } from "./routes/pipeline/index";
import { planning_default } from "./routes/planning";
import { prompts_default } from "./routes/prompts";
import { props_default } from "./routes/props";
import { quick_default } from "./routes/quick";
import { scenes_default } from "./routes/scenes";
import { serverUpdate_default } from "./routes/serverUpdate";
import { settings_default } from "./routes/settings";
import { skills_default } from "./routes/skills";
import { storage_default } from "./routes/storage";
import { storyboardPlans_default } from "./routes/storyboardPlans";
import { storyboards_default } from "./routes/storyboards";
import { stylePresets_default } from "./routes/stylePresets";
import { tasks_default } from "./routes/tasks";
import { textJobs_default } from "./routes/textJobs";
import { thumbs_default } from "./routes/thumbs";
import { upload_default } from "./routes/upload";
import { workbench_default } from "./routes/workbench/index";
import { startCacheLruFlusher } from "./services/asset-cache";
import { startAssetSyncScheduler } from "./services/asset-sync";
import { recoverInterruptedTurns } from "./services/copilot/runner";
import { resumeDirectorTakes } from "./services/director";
import { resumeInterruptedTasks } from "./services/generation";
import { initImportService } from "./services/my-asset-import";
import { directModelGate } from "./services/engine-only";
import { mediaCreationGate, retireInterruptedMediaWork } from "./services/media-retired";
import { recoverWorkflowRuns } from "./services/quick-workflow";
import { resumeQuickMessages } from "./services/quick";
import { recoverInterruptedTextJobs } from "./services/text-jobs";
import { ASSET_MEDIA_PREFIX } from "./utils/asset-media-url";
import { DATA_ROOT } from "./utils/paths";
import { setSystemProxy } from "./utils/outbound-proxy";
import { getCompanyNetwork } from "./workbench/runtime";
import { trustSystemCertificates } from "./utils/system-certificates";
import { installProcessGuards, runStartupStep, startupTimings } from "./utils/startup";
import { currentAccountId } from "./workbench/account";
import { countActivity, installBackendLifecycle } from "./workbench/lifecycle";
import { remoteUserActive } from "./workbench/runtime-w6";
import { getTerminalService, getWorkbenchService, initWorkbench, shutdownWorkbench } from "./workbench/runtime";
import { staticSandboxHeaders } from "./workbench/static-sandbox";
import { attachTerminalUpgrade } from "./workbench/terminal/upgrade";

import path106 from "path";
import { fileURLToPath as fileURLToPath9 } from "url";
import { Hono } from "hono";
import { BUILD_KIND } from "./workbench/contracts/site-origin";
import { serveStatic } from "@hono/node-server/serve-static";
import { serve } from "@hono/node-server";

/* ---- */



/* ---- */


/* ---- */




/* ---- */
installProcessGuards();
// Since the process started: Node itself, reading the bundle and running the modules.
var importedAt = Math.round(performance.now());
trustSystemCertificates();
try {
  setSystemProxy(JSON.parse(process.env.FLUXGATE_SYSTEM_PROXY || "null"));
} catch {
}
var __dirname5 = path106.dirname(fileURLToPath9(import.meta.url)), projectRoot = path106.resolve(__dirname5, "../.."), app35 = new Hono(), port2 = Number(process.env.PORT || 5679), LISTEN_HOST = "127.0.0.1";
installSecurity(app35, securityOptionsFromEnv(process.env, port2));
app35.use("*", requestLogger);
app35.use("*", errorHandler2);
// Hono routes handler errors to app.onError (middleware try/catch never sees them).
app35.onError(handleAppError);
app35.get("/api/v1/health", (c10) => c10.json({
  status: "ok",
  version: process.env.FLUXGATE_STUDIO_VERSION || void 0,
  timestamp: (/* @__PURE__ */ new Date()).toISOString()
}));
var api = new Hono();
// Image/video creation is retired: its endpoints answer 410 before any route runs.
api.use("*", mediaCreationGate());
// Only the built-in Claude Code engine asks a model; the older direct callers answer 410 too.
api.use("*", directModelGate());
api.route("/dramas", dramas_default);
api.route("/episodes", episodes_default);
api.route("/storyboards", storyboards_default);
api.route("/scenes", scenes_default);
api.route("/characters", characters_default);
api.route("/tasks", tasks_default);
api.route("/upload", upload_default);
api.route("/ai-configs", aiConfigs_default);
api.route("/ai-providers", aiProviders);
api.route("/style-presets", stylePresets_default);
api.route("/prompts", prompts_default);
api.route("/agent", agent_default);
api.route("/merge", merge_default);
api.route("/skills", skills_default);
api.route("/props", props_default);
api.route("/storage", storage_default);
api.route("/settings", settings_default);
api.route("/server-update", serverUpdate_default);
api.route("/dramas", planning_default);
api.route("/episodes", storyboardPlans_default);
api.route("/", textJobs_default);
api.route("/episodes", episodeText_default);
api.route("/integration", integration_default);
api.route("/director", director_default);
api.route("/covers", covers_default);
api.route("/assistant", assistant_default);
api.route("/quick", quick_default);
api.route("/activity", activity_default);
api.route("/pipeline", pipeline_default);
api.route("/assets", assets_default);
api.route("/my-assets", myAssetsApp);
api.route("/workbench", workbench_default);
app35.route("/api/v1", api);
app35.use("/static/*", async (c10, next) => {
  await next(), c10.res.ok && c10.header("Cache-Control", "public, max-age=31536000, immutable");
});
app35.use("/static/*", staticSandboxHeaders());
app35.use("/static/*", serveStatic({ root: DATA_ROOT }));
app35.route("/static-thumb", thumbs_default);
app35.route(ASSET_MEDIA_PREFIX, asset_media_default);
var distPath = process.env.FRONTEND_DIST || path106.join(projectRoot, "frontend", "prebuilt");
// Frontend files keep their names across some releases, so make the browser revalidate them
// (Last-Modified -> 304) instead of reusing a heuristically cached copy from an older version.
app35.use("*", async (c10, next) => {
  await next();
  c10.res.ok && !c10.res.headers.has("Cache-Control") && !c10.req.path.startsWith("/api/") && c10.header("Cache-Control", "no-cache");
});
app35.use("*", serveStatic({ root: distPath }));
app35.get("*", serveStatic({ root: distPath, path: "index.html" }));
console.log(`\u{1F680} Fluxgate Agent server on http://${LISTEN_HOST}:${port2} (${BUILD_KIND} build)`);
// Each boot step is isolated: a failure is logged and the server still starts.
// Retire unfinished image/video work from older versions before any resume step looks at it.
await runStartupStep("retireInterruptedMediaWork", () => {
  let r = retireInterruptedMediaWork(db.$client);
  let n = r.sysTasks + r.quickMessages + r.directorTakes + r.imageResults + r.episodeCovers;
  n > 0 && console.log(`[media] retired unfinished media work: ${JSON.stringify(r)}`);
});
await runStartupStep("resumeInterruptedTasks", resumeInterruptedTasks);
await runStartupStep("resumeDirectorTakes", resumeDirectorTakes);
await runStartupStep("recoverInterruptedTurns", recoverInterruptedTurns);
await runStartupStep("resumeQuickMessages", resumeQuickMessages);
await runStartupStep("recoverWorkflowRuns", recoverWorkflowRuns);
await runStartupStep("recoverInterruptedTextJobs", recoverInterruptedTextJobs);
await runStartupStep("loadCompanyNetwork", () => void getCompanyNetwork().load());
await runStartupStep("resumeAccount", resumeAccount);
await runStartupStep("startAssetSyncScheduler", startAssetSyncScheduler);
await runStartupStep("startCacheLruFlusher", startCacheLruFlusher);
await runStartupStep("initImportService", initImportService);
await runStartupStep("initWorkbench", initWorkbench);
installBackendLifecycle({
  onUserActive: remoteUserActive,
  onSystemProxy: setSystemProxy,
  shutdownWorkbench,
  activity: () => {
    let svc = getWorkbenchService();
    return countActivity(svc.listSessions(currentAccountId()), (k2) => {
      if (k2 === "wsl") return "wsl";
      try {
        return svc.capabilities(k2).remote ? "remote" : "local";
      } catch {
        return "local";
      }
    });
  },
  beforeExit: () => {
    try {
      db.$client.pragma("wal_checkpoint(TRUNCATE)"), db.$client.close();
    } catch {
    }
  },
  log: (m) => console.log(`[lifecycle] ${m}`)
});
var server = serve({ fetch: app35.fetch, port: port2, hostname: LISTEN_HOST }, () => console.log(`[startup] listening after ${Math.round(performance.now())} ms: imports=${importedAt} ${startupTimings()}`));
attachTerminalUpgrade(server, {
  manager: () => getTerminalService().manager,
  tickets: () => getTerminalService().tickets,
  accountId: currentAccountId,
  security: securityOptionsFromEnv(process.env, port2)
});
/*! Bundled license information:

is-extendable/index.js:
  (*!
   * is-extendable <https://github.com/jonschlinkert/is-extendable>
   *
   * Copyright (c) 2015, Jon Schlinkert.
   * Licensed under the MIT License.
   *)

strip-bom-string/index.js:
  (*!
   * strip-bom-string <https://github.com/jonschlinkert/strip-bom-string>
   *
   * Copyright (c) 2015, 2017, Jon Schlinkert.
   * Released under the MIT License.
   *)

@anthropic-ai/claude-agent-sdk/sdk.mjs:
  (*! symbol-dispose-prelude: defines Symbol.dispose and Symbol.asyncDispose if missing, for this bundle's `using`. *)
*/

export { LISTEN_HOST, __dirname5, api, app35, distPath, port2, projectRoot, server };
