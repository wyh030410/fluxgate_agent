// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { execFile as execFile12 } from "node:child_process";
import { promisify as promisify5 } from "node:util";
function shouldStrip(key) {
  let up2 = key.toUpperCase();
  return AWS_PASSTHROUGH_VARS.has(up2) ? !1 : STRIP_VAR_PREFIXES.some((p) => up2.startsWith(p)) || up2.endsWith("_PROXY") || up2 === "NO_PROXY" || up2 === "NODE_OPTIONS" || up2 === "DISABLE_AUTOUPDATER" || up2 === "DISABLE_UPDATES";
}
async function captureLoginShellEnv(platform2 = process.platform, _processEnv = process.env, _shell) {
  if (platform2 === "win32") {
    let vars = {};
    for (let [k2, v10] of Object.entries(_processEnv))
      v10 !== void 0 && !shouldStrip(k2) && (vars[k2] = v10);
    return { fromLoginShell: !1, envZeroUsed: !1, vars, captureError: null };
  }
  let shell3 = _shell ?? _processEnv.SHELL ?? "/bin/sh";
  try {
    let { stdout } = await execFileAsync5(shell3, ["-l", "-c", "env -0"], {
      timeout: 5e3,
      maxBuffer: 2097152,
      env: { PATH: _processEnv.PATH ?? "/usr/bin:/bin", HOME: _processEnv.HOME ?? "" }
    }), vars = {};
    for (let entry2 of stdout.split("\0")) {
      let eq2 = entry2.indexOf("=");
      if (eq2 === -1) continue;
      let k2 = entry2.slice(0, eq2), v10 = entry2.slice(eq2 + 1);
      shouldStrip(k2) || (vars[k2] = v10);
    }
    return { fromLoginShell: !0, envZeroUsed: !0, vars, captureError: null };
  } catch {
    try {
      let { stdout } = await execFileAsync5(shell3, ["-l", "-c", "env"], {
        timeout: 5e3,
        maxBuffer: 2097152,
        env: { PATH: _processEnv.PATH ?? "/usr/bin:/bin", HOME: _processEnv.HOME ?? "" }
      }), vars = {};
      for (let line of stdout.split(`
`)) {
        let eq2 = line.indexOf("=");
        if (eq2 === -1) continue;
        let k2 = line.slice(0, eq2), v10 = line.slice(eq2 + 1);
        shouldStrip(k2) || (vars[k2] = v10);
      }
      return { fromLoginShell: !0, envZeroUsed: !1, vars, captureError: null };
    } catch (err2) {
      let vars = {};
      for (let [k2, v10] of Object.entries(_processEnv))
        v10 !== void 0 && !shouldStrip(k2) && (vars[k2] = v10);
      let reason = err2 instanceof Error ? err2.message : String(err2);
      return {
        fromLoginShell: !1,
        envZeroUsed: !1,
        vars,
        captureError: `Login shell capture failed: ${reason.slice(0, 200)}`
      };
    }
  }
}
function buildProxyCommandEnv(snapshot, includeStaticAwsCreds = !1) {
  let out2 = { ...snapshot.vars };
  for (let k2 of Object.keys(out2))
    shouldStrip(k2) && delete out2[k2];
  if (includeStaticAwsCreds)
    for (let k2 of ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_REGION", "AWS_DEFAULT_REGION"])
      snapshot.vars[k2] && (out2[k2] = snapshot.vars[k2]);
  return out2;
}
function detectAwsCredentials(env2) {
  let foundVars = [];
  for (let k2 of [AWS_SESSION_TOKEN_VAR, AWS_ACCESS_KEY_VAR, AWS_SECRET_VAR, "AWS_REGION", "AWS_DEFAULT_REGION", "AWS_PROFILE"])
    env2[k2] && foundVars.push(k2);
  let kind = "none";
  return env2[AWS_SESSION_TOKEN_VAR] ? kind = "temporary" : env2[AWS_ACCESS_KEY_VAR] && env2[AWS_SECRET_VAR] && (kind = "static"), { kind, foundVars, guidance: kind === "temporary" ? "Your AWS credentials are temporary (STS session token). Do not pass AWS_SESSION_TOKEN to the ProxyCommand \u2014 it will expire and silently stop working. Instead, configure a named AWS profile with `credential_process` (which refreshes automatically) or use AWS SSO (`aws configure sso`) and reference the profile by name in your ProxyCommand: `AWS_PROFILE=my-profile aws ssm start-session --target %h --document-name AWS-StartSSHSession --parameters portNumber=%p`." : null };
}
let execFileAsync5, STRIP_VAR_PREFIXES, AWS_PASSTHROUGH_VARS, AWS_SESSION_TOKEN_VAR, AWS_ACCESS_KEY_VAR, AWS_SECRET_VAR;

    execFileAsync5 = promisify5(execFile12), STRIP_VAR_PREFIXES = [
      "ANTHROPIC_",
      "CLAUDE_",
      "CLAUDECODE",
      "OPENAI_",
      "AWS_",
      "GOOGLE_",
      "AZURE_",
      "GEMINI_",
      "VERTEX_",
      "BEDROCK_",
      "FLUXGATE_",
      "HUOBAO_",
      "ELECTRON_"
    ], AWS_PASSTHROUGH_VARS = /* @__PURE__ */ new Set([
      "AWS_PROFILE",
      "AWS_DEFAULT_PROFILE",
      "AWS_REGION",
      "AWS_DEFAULT_REGION",
      "AWS_CONFIG_FILE",
      "AWS_SHARED_CREDENTIALS_FILE",
      "AWS_SDK_LOAD_CONFIG",
      "AWS_SSO_SESSION"
    ]);
    AWS_SESSION_TOKEN_VAR = "AWS_SESSION_TOKEN", AWS_ACCESS_KEY_VAR = "AWS_ACCESS_KEY_ID", AWS_SECRET_VAR = "AWS_SECRET_ACCESS_KEY";

export { AWS_ACCESS_KEY_VAR, AWS_PASSTHROUGH_VARS, AWS_SECRET_VAR, AWS_SESSION_TOKEN_VAR, STRIP_VAR_PREFIXES, buildProxyCommandEnv, captureLoginShellEnv, detectAwsCredentials, execFileAsync5, shouldStrip };
