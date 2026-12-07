// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createLaunchFile, launchFilePath } from "./launch-config";

import fs52 from "node:fs";
import path67 from "node:path";
function readJson(file4) {
  try {
    let v10 = JSON.parse(fs52.readFileSync(file4, "utf8"));
    return v10 && typeof v10 == "object" ? v10 : null;
  } catch {
    return null;
  }
}
function detectPackageManager(dir, pkg2) {
  let field = typeof pkg2?.packageManager == "string" ? pkg2.packageManager : "", m = /^(npm|yarn|pnpm|bun)@/.exec(field);
  return m ? m[1] : fs52.existsSync(path67.join(dir, "pnpm-lock.yaml")) ? "pnpm" : fs52.existsSync(path67.join(dir, "yarn.lock")) ? "yarn" : fs52.existsSync(path67.join(dir, "bun.lockb")) || fs52.existsSync(path67.join(dir, "bun.lock")) ? "bun" : "npm";
}
function runnableScript(pkg2) {
  let scripts = pkg2?.scripts;
  if (!scripts || typeof scripts != "object") return null;
  for (let name40 of SCRIPT_ORDER) {
    let text9 = scripts[name40];
    if (typeof text9 == "string" && text9.trim()) return { name: name40, text: text9 };
  }
  return null;
}
function scriptArgs(pm2, script, extra) {
  return pm2 === "yarn" ? [script, ...extra] : pm2 === "npm" ? extra.length ? ["run", script, "--", ...extra] : ["run", script] : ["run", script, ...extra];
}
function safeName2(raw2, fallback) {
  return (typeof raw2 == "string" ? raw2.replace(/^@[^/]+\//, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") : "") || fallback;
}
function detectPreviewServers(root2) {
  let dir = path67.resolve(root2), pkg2 = readJson(path67.join(dir, "package.json")), script = runnableScript(pkg2);
  if (pkg2 && script) {
    let pm2 = detectPackageManager(dir, pkg2), deps = { ...pkg2.dependencies ?? {}, ...pkg2.devDependencies ?? {} }, fw2 = FRAMEWORKS.find((f) => f.command?.test(script.text)) ?? FRAMEWORKS.find((f) => f.deps.some((d) => d in deps)) ?? null, hard = /(?:--port|-p)(?:=|\s+)(\d{2,5})\b|\bPORT\s*=\s*(\d{2,5})\b/.exec(script.text), hardPort = hard ? Number(hard[1] ?? hard[2]) : null, port3 = hardPort ?? fw2?.port ?? 3e3, extra = !hardPort && fw2?.portFlag ? [fw2.portFlag, String(port3)] : [], cfg = {
      name: safeName2(pkg2.name, "web"),
      runtimeExecutable: pm2,
      runtimeArgs: scriptArgs(pm2, script.name, extra),
      port: port3,
      framework: fw2?.id ?? null,
      reason: `package.json script "${script.name}" (${script.text})${fw2 ? `, ${fw2.id}` : ""}${hardPort ? `, port ${hardPort} from the script` : ""}`
    };
    return {
      root: dir,
      kind: "project",
      configurations: [cfg],
      subprojects: [],
      packageManager: pm2,
      message: `detected "${script.name}" with ${pm2}${fw2 ? ` (${fw2.id})` : ""} on port ${port3}`
    };
  }
  let subprojects = findSubprojects(dir);
  return subprojects.length > 0 ? {
    root: dir,
    kind: "parent_folder",
    configurations: [],
    subprojects,
    packageManager: null,
    message: `the selected folder has no dev script at its root; ${subprojects.join(", ")} have their own. Preview runs from the selected folder, so these are not detected automatically: add configurations with "cwd" to .claude/launch.json, or start a session in the sub-folder`
  } : {
    root: dir,
    kind: "none",
    configurations: [],
    subprojects: [],
    packageManager: null,
    message: "no dev server script was found at the folder root (package.json scripts dev / start / serve); add a configuration to .claude/launch.json manually"
  };
}
function findSubprojects(dir) {
  let out2 = [], walk = (current, depth) => {
    if (depth > 2 || out2.length >= 20) return;
    let entries;
    try {
      entries = fs52.readdirSync(current, { withFileTypes: !0 });
    } catch {
      return;
    }
    for (let e10 of entries) {
      if (!e10.isDirectory() || SKIP_DIRS.has(e10.name) || e10.name.startsWith(".")) continue;
      let sub = path67.join(current, e10.name);
      runnableScript(readJson(path67.join(sub, "package.json"))) ? out2.push(path67.relative(dir, sub).split(path67.sep).join("/")) : walk(sub, depth + 1);
    }
  };
  return walk(dir, 1), out2.sort();
}
function detectAndWrite(root2) {
  let detection = detectPreviewServers(root2);
  if (fs52.existsSync(launchFilePath(root2))) return { written: !1, detection, reason: "exists" };
  if (detection.kind === "parent_folder") return { written: !1, detection, reason: "parent_folder" };
  if (detection.configurations.length === 0) return { written: !1, detection, reason: "nothing_detected" };
  let file4 = createLaunchFile(root2, detection.configurations.map((c10) => ({ name: c10.name, runtimeExecutable: c10.runtimeExecutable, runtimeArgs: c10.runtimeArgs, port: c10.port })));
  return { written: !0, detection, file: file4 };
}
let SCRIPT_ORDER, SKIP_DIRS, FRAMEWORKS;

    SCRIPT_ORDER = ["dev", "start", "serve", "develop", "preview"], SKIP_DIRS = /* @__PURE__ */ new Set(["node_modules", ".git", ".claude", "dist", "build", ".next", ".nuxt", ".output", "coverage", "vendor", ".venv", "venv"]), FRAMEWORKS = [
      { id: "next", deps: ["next"], command: /\bnext\b/, port: 3e3, portFlag: null },
      { id: "nuxt", deps: ["nuxt", "nuxi"], command: /\bnuxi?\b/, port: 3e3, portFlag: null },
      { id: "astro", deps: ["astro"], command: /\bastro\b/, port: 4321, portFlag: "--port" },
      { id: "angular", deps: ["@angular/cli"], command: /\bng\s+serve\b/, port: 4200, portFlag: "--port" },
      { id: "gatsby", deps: ["gatsby"], command: /\bgatsby\b/, port: 8e3, portFlag: "--port" },
      { id: "remix", deps: ["@remix-run/dev"], command: /\bremix\b/, port: 3e3, portFlag: null },
      { id: "vite", deps: ["vite"], command: /\bvite\b/, port: 5173, portFlag: "--port" },
      { id: "cra", deps: ["react-scripts"], command: /\breact-scripts\b/, port: 3e3, portFlag: null },
      { id: "webpack-dev-server", deps: ["webpack-dev-server"], command: /\bwebpack(-dev-server|\s+serve)\b/, port: 8080, portFlag: "--port" },
      { id: "parcel", deps: ["parcel"], command: /\bparcel\b/, port: 1234, portFlag: "--port" }
    ];

export { FRAMEWORKS, SCRIPT_ORDER, SKIP_DIRS, detectAndWrite, detectPackageManager, detectPreviewServers, findSubprojects, readJson, runnableScript, safeName2, scriptArgs };
