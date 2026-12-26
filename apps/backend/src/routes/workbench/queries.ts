// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { AUTH_MODES } from "../../workbench/contracts/auth";
import { WorkbenchError } from "../../workbench/errors";
import { PROMPT_ADDITIONS, PROMPT_ADDITIONS_VERSION, buildPromptAppend } from "../../workbench/prompt-additions";
import { modelSupportsAutoMode } from "../../workbench/runners/capabilities";
import { Hono } from "hono";

function queryRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/info", async (c10) => {
    try {
      let service2 = deps.service(), accountId = deps.accountId(), settings = service2.getSettings(accountId), preview2 = buildPromptAppend({
        enabled: settings.account["promptAdditions.enabled"] === !0,
        platform: process.platform,
        model: settings.account["defaults.model"] ?? null,
        customInstructions: settings.account.customInstructions,
        // C4 (prompt additions v2): the behaviour entries a new session would get with the current settings.
        behaviors: {
          summaries: settings.account["summaries.enabled"] !== !1,
          unrelatedTask: settings.account["unrelatedTask.mode"]
        }
      });
      let caps = service2.capabilities(), policy = await service2.policy(accountId);
      return c10.json({
        ok: !0,
        data: {
          protocol: 1,
          accountId,
          runner: { ...caps, permissionModes: service2.offeredModes(caps.permissionModes, policy), disabledModes: policy?.disabledModes ?? [] },
          runnerModes: service2.runnerModes(policy),
          promptAdditions: {
            version: PROMPT_ADDITIONS_VERSION,
            enabled: settings.account["promptAdditions.enabled"] === !0,
            entries: PROMPT_ADDITIONS,
            /** Exact append text a new session with the default model would get. */
            preview: preview2.text
          },
          /** S-44 (W3-INTEG): loopback ports of the app itself (backend, key proxy, ...): never dev servers. */
          hostOwnedPorts: deps.hostOwnedPorts?.() ?? []
        }
      });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/auth", async (c10) => {
    try {
      return deps.auth ? c10.json({ ok: !0, data: await deps.auth().status(deps.accountId()) }) : c10.json({ ok: !0, data: [] });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/settings", (c10) => {
    try {
      let projectId = c10.req.query("projectId") || null, accountId = deps.accountId();
      return projectId && deps.service().getProject(accountId, projectId), c10.json({ ok: !0, data: deps.service().getSettings(accountId, projectId) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/projects", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.service().listProjects(deps.accountId()) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/projects/:id", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.service().getProject(deps.accountId(), c10.req.param("id")) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/projects/:id/session-defaults", async (c10) => {
    try {
      return c10.json({ ok: !0, data: await deps.service().sessionDefaults(deps.accountId(), c10.req.param("id")) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/models", async (c10) => {
    try {
      let service2 = deps.service(), accountId = deps.accountId(), raw2 = c10.req.query("authMode"), authMode = raw2 && AUTH_MODES.includes(raw2) ? raw2 : void 0, refreshRaw = c10.req.query("refresh"), refresh = refreshRaw === "1" || refreshRaw === "true", models = await service2.listModels(accountId, authMode, void 0, refresh ? { refresh: !0 } : void 0);
      if (models && deps.modelCapabilities) {
        let reviewed = await deps.modelCapabilities(accountId, authMode).catch(() => null);
        if (reviewed)
          for (let m of models) {
            let r = reviewed.find((x2) => x2.id === m.id);
            r && (m.capabilities = r.capabilities, m.review = r.review);
          }
      }
      // Auto mode depends on the model (runners/capabilities.ts); the menus show the reason from here.
      for (let m of models ?? []) m.capabilities = { ...m.capabilities ?? { vision: null, pdf: null, thinking: { kind: "unknown" } }, auto: modelSupportsAutoMode(m.id) };
      let meta3 = service2.catalogMetadata?.(accountId, authMode) ?? null;
      return c10.json({
        ok: !0,
        data: {
          models,
          runnerEfforts: service2.capabilities().efforts,
          ...meta3 && meta3.channels.length > 0 ? { channels: meta3.channels } : {},
          ...meta3 && meta3.hasExplicitCollabDefaults ? { collabDefaults: meta3.collabDefaults } : {},
          ...meta3 && meta3.hasExplicitWorkbenchConfig ? { workbenchConfig: meta3.workbenchConfig } : {}
        }
      });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/usage", async (c10) => {
    try {
      return deps.usage ? c10.json({ ok: !0, data: await deps.usage(deps.accountId()) }) : c10.json({ ok: !1, error: { code: "CAPABILITY_UNAVAILABLE", message: "usage not available", detail: null, retryable: !1, hint: "usage_unavailable" } }, 400);
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/search", (c10) => {
    try {
      return c10.header("Cache-Control", "no-store"), c10.json({ ok: !0, data: { hits: deps.service().searchMessages(deps.accountId(), String(c10.req.query("q") ?? "").slice(0, 200)) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions", (c10) => {
    try {
      let archivedParam = c10.req.query("archived"), archived = archivedParam === void 0 ? !1 : archivedParam === "1" || archivedParam === "true", filter9 = {
        projectId: c10.req.query("projectId") || void 0,
        query: c10.req.query("q") || void 0
      }, accountId = deps.accountId(), service2 = deps.service(), lead = deps.projectLead?.(), rows = service2.listSessions(accountId, { ...filter9, archived }).filter((row) => archived || !service2.isHiddenEmptyWorktreeSession(accountId, row)), firstMessages = service2.firstUserMessages(accountId), collab = deps.collab?.(), withFirst = (row) => {
        let firstMessage = firstMessages.get(row.id), member = row.startedBySessionId && collab ? collab.childMember(accountId, row.id) : null;
        return firstMessage || member ? { ...row, ...firstMessage ? { firstMessage } : {}, ...member ?? {} } : row;
      };
      if (!lead) return c10.json({ ok: !0, data: rows.map(withFirst) });
      let enrich = (row) => ({ ...withFirst(row), ...lead.sessionSummaryRole(accountId, row.id) }), enriched = rows.map(enrich);
      if (archived) {
        let seen = new Set(enriched.map((row) => row.id));
        for (let activeRow of service2.listSessions(accountId, { ...filter9, archived: !1 })) {
          if (seen.has(activeRow.id)) continue;
          let meta3 = lead.sessionSummaryRole(accountId, activeRow.id);
          meta3.orphanSide && enriched.push({ ...withFirst(activeRow), ...meta3 });
        }
      }
      return c10.json({ ok: !0, data: enriched });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:id", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.service().getSession(deps.accountId(), c10.req.param("id")) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:id/export", (c10) => {
    try {
      return c10.header("Cache-Control", "no-store"), c10.json({ ok: !0, data: deps.service().conversationText(deps.accountId(), c10.req.param("id")) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:id/tasks/:taskId/output", async (c10) => {
    try {
      let taskId = c10.req.param("taskId");
      return !taskId || taskId.length > 200 ? errorResponse(c10, new WorkbenchError("INVALID_COMMAND", "invalid task id")) : (c10.header("Cache-Control", "no-store"), c10.json({ ok: !0, data: await deps.service().readTaskOutput(deps.accountId(), c10.req.param("id"), taskId) }));
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { queryRoutes };
