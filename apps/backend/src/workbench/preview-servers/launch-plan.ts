// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { resolveExecutable, resolveNodeRuntime } from "./spawn";

import crypto8 from "node:crypto";
import fs50 from "node:fs";
import path65 from "node:path";
function displayArg(arg) {
  return arg === "" || /[\s"]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg;
}
function readScripts(cwd) {
  try {
    let pkg2 = JSON.parse(fs50.readFileSync(path65.join(cwd, "package.json"), "utf8"));
    return pkg2 && typeof pkg2 == "object" && pkg2.scripts && typeof pkg2.scripts == "object" ? pkg2.scripts : null;
  } catch {
    return null;
  }
}
function scriptInfo(launch) {
  let ref = launch.packageScript;
  if (!ref) return null;
  let scripts = readScripts(launch.cwd), pick2 = (key) => {
    let v10 = scripts?.[key];
    return typeof v10 == "string" ? v10 : null;
  };
  return { manager: ref.manager, script: ref.script, text: pick2(ref.script), pre: pick2(`pre${ref.script}`), post: pick2(`post${ref.script}`) };
}
function describeLaunch(launch, opts) {
  let platform2 = opts.platform ?? process.platform, win = platform2 === "win32", norm3 = (p) => p === null ? null : win ? path65.resolve(p).toLowerCase() : path65.resolve(p), executable = null, executableFound = !0, commandLine = null, resolvedForKey = null;
  if (launch.mode === "command") {
    let exe2 = resolveExecutable(launch.executable, { cwd: launch.cwd, env: { ...opts.env }, platform: platform2 });
    executableFound = exe2 !== null, executable = exe2 ?? launch.executable, resolvedForKey = exe2, commandLine = [displayArg(executable), ...launch.args.map(displayArg)].join(" ");
  } else if (launch.mode === "program") {
    let node = resolveNodeRuntime({ cwd: launch.cwd, env: { ...opts.env }, platform: platform2, preferBuiltin: opts.preferBuiltinNode });
    executable = node.file, commandLine = [displayArg(node.file), displayArg(launch.program), ...launch.args.map(displayArg)].join(" ");
  }
  let packageScript = scriptInfo(launch), envEntries = Object.entries(launch.env).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0), material = JSON.stringify({
    v: 1,
    mode: launch.mode,
    executable: launch.executable,
    resolved: norm3(resolvedForKey),
    program: norm3(launch.program),
    args: launch.args,
    cwd: norm3(launch.cwd),
    port: launch.port,
    autoPort: launch.autoPort ?? null,
    env: envEntries,
    url: launch.url,
    script: packageScript ? { manager: packageScript.manager, script: packageScript.script, text: packageScript.text, pre: packageScript.pre, post: packageScript.post } : null
  });
  return {
    name: launch.name,
    mode: launch.mode,
    configured: launch.commandLine,
    executable,
    executableFound,
    commandLine,
    args: [...launch.args],
    program: launch.program,
    cwd: launch.cwd,
    port: launch.port,
    autoPort: launch.autoPort,
    envKeys: envEntries.map(([k2]) => k2),
    url: launch.url,
    urlLocal: launch.urlLocal,
    packageScript,
    fingerprint: crypto8.createHash("sha256").update(material).digest("hex")
  };
}
function previewStartCard(plan, extra) {
  let lines = [];
  if (plan.mode === "attach")
    lines.push(`Opens ${plan.url} in the session's browser pane. Nothing is started: this configuration only has a url (a server you run yourself).`);
  else {
    lines.push(`Runs: ${plan.commandLine}`), plan.configured && lines.push(`(.claude/launch.json: ${plan.configured})`), plan.executableFound || lines.push(`"${plan.executable}" was not found on PATH, so the start will fail.`);
    let s = plan.packageScript;
    s && (s.pre && lines.push(`package.json script "pre${s.script}": ${s.pre}`), lines.push(s.text !== null ? `package.json script "${s.script}": ${s.text}` : `package.json in the working folder has no "${s.script}" script.`), s.post && lines.push(`package.json script "post${s.script}": ${s.post}`)), lines.push(`In: ${plan.cwd}`), lines.push(plan.envKeys.length ? `Environment from launch.json: ${plan.envKeys.join(", ")} (values not shown)` : "No extra environment variables from launch.json."), lines.push(`Port ${plan.port}; opens ${plan.url}`);
  }
  extra.launchJson !== null && lines.push("First creates .claude/launch.json with the content shown (it does not exist yet).");
  let summary = plan.mode === "attach" ? `open ${plan.url}` : plan.commandLine ?? plan.name, input2 = {
    name: plan.name,
    command: plan.commandLine,
    configured: plan.configured,
    executable: plan.executable,
    cwd: plan.cwd,
    envKeys: plan.envKeys,
    url: plan.url,
    port: plan.port,
    createsLaunchJson: extra.launchJson !== null
  };
  return plan.packageScript && (input2.script = { name: plan.packageScript.script, text: plan.packageScript.text, pre: plan.packageScript.pre, post: plan.packageScript.post }), extra.launchJson !== null && (input2.launchJson = extra.launchJson), {
    title: plan.mode === "attach" ? `Open the dev server "${plan.name}"?` : `Start the dev server "${plan.name}"?`,
    description: lines.join(`
`),
    input: input2,
    summary
  };
}

export { describeLaunch, displayArg, previewStartCard, readScripts, scriptInfo };
