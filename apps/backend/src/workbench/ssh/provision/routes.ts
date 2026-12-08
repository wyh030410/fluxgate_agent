// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError, toErrorBody } from "../../errors";
import { isSshFailure } from "../errors";
import { SshFormInvalid } from "../store";
import { Hono } from "hono";

function fail10(c10, err) {
  if (err instanceof SshFormInvalid) return c10.json({ ok: !1, error: err.toBody(), fields: err.errors }, 400);
  let wb2 = isSshFailure(err) ? err.toWorkbenchError() : err, body6 = toErrorBody(wb2), status2 = wb2 instanceof WorkbenchError ? wb2.http : 500;
  return c10.json({ ok: !1, error: body6 }, status2);
}
async function jsonBody8(c10) {
  try {
    let v10 = await c10.req.json();
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    throw new WorkbenchError("INVALID_COMMAND", "request body must be a JSON object");
  }
}
function sshProvisionRoutes(deps) {
  let app36 = new Hono(), provision2 = () => typeof deps.provision == "function" ? deps.provision() : deps.provision, account2 = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  };
  return app36.get("/ssh/provision/overview", async (c10) => {
    try {
      return c10.json({ ok: !0, data: await provision2().getOverview(account2()) });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/allowlist/check", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10);
      if (typeof b.sshHost != "string")
        throw new WorkbenchError("INVALID_COMMAND", "sshHost is required");
      let res = await provision2().checkHostAllowlist(acc, {
        sshHost: b.sshHost,
        port: typeof b.port == "number" ? b.port : null,
        identityFile: typeof b.identityFile == "string" ? b.identityFile : null
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/deeplink/prepare", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10);
      if (typeof b.url != "string")
        throw new WorkbenchError("INVALID_COMMAND", "url is required");
      let proposal = await provision2().prepareDeepLink(acc, {
        url: b.url,
        signedIn: typeof b.signedIn == "boolean" ? b.signedIn : !0,
        dialogOpen: b.dialogOpen === !0,
        previousEnvironmentId: typeof b.previousEnvironmentId == "string" ? b.previousEnvironmentId : null
      });
      return c10.json({ ok: !0, data: proposal });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/deeplink/:id/confirm", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10), res = await provision2().confirmDeepLink(acc, c10.req.param("id"), {
        name: typeof b.name == "string" ? b.name : null,
        identityFile: typeof b.identityFile == "string" ? b.identityFile : null,
        worktreeFolder: typeof b.worktreeFolder == "string" ? b.worktreeFolder : null
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/deeplink/:id/cancel", (c10) => {
    try {
      let proposal = provision2().cancelDeepLink(account2(), c10.req.param("id"));
      return c10.json({ ok: !0, data: proposal });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/host-commands/:id/run", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10), res = await provision2().runHostCommand(acc, {
        entryId: c10.req.param("id"),
        confirmedCommand: b.confirmedCommand === !0
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.get("/ssh/provision/host-commands/runs/:runId", (c10) => {
    try {
      return c10.json({ ok: !0, data: provision2().getCommandRun(account2(), c10.req.param("runId")) });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/host-commands/runs/:runId/cancel", async (c10) => {
    try {
      return c10.json({ ok: !0, data: await provision2().cancelCommandRun(account2(), c10.req.param("runId")) });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.patch("/ssh/provision/ssh-configs/:id/worktree", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10), wf2 = b.worktreeFolder === null || b.worktreeFolder === void 0 ? null : typeof b.worktreeFolder == "string" ? b.worktreeFolder : "", res = await provision2().setSshConfigWorktreeFolder(acc, c10.req.param("id"), wf2);
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.delete("/ssh/provision/ssh-configs/:id", async (c10) => {
    try {
      return await provision2().deleteSshConfig(account2(), c10.req.param("id")), c10.json({ ok: !0, data: { deleted: !0 } });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/machines/deactivate-plan", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10), plan = await provision2().getDeactivateMachinePlan(acc, {
        connectionId: typeof b.connectionId == "string" ? b.connectionId : null,
        sshHost: typeof b.sshHost == "string" ? b.sshHost : null
      });
      return c10.json({ ok: !0, data: plan });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/machines/deactivate", async (c10) => {
    try {
      let acc = account2(), b = await jsonBody8(c10), res = await provision2().deactivateMachineLocally(acc, {
        connectionId: typeof b.connectionId == "string" ? b.connectionId : null,
        sshHost: typeof b.sshHost == "string" ? b.sshHost : null,
        archiveSessions: b.archiveSessions !== !1,
        deleteSavedConnection: b.deleteSavedConnection === !0
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36.post("/ssh/provision/windows-wrapper", async (c10) => {
    try {
      account2();
      let b = await jsonBody8(c10), toolExePath = typeof b.toolExePath == "string" ? b.toolExePath : void 0, args = Array.isArray(b.args) ? b.args.filter((x2) => typeof x2 == "string") : void 0;
      return c10.json({ ok: !0, data: provision2().windowsWrapperGuide(toolExePath, args) });
    } catch (err) {
      return fail10(c10, err);
    }
  }), app36;
}

export { fail10, jsonBody8, sshProvisionRoutes };
