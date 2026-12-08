// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError, toErrorBody } from "../../workbench/errors";
import { isSshFailure } from "../../workbench/ssh/errors";
import { Hono } from "hono";

function fail9(c10, err) {
  let wb2 = isSshFailure(err) ? err.toWorkbenchError() : err, status2 = wb2 instanceof WorkbenchError ? wb2.http : 500;
  return c10.json({ ok: !1, error: toErrorBody(wb2) }, status2);
}
async function body5(c10) {
  try {
    let v10 = await c10.req.json();
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    throw new WorkbenchError("INVALID_COMMAND", "request body must be a JSON object");
  }
}
function sshRemoteRoutes(deps) {
  let app36 = new Hono(), acc = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  }, remote2 = () => typeof deps.remote == "function" ? deps.remote() : deps.remote, ok3 = (c10, data) => c10.json({ ok: !0, data }), path107 = (c10) => {
    let p = c10.req.query("path");
    if (typeof p != "string") throw new WorkbenchError("INVALID_COMMAND", "path required");
    return p;
  };
  return app36.get("/ssh/remote/layout", (c10) => {
    try {
      return acc(), ok3(c10, remote2().layout());
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/hosts/:id", async (c10) => {
    try {
      let a = acc(), after2 = c10.req.query("after");
      return after2 !== void 0 && /^\d+$/.test(after2) ? ok3(c10, await remote2().waitHostStatus(a, c10.req.param("id"), Number(after2), 25e3)) : ok3(c10, remote2().hostStatus(a, c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/retry", async (c10) => {
    try {
      return ok3(c10, await remote2().retry(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/auto-reconnect", async (c10) => {
    try {
      let b = await body5(c10);
      return ok3(c10, remote2().setAutoReconnect(acc(), c10.req.param("id"), b.enabled === !0));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/prompts/:promptId", async (c10) => {
    try {
      let b = await body5(c10);
      if (!remote2().answerPrompt(acc(), c10.req.param("id"), c10.req.param("promptId"), { answer: typeof b.answer == "string" ? b.answer : void 0, cancel: b.cancel === !0 })) throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "prompt already answered or gone", { hint: "ssh_prompt_gone" });
      return ok3(c10, { answered: !0 });
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/hosts/:id/processes", async (c10) => {
    try {
      return ok3(c10, await remote2().processes(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/cleanup", async (c10) => {
    try {
      let b = await body5(c10);
      return ok3(c10, await remote2().cleanup(acc(), c10.req.param("id"), { removeFolder: b.removeFolder === !0 }));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/hosts/:id/logs", async (c10) => {
    try {
      return ok3(c10, await remote2().logsInfo(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/logs/download", async (c10) => {
    try {
      let b = await body5(c10);
      return ok3(c10, await remote2().downloadLog(acc(), c10.req.param("id"), b.which === "old" ? "old" : "current", b.confirmed === !0));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/hosts/:id/attribution", async (c10) => {
    try {
      return ok3(c10, await remote2().attribution(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/hosts/:id/skills", async (c10) => {
    try {
      return ok3(c10, await remote2().skills(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/skills/sync", async (c10) => {
    try {
      let b = await body5(c10), approved = Array.isArray(b.approved) ? b.approved.filter((x2) => !!x2 && typeof x2.name == "string" && typeof x2.sha256 == "string") : [];
      return ok3(c10, await remote2().syncSkills(acc(), c10.req.param("id"), b.authMode === "anthropic_key" ? "anthropic_key" : "fluxgate", approved));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/hosts/:id/plugins", async (c10) => {
    try {
      return ok3(c10, await remote2().plugins(acc(), c10.req.param("id"), "list"));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/plugins", async (c10) => {
    try {
      let b = await body5(c10);
      return ok3(c10, await remote2().plugins(acc(), c10.req.param("id"), "install", [{ name: b.name, version: b.version, files: b.files, consentedSecrets: b.consentedSecrets }]));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/plugins/:name/enabled", async (c10) => {
    try {
      let b = await body5(c10);
      return ok3(c10, await remote2().plugins(acc(), c10.req.param("id"), "setEnabled", [c10.req.param("name"), b.enabled === !0]));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.delete("/ssh/remote/hosts/:id/plugins/:name", async (c10) => {
    try {
      return ok3(c10, await remote2().plugins(acc(), c10.req.param("id"), "remove", [c10.req.param("name")]));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/hosts/:id/worktree-location", async (c10) => {
    try {
      let b = await body5(c10);
      if (typeof b.projectRoot != "string") throw new WorkbenchError("INVALID_COMMAND", "projectRoot required");
      return ok3(c10, await remote2().worktreeLocation(acc(), c10.req.param("id"), { projectRoot: b.projectRoot, approvedRemoteSetting: typeof b.approvedRemoteSetting == "string" ? b.approvedRemoteSetting : null }));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/sessions/:sessionId/held/retry", async (c10) => {
    try {
      let b = await body5(c10);
      return ok3(c10, { sent: await remote2().retryHeld(acc(), c10.req.param("sessionId"), typeof b.messageId == "string" ? b.messageId : void 0) });
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/capabilities", async (c10) => {
    try {
      return ok3(c10, await remote2().capabilities(acc(), c10.req.param("id"), { usesWorktree: c10.req.query("worktree") === "1" }));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.post("/ssh/remote/environments/:id/long-task-check", async (c10) => {
    try {
      return ok3(c10, await remote2().longTaskCheck(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/files", async (c10) => {
    try {
      let ws2 = await remote2().workspace(acc(), c10.req.param("id"));
      return ok3(c10, { readOnly: !0, entries: await ws2.list(c10.req.query("path") ?? "", { recursive: c10.req.query("recursive") === "1" }) });
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/file", async (c10) => {
    try {
      let ws2 = await remote2().workspace(acc(), c10.req.param("id"));
      return ok3(c10, { readOnly: !0, file: await ws2.read(path107(c10)) });
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/preview", async (c10) => {
    try {
      return ok3(c10, await remote2().preview(acc(), c10.req.param("id"), path107(c10), c10.req.query("scripts") === "1"));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/export", async (c10) => {
    try {
      return ok3(c10, await remote2().exportFile(acc(), c10.req.param("id"), path107(c10)));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/mcp", async (c10) => {
    try {
      return ok3(c10, await remote2().mcp(acc(), c10.req.param("id")));
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36.get("/ssh/remote/environments/:id/terminal", async (c10) => {
    try {
      let plan = await remote2().terminalPlan(acc(), c10.req.param("id"));
      return ok3(c10, plan.available ? { available: !0, remoteCwd: plan.remoteCwd, loginsAdded: plan.loginsAdded } : plan);
    } catch (e10) {
      return fail9(c10, e10);
    }
  }), app36;
}

export { body5, fail9, sshRemoteRoutes };
