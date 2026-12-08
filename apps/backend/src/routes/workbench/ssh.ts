// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { makeErrorBody } from "../../workbench/contracts/errors";
import { WorkbenchError, toErrorBody } from "../../workbench/errors";
import { isSshFailure } from "../../workbench/ssh/errors";
import { SshFormInvalid } from "../../workbench/ssh/store";
import { Hono } from "hono";

function fail8(c10, err) {
  if (err instanceof SshFormInvalid) return c10.json({ ok: !1, error: err.toBody(), fields: err.errors }, 400);
  let wb2 = isSshFailure(err) ? err.toWorkbenchError() : err, body6 = toErrorBody(wb2), status2 = wb2 instanceof WorkbenchError ? wb2.http : 500;
  return c10.json({ ok: !1, error: body6 }, status2);
}
async function jsonBody5(c10) {
  try {
    let v10 = await c10.req.json();
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    throw new WorkbenchError("INVALID_COMMAND", "request body must be a JSON object");
  }
}
var str14 = (v10) => v10 === void 0 ? void 0 : v10 === null ? null : typeof v10 == "string" || typeof v10 == "number" ? String(v10) : void 0;
function sshRoutes(deps) {
  let app36 = new Hono(), account2 = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  };
  return app36.get("/ssh/client", async (c10) => {
    try {
      account2();
      let d = await (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).clientDiagnostics();
      return c10.json({ ok: !0, data: d });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.get("/ssh/connections", (c10) => {
    try {
      return c10.json({ ok: !0, data: (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).listConnections(account2()) });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.post("/ssh/connections", async (c10) => {
    try {
      let b = await jsonBody5(c10), conn = (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).addConnection(account2(), { name: str14(b.name), sshHost: str14(b.sshHost), port: str14(b.port), identityFile: str14(b.identityFile), worktreeFolder: str14(b.worktreeFolder) });
      return c10.json({ ok: !0, data: conn });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.patch("/ssh/connections/:id", async (c10) => {
    try {
      let b = await jsonBody5(c10), conn = (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).updateConnection(account2(), c10.req.param("id"), { name: str14(b.name), sshHost: str14(b.sshHost), port: str14(b.port), identityFile: str14(b.identityFile), worktreeFolder: str14(b.worktreeFolder) });
      return c10.json({ ok: !0, data: conn });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.delete("/ssh/connections/:id", (c10) => {
    try {
      return c10.json({ ok: !0, data: { deleted: (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).deleteConnection(account2(), c10.req.param("id")) } });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.get("/ssh/environments", (c10) => {
    try {
      return c10.json({ ok: !0, data: (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).listEnvironments(account2()) });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.post("/ssh/environments", async (c10) => {
    try {
      let b = await jsonBody5(c10);
      if (typeof b.attemptId != "string" || typeof b.remoteFolder != "string") throw new WorkbenchError("INVALID_COMMAND", "attemptId and remoteFolder are required");
      let envRow = await (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).createEnvironment(account2(), { attemptId: b.attemptId, remoteFolder: b.remoteFolder, name: str14(b.name) ?? null, folderTrusted: b.folderTrusted === !0 });
      return c10.json({ ok: !0, data: envRow });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.delete("/ssh/environments/:id", (c10) => {
    try {
      return c10.json({ ok: !0, data: { deleted: (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).deleteEnvironment(account2(), c10.req.param("id")) } });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.post("/ssh/connections/:id/attempts", (c10) => {
    try {
      return c10.json({ ok: !0, data: (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).startAttempt(account2(), c10.req.param("id")) });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.get("/ssh/attempts/:id", async (c10) => {
    try {
      let acc = account2(), after2 = c10.req.query("after");
      if (after2 === void 0) return c10.json({ ok: !0, data: (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).getAttempt(acc, c10.req.param("id")) });
      if (!/^\d+$/.test(after2)) throw new WorkbenchError("INVALID_COMMAND", "after must be a revision number");
      return c10.json({ ok: !0, data: await (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).waitAttempt(acc, c10.req.param("id"), Number(after2), 25e3) });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.post("/ssh/attempts/:id/prompts/:promptId", async (c10) => {
    try {
      let b = await jsonBody5(c10), input2 = {
        trust: typeof b.trust == "boolean" ? b.trust : void 0,
        answer: typeof b.answer == "string" ? b.answer : void 0,
        cancel: b.cancel === !0,
        remember: b.remember === !0
      };
      if (input2.answer !== void 0 && /[\r\n]/.test(input2.answer)) throw new WorkbenchError("INVALID_COMMAND", "answers are single-line");
      return (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).answerPrompt(account2(), c10.req.param("id"), c10.req.param("promptId"), input2) ? c10.json({ ok: !0, data: { answered: !0 } }) : c10.json({ ok: !1, error: makeErrorBody("PERMISSION_REQUEST_NOT_FOUND", "prompt already answered or gone", { hint: "ssh_prompt_gone" }) }, 404);
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.post("/ssh/attempts/:id/cancel", async (c10) => {
    try {
      return await (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).cancelAttempt(account2(), c10.req.param("id")), c10.json({ ok: !0, data: { cancelled: !0 } });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36.post("/ssh/attempts/:id/trust-new-key", async (c10) => {
    try {
      let b = await jsonBody5(c10), state2 = await (typeof deps.ssh == "function" ? deps.ssh() : deps.ssh).trustChangedKey(account2(), c10.req.param("id"), { confirmedIndependentCheck: b.confirmedIndependentCheck === !0 });
      return c10.json({ ok: !0, data: state2 });
    } catch (err) {
      return fail8(c10, err);
    }
  }), app36;
}

export { fail8, jsonBody5, sshRoutes, str14 };
