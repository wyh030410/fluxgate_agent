// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

function fail11(c10, err) {
  let isWb = err instanceof WorkbenchError, body6 = isWb ? { code: err.code, message: err.message } : { code: "INTERNAL_ERROR", message: String(err) };
  return c10.json({ ok: !1, error: body6 }, isWb ? err.http : 500);
}
async function jsonBody9(c10) {
  try {
    let v10 = await c10.req.json();
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    throw new WorkbenchError("INVALID_COMMAND", "request body must be a JSON object");
  }
}
var str15 = (v10) => v10 == null ? null : typeof v10 == "string" ? v10 : String(v10);
function sshNetworkRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/ssh-network/windows-matrix", (c10) => {
    try {
      let matrix = deps.network.getWindowsMatrix();
      return c10.json({ ok: !0, data: matrix });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/proxy/validate-ca", async (c10) => {
    try {
      let b = await jsonBody9(c10), filePath = str15(b.filePath);
      if (!filePath) throw new WorkbenchError("INVALID_COMMAND", "filePath required");
      let result2 = await deps.network.validateCaFile(filePath);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/proxy/validate-url", async (c10) => {
    try {
      let b = await jsonBody9(c10), url2 = str15(b.url);
      if (!url2) throw new WorkbenchError("INVALID_COMMAND", "url required");
      let result2 = deps.network.validateProxyUrl(url2);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/proxy/remote-diag-script", async (c10) => {
    try {
      let script = deps.network.remoteProxyDiagScript();
      return c10.json({ ok: !0, data: { script } });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/connections/:id/proxy-diagnosis", async (c10) => {
    try {
      if (!deps.ssh) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "SSH unavailable");
      let data = await deps.ssh().diagnoseRemoteProxy(deps.accountId(), c10.req.param("id"));
      return c10.json({ ok: !0, data });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/proxy/parse-remote-diag", async (c10) => {
    try {
      let b = await jsonBody9(c10), rawOutput = str15(b.rawOutput) ?? "", result2 = deps.network.parseRemoteProxyVars(rawOutput);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/container/parse-proxy-command", async (c10) => {
    try {
      let b = await jsonBody9(c10), proxyCommand = str15(b.proxyCommand), result2 = deps.network.parseContainerProxyCommand(proxyCommand);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.get("/ssh-network/container/templates", (c10) => {
    try {
      let templates = deps.network.containerProxyCommandTemplates();
      return c10.json({ ok: !0, data: templates });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/container/classify-error", async (c10) => {
    try {
      let b = await jsonBody9(c10), stderr = str15(b.stderr) ?? "", exitCode = typeof b.exitCode == "number" ? b.exitCode : void 0, result2 = deps.network.classifyContainerError(stderr, exitCode);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/aws/detect-creds", async (c10) => {
    try {
      let b = await jsonBody9(c10), env2 = typeof b.env == "object" && b.env ? b.env : {}, result2 = deps.network.detectAwsCredentials(env2);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/match-host", async (c10) => {
    try {
      let b = await jsonBody9(c10), host = str15(b.host);
      if (!host) throw new WorkbenchError("INVALID_COMMAND", "host required");
      let result2 = await deps.network.runMatchHostComparison(host, {
        user: str15(b.user),
        resolvedHost: str15(b.resolvedHost)
      });
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/port-forward/command", async (c10) => {
    try {
      let b = await jsonBody9(c10), kind = str15(b.kind);
      if (!kind || !["local", "remote", "dynamic"].includes(kind))
        throw new WorkbenchError("INVALID_COMMAND", "kind must be local, remote, or dynamic");
      let params = {
        localPort: typeof b.localPort == "number" ? b.localPort : parseInt(String(b.localPort), 10),
        remoteHost: str15(b.remoteHost) ?? "localhost",
        remotePort: typeof b.remotePort == "number" ? b.remotePort : parseInt(String(b.remotePort), 10),
        sshHost: str15(b.sshHost) ?? "",
        sshPort: b.sshPort != null ? typeof b.sshPort == "number" ? b.sshPort : parseInt(String(b.sshPort), 10) : null,
        sshUser: str15(b.sshUser) ?? null,
        identityFile: str15(b.identityFile) ?? null
      }, commands = deps.network.buildPortForwardCommands(kind, params);
      return c10.json({ ok: !0, data: { command: commands.posix, commands } });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/port-forward/classify-error", async (c10) => {
    try {
      let b = await jsonBody9(c10), stderr = str15(b.stderr) ?? "", kind = deps.network.classifyPortForwardError(stderr);
      return c10.json({ ok: !0, data: { kind } });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/probe/detect", async (c10) => {
    try {
      let b = await jsonBody9(c10), lines = Array.isArray(b.lines) ? b.lines : [], opensshRange = str15(b.opensshRange) ?? void 0, result2 = deps.network.detectProbeLines(lines, opensshRange);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36.post("/ssh-network/probe/fail2ban-guidance", async (c10) => {
    try {
      let b = await jsonBody9(c10), sshVersion = str15(b.sshVersion), platform2 = str15(b.platform) ?? "linux", result2 = deps.network.buildFail2banGuidance(sshVersion, platform2);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return fail11(c10, err);
    }
  }), app36;
}

export { fail11, jsonBody9, sshNetworkRoutes, str15 };
